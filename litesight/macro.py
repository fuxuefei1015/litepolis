"""Litecoin 2027 Halving #4 mathematics, supply issuance engine, and Institutional / L2 ecosystem intelligence."""
import datetime

from .config import (
    HALVING_INTERVAL,
    INITIAL_SUBSIDY_LITS,
    LITS_PER_LTC,
    MAX_LITS,
    MAX_SUPPLY_LTC,
    NEXT_HALVING_HEIGHT,
    TARGET_BLOCK_SECONDS,
    format_ltc,
)

BLOCKS_PER_DAY = 86_400 // TARGET_BLOCK_SECONDS  # 576 blocks/day
BLOCKS_PER_YEAR = int(365.25 * BLOCKS_PER_DAY)   # 210,384 blocks/year


def block_subsidy_lits(height):
    """Exact Litecoin consensus block subsidy in litoshis at a given height."""
    if height < 0:
        raise ValueError('height must be non-negative')
    halvings = height // HALVING_INTERVAL
    if halvings >= 64:
        return 0
    return INITIAL_SUBSIDY_LITS >> halvings


def cumulative_issued_lits(height):
    """Exact cumulative mined LTC subsidy from block 1 through `height` (inclusive)."""
    if height <= 0:
        return 0
    remaining = height
    epoch = 0
    total = 0
    while remaining > 0 and epoch < 64:
        count = min(remaining, HALVING_INTERVAL)
        # Genesis block subsidy is unspendable; epoch 0 has 839,999 spendable blocks + block 840,000 starts epoch 1.
        if epoch == 0:
            # Blocks 1..min(height, 839999) earn 50 LTC
            c0 = min(height, HALVING_INTERVAL - 1)
            total += c0 * (INITIAL_SUBSIDY_LITS >> 0)
            remaining = height - (HALVING_INTERVAL - 1)
            epoch = 1
            continue
        subsidy = INITIAL_SUBSIDY_LITS >> epoch
        total += count * subsidy
        remaining -= count
        epoch += 1
    return min(total, MAX_LITS)


def halving_metrics(current_height, current_block_time=None):
    """Compute real-time Halving #4 countdown, issuance curve, and annual inflation."""
    now_ts = int(current_block_time or datetime.datetime.now(datetime.timezone.utc).timestamp())
    epoch = current_height // HALVING_INTERVAL
    target_height = ((epoch + 1) * HALVING_INTERVAL) if current_height >= NEXT_HALVING_HEIGHT else NEXT_HALVING_HEIGHT
    blocks_remaining = max(0, target_height - current_height)
    seconds_remaining = blocks_remaining * TARGET_BLOCK_SECONDS
    est_dt = datetime.datetime.fromtimestamp(now_ts + seconds_remaining, tz=datetime.timezone.utc)

    cur_sub = block_subsidy_lits(current_height)
    next_sub = block_subsidy_lits(target_height)
    issued = cumulative_issued_lits(current_height)

    annual_now = cur_sub * BLOCKS_PER_YEAR
    annual_next = next_sub * BLOCKS_PER_YEAR
    inflation_now_pct = round((annual_now / issued) * 100, 3) if issued > 0 else 0.0
    projected_supply_at_halving = cumulative_issued_lits(target_height)
    inflation_post_pct = round((annual_next / projected_supply_at_halving) * 100, 3) if projected_supply_at_halving > 0 else 0.0

    epoch_start = epoch * HALVING_INTERVAL
    progress_pct = round(((current_height - epoch_start) / HALVING_INTERVAL) * 100, 2)

    schedule = [
        {'epoch': 0, 'height_range': '1 – 839,999', 'year': '2011', 'subsidy_ltc': '50'},
        {'epoch': 1, 'height_range': '840,000 – 1,679,999', 'year': '2015', 'subsidy_ltc': '25'},
        {'epoch': 2, 'height_range': '1,680,000 – 2,519,999', 'year': '2019', 'subsidy_ltc': '12.5'},
        {'epoch': 3, 'height_range': '2,520,000 – 3,359,999', 'year': '2023', 'subsidy_ltc': '6.25'},
        {'epoch': 4, 'height_range': '3,360,000 – 4,199,999', 'year': '2027 (Upcoming)', 'subsidy_ltc': '3.125'},
        {'epoch': 5, 'height_range': '4,200,000 – 5,039,999', 'year': '2031', 'subsidy_ltc': '1.5625'},
    ]

    return {
        'current_height': current_height,
        'current_epoch': epoch,
        'target_halving_number': 4 if target_height == NEXT_HALVING_HEIGHT else epoch + 1,
        'target_halving_height': target_height,
        'blocks_remaining': blocks_remaining,
        'days_remaining': round(seconds_remaining / 86_400, 1),
        'estimated_halving_utc': est_dt.strftime('%Y-%m-%d %H:%M UTC'),
        'epoch_progress_pct': min(100.0, max(0.0, progress_pct)),
        'current_subsidy_ltc': format_ltc(cur_sub),
        'post_halving_subsidy_ltc': format_ltc(next_sub),
        'daily_issuance_now_ltc': format_ltc(cur_sub * BLOCKS_PER_DAY),
        'daily_issuance_post_ltc': format_ltc(next_sub * BLOCKS_PER_DAY),
        'circulating_supply_ltc': format_ltc(issued),
        'circulating_pct_of_max': round((issued / MAX_LITS) * 100, 2),
        'max_supply_ltc': str(MAX_SUPPLY_LTC),
        'annual_inflation_now_pct': inflation_now_pct,
        'annual_inflation_post_pct': inflation_post_pct,
        'schedule': schedule,
    }


