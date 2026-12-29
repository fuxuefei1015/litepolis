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
    """Kick off non-blocking warmup of DeFiLlama yields and Wall Street quotes at server startup."""
    fetch_live_yield_pools(wait_first_sec=0.0)
    fetch_institutional_quotes(wait_first_sec=0.0)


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
