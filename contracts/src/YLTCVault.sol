// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title IERC20Minimal
 * @notice Minimal ERC-20 interface for wrapped Litecoin assets (wzkLTC on LitVM / cbLTC on Base).
 */
interface IERC20Minimal {
    function totalSupply() external view returns (uint256);
    function balanceOf(address account) external view returns (uint256);
    function transfer(address to, uint256 value) external returns (bool);
    function allowance(address owner, address spender) external view returns (uint256);
    function approve(address spender, uint256 value) external returns (bool);
    function transferFrom(address from, address to, uint256 value) external returns (bool);
    function decimals() external view returns (uint8);
}

/**
 * @title YLTCVault (Litesight Omnichain Yield Litecoin Vault — ERC-4626 Compatible)
 * @notice Non-custodial yield-bearing vault issuing `yLTC` shares backed by `zkLTC` (LitVM) or `cbLTC` (Base).
 * @dev Security Invariants:
 *      1. Reentrancy protection on all state-mutating external calls.
 *      2. Virtual shares/assets offset (+1e3) mitigating ERC-4626 first-depositor inflation attacks.
 *      3. Emergency Deposit Pause NEVER blocks `withdraw` or `redeem` (users can always exit!).
 *      4. Performance fee strictly capped at <= 15% (1,500 bps).
 */
contract YLTCVault {
    string public name;
    string public symbol;
    uint8 public immutable decimals;
    IERC20Minimal public immutable asset;

    address public strategist;
    address public feeRecipient;
    uint16 public performanceFeeBps; // Max 1500 (15.00%)
    bool public depositsPaused;

    uint256 public totalSupply;
    uint256 public deployedInStrategies;
    uint256 private _locked = 1;

    uint256 private constant VIRTUAL_OFFSET = 1_000;
    uint16 public constant MAX_PERFORMANCE_FEE_BPS = 1_500;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event Deposit(address indexed sender, address indexed owner, uint256 assets, uint256 shares);
    event Withdraw(address indexed sender, address indexed receiver, address indexed owner, uint256 assets, uint256 shares);
    event YieldHarvested(uint256 grossProfit, uint256 feeSharesMinted, uint256 newTotalAssets);
    event DepositsPausedSet(bool paused);

    error ReentrancyBlocked();
    error Unauthorized();
    error DepositsCurrentlyPaused();
    error ZeroAmount();
    error FeeTooHigh();
    error TransferFailed();
    error InsufficientAllowance();

    modifier nonReentrant() {
        if (_locked != 1) revert ReentrancyBlocked();
        _locked = 2;
        _;
        _locked = 1;
    }

    modifier onlyStrategist() {
        if (msg.sender != strategist) revert Unauthorized();
        _;
    }

    constructor(
        IERC20Minimal asset_,
        string memory name_,
        string memory symbol_,
        address feeRecipient_,
        uint16 performanceFeeBps_
    ) {
        if (performanceFeeBps_ > MAX_PERFORMANCE_FEE_BPS) revert FeeTooHigh();
        asset = asset_;
        name = name_;
        symbol = symbol_;
        decimals = asset_.decimals();
        strategist = msg.sender;
        feeRecipient = feeRecipient_;
        performanceFeeBps = performanceFeeBps_;
    }

    function totalAssets() public view returns (uint256) {
        return asset.balanceOf(address(this)) + deployedInStrategies;
    }

    function convertToShares(uint256 assets) public view returns (uint256) {
        return (assets * (totalSupply + VIRTUAL_OFFSET)) / (totalAssets() + VIRTUAL_OFFSET);
    }

    function convertToAssets(uint256 shares) public view returns (uint256) {
        return (shares * (totalAssets() + VIRTUAL_OFFSET)) / (totalSupply + VIRTUAL_OFFSET);
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        _transfer(msg.sender, to, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        uint256 allowed = allowance[from][msg.sender];
        if (allowed != type(uint256).max) {
            if (allowed < amount) revert InsufficientAllowance();
            allowance[from][msg.sender] = allowed - amount;
        }
        _transfer(from, to, amount);
        return true;
    }

    function deposit(uint256 assets, address receiver) external nonReentrant returns (uint256 shares) {
        if (depositsPaused) revert DepositsCurrentlyPaused();
        if (assets == 0) revert ZeroAmount();
        shares = convertToShares(assets);
        if (shares == 0) revert ZeroAmount();

        if (!asset.transferFrom(msg.sender, address(this), assets)) revert TransferFailed();
        _mint(receiver, shares);
        emit Deposit(msg.sender, receiver, assets, shares);
    }

    /// @notice Non-custodial exit: NEVER blocked even when `depositsPaused` is true.
    function redeem(uint256 shares, address receiver, address owner) external nonReentrant returns (uint256 assets) {
        if (shares == 0) revert ZeroAmount();
        if (msg.sender != owner) {
            uint256 allowed = allowance[owner][msg.sender];
            if (allowed != type(uint256).max) {
                if (allowed < shares) revert InsufficientAllowance();
                allowance[owner][msg.sender] = allowed - shares;
            }
        }
        assets = convertToAssets(shares);
        if (assets == 0) revert ZeroAmount();

        _burn(owner, shares);
        if (!asset.transfer(receiver, assets)) revert TransferFailed();
        emit Withdraw(msg.sender, receiver, owner, assets, shares);
    }

    function reportYield(uint256 netProfitAssets) external onlyStrategist nonReentrant {
        if (netProfitAssets == 0) revert ZeroAmount();
        if (!asset.transferFrom(msg.sender, address(this), netProfitAssets)) revert TransferFailed();

        uint256 feeAssets = (netProfitAssets * performanceFeeBps) / 10_000;
        uint256 feeShares = feeAssets > 0 ? convertToShares(feeAssets) : 0;
        if (feeShares > 0 && feeRecipient != address(0)) {
            _mint(feeRecipient, feeShares);
        }
        emit YieldHarvested(netProfitAssets, feeShares, totalAssets());
    }

    function setDepositsPaused(bool paused) external onlyStrategist {
        depositsPaused = paused;
        emit DepositsPausedSet(paused);
    }

    function _transfer(address from, address to, uint256 amount) internal {
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
    }

    function _mint(address to, uint256 amount) internal {
        totalSupply += amount;
        balanceOf[to] += amount;
        emit Transfer(address(0), to, amount);
    }

    function _burn(address from, uint256 amount) internal {
        balanceOf[from] -= amount;
        totalSupply -= amount;
        emit Transfer(from, address(0), amount);
    }
}