def ecosystem_intelligence(*, include_live=True):
    """Curated institutional ETF, public treasury, and L2/cross-chain ecosystem directory
    enriched with live Wall Street market quotes (Yahoo Finance, 5m TTL cache).
    """
    live_q = {}
    quote_source = 'curated_reference_snapshot'
    quote_updated_at = None
    if include_live:
        try:
            from . import live_feeds
            qf = live_feeds.fetch_institutional_quotes()
            if qf.get('live') and qf.get('quotes'):
                live_q = qf['quotes']
                quote_source = qf.get('source') or 'Yahoo Finance'
                quote_updated_at = qf.get('updated_at')
        except Exception:
            pass

    def _with_quote(item, symbol=None):
        out = dict(item)
        if symbol:
            out['quote_symbol'] = symbol
            if symbol in live_q:
                out['live_quote'] = live_q[symbol]
        return out

    return {
        'provenance': 'live_market_enriched' if live_q else 'curated_reference_snapshot',
        'quote_source': quote_source,
        'quote_updated_at': quote_updated_at,
        'updated_date': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d'),
        'institutional': [
            _with_quote({
                'id': 'canary-ltcc',
                'category': 'US Spot ETF',
                'name': 'Canary Litecoin ETF',
                'ticker': 'NASDAQ: LTCC',
                'custodians': 'Coinbase Custody & BitGo',
                'highlight_en': 'First SEC-registered US spot Litecoin ETF (launched Oct 2025)',
                'highlight_zh': '美股首个获批上市的莱特币现货 ETF（纳斯达克代码 LTCC）',
                'status': 'LIVE',
            }, 'LTCC'),
            _with_quote({
                'id': 'lite-strategy',
                'category': 'Public Treasury',
                'name': 'Lite Strategy, Inc. (fka MEI Pharma)',
                'ticker': 'NASDAQ: LITS',
                'reported_holdings_ltc': '~930,000 LTC',
                'highlight_en': '$100M corporate treasury pivot backed by Charlie Lee, GSR & ParaFi',
                'highlight_zh': '美股上市公司 1 亿美元转型莱特币财库储备，持仓近 93 万枚 LTC',
                'status': 'LIVE',
            }, 'LITS'),
            _with_quote({
                'id': 'grayscale-ltcn',
                'category': 'Institutional Trust',
                'name': 'Grayscale Litecoin Trust',
                'ticker': 'OTC: LTCN',
                'highlight_en': 'Legacy regulated institutional investment vehicle for LTC exposure',
                'highlight_zh': '灰度莱特币信托基金，传统机构合规持仓重要通道',
                'status': 'LIVE',
            }, 'LTCN'),
            _with_quote({
                'id': 'luxxfolio',
                'category': 'Public Miner & Treasury',
                'name': 'Luxxfolio Holdings Inc.',
                'ticker': 'CSE: LUXX / OTC: LUXXF',
                'highlight_en': 'Publicly listed Litecoin infrastructure & corporate reserve holder',
                'highlight_zh': '加拿大上市莱特币矿企与长期财库持有机构',
                'status': 'LIVE',
            }, 'LUXXF'),
            {
                'id': 'canton-cltc',
                'category': 'Institutional RWA Network',
                'name': 'Canton Network cLTC (Greywick Digital)',
                'ticker': 'Canton: cLTC',
                'highlight_en': '1:1 reserve-backed institutional LTC for 24/7 repo & collateral settlement',
                'highlight_zh': '华尔街机构隐私网络 Canton 上线的 1:1 储备莱特币，支持全天候机构抵押与回购',
                'status': 'LIVE',
            },
            {
                'id': 'toto-cutt',
                'category': 'Physical Commodity RWA',
                'name': 'Toto Finance × Litecoin Foundation (CuTT)',
                'ticker': 'LitVM: CuTT',
                'highlight_en': 'Tokenized COMEX Grade-1 physical copper cathodes on LitVM with miner hedging program',
                'highlight_zh': '基金会官宣联手 Toto Finance 发行的美国仓库实物阴极铜代币，支持矿工收益对冲套保',
                'status': 'PILOT_2027Q1',
            },
        ],
        'layer2_and_crosschain': [
            {
                'id': 'litvm',
                'name': 'LitVM (Litecoin Virtual Machine)',
                'architecture': 'Arbitrum Orbit + Succinct SP1 zkVM + Zeeve RPC + Charms',
                'native_gas': 'zkLTC',
                'highlight_en': 'Official EVM+ZK Layer-2 (LiteForge on Zeeve, invested in Lithium lending, Tesseract Accelerator)',
                'highlight_zh': '基金会官方背书的智能合约二层（已完成 Zeeve 节点升级、投资原生借贷 Lithium，即将主网上线）',
                'status': 'MAINNET_IMMINENT',
            },
            {
                'id': 'coinbase-cbltc',
                'name': 'Coinbase Wrapped LTC (cbLTC)',
                'architecture': 'Base L2 (1:1 Coinbase Custody)',
                'reported_supply': '~71,000 cbLTC',
                'highlight_en': '1:1 wrapped LTC bringing Litecoin liquidity to Base DeFi & lending pools',
                'highlight_zh': 'Coinbase 官方在 Base 链发行的 1:1 锚定资产，打通主流 EVM DeFi 借贷与流动性',
                'status': 'LIVE',
            },
            {
                'id': 'charms-protocol',
                'name': 'Charms Protocol',
                'architecture': 'Client-Side Validated ZK Programmable UTXOs',
                'highlight_en': 'Trustless beaming of LTC & UTXO assets across Litecoin, LitVM & Bitcoin without multisig bridges',
                'highlight_zh': '客户端验证与零知识证明的可编程 UTXO 协议，支持一层资产无托管跨链映射',
                'status': 'ECOSYSTEM',
            },
        ],
        'wallets': [
            {
                'name': 'Nexus Wallet',
                'focus_en': 'Official Litecoin Foundation mobile wallet with native MWEB & Flexa retail payments',
                'focus_zh': '莱特币基金会官方移动钱包，原生支持 MWEB 隐私转账与线下扫码支付',
            },
            {
                'name': 'Cake Wallet',
                'focus_en': 'Open-source self-custody multi-coin wallet with full MWEB support',
                'focus_zh': '老牌开源多币种隐私自托管钱包，完整支持 MWEB',
            },
            {
                'name': 'Litescribe Wallet',
                'focus_en': 'Browser extension wallet for Litecoin Ordinals, LTC-20, Runes & SNS names',
                'focus_zh': '专注于铭文、LTC-20、Runes 与链上域名的浏览器插件钱包',
            },
        ],
    }
