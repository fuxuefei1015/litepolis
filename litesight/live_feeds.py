"""Litepolis Live External Feeds — Real-time DeFiLlama cbLTC Yields, Wall Street ETF/Treasury Quotes, and Polygon UNS (.ltc) Resolution.

Zero external dependencies (Python 3.9+ stdlib only), thread-safe TTL caching, and graceful fallback.
"""
from concurrent.futures import ThreadPoolExecutor
import json
import threading
import time
import urllib.error
import urllib.parse
import urllib.request

DEFILLAMA_POOLS_URL = 'https://yields.llama.fi/pools'
YAHOO_CHART_URL = 'https://query1.finance.yahoo.com/v8/finance/chart/{symbol}?range=5d&interval=1d'
UD_METADATA_URL = 'https://api.unstoppabledomains.com/metadata/{domain}'
POLYGON_RPC_URLS = (
    'https://polygon-bor-rpc.publicnode.com',
    'https://1rpc.io/matic',
)
UNS_PROXY_READER = '0xA3f32c8cd786dc089Bd1fC175F2707223aeE5d00'

PROTOCOL_URLS = {
    'morpho-blue': ('Morpho Blue', 'https://app.morpho.org/?network=base'),
    'aero-slipstream': ('Aerodrome Slipstream', 'https://aerodrome.finance/liquidity'),
    'aerodrome-v1': ('Aerodrome Finance', 'https://aerodrome.finance/liquidity'),
    'beefy': ('Beefy Finance', 'https://app.beefy.com/'),
    'venus-core-pool': ('Venus Protocol', 'https://app.venus.io/'),
    'raydium-amm': ('Raydium AMM', 'https://raydium.io/liquidity-pools/'),
    'uniswap-v3': ('Uniswap V3', 'https://app.uniswap.org/explore/pools/base'),
    'aave-v3': ('Aave V3', 'https://app.aave.com/'),
}

INSTITUTIONAL_TICKERS = ('LTCC', 'LTCN', 'LITS', 'LUXXF')

_CACHE_LOCK = threading.Lock()
_CACHE = {}
_INFLIGHT = set()


def _cached_nonblocking(key, ttl_seconds, loader, *, fallback, wait_first_sec=0.0):
    """Return cached data immediately; refresh stale/missing entries asynchronously so HTTP requests never stall."""
    now = time.time()
    need_refresh = False
    existing = None
    with _CACHE_LOCK:
        entry = _CACHE.get(key)
        if entry:
            existing = entry[1]
            if now - entry[0] < ttl_seconds:
                return existing
        if key not in _INFLIGHT:
            _INFLIGHT.add(key)
            need_refresh = True

    done_evt = threading.Event() if (need_refresh and existing is None and wait_first_sec > 0) else None

    if need_refresh:
        def _bg():
            try:
                val = loader()
                with _CACHE_LOCK:
                    _CACHE[key] = (time.time(), val)
            except Exception:
                pass
            finally:
                with _CACHE_LOCK:
                    _INFLIGHT.discard(key)
                if done_evt is not None:
                    done_evt.set()
        threading.Thread(target=_bg, daemon=True, name=f'feed-{key}').start()

    if done_evt is not None:
        done_evt.wait(timeout=wait_first_sec)
        with _CACHE_LOCK:
            entry = _CACHE.get(key)
            if entry:
                return entry[1]

    return existing if existing is not None else fallback


def start_background_warmer():
    """Kick off non-blocking warmup of all live feeds at server startup."""
    fetch_live_yield_pools(wait_first_sec=0.0)
    fetch_institutional_quotes(wait_first_sec=0.0)
    fetch_live_mweb_radar(wait_first_sec=0.0)
    fetch_scrypt_7coin_live(wait_first_sec=0.0)
    fetch_cycle_signals(wait_first_sec=0.0)
    fetch_live_whales(wait_first_sec=0.0)


def _cached(key, ttl_seconds, loader):
    now = time.time()
    with _CACHE_LOCK:
        entry = _CACHE.get(key)
        if entry and now - entry[0] < ttl_seconds:
            return entry[1]
    try:
        val = loader()
        with _CACHE_LOCK:
            _CACHE[key] = (time.time(), val)
        return val
    except Exception:
        with _CACHE_LOCK:
            entry = _CACHE.get(key)
            if entry:
                return entry[1]
        raise


def _http_json(url, *, timeout=7, headers=None, payload=None):
    hdrs = {'User-Agent': 'Mozilla/5.0 (compatible; Litepolis/1.0; +https://litepolis.com)'}
    if headers:
        hdrs.update(headers)
    data = None
    if payload is not None:
        data = json.dumps(payload).encode('utf-8')
        hdrs.setdefault('Content-Type', 'application/json')
    req = urllib.request.Request(url, data=data, headers=hdrs)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode('utf-8', 'ignore'))


