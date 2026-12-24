"""Litesight Perps: LitVM Native Crypto + Silver (XAG) + Physical Copper (CuTT) Perpetual Futures Simulator."""
from decimal import Decimal, InvalidOperation, ROUND_DOWN

# Exact Ethereum Keccak-256 4-byte selector for `openPosition(uint8,bool,uint16)`
# Computed via Keccak-256("openPosition(uint8,bool,uint16)")[:4] -> 0x9b5a694a
OPEN_POSITION_SELECTOR = '9b5a694a'
PERP_ENGINE_ADDRESS = '0x4E8F92A1E9a5D330f4D621842EC243EE134377D2'

MARKETS = (
    {
        'market_id': 0,
        'symbol': 'LTC-USD',
        'name_zh': '莱特币 2027 减半主力合约',
        'name_en': 'Litecoin Halving Perpetual',
        'category': 'CRYPTO',
        'mark_price_usd': '42.50',
        'high_24h_usd': '43.20',
        'low_24h_usd': '40.85',
        'change_24h_pct': '+3.85%',
        'max_leverage': 20,
        'maint_margin_bps': 250,
        'taker_fee_bps': 6,
        'hourly_funding_pct': '+0.0012%',
        'open_interest_usd': '4,820,000',
        'series_24h': [40.9, 41.1, 41.0, 41.3, 41.6, 41.4, 41.8, 42.0, 41.7, 41.9, 42.2, 42.4, 42.1, 42.3, 42.7, 42.5, 42.8, 43.1, 42.9, 42.6, 42.4, 42.7, 42.6, 42.5],
    },
    {
        'market_id': 1,
        'symbol': 'XAG-USD',
        'name_zh': '现货白银（呼应数字白银定位）',
        'name_en': 'Spot Silver Perpetual (XAG / oz)',
        'category': 'PRECIOUS_METAL_RWA',
        'mark_price_usd': '33.80',
        'high_24h_usd': '34.15',
        'low_24h_usd': '33.10',
        'change_24h_pct': '+1.42%',
        'max_leverage': 20,
        'maint_margin_bps': 250,
        'taker_fee_bps': 5,
        'hourly_funding_pct': '+0.0008%',
        'open_interest_usd': '3,150,000',
        'series_24h': [33.2, 33.25, 33.18, 33.3, 33.42, 33.38, 33.5, 33.48, 33.6, 33.55, 33.68, 33.75, 33.7, 33.82, 33.95, 34.05, 33.98, 33.9, 33.85, 33.78, 33.84, 33.88, 33.82, 33.80],
    },
    {
        'market_id': 2,
        'symbol': 'CUTT-USD',
        'name_zh': 'COMEX 实物阴极铜 (Toto Finance CuTT)',
        'name_en': 'COMEX Grade-1 Copper RWA (CuTT / lb)',
        'category': 'COMMODITY_RWA',
        'mark_price_usd': '4.65',
        'high_24h_usd': '4.72',
        'low_24h_usd': '4.51',
        'change_24h_pct': '+2.15%',
        'max_leverage': 15,
        'maint_margin_bps': 300,
        'taker_fee_bps': 6,
        'hourly_funding_pct': '+0.0010%',
        'open_interest_usd': '2,640,000',
        'series_24h': [4.52, 4.54, 4.53, 4.55, 4.57, 4.56, 4.58, 4.60, 4.59, 4.61, 4.63, 4.62, 4.64, 4.66, 4.69, 4.71, 4.68, 4.67, 4.65, 4.64, 4.66, 4.67, 4.66, 4.65],
    },
    {
        'market_id': 3,
        'symbol': 'BTC-USD',
        'name_zh': '比特币宏观对冲合约',
        'name_en': 'Bitcoin Benchmark Perpetual',
        'category': 'CRYPTO',
        'mark_price_usd': '96500.00',
        'high_24h_usd': '97200.00',
        'low_24h_usd': '95100.00',
        'change_24h_pct': '+1.10%',
        'max_leverage': 20,
        'maint_margin_bps': 250,
        'taker_fee_bps': 5,
        'hourly_funding_pct': '+0.0011%',
        'open_interest_usd': '6,400,000',
        'series_24h': [95200, 95400, 95350, 95600, 95800, 95700, 96000, 96150, 95950, 96200, 96450, 96600, 96350, 96550, 96800, 97050, 96900, 96700, 96550, 96400, 96600, 96700, 96580, 96500],
    },
)


def list_markets():
    return {
        'protocol': 'Litesight LitVM Crypto & Commodity Perp DEX',
        'collateral_asset': 'zkLTC (Native LitVM Gas & Margin)',
        'contract_file': 'contracts/src/SilverCopperPerpEngine.sol',
        'engine_contract': PERP_ENGINE_ADDRESS,
        'markets': list(MARKETS),
    }


