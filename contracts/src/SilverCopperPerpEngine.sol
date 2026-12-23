// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title SilverCopperPerpEngine (LitVM Native Crypto & Physical Commodity Perpetual Futures)
 * @notice Isolated-margin `zkLTC`-collateralized perpetual engine for:
 *         - Market 0: LTC-USD (2027 Halving Flagship)
 *         - Market 1: XAG-USD (Spot Silver / Digital Silver Parity)
 *         - Market 2: CUTT-USD (COMEX Grade-1 Physical Copper RWA / Miner Hedge)
 *         - Market 3: BTC-USD (Macro Benchmark)
 */
contract SilverCopperPerpEngine {
    struct Market {
        string symbol;
        uint256 indexPriceE8;       // USD price scaled by 1e8
        uint256 lastOracleUpdate;
        uint16 maxLeverageX;        // e.g. 20 = 20x
        uint16 maintMarginBps;      // e.g. 250 = 2.50%
        uint16 takerFeeBps;         // e.g. 6 = 0.06%
        uint256 openInterestLongWei;
        uint256 openInterestShortWei;
        bool active;
    }

    struct Position {
        address trader;
        uint8 marketId;
        bool isLong;
        uint256 collateralWei;      // Native zkLTC collateral (18 decimals)
        uint256 notionalWei;        // Leveraged position size in zkLTC units
        uint256 entryPriceE8;
        uint64 openedAt;
        bool open;
    }

    address public governor;
    address public oracleUpdater;
    address public yieldVaultFeeSink; // Routes protocol fees to yLTC Liquidity / Yield Pool
    uint256 public maxOracleDelay = 300; // 5 minutes staleness guard
    uint256 public nextPositionId = 1;
    uint256 private _locked = 1;

    mapping(uint8 => Market) public markets;
    mapping(uint256 => Position) public positions;

    event PositionOpened(
        uint256 indexed positionId,
        address indexed trader,
        uint8 indexed marketId,
        bool isLong,
        uint256 collateralWei,
        uint256 notionalWei,
        uint256 entryPriceE8
    );
    event PositionClosed(uint256 indexed positionId, address indexed trader, int256 pnlWei, uint256 payoutWei);
    event PositionLiquidated(uint256 indexed positionId, address indexed keeper, uint256 exitPriceE8);
    event OracleUpdated(uint8 indexed marketId, uint256 priceE8, uint256 timestamp);

    error Unauthorized();
    error ReentrancyBlocked();
    error MarketInactive();
    error StaleOraclePrice();
    error InvalidParameters();
    error NotLiquidatable();
    error TransferFailed();

    modifier nonReentrant() {
        if (_locked != 1) revert ReentrancyBlocked();
        _locked = 2;
        _;
        _locked = 1;
    }

    constructor(address oracleUpdater_, address yieldVaultFeeSink_) payable {
        governor = msg.sender;
        oracleUpdater = oracleUpdater_;
        yieldVaultFeeSink = yieldVaultFeeSink_;

        markets[0] = Market("LTC-USD",  42_50000000, block.timestamp, 20, 250, 6, 0, 0, true);
        markets[1] = Market("XAG-USD",  33_80000000, block.timestamp, 20, 250, 5, 0, 0, true);
        markets[2] = Market("CUTT-USD",  4_65000000, block.timestamp, 15, 300, 6, 0, 0, true);
        markets[3] = Market("BTC-USD", 96500_00000000, block.timestamp, 20, 250, 5, 0, 0, true);
    }

    function updatePriceFeed(uint8 marketId, uint256 priceE8) external {
        if (msg.sender != oracleUpdater && msg.sender != governor) revert Unauthorized();
        if (priceE8 == 0) revert InvalidParameters();
        markets[marketId].indexPriceE8 = priceE8;
        markets[marketId].lastOracleUpdate = block.timestamp;
        emit OracleUpdated(marketId, priceE8, block.timestamp);
    }

    /// @notice Open an isolated-margin position collateralized directly with native LitVM `zkLTC` (`msg.value`).
    function openPosition(uint8 marketId, bool isLong, uint16 leverageX) external payable nonReentrant returns (uint256 posId) {
        Market storage m = markets[marketId];
        if (!m.active) revert MarketInactive();
        if (block.timestamp > m.lastOracleUpdate + maxOracleDelay) revert StaleOraclePrice();
        if (msg.value == 0 || leverageX < 1 || leverageX > m.maxLeverageX) revert InvalidParameters();

        uint256 grossNotional = msg.value * uint256(leverageX);
        uint256 feeWei = (grossNotional * uint256(m.takerFeeBps)) / 10_000;
        if (feeWei >= msg.value) revert InvalidParameters();
        uint256 netCollateral = msg.value - feeWei;
        uint256 netNotional = netCollateral * uint256(leverageX);

        if (isLong) {
            m.openInterestLongWei += netNotional;
        } else {
            m.openInterestShortWei += netNotional;
        }

        posId = nextPositionId++;
        positions[posId] = Position({
            trader: msg.sender,
            marketId: marketId,
            isLong: isLong,
            collateralWei: netCollateral,
            notionalWei: netNotional,
            entryPriceE8: m.indexPriceE8,
            openedAt: uint64(block.timestamp),
            open: true
        });

        if (feeWei > 0 && yieldVaultFeeSink != address(0)) {
            (bool ok, ) = yieldVaultFeeSink.call{value: feeWei}("");
            if (!ok) revert TransferFailed();
        }

        emit PositionOpened(posId, msg.sender, marketId, isLong, netCollateral, netNotional, m.indexPriceE8);
    }

    function computePnlWei(uint256 posId) public view returns (int256 pnlWei, uint256 markPriceE8) {
        Position memory p = positions[posId];
        markPriceE8 = markets[p.marketId].indexPriceE8;
        if (!p.open || p.entryPriceE8 == 0) return (0, markPriceE8);

        if (p.isLong) {
            pnlWei = (int256(p.notionalWei) * (int256(markPriceE8) - int256(p.entryPriceE8))) / int256(p.entryPriceE8);
        } else {
            pnlWei = (int256(p.notionalWei) * (int256(p.entryPriceE8) - int256(markPriceE8))) / int256(p.entryPriceE8);
        }
    }

    function closePosition(uint256 posId) external nonReentrant {
        Position storage p = positions[posId];
        if (!p.open || p.trader != msg.sender) revert Unauthorized();
        Market storage m = markets[p.marketId];
        if (block.timestamp > m.lastOracleUpdate + maxOracleDelay) revert StaleOraclePrice();

        (int256 pnl, ) = computePnlWei(posId);
        p.open = false;
        if (p.isLong) m.openInterestLongWei -= p.notionalWei;
        else m.openInterestShortWei -= p.notionalWei;

        int256 equity = int256(p.collateralWei) + pnl;
        uint256 payout = equity > 0 ? uint256(equity) : 0;
        if (payout > address(this).balance) {
            payout = address(this).balance;
        }
        if (payout > 0) {
            (bool ok, ) = p.trader.call{value: payout}("");
            if (!ok) revert TransferFailed();
        }
        emit PositionClosed(posId, p.trader, pnl, payout);
    }

    function liquidate(uint256 posId) external nonReentrant {
        Position storage p = positions[posId];
        if (!p.open) revert InvalidParameters();
        Market storage m = markets[p.marketId];
        (int256 pnl, uint256 px) = computePnlWei(posId);
        int256 equity = int256(p.collateralWei) + pnl;
        int256 maintReq = int256((p.notionalWei * uint256(m.maintMarginBps)) / 10_000);
        if (equity > maintReq) revert NotLiquidatable();

        p.open = false;
        if (p.isLong) m.openInterestLongWei -= p.notionalWei;
        else m.openInterestShortWei -= p.notionalWei;

        uint256 keeperReward = p.collateralWei / 20; // 5% keeper incentive
        if (keeperReward > 0 && address(this).balance >= keeperReward) {
            (bool ok, ) = msg.sender.call{value: keeperReward}("");
            if (!ok) revert TransferFailed();
        }
        emit PositionLiquidated(posId, msg.sender, px);
    }

    receive() external payable {}
}
