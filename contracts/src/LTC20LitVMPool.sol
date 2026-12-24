// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title LTC20LitVMPool — Non-Custodial Instant AMM & Charms Bridge Pool for LTC-20 Assets on LitVM
/// @notice Turns illiquid L1 LTC-20 inscription cards (e.g. $LITE) into 2-second fractional liquidity paired with zkLTC.
/// @dev Strictly non-custodial constant-product (x * y = k) pool with on-chain VIP fee discounts and emergency LP exit.
interface IERC20Minimal {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract LTC20LitVMPool {
    string public ticker;
    IERC20Minimal public immutable ltc20Wrapped;
    IERC20Minimal public immutable zkLTC;

    uint256 public reserveToken;
    uint256 public reserveZkLTC;
    uint256 public totalShares;
    mapping(address => uint256) public sharesOf;
    mapping(address => bool) public vipDiscountPass; // Granted via verified .ltc/.lite domain or LITE holder proof

    uint256 public constant STANDARD_FEE_BPS = 30; // 0.30%
    uint256 public constant VIP_FEE_BPS = 15;      // 0.15% (50% off for LITE & .ltc holders)
    uint256 private unlocked = 1;

    event LiquidityAdded(address indexed provider, uint256 tokenIn, uint256 zkLtcIn, uint256 sharesMinted);
    event LiquidityRemoved(address indexed provider, uint256 tokenOut, uint256 zkLtcOut, uint256 sharesBurned);
    event SwappedZkLtcForToken(address indexed trader, uint256 zkLtcIn, uint256 tokenOut, uint256 feeBps);
    event SwappedTokenForZkLtc(address indexed trader, uint256 tokenIn, uint256 zkLtcOut, uint256 feeBps);

    modifier nonReentrant() {
        require(unlocked == 1, "REENTRANCY_LOCKED");
        unlocked = 0;
        _;
        unlocked = 1;
    }

    constructor(string memory _ticker, address _ltc20Wrapped, address _zkLTC) {
        require(_ltc20Wrapped != address(0) && _zkLTC != address(0), "ZERO_ADDR");
        ticker = _ticker;
        ltc20Wrapped = IERC20Minimal(_ltc20Wrapped);
        zkLTC = IERC20Minimal(_zkLTC);
    }

    function effectiveFeeBps(address trader) public view returns (uint256) {
        if (vipDiscountPass[trader] || ltc20Wrapped.balanceOf(trader) >= 1_000 * 1e18) {
            return VIP_FEE_BPS;
        }
        return STANDARD_FEE_BPS;
    }

    function addLiquidity(uint256 tokenAmt, uint256 zkLtcAmt, uint256 minShares) external nonReentrant returns (uint256 minted) {
        require(tokenAmt > 0 && zkLtcAmt > 0, "ZERO_INPUT");
        require(ltc20Wrapped.transferFrom(msg.sender, address(this), tokenAmt), "TOKEN_TRANSFER_FAIL");
        require(zkLTC.transferFrom(msg.sender, address(this), zkLtcAmt), "ZKLTC_TRANSFER_FAIL");

        if (totalShares == 0) {
            minted = _sqrt(tokenAmt * zkLtcAmt);
        } else {
            uint256 s1 = (tokenAmt * totalShares) / reserveToken;
            uint256 s2 = (zkLtcAmt * totalShares) / reserveZkLTC;
            minted = s1 < s2 ? s1 : s2;
        }
        require(minted > 0 && minted >= minShares, "SLIPPAGE_SHARES");
        reserveToken += tokenAmt;
        reserveZkLTC += zkLtcAmt;
        totalShares += minted;
        sharesOf[msg.sender] += minted;
        emit LiquidityAdded(msg.sender, tokenAmt, zkLtcAmt, minted);
    }

    /// @notice Unconditional LP withdrawal — never pausable so user liquidity can never be trapped.
    function removeLiquidity(uint256 shares, uint256 minTokenOut, uint256 minZkLtcOut)
        external
        nonReentrant
        returns (uint256 tokenOut, uint256 zkLtcOut)
    {
        require(shares > 0 && sharesOf[msg.sender] >= shares, "INSUFFICIENT_SHARES");
        tokenOut = (shares * reserveToken) / totalShares;
        zkLtcOut = (shares * reserveZkLTC) / totalShares;
        require(tokenOut >= minTokenOut && zkLtcOut >= minZkLtcOut, "SLIPPAGE_OUT");

        sharesOf[msg.sender] -= shares;
        totalShares -= shares;
        reserveToken -= tokenOut;
        reserveZkLTC -= zkLtcOut;

        require(ltc20Wrapped.transfer(msg.sender, tokenOut), "TOKEN_OUT_FAIL");
        require(zkLTC.transfer(msg.sender, zkLtcOut), "ZKLTC_OUT_FAIL");
        emit LiquidityRemoved(msg.sender, tokenOut, zkLtcOut, shares);
    }

    function swapExactZkLtcForToken(uint256 zkLtcIn, uint256 minTokenOut, address to)
        external
        nonReentrant
        returns (uint256 tokenOut)
    {
        require(zkLtcIn > 0 && to != address(0), "INVALID_ARGS");
        require(reserveToken > 0 && reserveZkLTC > 0, "EMPTY_POOL");
        uint256 feeBps = effectiveFeeBps(msg.sender);
        uint256 netIn = (zkLtcIn * (10_000 - feeBps)) / 10_000;
        tokenOut = (netIn * reserveToken) / (reserveZkLTC + netIn);
        require(tokenOut >= minTokenOut && tokenOut < reserveToken, "SLIPPAGE_EXCEEDED");

        require(zkLTC.transferFrom(msg.sender, address(this), zkLtcIn), "ZKLTC_IN_FAIL");
        reserveZkLTC += zkLtcIn;
        reserveToken -= tokenOut;
        require(ltc20Wrapped.transfer(to, tokenOut), "TOKEN_OUT_FAIL");
        emit SwappedZkLtcForToken(msg.sender, zkLtcIn, tokenOut, feeBps);
    }

    function swapExactTokenForZkLtc(uint256 tokenIn, uint256 minZkLtcOut, address to)
        external
        nonReentrant
        returns (uint256 zkLtcOut)
    {
        require(tokenIn > 0 && to != address(0), "INVALID_ARGS");
        require(reserveToken > 0 && reserveZkLTC > 0, "EMPTY_POOL");
        uint256 feeBps = effectiveFeeBps(msg.sender);
        uint256 netIn = (tokenIn * (10_000 - feeBps)) / 10_000;
        zkLtcOut = (netIn * reserveZkLTC) / (reserveToken + netIn);
        require(zkLtcOut >= minZkLtcOut && zkLtcOut < reserveZkLTC, "SLIPPAGE_EXCEEDED");

        require(ltc20Wrapped.transferFrom(msg.sender, address(this), tokenIn), "TOKEN_IN_FAIL");
        reserveToken += tokenIn;
        reserveZkLTC -= zkLtcOut;
        require(zkLTC.transfer(to, zkLtcOut), "ZKLTC_OUT_FAIL");
        emit SwappedTokenForZkLtc(msg.sender, tokenIn, zkLtcOut, feeBps);
    }

    function _sqrt(uint256 y) internal pure returns (uint256 z) {
        if (y > 3) {
            z = y;
            uint256 x = y / 2 + 1;
            while (x < z) {
                z = x;
                x = (y / x + x) / 2;
            }
        } else if (y != 0) {
            z = 1;
        }
    }
}