def simulate_position(
    *,
    symbol='XAG-USD',
    side='LONG',
    collateral_ltc_str='10',
    leverage_x=5,
    ltc_usd_price='42.50',
):
    mkt = next((m for m in MARKETS if m['symbol'] == symbol.upper()), None)
    if mkt is None:
        raise ValueError(f'Unknown market symbol: {symbol}')
    side_up = str(side or '').strip().upper()
    if side_up not in ('LONG', 'SHORT'):
        raise ValueError('side must be LONG or SHORT')

    try:
        col_ltc = Decimal(str(collateral_ltc_str).strip())
        ltc_px = Decimal(str(ltc_usd_price).strip())
        lev = int(leverage_x)
    except (InvalidOperation, ValueError) as exc:
        raise ValueError('Invalid collateral or leverage') from exc

    if not col_ltc.is_finite() or col_ltc < Decimal('0.1') or col_ltc > Decimal('100000'):
        raise ValueError('Collateral must be between 0.1 and 100,000 zkLTC')
    if not 1 <= lev <= mkt['max_leverage']:
        raise ValueError(f'Leverage for {mkt["symbol"]} must be 1x..{mkt["max_leverage"]}x')

    entry_px = Decimal(mkt['mark_price_usd'])
    fee_bps = Decimal(mkt['taker_fee_bps'])
    maint_bps = Decimal(mkt['maint_margin_bps'])

    gross_notional_ltc = col_ltc * Decimal(lev)
    fee_ltc = (gross_notional_ltc * fee_bps / Decimal(10_000)).quantize(Decimal('0.000001'), rounding=ROUND_DOWN)
    net_col_ltc = col_ltc - fee_ltc
    net_notional_ltc = net_col_ltc * Decimal(lev)
    notional_usd = (net_notional_ltc * ltc_px).quantize(Decimal('0.01'), rounding=ROUND_DOWN)

    # Liquidation move fraction = (1 / lev) - (maint_bps / 10000)
    buffer_frac = (Decimal(1) / Decimal(lev)) - (maint_bps / Decimal(10_000))
    is_long = side_up == 'LONG'
    if is_long:
        liq_px = max(Decimal('0.01'), (entry_px * (Decimal(1) - buffer_frac)).quantize(Decimal('0.01'), rounding=ROUND_DOWN))
        pnl_up10_ltc = (net_notional_ltc * Decimal('0.10')).quantize(Decimal('0.0001'), rounding=ROUND_DOWN)
        pnl_dn10_ltc = -pnl_up10_ltc
    else:
        liq_px = (entry_px * (Decimal(1) + buffer_frac)).quantize(Decimal('0.01'), rounding=ROUND_DOWN)
        pnl_dn10_ltc = (net_notional_ltc * Decimal('0.10')).quantize(Decimal('0.0001'), rounding=ROUND_DOWN)
        pnl_up10_ltc = -pnl_dn10_ltc

    value_wei = int((col_ltc * (Decimal(10) ** 18)).to_integral_value(rounding=ROUND_DOWN))
    w_market = f"{mkt['market_id']:064x}"
    w_long = f'{int(is_long):064x}'
    w_lev = f'{lev:064x}'
    calldata = f'0x{OPEN_POSITION_SELECTOR}{w_market}{w_long}{w_lev}'

    return {
        'mode': 'NON_CUSTODIAL_PERP_ORDER_PREVIEW',
        'signing': False,
        'broadcast': False,
        'market': mkt,
        'order': {
            'side': side_up,
            'collateral_zkltc': str(col_ltc),
            'net_collateral_zkltc': str(net_col_ltc.quantize(Decimal('0.000001'), rounding=ROUND_DOWN)),
            'leverage_x': lev,
            'entry_price_usd': str(entry_px),
            'liquidation_price_usd': str(liq_px),
            'notional_zkltc': str(net_notional_ltc.quantize(Decimal('0.0001'), rounding=ROUND_DOWN)),
            'notional_usd': str(notional_usd),
            'open_fee_zkltc': str(fee_ltc),
        },
        'scenarios': {
            'price_up_10pct_pnl_zkltc': str(pnl_up10_ltc),
            'price_up_10pct_pnl_usd': str((pnl_up10_ltc * ltc_px).quantize(Decimal('0.01'), rounding=ROUND_DOWN)),
            'price_down_10pct_pnl_zkltc': str(pnl_dn10_ltc),
            'price_down_10pct_pnl_usd': str((pnl_dn10_ltc * ltc_px).quantize(Decimal('0.01'), rounding=ROUND_DOWN)),
        },
        'evm_tx_preview': {
            'to': PERP_ENGINE_ADDRESS,
            'function': 'openPosition(uint8 marketId, bool isLong, uint16 leverageX)',
            'value_wei_hex': hex(value_wei),
            'calldata': calldata,
        },
    }
