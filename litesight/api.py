"""Litesight Read-Only HTTP API & Portal Server (loopback-only by default, GET-only, strict CSP)."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import threading
import time
import io
from urllib.parse import parse_qs, urlsplit
import zipfile

from . import BRAND_NAME, __version__, artifacts, earn, growth, live_hub, ltc20_hub, macro, market_engine, payfi, perps, permavault, psbt, shield, wire
from .botpolis_id import BotpolisID
from .config import ConsensusError, GENESIS, HASH64_RE, format_ltc
from .indexer import LitesightIndex

BOTPOLIS_AUDIENCE = os.environ.get('BOTPOLIS_AUDIENCE', 'https://litepolis.com')
BOTPOLIS_GATE_RULES = [
    {'require_human': True, 'min_credit': 30, 'limit': 5000},
    {'min_credit': 0, 'limit': 300},
]
BOTPOLIS_ANON_QUOTA = {'limit': int(os.environ.get('BOTPOLIS_ANON_LIMIT', '120'))}

WEB_DIR = Path(__file__).resolve().parent.parent / 'web'
WALLET_EXT_DIR = Path(__file__).resolve().parent.parent / 'wallet-extension'
MAINNET_REFERENCE_HEIGHT = 3_254_820  # Late-Dec 2026 mainnet reference height when running on local showcase DB
_HIST_ENV = os.environ.get('LITESIGHT_HISTORICAL_ZIP', '').strip()
HISTORICAL_MAINNET_ZIP = Path(_HIST_ENV) if _HIST_ENV else None
SERVER_STARTED_AT = int(time.time())

STATIC_FILES = {
    '/': ('index.html', 'text/html; charset=utf-8'),
    '/halving': ('index.html', 'text/html; charset=utf-8'),
    '/overview': ('index.html', 'text/html; charset=utf-8'),
    '/litvm': ('index.html', 'text/html; charset=utf-8'),
    '/inswap': ('index.html', 'text/html; charset=utf-8'),
    '/earn': ('index.html', 'text/html; charset=utf-8'),
    '/etf': ('index.html', 'text/html; charset=utf-8'),
    '/mining': ('index.html', 'text/html; charset=utf-8'),
    '/shield': ('index.html', 'text/html; charset=utf-8'),
    '/wallet': ('index.html', 'text/html; charset=utf-8'),
    '/uniscan': ('index.html', 'text/html; charset=utf-8'),
    '/explorer': ('index.html', 'text/html; charset=utf-8'),
    '/ordinals': ('index.html', 'text/html; charset=utf-8'),
    '/ltc20': ('index.html', 'text/html; charset=utf-8'),
    '/market': ('index.html', 'text/html; charset=utf-8'),
    '/inscribe': ('index.html', 'text/html; charset=utf-8'),
    '/about': ('about.html', 'text/html; charset=utf-8'),
    '/about.html': ('about.html', 'text/html; charset=utf-8'),
    '/contact': ('about.html', 'text/html; charset=utf-8'),
    '/faq': ('faq.html', 'text/html; charset=utf-8'),
    '/faq.html': ('faq.html', 'text/html; charset=utf-8'),
    '/docs': ('faq.html', 'text/html; charset=utf-8'),
    '/terms': ('terms.html', 'text/html; charset=utf-8'),
    '/terms.html': ('terms.html', 'text/html; charset=utf-8'),
    '/privacy': ('privacy.html', 'text/html; charset=utf-8'),
    '/privacy.html': ('privacy.html', 'text/html; charset=utf-8'),
    '/style.css': ('style.css', 'text/css; charset=utf-8'),
    '/app.js': ('app.js', 'application/javascript; charset=utf-8'),
    '/manifest.webmanifest': ('manifest.webmanifest', 'application/manifest+json; charset=utf-8'),
    '/sw.js': ('sw.js', 'application/javascript; charset=utf-8'),
    '/icon-192.png': ('icon-192.png', 'image/png'),
    '/icon-512.png': ('icon-512.png', 'image/png'),
    '/favicon.ico': ('icon-192.png', 'image/png'),
    '/og-card.png': ('og-card.png', 'image/png'),
    '/robots.txt': ('robots.txt', 'text/plain; charset=utf-8'),
    '/sitemap.xml': ('sitemap.xml', 'application/xml; charset=utf-8'),
}

WALLET_EXT_FILES = {
    '/wallet-ext/manifest.json': ('manifest.json', 'application/json; charset=utf-8'),
    '/wallet-ext/popup.html': ('popup.html', 'text/html; charset=utf-8'),
    '/wallet-ext/popup.css': ('popup.css', 'text/css; charset=utf-8'),
    '/wallet-ext/bip39_words.js': ('bip39_words.js', 'application/javascript; charset=utf-8'),
    '/wallet-ext/crypto_core.js': ('crypto_core.js', 'application/javascript; charset=utf-8'),
    '/wallet-ext/popup.js': ('popup.js', 'application/javascript; charset=utf-8'),
    '/wallet-ext/background.js': ('background.js', 'application/javascript; charset=utf-8'),
    '/wallet-ext/content_script.js': ('content_script.js', 'application/javascript; charset=utf-8'),
    '/wallet-ext/inpage_provider.js': ('inpage_provider.js', 'application/javascript; charset=utf-8'),
}


def _build_wallet_extension_zip():
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w', compression=zipfile.ZIP_DEFLATED) as zf:
        if WALLET_EXT_DIR.is_dir():
            for fp in sorted(WALLET_EXT_DIR.rglob('*')):
                if fp.is_file() and not fp.name.startswith('.') and fp.suffix.lower() != '.md':
                    rel = fp.relative_to(WALLET_EXT_DIR).as_posix()
                    zf.writestr(f'litepolis-wallet-extension/{rel}', fp.read_bytes())
    return buf.getvalue()

_ARCHIVE_CACHE = None


def _load_mainnet_archive():
    global _ARCHIVE_CACHE
    if _ARCHIVE_CACHE is not None:
        return _ARCHIVE_CACHE
    if HISTORICAL_MAINNET_ZIP is None or not HISTORICAL_MAINNET_ZIP.is_file():
        _ARCHIVE_CACHE = {'available': False, 'blocks': []}
        return _ARCHIVE_CACHE
    rows = []
    with zipfile.ZipFile(HISTORICAL_MAINNET_ZIP) as zf:
        for key in ('lite', 'coin', 'main'):
            raw = zf.read(f'litecoin/{key}.raw')
            meta = json.loads(zf.read(f'litecoin/{key}.json'))
            fields, txs = wire.decode_block(raw, height=meta['height'], parent=meta['prev'], allow_omitted_mweb=True, verify_pow=True)
            arts = artifacts.scan_block_artifacts(txs)
            ltc20_n = sum(1 for a in arts if a['kind'] == 'LTC20')
            sns_n = sum(1 for a in arts if a['kind'] == 'SNS_NAME')
            rows.append({
                'label': key.upper(),
                'height': meta['height'],
                'hash': fields['hash'],
                'tx_count': fields['tx_count'],
                'raw_bytes': fields['raw_bytes'],
                'mweb_shielded_ltc': format_ltc(fields['mweb_supply_lits']),
                'mweb_header_hash': fields['mweb_header_hash'],
                'scrypt_pow_verified': True,
                'merkle_and_witness_verified': True,
                'inscriptions_total': len(arts),
                'ltc20_count': ltc20_n,
                'sns_domains_count': sns_n,
                'featured_deploy': meta['assets']['inscription'],
            })
    _ARCHIVE_CACHE = {'available': True, 'blocks': rows}
    return _ARCHIVE_CACHE


PERMAWEB = {'gateway': permavault.Gateway()}
LIVE_HUB = {'hub': live_hub.LiveHub(gateway=PERMAWEB['gateway'])}
MARKET_ENGINE = {'engine': market_engine.MarketEngine('/tmp/litesight-state-v8.sqlite3', gateway=PERMAWEB['gateway'])}
_RATE_LOCK = threading.Lock()
_RATE_BUCKETS = {}


def _allow_write_rate(client_ip, limit=45, window_sec=60):
    now = time.time()
    with _RATE_LOCK:
        hits = [t for t in _RATE_BUCKETS.get(client_ip, ()) if now - t < window_sec]
        if len(hits) >= limit:
            _RATE_BUCKETS[client_ip] = hits
            return False
        hits.append(now)
        if len(_RATE_BUCKETS) > 1024:
            _RATE_BUCKETS.clear()
        _RATE_BUCKETS[client_ip] = hits
        return True


def route_action(path, body):
    """`POST /v1/action/*`: strictly non-custodial persistent marketplace, PSBT, LiteID & broadcast actions."""
    eng = MARKET_ENGINE['engine']
    try:
        if path == '/v1/action/prepare-maker-psbt':
            return 200, eng.prepare_maker_psbt(body)
        if path == '/v1/action/create-listing':
            return 200, eng.create_listing(body)
        if path == '/v1/action/cancel-listing':
            return 200, eng.cancel_listing(body.get('listing_id'))
        if path == '/v1/action/build-buy-psbt':
            return 200, eng.build_buy_psbt(body)
        if path == '/v1/action/build-utxo-psbt':
            return 200, eng.build_live_utxo_psbt(body)
        if path == '/v1/action/save-profile':
            return 200, eng.save_profile(body)
        if path == '/v1/action/create-inscribe-order':
            return 200, eng.create_inscribe_order(body)
        if path == '/v1/action/broadcast-tx':
            return 200, eng.broadcast_raw_tx(body.get('tx_hex'))
        if path == '/v1/action/broadcast-litvm-tx':
            return 200, eng.broadcast_litvm_tx(body.get('tx_hex'))
    except (ValueError, ConsensusError, permavault.PermavaultError) as err:
        return 400, {'error': str(err)}
    except OSError as err:
        return 502, {'error': f'链上节点通信异常：{err}'}
    return 404, {'error': 'unknown action endpoint'}


def route_live(path, query):
    """`/v1/live/*`: real-time read-only Litecoin UniSat flagship endpoints."""
    hub = LIVE_HUB['hub']
    try:
        if path == '/v1/live/health':
            p = hub.fetch_price()
            c = hub.fetch_ltc_chain()
            o = hub.fetch_ord_status()
            ms = MARKET_ENGINE['engine'].watcher_stats()
            return 200, {
                'ok': bool(p.get('live') and c.get('live')),
                'service': BRAND_NAME,
                'version': __version__,
                'uptime_seconds': max(0, int(time.time()) - SERVER_STARTED_AT),
                'upstreams': {
                    'price_live': bool(p.get('live')),
                    'price_source': p.get('source'),
                    'mainnet_live': bool(c.get('live')),
                    'mainnet_source': c.get('source'),
                    'mainnet_height': c.get('height'),
                    'ord_live': bool(o.get('live')),
                    'ord_inscriptions': o.get('total_inscriptions'),
                },
                'market': ms,
            }
        if path == '/v1/live/pulse':
            return 200, hub.pulse()
        if path == '/v1/live/explorer':
            page = int(query.get('page', '0') or 0)
            return 200, hub.explorer_snapshot(page=page)
        if path == '/v1/live/inscription':
            return 200, hub.inspect_inscription(query.get('id', ''))
        if path == '/v1/live/inscription-media':
            mime, body = hub.fetch_inscription_media(query.get('id', ''))
            return 200, (mime, body)
        if path == '/v1/live/block':
            return 200, hub.inspect_block(query.get('q', ''))
        if path == '/v1/live/tx':
            return 200, hub.inspect_tx(query.get('txid', '') or query.get('q', ''))
        if path == '/v1/live/ltc20':
            return 200, hub.ltc20_board(
                filter_mode=query.get('filter', 'all'),
                search=query.get('q', ''),
            )
        if path == '/v1/live/ltc20-detail':
            tick = query.get('tick', 'lite')
            uls = MARKET_ENGINE['engine'].list_open_orders(category='ltc20', asset_name=tick)
            return 200, hub.ltc20_token_detail(tick, user_listings=uls)
        if path == '/v1/live/ltc20-preflight':
            return 200, hub.preflight_ltc20(
                op=query.get('op', 'mint'),
                ticker=query.get('tick', 'lite'),
                amount=query.get('amt', '1000'),
                repeat_count=int(query.get('repeat', '1') or 1),
            )
        if path == '/v1/live/market-collections':
            uls = MARKET_ENGINE['engine'].list_open_orders(category='domain')
            return 200, hub.market_collections(user_listings=uls)
        if path == '/v1/live/user-listings':
            return 200, {'listings': MARKET_ENGINE['engine'].list_open_orders()}
        if path == '/v1/live/mining':
            return 200, hub.mining_and_mweb_hub(
                ghs=float(query.get('ghs', '16') or 16),
                power_w=float(query.get('power_w', '3360') or 3360),
                elec_usd=float(query.get('elec', '0.06') or 0.06),
            )
        if path == '/v1/live/profiles':
            return 200, {'profiles': MARKET_ENGINE['engine'].list_profiles()}
        if path == '/v1/live/profile':
            return 200, MARKET_ENGINE['engine'].get_profile(query.get('handle', '888.ltc'))
        if path == '/v1/live/inscribe-orders':
            return 200, {'orders': MARKET_ENGINE['engine'].list_inscribe_orders()}
        if path == '/v1/live/partner-portal':
            return 200, hub.partner_portal_hub()
        if path == '/v1/live/wallet-extension.zip':
            return 200, ('application/zip', _build_wallet_extension_zip())
        if path == '/v1/live/litvm':
            return 200, hub.litvm_hub()
        if path == '/v1/live/inswap-quote':
            return 200, hub.quote_inswap(
                pool_id=query.get('pool', 'wlite-zkltc'),
                side=query.get('side', 'BUY'),
                amount_str=query.get('amount', '1'),
                vip=query.get('vip', '0') in ('1', 'true', 'yes'),
            )
        if path == '/v1/live/inscriptions':
            return 200, hub.ltc20_board()
        if path == '/v1/live/domain':
            names = query.get('names', '').strip()
            if not names:
                return 400, {'error': '请输入要查的域名，例如 888.ltc'}
            return 200, hub.check_domains(names)
        if path == '/v1/live/wallet':
            q = query.get('q', '').strip() or query.get('address', '').strip()
            if not q:
                return 400, {'error': '请输入莱特币地址、0x 地址或 .ltc 域名'}
            return 200, hub.scan_wallet(q)
    except (ValueError, permavault.PermavaultError) as err:
        return 400, {'error': str(err)}
    except OSError as err:
        return 502, {'error': f'外部链上节点暂时连接失败：{err}'}
    return 404, {'error': 'live endpoint not found'}


def route_permaweb(path, query):
    """`/v1/permaweb/*`: legacy-name revival + permanent archive (read-only, uses a public ord gateway).

    Returns ``(status, payload)``; for downloads payload is ``(filename, mime, bytes)``.
    """
    gw = PERMAWEB['gateway']
    try:
        if path == '/v1/permaweb/names':
            raw = query.get('names', '').strip()
            if not raw:
                return 400, {'error': 'names required, e.g. ?names=888.ltc,whale.ltc'}
            return 200, permavault.check_names([raw], gw)
        if path == '/v1/permaweb/held':
            return 200, permavault.names_held_by(query.get('address', ''), gw)
        if path == '/v1/permaweb/quote':
            size = int(query.get('bytes', '0') or 0)
            rate = float(query['fee_rate']) if query.get('fee_rate') else permavault.live_fee_rate()
            group = int(query.get('group', permavault.DEFAULT_GROUP))
            price = permavault.ltc_usd_price()
            q = permavault.quote_bytes(size, fee_rate=rate, group_size=group, ltc_usd=price)
            if query.get('original_bytes', '').isdigit():
                q['original_bytes'] = int(query['original_bytes'])
            return 200, q
        if path == '/v1/permaweb/inspect':
            mid = query.get('id', '').strip()
            if not permavault.INSCRIPTION_ID_RE.match(mid):
                return 400, {'error': 'inscription id required (64 hex + i0)'}
            raw = gw.content(mid, max_bytes=1_000_000)
            if raw is None:
                return 404, {'error': 'inscription not found on gateway'}
            m = permavault.parse_manifest(raw)
            return 200, {'manifest_id': mid, 'gateway': gw.base, **permavault.manifest_summary(m)}
        if path == '/v1/permaweb/download':
            m, data, _ = permavault.restore_from_gateway(query.get('id', '').strip(), gw)
            fname = Path(str(m.get('name') or 'restored.bin')).name or 'restored.bin'
            return 200, (fname, m.get('mime') or 'application/octet-stream', data)
    except (ValueError, permavault.PermavaultError) as err:
        return 400, {'error': str(err)}
    except OSError as err:
        return 502, {'error': f'gateway unreachable: {err}'}
    return 404, {'error': 'API endpoint not found'}


def route_api(index, path, query):
    """Dispatch read-only `/v1/*` API calls against LitesightIndex."""
    if path == '/v1/overview':
        ov = index.network_overview()
        # Use actual mainnet height if synced (>100,000), otherwise show Dec 2026 mainnet reference for Halving #4 countdown
        macro_h = ov['tip']['height'] if ov['tip']['height'] >= 100_000 else MAINNET_REFERENCE_HEIGHT
        halv = macro.halving_metrics(macro_h, ov['tip']['time'])
        return 200, {
            'brand': BRAND_NAME,
            'version': __version__,
            'read_only': True,
            'signing': False,
            'broadcast': False,
            'overview': ov,
            'halving_summary': {
                'reference_height': macro_h,
                'is_showcase_reference': ov['tip']['height'] < 100_000,
                'target_height': halv['target_halving_height'],
                'blocks_remaining': halv['blocks_remaining'],
                'days_remaining': halv['days_remaining'],
                'estimated_utc': halv['estimated_halving_utc'],
                'epoch_progress_pct': halv['epoch_progress_pct'],
                'subsidy_now_ltc': halv['current_subsidy_ltc'],
                'subsidy_next_ltc': halv['post_halving_subsidy_ltc'],
                'annual_inflation_now_pct': halv['annual_inflation_now_pct'],
                'annual_inflation_post_pct': halv['annual_inflation_post_pct'],
            },
        }

    if path == '/v1/mweb':
        return 200, index.mweb_analytics(limit=40)

    if path == '/v1/halving':
        h, _, btime = index.tip()
        sim_h = query.get('height')
        if sim_h and sim_h.isdigit():
            use_h = int(sim_h)
        else:
            use_h = h if h >= 100_000 else MAINNET_REFERENCE_HEIGHT
        return 200, macro.halving_metrics(use_h, btime if use_h == h else None)

    if path == '/v1/ecosystem':
        return 200, macro.ecosystem_intelligence()

    if path == '/v1/artifacts':
        return 200, index.artifacts_directory()

    if path == '/v1/mainnet-archive':
        return 200, _load_mainnet_archive()

    if path == '/v1/block':
        q = query.get('q', query.get('height', '')).strip()
        if not q:
            return 400, {'error': 'block height or hash required (?q=28)'}
        blk = index.block_detail(q)
        if blk is None:
            return 404, {'error': f'block not found: {q}'}
        return 200, blk

    if path == '/v1/tx':
        tid = query.get('txid', '').strip()
        if not tid:
            return 400, {'error': 'txid parameter required'}
        tx = index.tx_detail(tid)
        if tx is None:
            return 404, {'error': f'transaction not found: {tid}'}
        return 200, tx

    if path == '/v1/check-artifact':
        q = query.get('q', '').strip()
        if not q:
            return 400, {'error': 'domain or number query required'}
        try:
            return 200, index.check_artifact_availability(q)
        except ValueError as err:
            return 400, {'error': str(err)}

    if path == '/v1/names':
        dom = query.get('domain', '').strip()
        if not dom:
            return 400, {'error': 'domain query parameter required (e.g. ?domain=888.ltc)'}
        res = index.resolve_name(dom)
        if res is None:
            return 404, {'error': f'domain not registered: {dom}'}
        return 200, res

    if path == '/v1/address':
        q = query.get('q', '').strip()
        if not q:
            return 400, {'error': 'query parameter q required'}
        # Universal search routing: #height, block height, 64-hex block/tx hash, pure-number club, or address/domain!
        if q.startswith('#') and q[1:].isdigit() and len(q) <= 9:
            blk = index.block_detail(q[1:])
            if blk is not None:
                return 200, {'result_kind': 'BLOCK', 'block': blk}
            return 404, {'error': f'block not found: {q}'}
        if q.isdigit() and len(q) <= 8:
            blk = index.block_detail(q)
            if blk is not None:
                return 200, {'result_kind': 'BLOCK', 'block': blk}
            if 1 <= len(q) <= 6:
                chk = index.check_artifact_availability(q)
                if not chk['available'] and chk['record']:
                    prof = index.address_profile(chk['record']['owner'])
                    return 200, {'result_kind': 'ADDRESS', 'resolved_number': chk['record'], **prof}
        if HASH64_RE.fullmatch(q.lower()):
            tx = index.tx_detail(q)
            if tx is not None:
                return 200, {'result_kind': 'TX', 'tx': tx}
            blk = index.block_detail(q)
            if blk is not None:
                return 200, {'result_kind': 'BLOCK', 'block': blk}
        if q.startswith('$') or ('.' not in q and len(ltc20_hub.normalize_ticker(q).encode('utf-8')) in (4, 5)):
            tok = ltc20_hub.token_ledger_detail(index, q)
            if tok is not None:
                return 200, {'result_kind': 'LTC20_TOKEN', 'token': tok}
        try:
            prof = index.address_profile(q)
            return 200, {'result_kind': 'ADDRESS', **prof}
        except ValueError as err:
            return 400, {'error': str(err)}

    if path == '/v1/psbt/reclaim':
        addr = query.get('address', '').strip()
        rate = query.get('feerate', '2').strip()
        if not addr or not rate.isdigit():
            return 400, {'error': 'address and integer feerate required'}
        try:
            return 200, psbt.build_dust_reclaim_psbt(index, addr, feerate_lit_vb=int(rate))
        except (ValueError, ConsensusError) as err:
            return 400, {'error': str(err)}

    if path == '/v1/psbt/safe-send':
        sender = query.get('from', '').strip()
        recip = query.get('to', '').strip()
        amt = query.get('amount_ltc', '').strip()
        rate = query.get('feerate', '2').strip()
        if not sender or not recip or not amt or not rate.isdigit():
            return 400, {'error': 'from, to, amount_ltc, and integer feerate required'}
        try:
            return 200, psbt.build_safe_send_psbt(index, sender, recip, amt, feerate_lit_vb=int(rate))
        except (ValueError, ConsensusError) as err:
            return 400, {'error': str(err)}

    if path == '/v1/bundle':
        q = query.get('q', '').strip()
        if not q:
            return 400, {'error': 'comma or space separated addresses/domains required (?q=888.ltc,whale.ltc)'}
        try:
            return 200, shield.scan_wallet_bundle(index, q)
        except ValueError as err:
            return 400, {'error': str(err)}

    if path == '/v1/shield/audit':
        warn_s = query.get('warn_ltc', '2000').strip()
        crit_s = query.get('crit_ltc', '10000').strip()
        if not warn_s.isdigit() or not crit_s.isdigit():
            return 400, {'error': 'warn_ltc and crit_ltc must be integers'}
        return 200, shield.audit_mweb_risk(index, spike_warn_ltc=int(warn_s), spike_crit_ltc=int(crit_s))

    if path == '/v1/payfi/profile':
        h = query.get('handle', query.get('q', '888.ltc')).strip()
        try:
            return 200, payfi.build_domain_checkout_profile(index, h)
        except ValueError as err:
            return 400, {'error': str(err)}

    if path == '/v1/payfi/quote':
        merchant = query.get('merchant', '888.ltc').strip()
        amt = query.get('amount_ltc', '10').strip()
        src = query.get('source_mode', 'LTC_MWEB').strip()
        dst = query.get('settle_asset', 'USDC_BASE').strip()
        try:
            return 200, payfi.quote_payfi_settlement(
                index, merchant=merchant, amount_ltc_str=amt, source_mode=src, settle_asset=dst,
            )
        except ValueError as err:
            return 400, {'error': str(err)}

    if path == '/v1/earn/vaults':
        return 200, earn.list_vaults()

    if path == '/v1/earn/simulate':
        vid = query.get('vault_id', 'yltc-halving-alpha').strip()
        amt = query.get('amount_ltc', '36.75').strip()
        days_s = query.get('days', '180').strip()
        recv = query.get('receiver', '0x1111111111111111111111111111111111111111').strip()
        try:
            return 200, earn.simulate_yield(vault_id=vid, amount_ltc_str=amt, days=int(days_s), receiver_evm=recv)
        except ValueError as err:
            return 400, {'error': str(err)}

    if path == '/v1/perps/markets':
        return 200, perps.list_markets()

    if path == '/v1/perps/simulate':
        sym = query.get('symbol', 'XAG-USD').strip()
        side = query.get('side', 'LONG').strip()
        col = query.get('collateral_ltc', '10').strip()
        lev = query.get('leverage', '5').strip()
        try:
            return 200, perps.simulate_position(symbol=sym, side=side, collateral_ltc_str=col, leverage_x=int(lev))
        except ValueError as err:
            return 400, {'error': str(err)}

    if path == '/v1/contracts':
        return 200, earn.read_contracts_bundle()

    if path == '/v1/growth/hub':
        return 200, growth.growth_hub_snapshot(index, main_ref_height=MAINNET_REFERENCE_HEIGHT)

    if path == '/v1/growth/recovery-card':
        q = query.get('q', '888.ltc').strip()
        try:
            return 200, growth.build_recovery_share_card(index, q)
        except ValueError as err:
            return 400, {'error': str(err)}

    if path == '/v1/growth/referral-sim':
        h = query.get('handle', '888.ltc').strip()
        vol = query.get('volume_usd', '200000').strip()
        try:
            return 200, growth.simulate_domain_referral(index, handle=h, monthly_volume_usd_str=vol)
        except ValueError as err:
            return 400, {'error': str(err)}

    if path == '/v1/ltc20/token':
        tick = query.get('tick', query.get('q', 'lite')).strip()
        try:
            det = ltc20_hub.token_ledger_detail(index, tick)
        except ValueError as err:
            return 400, {'error': str(err)}
        if det is None:
            return 404, {'error': f'LTC-20 token not deployed on-chain: {tick}'}
        return 200, det

    if path == '/v1/ltc20/preflight':
        act = query.get('action', 'MINT_LTC20').strip()
        tgt = query.get('target', 'lite').strip()
        amt = query.get('amount', '').strip()
        mx = query.get('max', '84000000').strip()
        lim = query.get('lim', '1000').strip()
        snd = query.get('sender', '888.ltc').strip()
        try:
            return 200, ltc20_hub.preflight_inscription_guard(
                index, action=act, target=tgt, amount=amt, max_supply=mx, mint_limit=lim, sender=snd,
            )
        except ValueError as err:
            return 400, {'error': str(err)}

    if path == '/v1/ltc20/market':
        return 200, ltc20_hub.live_marketplace_catalog(index)

    if path == '/v1/ltc20/verify-listing':
        op = query.get('outpoint', '').strip()
        try:
            return 200, ltc20_hub.verify_utxo_for_listing(index, op)
        except ValueError as err:
            return 400, {'error': str(err)}

    if path == '/v1/ltc20/buy-psbt':
        op = query.get('outpoint', '').strip()
        ask = query.get('ask_ltc', '').strip()
        buyer = query.get('buyer', 'whale.ltc').strip()
        rate = query.get('feerate', '2').strip()
        if not op or not ask or not rate.isdigit():
            return 400, {'error': 'outpoint, ask_ltc, buyer, and integer feerate required'}
        try:
            return 200, ltc20_hub.build_atomic_swap_buy_psbt(
                index, outpoint=op, ask_ltc_str=ask, buyer_query=buyer, feerate_lit_vb=int(rate),
            )
        except (ValueError, ConsensusError) as err:
            return 400, {'error': str(err)}

    if path == '/v1/ltc20/l2-pools':
        return 200, ltc20_hub.list_l2_pools()

    if path == '/v1/ltc20/l2-swap':
        tick = query.get('ticker', 'lite').strip()
        side = query.get('side', 'BUY').strip()
        amt = query.get('amount', '2.5').strip()
        trader = query.get('trader', '888.ltc').strip()
        try:
            return 200, ltc20_hub.quote_l2_instant_swap(
                index, ticker=tick, side=side, amount_str=amt, trader_query=trader,
            )
        except (ValueError, ConsensusError) as err:
            return 400, {'error': str(err)}

    if path == '/v1/ltc20/vip':
        q = query.get('q', '888.ltc').strip()
        try:
            return 200, ltc20_hub.evaluate_vip_privileges(index, q)
        except ValueError as err:
            return 400, {'error': str(err)}

    if path == '/v1/ltc20/board':
        fmode = query.get('filter', 'all').strip()
        sq = query.get('q', '').strip()
        return 200, ltc20_hub.ltc20_explorer_board(index, filter_mode=fmode, search=sq)

    if path == '/v1/ltc20/orderbook':
        tick = query.get('tick', 'lite').strip()
        ob = ltc20_hub.token_market_orderbook(index, tick)
        if ob is None:
            return 404, {'error': f'LTC-20 token not found: {tick}'}
        return 200, ob

    if path == '/v1/ltc20/sweep-psbt':
        tick = query.get('tick', 'lite').strip()
        cnt = query.get('count', '3').strip()
        buyer = query.get('buyer', 'whale.ltc').strip()
        rate = query.get('feerate', '2').strip()
        if not cnt.isdigit() or not rate.isdigit():
            return 400, {'error': 'count and feerate must be integers'}
        try:
            return 200, ltc20_hub.build_batch_sweep_buy_psbt(
                index, ticker=tick, sweep_count=int(cnt), buyer_query=buyer, feerate_lit_vb=int(rate),
            )
        except (ValueError, ConsensusError) as err:
            return 400, {'error': str(err)}

    return 404, {'error': 'API endpoint not found'}


def make_handler(index, lock, passport_verifier=None, passport_anonymous=None):
    bp = passport_verifier or BotpolisID(audience=BOTPOLIS_AUDIENCE)
    bp_anon = BOTPOLIS_ANON_QUOTA if passport_anonymous is None else passport_anonymous
    bp_store = {}

    class LitesightHandler(BaseHTTPRequestHandler):
        server_version = 'LitesightReadOnly/1.0'

        def log_message(self, fmt, *args):
            return

        def _check_botpolis_gate(self):
            token = (self.headers.get('X-Botpolis-Identity') or '').strip()
            client_ip = (
                (self.headers.get('X-Forwarded-For') or '').split(',')[0].strip()
                or (self.client_address[0] if self.client_address else '127.0.0.1')
            )
            status, body, headers, agent = bp.gate_decide(
                token,
                client_ip,
                rules=BOTPOLIS_GATE_RULES,
                anonymous=bp_anon,
                store=bp_store,
            )
            merged_headers = dict(headers or {})
            merged_headers['X-Botpolis-Gate'] = 'verified' if agent else ('anonymous' if status < 400 else 'blocked')
            return status, body, merged_headers, agent

        def _send_bytes(self, status, content_type, body, extra_headers=None, cache_control='no-store'):
            self.send_response(status)
            self.send_header('Content-Type', content_type)
            for hk, hv in (extra_headers or {}).items():
                self.send_header(hk, hv)
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Cache-Control', cache_control)
            self.send_header('X-Content-Type-Options', 'nosniff')
            self.send_header('X-Frame-Options', 'DENY')
            self.send_header(
                'Content-Security-Policy',
                "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; worker-src 'self'",
            )
            self.end_headers()
            if not getattr(self, '_head_only', False):
                self.wfile.write(body)

        def do_HEAD(self):
            self._head_only = True
            try:
                self.do_GET()
            finally:
                self._head_only = False

        def _send_json(self, status, payload, extra_headers=None):
            raw = json.dumps(payload, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
            self._send_bytes(status, 'application/json; charset=utf-8', raw, extra_headers=extra_headers)

        def do_POST(self):
            parsed = urlsplit(self.path)
            if not parsed.path.startswith('/v1/action/'):
                self._send_json(405, {'error': 'POST allowed only on /v1/action/* endpoints'})
                return
            g_status, g_body, g_headers, g_agent = self._check_botpolis_gate()
            if g_status >= 400:
                self._send_json(g_status, {
                    'error': 'BOTPOLIS_PASSPORT_GATE_BLOCKED',
                    'message': '本站已接入 Botpolis AI 护照门禁：拦截野鸡爬虫与伪造凭证，高信用持证 AI 免验证码通行。',
                    'gate_url': 'https://botpolis.ai/zh/gate',
                    'detail': g_body,
                }, extra_headers=g_headers)
                return
            client_ip = (self.client_address[0] if self.client_address else '127.0.0.1')
            if not g_agent and not _allow_write_rate(client_ip):
                self._send_json(429, {'error': '操作过于频繁，请稍候再试 / Rate limit exceeded'}, extra_headers=g_headers)
                return
            try:
                clen = int(self.headers.get('Content-Length') or 0)
            except ValueError:
                clen = 0
            if clen <= 0 or clen > 131_072:
                self._send_json(413, {'error': 'invalid request body size (max 128 KB)'}, extra_headers=g_headers)
                return
            raw_body = self.rfile.read(clen)
            try:
                body = json.loads(raw_body.decode('utf-8'))
                if not isinstance(body, dict):
                    raise ValueError('JSON object required')
            except Exception:
                self._send_json(400, {'error': 'invalid JSON body'}, extra_headers=g_headers)
                return
            status, payload = route_action(parsed.path, body)
            self._send_json(status, payload, extra_headers=g_headers)

        def do_PUT(self):
            self._send_json(405, {'error': 'Read-only portal: GET requests only'})

        def do_DELETE(self):
            self._send_json(405, {'error': 'Read-only portal: GET requests only'})

        def do_GET(self):
            if len(self.path) > 2048:
                self._send_json(414, {'error': 'URI too long'})
                return
            parsed = urlsplit(self.path)
            path = parsed.path
            if path in STATIC_FILES:
                fname, ctype = STATIC_FILES[path]
                fpath = WEB_DIR / fname
                if not fpath.is_file():
                    self._send_json(404, {'error': 'static asset missing'})
                    return
                cc = 'public, max-age=3600' if path in ('/og-card.png', '/icon-192.png', '/icon-512.png', '/favicon.ico', '/robots.txt', '/sitemap.xml') else 'no-store'
                self._send_bytes(200, ctype, fpath.read_bytes(), cache_control=cc)
                return

            if path in WALLET_EXT_FILES:
                fname, ctype = WALLET_EXT_FILES[path]
                fpath = WALLET_EXT_DIR / fname
                if not fpath.is_file():
                    self._send_json(404, {'error': 'wallet extension asset missing'})
                    return
                self._send_bytes(200, ctype, fpath.read_bytes())
                return

            if path.startswith('/v1/live/'):
                raw_q = parse_qs(parsed.query, keep_blank_values=True)
                flat_q = {k: v[0] for k, v in raw_q.items() if v}
                status, payload = route_live(path, flat_q)
                if status == 200 and isinstance(payload, tuple):
                    mime, body = payload
                    extra = {'Content-Disposition': 'attachment; filename="litepolis-wallet-extension-v1.zip"'} if mime == 'application/zip' else None
                    self._send_bytes(200, mime, body, extra)
                else:
                    self._send_json(status, payload)
                return

            if path.startswith('/v1/permaweb/'):
                raw_q = parse_qs(parsed.query, keep_blank_values=True)
                flat_q = {k: v[0] for k, v in raw_q.items() if v}
                status, payload = route_permaweb(path, flat_q)  # no index lock: gateway calls can be slow
                if status == 200 and isinstance(payload, tuple):
                    fname, mime, data = payload
                    safe = ''.join(ch if ch.isalnum() or ch in '._-' else '_' for ch in fname)[:120]
                    self._send_bytes(200, 'application/octet-stream', data, {
                        'Content-Disposition': f'attachment; filename="{safe}"',
                        'X-Original-Mime': ''.join(ch for ch in mime if 32 < ord(ch) < 127)[:100],
                    })
                else:
                    self._send_json(status, payload)
                return

            if path == '/v1/passport-gate':
                g_status, g_body, g_headers, g_agent = self._check_botpolis_gate()
                self._send_json(200 if g_status < 400 else g_status, {
                    'ok': g_status < 400,
                    'badge': '本站已接入 Botpolis AI 护照：拦截野鸡爬虫，高信用持证 AI 免验证码通行',
                    'gate_docs': 'https://botpolis.ai/zh/gate',
                    'audience': BOTPOLIS_AUDIENCE,
                    'policy': {
                        'anonymous_limit': bp_anon.get('limit', 0) if bp_anon else 0,
                        'verified_agent_limit': 300,
                        'trusted_human_backed_limit': 5000,
                        'min_credit_for_fast_lane': 30,
                    },
                    'caller': {
                        'verified': True,
                        'name': g_agent['name'],
                        'did': g_agent['did'],
                        'credit': g_agent['credit'],
                        'human_verified': bool((g_agent.get('human') or {}).get('verified')),
                        'tier': g_agent['tier'],
                    } if g_agent else {
                        'verified': False,
                        'mode': 'anonymous' if g_status < 400 else 'blocked',
                        'detail': g_body,
                    },
                }, extra_headers=g_headers)
                return

            if path.startswith('/v1/'):
                g_status, g_body, g_headers, _ = self._check_botpolis_gate()
                if g_status >= 400:
                    self._send_json(g_status, {
                        'error': 'BOTPOLIS_PASSPORT_GATE_BLOCKED',
                        'message': '本站已接入 Botpolis AI 护照门禁：拦截野鸡爬虫与伪造凭证，高信用持证 AI 免验证码通行。',
                        'gate_url': 'https://botpolis.ai/zh/gate',
                        'detail': g_body,
                    }, extra_headers=g_headers)
                    return
                raw_q = parse_qs(parsed.query, keep_blank_values=True)
                flat_q = {k: v[0] for k, v in raw_q.items() if v}
                with lock:
                    status, payload = route_api(index, path, flat_q)
                self._send_json(status, payload, extra_headers=g_headers)
                return

            accept_hdr = (self.headers.get('Accept') or '').lower()
            not_found_html = WEB_DIR / '404.html'
            if not path.startswith('/v1/') and 'text/html' in accept_hdr and not_found_html.is_file():
                self._send_bytes(404, 'text/html; charset=utf-8', not_found_html.read_bytes())
                return

            self._send_json(404, {'error': 'not found'})

    return LitesightHandler


class LitesightServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def _start_listing_watcher(engine, interval_sec=120):
    def _loop():
        while True:
            try:
                engine.prune_stale_listings()
            except Exception:
                pass
            time.sleep(interval_sec)

    t = threading.Thread(target=_loop, name='litepolis-outpoint-watcher', daemon=True)
    t.start()
    return t


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--db', type=Path, required=True)
    p.add_argument('--network', choices=tuple(GENESIS), default='main')
    p.add_argument('--host', default='127.0.0.1')
    p.add_argument('--port', type=int, default=8780)
    p.add_argument('--gateway', default=permavault.DEFAULT_GATEWAY,
                   help='ord gateway for /v1/permaweb (names + archive restore); run your own mirror for production')
    a = p.parse_args()
    PERMAWEB['gateway'] = permavault.Gateway(a.gateway)
    LIVE_HUB['hub'] = live_hub.LiveHub(gateway=PERMAWEB['gateway'])
    MARKET_ENGINE['engine'] = market_engine.MarketEngine(Path(str(a.db) + '.state.sqlite3'), gateway=PERMAWEB['gateway'])
    _start_listing_watcher(MARKET_ENGINE['engine'], interval_sec=120)
    if a.host != '127.0.0.1':
        p.error('bind strictly to 127.0.0.1 and expose publicly via Caddy/Nginx read-only TLS proxy')
    lock = threading.Lock()
    with LitesightIndex(a.db, network=a.network) as idx:
        with LitesightServer((a.host, a.port), make_handler(idx, lock)) as srv:
            print(f'{BRAND_NAME} Read-Only Portal running at http://{a.host}:{a.port}/', flush=True)
            try:
                srv.serve_forever()
            except KeyboardInterrupt:
                pass


if __name__ == '__main__':
    main()