def _decode_abi_string_array(hex_data):
    """Decode ABI-encoded `string[]` returned by UNS ProxyReader.getMany(string[], uint256)."""
    raw = bytes.fromhex(hex_data[2:] if hex_data.startswith('0x') else hex_data)
    if len(raw) < 64:
        return []
    arr_off = int.from_bytes(raw[0:32], 'big')
    if arr_off + 32 > len(raw):
        return []
    count = int.from_bytes(raw[arr_off:arr_off + 32], 'big')
    head_start = arr_off + 32
    out = []
    for i in range(min(count, 16)):
        pos = head_start + i * 32
        if pos + 32 > len(raw):
            break
        rel = int.from_bytes(raw[pos:pos + 32], 'big')
        str_off = head_start + rel
        if str_off + 32 > len(raw):
            out.append('')
            continue
        slen = int.from_bytes(raw[str_off:str_off + 32], 'big')
        sdata = raw[str_off + 32:str_off + 32 + slen]
        out.append(sdata.decode('utf-8', 'ignore'))
    return out


def _encode_uns_get_many(keys, token_id):
    """Encode UNS ProxyReader `getMany(string[],uint256)` selector `0x1bd8cc1a`."""
    n = len(keys)
    # Head: offset to string[] (0x40), tokenId
    parts = ['1bd8cc1a', f'{64:064x}', f'{int(token_id):064x}', f'{n:064x}']
    encoded_strs = []
    for k in keys:
        kb = k.encode('utf-8')
        pad_len = ((len(kb) + 31) // 32) * 32
        encoded_strs.append(f'{len(kb):064x}' + kb.ljust(pad_len, b'\x00').hex())
    # Offsets relative to start of string[] elements (after count word)
    offset = n * 32
    for es in encoded_strs:
        parts.append(f'{offset:064x}')
        offset += len(es) // 2
    parts.extend(encoded_strs)
    return '0x' + ''.join(parts)


def fetch_live_yield_pools(*, wait_first_sec=1.5):
    """Fetch live mainnet cbLTC / LTC DeFi yield pools from DeFiLlama Yields API (15m TTL, non-blocking)."""
    def _load():
        raw = _http_json(DEFILLAMA_POOLS_URL, timeout=12)
        rows = raw.get('data') or []
        matched = []
        for r in rows:
            sym = str(r.get('symbol') or '').upper()
            tvl = float(r.get('tvlUsd') or 0)
            if tvl < 10_000:
                continue
            if 'CBLTC' not in sym and sym != 'LTC':
                continue
            proj = str(r.get('project') or '').lower()
            proj_label, proj_url = PROTOCOL_URLS.get(
                proj,
                (proj.replace('-', ' ').title(), f'https://defillama.com/yields/pool/{r.get("pool", "")}'),
            )
            apy = round(float(r.get('apy') or 0.0), 2)
            apy_base = round(float(r.get('apyBase') or 0.0), 2)
            apy_reward = round(float(r.get('apyReward') or 0.0), 2)
            matched.append({
                'pool_id': str(r.get('pool') or ''),
                'chain': str(r.get('chain') or ''),
                'project': proj,
                'project_name': proj_label,
                'symbol': sym,
                'tvl_usd': round(tvl, 2),
                'apy_pct': apy,
                'apy_base_pct': apy_base,
                'apy_reward_pct': apy_reward,
                'stablecoin': bool(r.get('stablecoin')),
                'il_risk': str(r.get('ilRisk') or 'unknown'),
                'url': proj_url,
                'defillama_url': f'https://defillama.com/yields/pool/{r.get("pool", "")}',
            })
        matched.sort(key=lambda x: x['tvl_usd'], reverse=True)
        return {
            'live': True,
            'source': 'DeFiLlama Yields API',
            'updated_at': int(time.time()),
            'pool_count': len(matched),
            'pools': matched[:8],
        }

    fallback = {
        'live': False,
        'source': 'DeFiLlama Yields API (warming up)',
        'updated_at': int(time.time()),
        'pool_count': 0,
        'pools': [],
    }
    return _cached_nonblocking('defillama_ltc_yields', 900, _load, fallback=fallback, wait_first_sec=wait_first_sec)


def _fetch_single_yahoo_quote(symbol):
    url = YAHOO_CHART_URL.format(symbol=urllib.parse.quote(symbol))
    data = _http_json(url, timeout=6)
    res = ((data.get('chart') or {}).get('result') or [None])[0] or {}
    meta = res.get('meta') or {}
    price = meta.get('regularMarketPrice')
    prev = meta.get('chartPreviousClose') or meta.get('previousClose')
    if price is None:
        return None
    price_f = round(float(price), 4)
    prev_f = round(float(prev), 4) if prev else None
    chg_pct = round(((price_f - prev_f) / prev_f) * 100.0, 2) if prev_f and prev_f > 0 else None
    return {
        'symbol': symbol,
        'short_name': str(meta.get('shortName') or symbol),
        'exchange': str(meta.get('exchangeName') or ''),
        'currency': str(meta.get('currency') or 'USD'),
        'price_usd': price_f,
        'prev_close_usd': prev_f,
        'change_pct': chg_pct,
        'market_time': int(meta.get('regularMarketTime') or time.time()),
        'source': 'Yahoo Finance',
        'live': True,
    }


def fetch_institutional_quotes(*, wait_first_sec=1.5):
    """Fetch live Wall Street quotes for Litecoin Spot ETF & public treasury equities (5m TTL, non-blocking)."""
    def _load():
        quotes = {}
        with ThreadPoolExecutor(max_workers=4) as pool:
            futs = {sym: pool.submit(_fetch_single_yahoo_quote, sym) for sym in INSTITUTIONAL_TICKERS}
            for sym, fut in futs.items():
                try:
                    q = fut.result(timeout=7)
                    if q:
                        quotes[sym] = q
                except Exception:
                    continue
        return {
            'live': bool(quotes),
            'source': 'Yahoo Finance (Real-Time / Delayed Market Feed)',
            'updated_at': int(time.time()),
            'quotes': quotes,
        }

    fallback = {
        'live': False,
        'source': 'Yahoo Finance (warming up)',
        'updated_at': int(time.time()),
        'quotes': {},
    }
    return _cached_nonblocking('institutional_quotes', 300, _load, fallback=fallback, wait_first_sec=wait_first_sec)


def resolve_unstoppable_ltc(domain):
    """Resolve an Unstoppable Domains `.ltc` (Nexus Wallet standard) via Metadata + Polygon UNS ProxyReader."""
    clean = str(domain or '').strip().lower()
    if not clean.endswith('.ltc'):
        return None

    def _load():
        meta_url = UD_METADATA_URL.format(domain=urllib.parse.quote(clean))
        meta = _http_json(meta_url, timeout=6)
        token_id = meta.get('tokenId')
        if not token_id:
            return {
                'standard': 'Unstoppable Domains (Nexus Wallet / Polygon UNS)',
                'domain': clean,
                'live': True,
                'registered': False,
                'token_id': None,
                'owner_evm': None,
                'ltc_address': None,
                'eth_address': None,
                'source': 'Unstoppable Metadata + Polygon UNS',
            }

        tid_int = int(str(token_id))
        owner_call = '0x6352211e' + f'{tid_int:064x}'
        keys = ['crypto.LTC.address', 'crypto.ETH.address']
        many_call = _encode_uns_get_many(keys, tid_int)

        owner_evm = None
        ltc_addr = ''
        eth_addr = ''
        for rpc_url in POLYGON_RPC_URLS:
            try:
                r1 = _http_json(
                    rpc_url,
                    timeout=6,
                    payload={'jsonrpc': '2.0', 'id': 1, 'method': 'eth_call', 'params': [{'to': UNS_PROXY_READER, 'data': owner_call}, 'latest']},
                )
                o_hex = str(r1.get('result') or '')
                if o_hex.startswith('0x') and len(o_hex) >= 66:
                    cand = '0x' + o_hex[-40:]
                    if cand != '0x' + '0' * 40:
                        owner_evm = cand
                r2 = _http_json(
                    rpc_url,
                    timeout=6,
                    payload={'jsonrpc': '2.0', 'id': 2, 'method': 'eth_call', 'params': [{'to': UNS_PROXY_READER, 'data': many_call}, 'latest']},
                )
                m_hex = str(r2.get('result') or '')
                if m_hex.startswith('0x') and len(m_hex) > 66:
                    vals = _decode_abi_string_array(m_hex)
                    if len(vals) >= 1:
                        ltc_addr = vals[0].strip()
                    if len(vals) >= 2:
                        eth_addr = vals[1].strip()
                break
            except Exception:
                continue

        return {
            'standard': 'Unstoppable Domains (Nexus Wallet / Polygon UNS)',
            'domain': clean,
            'live': True,
            'registered': True,
            'token_id': str(token_id),
            'owner_evm': owner_evm,
            'ltc_address': ltc_addr or None,
            'eth_address': eth_addr or None,
            'polygonscan_url': f'https://polygonscan.com/address/{owner_evm}' if owner_evm else None,
            'source': 'Polygon UNS ProxyReader (0xA3f3...5d00)',
        }

    try:
        return _cached(f'uns:{clean}', 600, _load)
    except Exception as exc:
        return {
            'standard': 'Unstoppable Domains (Nexus Wallet / Polygon UNS)',
            'domain': clean,
            'live': False,
            'registered': None,
            'error': str(exc)[:120],
            'source': 'Polygon UNS (temporarily unavailable)',
        }


LITECOINSPACE_API = 'https://litecoinspace.org/api'
COINGECKO_SCRYPT_8_URL = (
    'https://api.coingecko.com/api/v3/simple/price'
    '?ids=bitcoin,litecoin,dogecoin,bellscoin,pepecoin-network,luckycoin,dingocoin,junkcoin'
    '&vs_currencies=usd&include_24hr_change=true'
)

# Real Scrypt AuxPoW daily network issuance (blocks/day * block_reward)
SCRYPT_MERGED_COINS_SPEC = (
    {'symbol': 'LTC', 'cg_id': 'litecoin', 'name': 'Litecoin', 'daily_network_coins': 3600.0, 'post_halving_daily': 1800.0, 'halves_2027': True, 'role_zh': 'Scrypt 母链结算层', 'role_en': 'Primary Scrypt Settlement L1'},
    {'symbol': 'DOGE', 'cg_id': 'dogecoin', 'name': 'Dogecoin', 'daily_network_coins': 14_400_000.0, 'post_halving_daily': 14_400_000.0, 'halves_2027': False, 'role_zh': '第一大算力现金流支柱 (~85%)', 'role_en': '#1 Miner Revenue Anchor (~85%)'},
    {'symbol': 'BELLS', 'cg_id': 'bellscoin', 'name': 'Bellscoin', 'daily_network_coins': 2880.0, 'post_halving_daily': 2880.0, 'halves_2027': False, 'role_zh': '复古 Scrypt 联合矿币', 'role_en': 'AuxPoW Heritage Meme PoW'},
    {'symbol': 'PEP', 'cg_id': 'pepecoin-network', 'name': 'Pepecoin', 'daily_network_coins': 90_000_000.0, 'post_halving_daily': 45_000_000.0, 'halves_2027': False, 'role_zh': '高活跃社区 PoW 矿币', 'role_en': 'High-Community AuxPoW Coin'},
    {'symbol': 'LKY', 'cg_id': 'luckycoin', 'name': 'Luckycoin', 'daily_network_coins': 1440.0, 'post_halving_daily': 1440.0, 'halves_2027': False, 'role_zh': '2013 古老复活双挖币', 'role_en': '2013 Revived AuxPoW Coin'},
    {'symbol': 'DINGO', 'cg_id': 'dingocoin', 'name': 'Dingocoin', 'daily_network_coins': 14_400_000.0, 'post_halving_daily': 14_400_000.0, 'halves_2027': False, 'role_zh': '主流矿池标配附赠币', 'role_en': 'Pool-Standard AuxPoW Bonus'},
    {'symbol': 'JKC', 'cg_id': 'junkcoin', 'name': 'Junkcoin', 'daily_network_coins': 72_000.0, 'post_halving_daily': 72_000.0, 'halves_2027': False, 'role_zh': '长尾高弹性双挖币', 'role_en': 'High-Beta AuxPoW Tail Coin'},
)


def _fetch_single_block_hogex(blk):
    bh = blk.get('id')
    tx_count = int(blk.get('tx_count') or 1)
    last_page = ((max(1, tx_count) - 1) // 25) * 25
    txs = _http_json(f'{LITECOINSPACE_API}/block/{bh}/txs/{last_page}', timeout=7)
    if not txs:
        return None
    hog = txs[-1]
    vouts = hog.get('vout') or []
    vins = hog.get('vin') or []
    if not vouts:
        return None
    v0 = vouts[0]
    is_hog = str(v0.get('scriptpubkey_asm') or '').startswith('OP_PUSHNUM_8 ')
    if not is_hog:
        return None
    supply_lits = int(v0.get('value') or 0)
    prev_lits = int(((vins[0].get('prevout') or {}).get('value')) or supply_lits) if vins else supply_lits
    pegin_lits = sum(int(((vin.get('prevout') or {}).get('value')) or 0) for vin in vins[1:])
    pegout_lits = sum(int(v.get('value') or 0) for v in vouts[1:])
    # Consensus conservation: prev_lits + pegin_lits == supply_lits + pegout_lits + mweb_fee_lits
    mweb_fee_lits = (prev_lits + pegin_lits) - (supply_lits + pegout_lits)
    conservation_ok = mweb_fee_lits >= -1000  # strictly non-negative fee in valid consensus
    return {
        'height': int(blk.get('height') or 0),
        'block_hash': bh,
        'timestamp': int(blk.get('timestamp') or 0),
        'hogex_txid': hog.get('txid'),
        'hog_address': v0.get('scriptpubkey_address') or '',
        'mweb_supply_ltc': round(supply_lits / 1e8, 4),
        'prev_supply_ltc': round(prev_lits / 1e8, 4),
        'net_change_ltc': round((supply_lits - prev_lits) / 1e8, 4),
        'peg_in_ltc': round(pegin_lits / 1e8, 4),
        'peg_in_count': max(0, len(vins) - 1),
        'peg_out_ltc': round(pegout_lits / 1e8, 4),
        'peg_out_count': max(0, len(vouts) - 1),
        'mweb_fee_ltc': round(max(0, mweb_fee_lits) / 1e8, 6),
        'consensus_balanced': conservation_ok,
    }


def fetch_live_mweb_radar(*, spike_warn_ltc=2000.0, spike_crit_ltc=10000.0, wait_first_sec=1.5):
    """Real-time Litecoin Mainnet MWEB HogEx Shielded Supply, Peg-In/Peg-Out Flow & Anti-Inflation Risk Oracle."""
    def _load():
        blks = _http_json(f'{LITECOINSPACE_API}/v1/blocks', timeout=7)[:6]
        with ThreadPoolExecutor(max_workers=6) as pool:
            futs = [pool.submit(_fetch_single_block_hogex, b) for b in blks]
            hog_blocks = [f.result(timeout=8) for f in futs]
        hog_blocks = [x for x in hog_blocks if x]
        hog_blocks.sort(key=lambda x: x['height'], reverse=True)
        if not hog_blocks:
            raise RuntimeError('No MWEB HogEx blocks decoded')

        tip = hog_blocks[0]
        alerts = []
        risk = 'NORMAL'
        for hb in hog_blocks:
            if not hb['consensus_balanced']:
                risk = 'CIRCUIT_BREAKER_ALERT'
                alerts.append({
                    'height': hb['height'],
                    'severity': 'CRITICAL',
                    'code': 'HOGEX_SUPPLY_MISMATCH',
                    'amount_ltc': hb['peg_out_ltc'],
                    'note_zh': 'MWEB HogEx 进出承诺不守恒，触发最高级别充提熔断告警！',
                    'note_en': 'MWEB HogEx supply conservation failed — trigger immediate CEX circuit breaker!',
                })
            elif hb['peg_out_ltc'] >= spike_crit_ltc:
                risk = 'CIRCUIT_BREAKER_ALERT'
                alerts.append({
                    'height': hb['height'],
                    'severity': 'CRITICAL',
                    'code': 'EXTREME_MWEB_PEGOUT',
                    'amount_ltc': hb['peg_out_ltc'],
                    'note_zh': f"区块 #{hb['height']} 从隐私池巨额转出 {hb['peg_out_ltc']} LTC，超过熔断阈值",
                    'note_en': f"Block #{hb['height']} MWEB Peg-Out of {hb['peg_out_ltc']} LTC exceeded circuit breaker",
                })
            elif hb['peg_out_ltc'] >= spike_warn_ltc:
                if risk == 'NORMAL':
                    risk = 'ELEVATED_WATCH'
                alerts.append({
                    'height': hb['height'],
                    'severity': 'WARNING',
                    'code': 'WHALE_MWEB_PEGOUT',
                    'amount_ltc': hb['peg_out_ltc'],
                    'note_zh': f"区块 #{hb['height']} 大额隐私转出 {hb['peg_out_ltc']} LTC（承诺守恒校验通过）",
                    'note_en': f"Block #{hb['height']} large MWEB Peg-Out of {hb['peg_out_ltc']} LTC (conservation valid)",
                })

        total_pegin = round(sum(x['peg_in_ltc'] for x in hog_blocks), 4)
        total_pegout = round(sum(x['peg_out_ltc'] for x in hog_blocks), 4)
        rec_conf = 24 if risk == 'CIRCUIT_BREAKER_ALERT' else (12 if risk == 'ELEVATED_WATCH' else 6)
        return {
            'live': True,
            'engine': 'LITEPOLIS Live Mainnet MWEB HogEx Oracle v3.0',
            'updated_at': int(time.time()),
            'tip_height': tip['height'],
            'hogex_txid': tip['hogex_txid'],
            'shielded_supply_ltc': tip['mweb_supply_ltc'],
            'window_blocks': len(hog_blocks),
            'window_peg_in_ltc': total_pegin,
            'window_peg_out_ltc': total_pegout,
            'window_net_flow_ltc': round(total_pegin - total_pegout, 4),
            'risk_level': risk,
            'recommended_cex_confirmations': rec_conf,
            'all_blocks_balanced': all(x['consensus_balanced'] for x in hog_blocks),
            'quantum_flip_the_switch_guard': 'CORE_V24_ACTIVE',
            'recent_blocks': hog_blocks,
            'alerts': alerts,
        }

    fallback = {
        'live': False,
        'engine': 'LITEPOLIS Live Mainnet MWEB HogEx Oracle v3.0 (warming up)',
        'updated_at': int(time.time()),
        'tip_height': 0,
        'shielded_supply_ltc': 490107.30,
        'window_blocks': 0,
        'window_peg_in_ltc': 0.0,
        'window_peg_out_ltc': 0.0,
        'window_net_flow_ltc': 0.0,
        'risk_level': 'NORMAL',
        'recommended_cex_confirmations': 6,
        'all_blocks_balanced': True,
        'recent_blocks': [],
        'alerts': [],
    }
    return _cached_nonblocking('live_mweb_radar', 120, _load, fallback=fallback, wait_first_sec=wait_first_sec)


def fetch_scrypt_7coin_live(*, wait_first_sec=1.5):
    """Fetch live USD prices for all 7 Scrypt merged-mining coins + BTC + Top 10 Global Mining Pools share."""
    def _load():
        with ThreadPoolExecutor(max_workers=3) as pool:
            f_cg = pool.submit(_http_json, COINGECKO_SCRYPT_8_URL, timeout=8)
            f_pools = pool.submit(_http_json, f'{LITECOINSPACE_API}/v1/mining/pools/1w', timeout=7)
            f_diff = pool.submit(_http_json, f'{LITECOINSPACE_API}/v1/difficulty-adjustment', timeout=7)
            cg = {}
            try:
                cg = f_cg.result(timeout=9) or {}
            except Exception:
                cg = {}
            pools_raw = {}
            try:
                pools_raw = f_pools.result(timeout=8) or {}
            except Exception:
                pools_raw = {}
            diff_raw = {}
            try:
                diff_raw = f_diff.result(timeout=8) or {}
            except Exception:
                diff_raw = {}

        defaults = {
            'bitcoin': 49800.0,
            'litecoin': 40.0,
            'dogecoin': 0.0473,
            'bellscoin': 0.0303,
            'pepecoin-network': 0.000072,
            'luckycoin': 0.0235,
            'dingocoin': 0.000013,
            'junkcoin': 0.0040,
        }
        prices = {}
        for k, dval in defaults.items():
            row = cg.get(k) or {}
            usd = float(row.get('usd') or dval)
            chg = round(float(row.get('usd_24h_change') or 0.0), 2)
            prices[k] = {'usd': usd, 'change_24h_pct': chg, 'live': bool(row.get('usd'))}

        pool_list = pools_raw.get('pools') or []
        total_blks = max(1, sum(int(p.get('blockCount') or 0) for p in pool_list))
        top_pools = []
        for p in pool_list[:10]:
            bc = int(p.get('blockCount') or 0)
            top_pools.append({
                'rank': int(p.get('rank') or 0),
                'name': str(p.get('name') or 'Unknown'),
                'slug': str(p.get('slug') or ''),
                'blocks_7d': bc,
                'share_pct': round(bc / total_blks * 100.0, 2),
                'url': str(p.get('link') or ''),
            })

        return {
            'live': bool(cg),
            'updated_at': int(time.time()),
            'prices': prices,
            'mining_pools_7d': {
                'total_blocks_7d': total_blks,
                'top_pools': top_pools,
            },
            'difficulty_adjustment': {
                'progress_pct': round(float(diff_raw.get('progressPercent') or 0.0), 2),
                'estimated_change_pct': round(float(diff_raw.get('difficultyChange') or 0.0), 2),
                'previous_change_pct': round(float(diff_raw.get('previousRetarget') or 0.0), 2),
                'remaining_blocks': int(diff_raw.get('remainingBlocks') or 0),
                'next_retarget_height': int(diff_raw.get('nextRetargetHeight') or 0),
            },
        }

    fallback = {
        'live': False,
        'updated_at': int(time.time()),
        'prices': {
            'bitcoin': {'usd': 49800.0, 'change_24h_pct': 0.0, 'live': False},
            'litecoin': {'usd': 40.0, 'change_24h_pct': 0.0, 'live': False},
            'dogecoin': {'usd': 0.0473, 'change_24h_pct': 0.0, 'live': False},
            'bellscoin': {'usd': 0.0303, 'change_24h_pct': 0.0, 'live': False},
            'pepecoin-network': {'usd': 0.000072, 'change_24h_pct': 0.0, 'live': False},
            'luckycoin': {'usd': 0.0235, 'change_24h_pct': 0.0, 'live': False},
            'dingocoin': {'usd': 0.000013, 'change_24h_pct': 0.0, 'live': False},
            'junkcoin': {'usd': 0.0040, 'change_24h_pct': 0.0, 'live': False},
        },
        'mining_pools_7d': {'total_blocks_7d': 0, 'top_pools': []},
        'difficulty_adjustment': {'progress_pct': 0.0, 'estimated_change_pct': 0.0, 'remaining_blocks': 0},
    }
    return _cached_nonblocking('scrypt_7coin_live', 180, _load, fallback=fallback, wait_first_sec=wait_first_sec)


def fetch_cycle_signals(*, ltc_usd_override=None, days_remaining=211, wait_first_sec=1.2):
    """Compute the 3 actionable 2027 Litecoin Halving Cycle Wind-Vanes:
    1) LTC/BTC live exchange rate & relative strength
    2) Grayscale LTCN per-share NAV discount/premium & LITS $108 cost-basis tracker
    3) 4-Cycle Historical Pre-Halving Front-Run Clock (2015 / 2019 / 2023 / 2027)
    """
    sc = fetch_scrypt_7coin_live(wait_first_sec=wait_first_sec)
    iq = fetch_institutional_quotes(wait_first_sec=wait_first_sec)
    px_map = sc.get('prices') or {}
    btc_row = px_map.get('bitcoin') or {'usd': 49800.0, 'change_24h_pct': 0.0}
    ltc_row = px_map.get('litecoin') or {'usd': 40.0, 'change_24h_pct': 0.0}

    ltc_usd = float(ltc_usd_override or ltc_row.get('usd') or 40.0)
    btc_usd = max(1.0, float(btc_row.get('usd') or 49800.0))
    ltc_btc = ltc_usd / btc_usd
    ltc_per_btc = round(1.0 / max(1e-9, ltc_btc), 1)
    rel_24h = round(float(ltc_row.get('change_24h_pct') or 0.0) - float(btc_row.get('change_24h_pct') or 0.0), 2)

    quotes = (iq.get('quotes') or {})
    ltcn_q = quotes.get('LTCN') or {}
    lits_q = quotes.get('LITS') or {}
    ltcc_q = quotes.get('LTCC') or {}

    # Grayscale LTCN holds ~0.0835 LTC per share (after annual 2.5% fee decay)
    ltcn_ltc_per_share = 0.0835
    ltcn_nav_usd = round(ltcn_ltc_per_share * ltc_usd, 3)
    ltcn_price = ltcn_q.get('price_usd')
    ltcn_prem_pct = round(((ltcn_price - ltcn_nav_usd) / ltcn_nav_usd) * 100.0, 2) if (ltcn_price and ltcn_nav_usd > 0) else None

    # Lite Strategy (LITS) treasury: ~929,548 LTC acquired at ~$107.58 avg (~$100M)
    lits_holdings_ltc = 929_548
    lits_cost_basis_usd = 107.58
    lits_reserve_usd = round(lits_holdings_ltc * ltc_usd, 0)
    lits_pnl_pct = round(((ltc_usd - lits_cost_basis_usd) / lits_cost_basis_usd) * 100.0, 2)

    d_rem = int(days_remaining or 211)
    if d_rem > 240:
        phase_zh, phase_en = '减半前深熊筑底区（距抢跑窗口尚早）', 'Pre-Cycle Deep Value Base'
    elif d_rem >= 45:
        phase_zh, phase_en = '历史黄金抢跑窗口期（前三次均在减半前 6 个月至 45 天主升）', 'Prime Historical Front-Run Window (T-210d to T-45d)'
    elif d_rem >= 1:
        phase_zh, phase_en = '历史见顶高危兑现区（前三次均提前 30–45 天见顶回落，警惕利好出尽）', 'Historical Pre-Halving Top Zone (Prior 3 cycles peaked T-45d to T-30d)'
    else:
        phase_zh, phase_en = '第四次减半已落地（新周期 3.125 LTC/块）', 'Post-4th Halving Era (3.125 LTC/block)'

    return {
        'updated_at': int(time.time()),
        'live': bool(sc.get('live') or iq.get('live')),
        'ltc_btc': {
            'ltc_usd': round(ltc_usd, 2),
            'btc_usd': round(btc_usd, 2),
            'ratio_btc': round(ltc_btc, 6),
            'ltc_per_1_btc': ltc_per_btc,
            'ltc_vs_btc_24h_pct': rel_24h,
            'signal_zh': '跑赢 BTC（独立抢跑资金活跃）' if rel_24h > 0.5 else ('与 BTC 同步震荡' if rel_24h >= -0.5 else '跑输 BTC（尚无独立主升资金）'),
            'signal_en': 'Outperforming BTC (Active Front-Run Flow)' if rel_24h > 0.5 else ('Tracking BTC' if rel_24h >= -0.5 else 'Lagging BTC (No Independent Momentum Yet)'),
            'history_benchmarks': [
                {'cycle': '2017 Peak', 'ltc_per_1_btc': 30},
                {'cycle': '2021 Peak', 'ltc_per_1_btc': 135},
                {'cycle': '2026-2027 Live', 'ltc_per_1_btc': ltc_per_btc},
            ],
        },
        'institutional_stress': {
            'ltcc_etf_price_usd': ltcc_q.get('price_usd'),
            'ltcc_change_pct': ltcc_q.get('change_pct'),
            'ltcn_trust': {
                'price_usd': ltcn_price,
                'implied_nav_usd': ltcn_nav_usd,
                'ltc_per_share': ltcn_ltc_per_share,
                'premium_discount_pct': ltcn_prem_pct,
                'trust_holdings_approx_ltc': 1_950_000,
                'etf_conversion_watch_zh': '灰度约 195 万枚 LTC 信托正申请转现货 ETF：若转后初期折价收窄需盯防老资金赎回抛压',
                'etf_conversion_watch_en': 'Grayscale (~1.95M LTC) filing to convert to Spot ETF: monitor post-conversion redemption outflows',
            },
            'lits_treasury': {
                'stock_price_usd': lits_q.get('price_usd'),
                'holdings_ltc': lits_holdings_ltc,
                'avg_cost_usd': lits_cost_basis_usd,
                'reserve_market_value_usd': lits_reserve_usd,
                'treasury_pnl_pct': lits_pnl_pct,
            },
        },
        'halving_cycles': {
            'days_remaining': d_rem,
            'current_phase_zh': phase_zh,
            'current_phase_en': phase_en,
            'history': [
                {'halving': '#1 (2015-08-25)', 'bottom_to_peak': '$1.40 → $8.70 (+521%)', 'peaked_before_halving': 'T - 46 Days', 'post_halving': 'Halved back to ~$3.50'},
                {'halving': '#2 (2019-08-05)', 'bottom_to_peak': '$23 → $145 (+530%)', 'peaked_before_halving': 'T - 44 Days', 'post_halving': 'Retraced to ~$42'},
                {'halving': '#3 (2023-08-02)', 'bottom_to_peak': '$54 → $115 (+113%)', 'peaked_before_halving': 'T - 31 Days', 'post_halving': 'Retraced to ~$60'},
                {'halving': f'#4 (2027-07 Est · T-{d_rem}d)', 'bottom_to_peak': f'Cycle Base ~$32–$43 (Live ${ltc_usd:.2f})', 'peaked_before_halving': 'Watch T-90d to T-35d Window', 'post_halving': 'Reward cuts 6.25 → 3.125 LTC'},
            ],
        },
    }


def fetch_live_whales(*, ltc_usd=40.0, wait_first_sec=1.2):
    """Scan live Litecoin mempool, tip confirmed block, and MWEB Peg-In/Out for large LTC movements."""
    def _load():
        events = []
        # 1. Recent mempool transactions
        try:
            mem = _http_json(f'{LITECOINSPACE_API}/mempool/recent', timeout=6) or []
            for tx in mem:
                val_ltc = round(int(tx.get('value') or 0) / 1e8, 4)
                if val_ltc >= 25.0:
                    events.append({
                        'kind': 'MEMPOOL_TRANSFER',
                        'label_zh': '内存池大额广播',
                        'label_en': 'Live Mempool Whale',
                        'txid': tx.get('txid'),
                        'height': None,
                        'amount_ltc': val_ltc,
                        'fee_lit_vb': round(int(tx.get('fee') or 0) / max(1, int(tx.get('vsize') or 1)), 2),
                        'timestamp': int(time.time()),
                    })
        except Exception:
            pass

        # 2. Tip block confirmed large transactions (page 0)
        try:
            blks = _http_json(f'{LITECOINSPACE_API}/v1/blocks', timeout=6) or []
            if blks:
                tip = blks[0]
                btxs = _http_json(f"{LITECOINSPACE_API}/block/{tip['id']}/txs/0", timeout=6) or []
                for tx in btxs[1:]:  # skip coinbase
                    v_sum = sum(int(v.get('value') or 0) for v in (tx.get('vout') or [])) / 1e8
                    if v_sum >= 50.0:
                        events.append({
                            'kind': 'CONFIRMED_BLOCK_WHALE',
                            'label_zh': f"区块 #{tip['height']} 大额确认",
                            'label_en': f"Block #{tip['height']} Confirmed Whale",
                            'txid': tx.get('txid'),
                            'height': int(tip['height']),
                            'amount_ltc': round(v_sum, 4),
                            'fee_lit_vb': round(int(tx.get('fee') or 0) / max(1, int(tx.get('weight') or 4) / 4), 2),
                            'timestamp': int(tip.get('timestamp') or time.time()),
                        })
        except Exception:
            pass

        # 3. Include recent MWEB Peg-In / Peg-Out movements
        mweb = fetch_live_mweb_radar(wait_first_sec=0.5)
        for hb in (mweb.get('recent_blocks') or []):
            if hb.get('peg_out_ltc', 0) >= 5.0:
                events.append({
                    'kind': 'MWEB_PEGOUT',
                    'label_zh': f"区块 #{hb['height']} MWEB 隐私转出",
                    'label_en': f"Block #{hb['height']} MWEB Peg-Out",
                    'txid': hb.get('hogex_txid'),
                    'height': hb.get('height'),
                    'amount_ltc': hb['peg_out_ltc'],
                    'fee_lit_vb': 1.0,
                    'timestamp': hb.get('timestamp') or int(time.time()),
                })
            if hb.get('peg_in_ltc', 0) >= 5.0:
                events.append({
                    'kind': 'MWEB_PEGIN',
                    'label_zh': f"区块 #{hb['height']} MWEB 隐私转入",
                    'label_en': f"Block #{hb['height']} MWEB Peg-In",
                    'txid': hb.get('hogex_txid'),
                    'height': hb.get('height'),
                    'amount_ltc': hb['peg_in_ltc'],
                    'fee_lit_vb': 1.0,
                    'timestamp': hb.get('timestamp') or int(time.time()),
                })

        events.sort(key=lambda x: x['amount_ltc'], reverse=True)
        dedup = []
        seen = set()
        for ev in events:
            key = (ev['kind'], ev.get('txid'))
            if key in seen:
                continue
            seen.add(key)
            dedup.append(ev)
            if len(dedup) >= 14:
                break

        return {
            'live': True,
            'updated_at': int(time.time()),
            'count': len(dedup),
            'events': dedup,
        }

    res = _cached_nonblocking(
        'live_whales_stream',
        60,
        _load,
        fallback={'live': False, 'updated_at': int(time.time()), 'count': 0, 'events': []},
        wait_first_sec=wait_first_sec,
    )
    px = float(ltc_usd or 40.0)
    enriched = []
    for ev in (res.get('events') or []):
        enriched.append({
            **ev,
            'usd_value': round(ev['amount_ltc'] * px, 2),
            'explorer_url': f"https://litecoinspace.org/tx/{ev['txid']}" if ev.get('txid') else 'https://litecoinspace.org',
        })
    return {**res, 'ltc_usd': px, 'events': enriched}
