"""Litesight Read-Only HTTP API & Portal Server (loopback-only by default, GET-only, strict CSP)."""
import argparse
import gzip
import hashlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import threading
import time
import io
from urllib.parse import parse_qs, unquote, urlsplit
import zipfile

from . import BRAND_NAME, __version__, ai_geo, artifacts, earn, growth, growth_seo, live_hub, ltc20_hub, macro, market_engine, payfi, perps, permavault, psbt, shield, wire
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
_HOT_LIVE_CACHE = {}
_HOT_LIVE_LOCK = threading.Lock()
_STATIC_MEM_CACHE = {}


def _cached_live_call(key, ttl_sec, fn):
    now = time.monotonic()
    with _HOT_LIVE_LOCK:
        hit = _HOT_LIVE_CACHE.get(key)
        if hit and hit[0] > now:
            return hit[1]
    val = fn()
    with _HOT_LIVE_LOCK:
        if len(_HOT_LIVE_CACHE) > 512:
            _HOT_LIVE_CACHE.clear()
        _HOT_LIVE_CACHE[key] = (now + ttl_sec, val)
    return val


def _read_static_cached(fpath: Path) -> bytes:
    st = fpath.stat()
    key = (str(fpath), st.st_mtime_ns, st.st_size)
    hit = _STATIC_MEM_CACHE.get(key)
    if hit is not None:
        return hit
    data = fpath.read_bytes()
    if len(_STATIC_MEM_CACHE) > 64:
        _STATIC_MEM_CACHE.clear()
    _STATIC_MEM_CACHE[key] = data
    return data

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
    '/pay': ('index.html', 'text/html; charset=utf-8'),
    '/mweb': ('index.html', 'text/html; charset=utf-8'),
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
    '/widget': ('widget.html', 'text/html; charset=utf-8'),
    '/widget.html': ('widget.html', 'text/html; charset=utf-8'),
    '/widget.js': ('widget.js', 'application/javascript; charset=utf-8'),
    '/style.css': ('style.css', 'text/css; charset=utf-8'),
    '/app.js': ('app.js', 'application/javascript; charset=utf-8'),
    '/manifest.webmanifest': ('manifest.webmanifest', 'application/manifest+json; charset=utf-8'),
    '/sw.js': ('sw.js', 'application/javascript; charset=utf-8'),
    '/icon-192.png': ('icon-192.png', 'image/png'),
    '/icon-512.png': ('icon-512.png', 'image/png'),
    '/favicon.ico': ('icon-192.png', 'image/png'),
    '/og-card.png': ('og-card.png', 'image/png'),
    '/x-header-1500x500.png': ('x-header-1500x500.png', 'image/png'),
    '/robots.txt': ('robots.txt', 'text/plain; charset=utf-8'),
    '/sitemap.xml': ('sitemap.xml', 'application/xml; charset=utf-8'),
    '/llms.txt': ('llms.txt', 'text/plain; charset=utf-8'),
    '/c7e9a4b21f8d4e6093a5c2d8f1b7e409.txt': ('c7e9a4b21f8d4e6093a5c2d8f1b7e409.txt', 'text/plain; charset=utf-8'),
}

SPA_ROUTE_SEO = {
    '/': {
        'canonical': '/',
        'title_en': 'LITEPOLIS · Litecoin 2027 Halving, Spot ETF & L2 Portal',
        'title_zh': 'LITEPOLIS · 莱特币 2027 减半倒计时、ETF 与二层生态门户',
        'desc_en': 'Non-custodial Litecoin 2027 Halving #4 (#3,360,000) countdown, Spot ETF (LTCC) radar, LitVM L2, Scrypt 7-coin mining, MWEB audit & free MCP API.',
        'desc_zh': '实时追踪莱特币 2027 第四次减半 (#3,360,000) 倒计时、现货 ETF (LTCC)、LitVM 二层、Scrypt 七币挖矿收益、MWEB 审计与免费只读 MCP 接口。',
    },
    '/halving': {
        'canonical': '/halving',
        'title_en': 'Litecoin 2027 Halving Countdown (#3,360,000) & Inflation Schedule · LITEPOLIS',
        'title_zh': '2027 莱特币第四次减半精确倒计时 (#3,360,000) 与通胀减半曲线 · LITEPOLIS',
        'desc_en': 'Real-time Litecoin 2027 4th Halving block countdown (6.25 to 3.125 LTC), supply issuance curve, ~1.80% sub-gold inflation rate & 4-cycle front-run wind-vanes.',
        'desc_zh': '莱特币 2027 年第 3,360,000 区块奖励减半（6.25 降至 3.125 LTC）实时秒级倒计时、六次减半通胀率曲线与四轮周期风向标。',
    },
    '/litvm': {
        'canonical': '/litvm',
        'title_en': 'LitVM Layer-2 Ecosystem Directory (9 Verified Apps), zkLTC Faucet & 0x Score · LITEPOLIS',
        'title_zh': 'LitVM 二层生态项目实测导航（9 大入口）、zkLTC 水龙头与 0x 空投评分 · LITEPOLIS',
        'desc_en': 'Explore LitVM (Chain ID 4441): 1-click network setup, free zkLTC faucet, verifiable on-chain check-in, 9 verified ecosystem links (Arkada, LiteSwap, Grail Bridge, Lester Labs, Toto) & live 0x RPC checker.',
        'desc_zh': '一站式接入莱特币二层 LitVM (Chain 4441)：一键添加网络、官方免费领水、真实链上打卡、9 大实测直达生态项目导航与 0x 地址链上真实评分。',
    },
    '/earn': {
        'canonical': '/earn',
        'title_en': 'Live Mainnet Litecoin Yield Calculator (Base cbLTC) & Spot ETF Tracker · LITEPOLIS',
        'title_zh': '主网 LTC / cbLTC 真实生息计算器（DeFiLlama 实时）与华尔街 ETF 看板 · LITEPOLIS',
        'desc_en': 'Compare live DeFiLlama non-custodial Litecoin yields across Base Mainnet cbLTC lending and LP pools (Morpho, Aerodrome) while tracking Nasdaq LTCC Spot ETF, Grayscale LTCN NAV discount & LITS treasury.',
        'desc_zh': '实时拉取 DeFiLlama 主网 Base cbLTC 借贷与流动性池真实利率并测算净收益，同步追踪美股现货 ETF (LTCC)、灰度 LTCN 折溢价与上市公司财库持仓。',
    },
    '/mining': {
        'canonical': '/mining',
        'title_en': 'Litecoin Scrypt 7-Coin Merged-Mining Calculator & 2027 Halving Shutdown Test · LITEPOLIS',
        'title_zh': '莱特币 Scrypt 一挖七币矿机日收益计算器 & 2027 减半关机电价沙盘 · LITEPOLIS',
        'desc_en': 'Calculate daily ASIC profitability (Antminer L11 Pro, L9, ElphaPex DG1+, L7) across LTC + DOGE + BELLS + PEP + LKY + DINGO and test post-2027 halving break-even electricity rates.',
        'desc_zh': '实时测算蚂蚁 L11 Pro / L9 / L7 一挖七币（LTC+DOGE+BELLS+PEP+LKY+DINGO）每日净赚与 2027 年 7 月减半前后的安全关机电价线。',
    },
    '/shield': {
        'canonical': '/shield',
        'title_en': 'Free 10s Litecoin Wallet Anti-Burn Audit, .ltc Pay Card & KOL Referrals · LITEPOLIS',
        'title_zh': '10 秒免费莱特币钱包防误烧体检、.ltc 收款名片与达人推广中心 · LITEPOLIS',
        'desc_en': '100% read-only Litecoin UTXO anti-burn scanner: protect valuable .ltc domains & inscriptions, reclaim trapped LTC dust, publish .ltc payment cards & track creator referral stats.',
        'desc_zh': '免登录、零私钥接触的莱特币全链资产体检：自动锁死珍贵 .ltc 域名与铭文，找回废卡垫底真 LTC，支持达人自助生成推广链接并查看实时引流统计。',
    },
    '/uniscan': {
        'canonical': '/uniscan',
        'title_en': 'UniScan Litecoin Mainnet Block, Live Mempool, Runes & Ordinals Explorer · LITEPOLIS',
        'title_zh': 'UniScan 莱特币主网区块、实时内存池、符文与 2,685 万铭文浏览器 · LITEPOLIS',
        'desc_en': 'Fast, open-source Litecoin blockchain explorer for confirmed blocks, live mempool transactions, 689+ Runes, and 26.85M+ Ordinals inscriptions.',
        'desc_zh': '极速开源的莱特币主网浏览器：支持区块高度、64 位交易哈希、实时内存池广播、主网符文总榜与 2,685 万链上铭文透视。',
    },
    '/ordinals': {
        'canonical': '/ordinals',
        'title_en': 'Litecoin Ordinals Toolkit: LTC-20 3-Ruleset Directory & Non-Custodial PSBT · LITEPOLIS',
        'title_zh': '莱特币铭文老玩家工具箱：LTC-20 三规对账、免托管实盘与永久档案馆 · LITEPOLIS',
        'desc_en': 'Open-consensus LTC-20 token ledger reconciled across 3 rulesets, UTXO-verified BIP-174 atomic swap listings, and PermaVault on-chain archiver.',
        'desc_zh': '服务存量铭文玩家的集成工具台：同时对齐三套账本规则的 LTC-20 行情榜、点对点 0x83 原子挂单与大文件链上永久档案馆。',
    },
    '/pay': {
        'canonical': '/pay',
        'title_en': 'Litecoin PayFi Checkout, .ltc Invoice Link & MWEB Clean Settlement Router · LITEPOLIS',
        'title_zh': '莱特币 PayFi 全球免托管收银台、.ltc 收款码与 MWEB 防冻卡结算路由 · LITEPOLIS',
        'desc_en': 'Create instant non-custodial Litecoin & .ltc payment links with camera-scannable ISO QR codes and compare MWEB-to-clean-USDC cross-chain settlement rails.',
        'desc_zh': '1 秒生成任意 ltc1 地址或 .ltc 域名的全球免托管收款链接与真扫码二维码，并对比 MWEB 隐私币无托管闪兑干净稳定币路由。',
    },
    '/mweb': {
        'canonical': '/mweb',
        'title_en': 'Live Litecoin MWEB Privacy Pool HogEx Tracker, Peg-In/Out & Risk Oracle · LITEPOLIS',
        'title_zh': '莱特币 MWEB 隐私池 HogEx 实时锁仓、逐块进出监控与交易所风控雷达 · LITEPOLIS',
        'desc_en': 'Real-time Litecoin mainnet MWEB HogEx shielded supply (~490K+ LTC), block-by-block Peg-In/Peg-Out flow verification, and exchange confirmation risk oracle.',
        'desc_zh': '直读主网区块 HogEx 共识账本：实时追踪全网 MWEB 隐私池精确锁仓、每块 Peg-In/Peg-Out 进出明细与防增发风控预警。',
    },
}
for _alias, _canon in (
    ('/overview', '/halving'),
    ('/inswap', '/litvm'),
    ('/etf', '/earn'),
    ('/wallet', '/shield'),
    ('/explorer', '/uniscan'),
    ('/ltc20', '/ordinals'),
    ('/market', '/ordinals'),
    ('/inscribe', '/ordinals'),
):
    SPA_ROUTE_SEO[_alias] = SPA_ROUTE_SEO[_canon]


def _esc_attr(s):
    return (
        str(s or '')
        .replace('&', '&amp;')
        .replace('"', '&quot;')
        .replace('<', '&lt;')
        .replace('>', '&gt;')
    )


def _render_seo_index_html(raw_html_bytes, path, query_dict, accept_lang='', force_zh=False, check_subject=''):
    meta = SPA_ROUTE_SEO.get(path)
    if not meta:
        return raw_html_bytes
    q_lang = (query_dict.get('lang') or '').strip().lower()
    if force_zh:
        use_zh = True
    elif q_lang in ('zh', 'en'):
        use_zh = q_lang == 'zh'
    else:
        use_zh = 'zh' in (accept_lang or '').lower()
    html = raw_html_bytes.decode('utf-8')
    raw_title = meta['title_zh'] if use_zh else meta['title_en']
    raw_desc = meta['desc_zh'] if use_zh else meta['desc_en']
    if check_subject:
        subj_clean = check_subject[:64]
        raw_title = (
            f'{subj_clean} · 莱特币链上资产防误烧体检与双标准 .ltc 核验 · LITEPOLIS'
            if use_zh
            else f'{subj_clean} · Litecoin On-Chain Wallet & Dual .ltc Shield Report · LITEPOLIS'
        )
        raw_desc = (
            f'查看 {subj_clean} 的实时莱特币余额、UTXO 铭文防误烧隔离状态、双标准 .ltc 归属或 LitVM 二层交互评分（100% 免托管只读核验）。'
            if use_zh
            else f'Read-only non-custodial Litecoin & L2 report for {subj_clean}: live balance, UTXO inscription anti-burn status, dual-standard .ltc check & LitVM readiness.'
        )
    title = _esc_attr(raw_title)
    desc = _esc_attr(raw_desc)
    canon_path = meta['canonical']
    en_url = f'https://litepolis.com{canon_path}'
    zh_url = 'https://litepolis.com/zh' if canon_path == '/' else f'https://litepolis.com/zh{canon_path}'
    canon_url = zh_url if (force_zh or q_lang == 'zh') else en_url
    html_lang = 'zh-CN' if use_zh else 'en'

    html = html.replace('<html lang="zh-CN">', f'<html lang="{html_lang}">', 1)
    import re as _re
    if check_subject or query_dict.get('q'):
        html = html.replace('<meta name="robots" content="index, follow">', '<meta name="robots" content="noindex, follow">', 1)
    html = _re.sub(r'<title>.*?</title>', f'<title>{title}</title>', html, count=1)
    html = _re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', html, count=1)
    html = _re.sub(
        r'<link rel="canonical" href="[^"]*">',
        (
            f'<link rel="canonical" href="{canon_url}">\n'
            f'  <link rel="alternate" hreflang="en" href="{en_url}">\n'
            f'  <link rel="alternate" hreflang="zh-CN" href="{zh_url}">\n'
            f'  <link rel="alternate" hreflang="x-default" href="{en_url}">'
        ),
        html,
        count=1,
    )
    html = _re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{title}">', html, count=1)
    html = _re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{desc}">', html, count=1)
    html = _re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{canon_url}">', html, count=1)
    html = _re.sub(r'<meta name="twitter:title" content="[^"]*">', f'<meta name="twitter:title" content="{title}">', html, count=1)
    html = _re.sub(r'<meta name="twitter:description" content="[^"]*">', f'<meta name="twitter:description" content="{desc}">', html, count=1)
    ssr_block = ai_geo.render_ssr_overview_html(canon_path, use_zh=use_zh, live_hub_obj=LIVE_HUB.get('hub'))
    html = html.replace('<section id="view-overview" class="view-section fade-in"></section>', f'<section id="view-overview" class="view-section fade-in">{ssr_block}</section>', 1)
    return html.encode('utf-8')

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


def route_action(path, body, client_ip='127.0.0.1'):
    """`POST /v1/action/*`: strictly non-custodial persistent marketplace, PSBT, LiteID, KOL attribution & broadcast actions."""
    eng = MARKET_ENGINE['engine']
    try:
        if path == '/v1/action/track-ref':
            return 200, eng.record_kol_event(body, client_ip=client_ip)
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
        if path == '/v1/live/yield-pools':
            return 200, earn.list_vaults(include_live_pools=True)
        if path == '/v1/live/institutional':
            return 200, macro.ecosystem_intelligence(include_live=True)
        if path == '/v1/live/mweb':
            from . import live_feeds
            warn_ltc = float(query.get('warn_ltc', '2000') or 2000)
            crit_ltc = float(query.get('crit_ltc', '10000') or 10000)
            return 200, live_feeds.fetch_live_mweb_radar(spike_warn_ltc=warn_ltc, spike_crit_ltc=crit_ltc)
        if path == '/v1/live/whales':
            from . import live_feeds
            px = hub.fetch_price()['usd']
            return 200, live_feeds.fetch_live_whales(ltc_usd=px)
        if path == '/v1/live/cycle-signals':
            from . import live_feeds
            p_now = hub.pulse()
            return 200, p_now.get('cycle_signals') or live_feeds.fetch_cycle_signals()
        if path == '/v1/live/payfi-quote':
            return 200, hub.live_payfi_quote(
                merchant=query.get('merchant', '888.ltc'),
                amount_ltc=query.get('amount_ltc'),
                amount_usd=query.get('amount_usd') or query.get('usd'),
                source_mode=query.get('source_mode', 'LTC_MAINNET'),
                settle_asset=query.get('settle_asset', 'LTC_CLEAN'),
                memo=query.get('memo', ''),
            )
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
            return 200, _cached_live_call(f'explorer:{page}', 30.0, lambda: hub.explorer_snapshot(page=page))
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
                rig_cost_usd=float(query.get('rig_cost', '0') or 0),
            )
        if path == '/v1/live/profiles':
            return 200, {'profiles': MARKET_ENGINE['engine'].list_profiles()}
        if path == '/v1/live/profile':
            return 200, MARKET_ENGINE['engine'].get_profile(query.get('handle', '888.ltc'))
        if path == '/v1/live/inscribe-orders':
            return 200, {'orders': MARKET_ENGINE['engine'].list_inscribe_orders()}
        if path == '/v1/live/partner-portal':
            return 200, hub.partner_portal_hub()
        if path == '/v1/live/kol-stats':
            return 200, MARKET_ENGINE['engine'].get_kol_stats(query.get('ref', ''))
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
            return 200, _cached_live_call(f'domain:{names.lower()}', 45.0, lambda: hub.check_domains(names))
        if path == '/v1/live/wallet':
            q = query.get('q', '').strip() or query.get('address', '').strip()
            if not q:
                return 400, {'error': '请输入莱特币地址、0x 地址或 .ltc 域名'}
            return 200, _cached_live_call(f'wallet:{q.lower()}', 45.0, lambda: hub.scan_wallet(q))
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

        def _etag_matches(self, etag):
            inm = (self.headers.get('If-None-Match') or '').strip()
            if not inm or not etag:
                return False
            clean = lambda s: s.strip().removeprefix('W/').strip('"')
            want = clean(etag)
            for part in inm.split(','):
                p = part.strip()
                if p == '*' or clean(p) == want:
                    return True
            return False

        def _send_bytes(self, status, content_type, body, extra_headers=None, cache_control='no-store', allow_frame=False):
            etag = None
            if status == 200 and body and cache_control and not cache_control.startswith('no-store'):
                etag = 'W/"' + hashlib.sha256(body).hexdigest()[:16] + '"'
                if self._etag_matches(etag):
                    self.send_response(304)
                    self.send_header('ETag', etag)
                    self.send_header('Cache-Control', cache_control)
                    for hk, hv in (extra_headers or {}).items():
                        self.send_header(hk, hv)
                    self.end_headers()
                    return
            out_body = body
            is_compressible = any(
                content_type.startswith(p)
                for p in ('text/', 'application/json', 'application/javascript', 'application/xml', 'image/svg+xml')
            )
            accept_enc = (self.headers.get('Accept-Encoding') or '').lower()
            use_gzip = status == 200 and is_compressible and len(body) >= 512 and 'gzip' in accept_enc
            if use_gzip:
                out_body = gzip.compress(body, compresslevel=5)
            self.send_response(status)
            self.send_header('Content-Type', content_type)
            if etag:
                self.send_header('ETag', etag)
            if is_compressible:
                self.send_header('Vary', 'Accept-Encoding')
            if use_gzip:
                self.send_header('Content-Encoding', 'gzip')
            for hk, hv in (extra_headers or {}).items():
                self.send_header(hk, hv)
            self.send_header('Content-Length', str(len(out_body)))
            self.send_header('Cache-Control', cache_control)
            self.send_header('X-Content-Type-Options', 'nosniff')
            if not allow_frame:
                self.send_header('X-Frame-Options', 'DENY')
            csp = (
                "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-src 'self'; manifest-src 'self'; worker-src 'self'"
                + ("; frame-ancestors *" if allow_frame else "")
            )
            self.send_header('Content-Security-Policy', csp)
            self.end_headers()
            if not getattr(self, '_head_only', False):
                self.wfile.write(out_body)

        def do_HEAD(self):
            self._head_only = True
            try:
                self.do_GET()
            finally:
                self._head_only = False

        def _send_json(self, status, payload, extra_headers=None):
            raw = json.dumps(payload, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
            cc = 'no-store'
            if extra_headers and 'Cache-Control' in extra_headers:
                hdrs = dict(extra_headers)
                cc = hdrs.pop('Cache-Control')
                extra_headers = hdrs
            self._send_bytes(status, 'application/json; charset=utf-8', raw, extra_headers=extra_headers, cache_control=cc)

        def do_POST(self):
            parsed = urlsplit(self.path)
            if parsed.path == '/mcp':
                try:
                    clen = int(self.headers.get('Content-Length') or 0)
                except ValueError:
                    clen = 0
                if clen <= 0 or clen > 131_072:
                    self._send_json(413, {'error': 'invalid request body size (max 128 KB)'})
                    return
                try:
                    body = json.loads(self.rfile.read(clen).decode('utf-8'))
                    if not isinstance(body, dict):
                        raise ValueError('JSON object required')
                except Exception:
                    self._send_json(400, {'jsonrpc': '2.0', 'id': None, 'error': {'code': -32700, 'message': 'Parse error'}})
                    return
                resp = ai_geo.handle_mcp_rpc(body, index, route_live)
                self._send_json(200, resp, extra_headers={'Access-Control-Allow-Origin': '*'})
                return
            if not parsed.path.startswith('/v1/action/'):
                self._send_json(405, {'error': 'POST allowed only on /mcp or /v1/action/* endpoints'})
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
            client_ip = (
                (self.headers.get('X-Forwarded-For') or '').split(',')[0].strip()
                or (self.client_address[0] if self.client_address else '127.0.0.1')
            )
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
            status, payload = route_action(parsed.path, body, client_ip=client_ip)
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
            raw_path = parsed.path.rstrip('/') or '/'
            force_zh = False
            path = raw_path
            if raw_path == '/zh':
                force_zh = True
                path = '/'
            elif raw_path.startswith('/zh/'):
                force_zh = True
                path = raw_path[3:] or '/'
            n_tools = len(ai_geo.MCP_TOOLS)

            if path == '/mcp':
                guide = (
                    '# LITEPOLIS MCP Server (Streamable HTTP · Protocol 2025-06-18)\n'
                    'Endpoint: POST https://litepolis.com/mcp\n'
                    f'Authentication: None required ({n_tools} free read-only Litecoin 2027 tools)\n'
                    '1-Click Cursor & VS Code Hub: https://litepolis.com/mcp-hub\n'
                    'Auto-Install Guide: https://litepolis.com/llms-install.md\n'
                    'MCP Card: https://litepolis.com/.well-known/mcp.json\n'
                    'A2A Agent Card: https://litepolis.com/.well-known/agent.json\n'
                    'AI Catalog: https://litepolis.com/.well-known/ai-catalog.json\n'
                    'OpenAPI 3.1: https://litepolis.com/openapi.json\n'
                    'Contact: hello@litepolis.com\n'
                ).encode('utf-8')
                self._send_bytes(200, 'text/plain; charset=utf-8', guide, cache_control='public, max-age=3600')
                return

            if path in ('/.well-known/security.txt', '/security.txt'):
                sec_txt = (
                    'Contact: mailto:hello@litepolis.com\n'
                    'Expires: 2027-12-31T23:59:59.000Z\n'
                    'Preferred-Languages: en, zh\n'
                    'Canonical: https://litepolis.com/.well-known/security.txt\n'
                    'Policy: https://litepolis.com/privacy\n'
                ).encode('utf-8')
                self._send_bytes(200, 'text/plain; charset=utf-8', sec_txt, cache_control='public, max-age=3600')
                return

            if path in ('/.well-known/oauth-protected-resource', '/.well-known/oauth-protected-resource/mcp'):
                self._send_json(200, {
                    'resource': 'https://litepolis.com/mcp',
                    'resource_name': 'Litepolis 2027 Litecoin Ecosystem Read-Only MCP',
                    'resource_documentation': 'https://litepolis.com/llms.txt',
                    'bearer_methods_supported': ['header'],
                    'scopes_supported': ['litecoin:read'],
                    'authorization_required': False,
                    'note': f'All {n_tools} Litepolis MCP tools are free and read-only; no API key or token required.',
                }, extra_headers={'Cache-Control': 'public, max-age=600', 'Access-Control-Allow-Origin': '*'})
                return

            if path == '/.well-known/ai-catalog.json':
                self._send_json(200, {
                    'schema_version': '1.0',
                    'name': 'Litepolis',
                    'url': 'https://litepolis.com',
                    'contact': 'hello@litepolis.com',
                    'license': 'CC-BY-4.0',
                    'description': 'Litecoin 2027 halving, live MWEB HogEx privacy pool ledger, 7-coin Scrypt merge-mining calculator, LitVM Chain 4441 hub, cbLTC DeFi yields & .ltc PayFi.',
                    'llms_txt': 'https://litepolis.com/llms.txt',
                    'llms_full_txt': 'https://litepolis.com/llms-full.txt',
                    'llms_install_md': 'https://litepolis.com/llms-install.md',
                    'mcp_hub': 'https://litepolis.com/mcp-hub',
                    'openapi': 'https://litepolis.com/openapi.json',
                    'agent_card': 'https://litepolis.com/.well-known/agent.json',
                    'mcp_servers': [{
                        'name': 'com.litepolis/mcp',
                        'endpoint': 'https://litepolis.com/mcp',
                        'server_card': 'https://litepolis.com/.well-known/mcp/server-card.json',
                        'tools': n_tools,
                        'auth_required': False,
                    }],
                    'datasets': [
                        'https://litepolis.com/datasets/pulse.json',
                        'https://litepolis.com/datasets/mweb.json',
                        'https://litepolis.com/datasets/mining.json',
                        'https://litepolis.com/datasets/yield.json',
                    ],
                }, extra_headers={'Cache-Control': 'public, max-age=600', 'Access-Control-Allow-Origin': '*'})
                return

            if path in ('/.well-known/mcp.json', '/.well-known/mcp', '/.well-known/mcp/server-card.json', '/.well-known/mcp/server-card', '/mcp/server-card', '/mcp/server-card.json'):
                self._send_json(200, ai_geo.build_mcp_server_card(), extra_headers={'Cache-Control': 'public, max-age=3600', 'Access-Control-Allow-Origin': '*'})
                return

            if path in ('/.well-known/agent.json', '/.well-known/agent-card.json', '/.well-known/agents.json'):
                self._send_json(200, ai_geo.build_a2a_agent_card(), extra_headers={'Cache-Control': 'public, max-age=3600', 'Access-Control-Allow-Origin': '*'})
                return

            if path == '/openapi.json':
                self._send_json(200, ai_geo.build_openapi_spec(), extra_headers={'Cache-Control': 'public, max-age=3600', 'Access-Control-Allow-Origin': '*'})
                return

            if path == '/llms-install.md':
                self._send_bytes(200, 'text/markdown; charset=utf-8', growth_seo.build_llms_install_md(ai_geo.MCP_TOOLS).encode('utf-8'), cache_control='public, max-age=3600')
                return

            if path == '/llms-full.txt':
                self._send_bytes(200, 'text/plain; charset=utf-8', ai_geo.build_llms_full_txt().encode('utf-8'), cache_control='public, max-age=3600')
                return

            if path in ('/badge/halving.svg', '/badge/mweb.svg'):
                kind = 'mweb' if 'mweb' in path else 'halving'
                svg_bytes = growth_seo.build_live_svg_badge(kind, LIVE_HUB.get('hub'))
                self._send_bytes(200, 'image/svg+xml; charset=utf-8', svg_bytes, extra_headers={'Access-Control-Allow-Origin': '*'}, cache_control='public, max-age=120')
                return

            if path in ('/datasets/pulse.json', '/datasets/mweb.json', '/datasets/mining.json', '/datasets/yield.json'):
                ds_map = {
                    '/datasets/pulse.json': ('/v1/live/pulse', {}),
                    '/datasets/mweb.json': ('/v1/live/mweb', {}),
                    '/datasets/mining.json': ('/v1/live/mining', {}),
                    '/datasets/yield.json': ('/v1/live/yield-pools', {}),
                }
                ep, eq = ds_map[path]
                st_d, data_d = route_live(ep, eq)
                wrapped = {
                    'license': 'https://creativecommons.org/licenses/by/4.0/',
                    'attribution': 'LITEPOLIS (https://litepolis.com)',
                    'dataset': path,
                    'generated_at': int(time.time()),
                    'data': data_d,
                }
                raw_ds = json.dumps(wrapped, ensure_ascii=False, indent=2).encode('utf-8')
                self._send_bytes(st_d, 'application/json; charset=utf-8', raw_ds, extra_headers={'Access-Control-Allow-Origin': '*'}, cache_control='public, max-age=180')
                return

            if path == '/mcp-hub':
                html_mcp = growth_seo.render_mcp_hub_html(ai_geo.MCP_TOOLS, LIVE_HUB.get('hub'), use_zh=force_zh)
                self._send_bytes(200, 'text/html; charset=utf-8', html_mcp, cache_control='public, max-age=180, stale-while-revalidate=600')
                return

            if path == '/guides':
                html_g = growth_seo.render_guides_index_html(LIVE_HUB.get('hub'), use_zh=force_zh)
                self._send_bytes(200, 'text/html; charset=utf-8', html_g, cache_control='public, max-age=180, stale-while-revalidate=600')
                return

            if path.startswith('/guides/') and len(path) <= 96:
                g_tail = path[len('/guides/'):]
                if g_tail.endswith('.md'):
                    md_g = growth_seo.build_guide_markdown(g_tail[:-3], LIVE_HUB.get('hub'))
                    if md_g is not None:
                        self._send_bytes(200, 'text/markdown; charset=utf-8', md_g.encode('utf-8'), cache_control='public, max-age=300')
                        return
                else:
                    html_gd = growth_seo.render_guide_detail_html(g_tail, LIVE_HUB.get('hub'), use_zh=force_zh)
                    if html_gd is not None:
                        self._send_bytes(200, 'text/html; charset=utf-8', html_gd, cache_control='public, max-age=180, stale-while-revalidate=600')
                        return

            if path.endswith('.md') and '/' not in path[1:]:
                md_text = ai_geo.build_markdown_mirror(path[1:-3], live_hub_obj=LIVE_HUB.get('hub'))
                if md_text is not None:
                    self._send_bytes(200, 'text/markdown; charset=utf-8', md_text.encode('utf-8'), cache_control='public, max-age=3600')
                    return

            is_check_deep = path.startswith('/check/') and 7 < len(path) <= 120
            if path in STATIC_FILES or (path.startswith('/pay/') and len(path) <= 96) or is_check_deep:
                check_subj = unquote(path[7:]).strip() if is_check_deep else ''
                lookup_path = '/shield' if is_check_deep else ('/pay' if path.startswith('/pay/') else path)
                fname, ctype = STATIC_FILES[lookup_path]
                fpath = WEB_DIR / fname
                if not fpath.is_file():
                    self._send_json(404, {'error': 'static asset missing'})
                    return
                raw_bytes = _read_static_cached(fpath)
                extra_hdrs = None
                if fname == 'index.html':
                    raw_q = parse_qs(parsed.query, keep_blank_values=True)
                    flat_q = {k: v[0] for k, v in raw_q.items() if v}
                    raw_bytes = _render_seo_index_html(
                        raw_bytes,
                        lookup_path,
                        flat_q,
                        self.headers.get('Accept-Language', ''),
                        force_zh=force_zh,
                        check_subject=check_subj or flat_q.get('q', ''),
                    )
                    md_alt = 'index.md' if lookup_path == '/' else f"{lookup_path.lstrip('/')}.md"
                    extra_hdrs = {
                        'Link': f'<https://litepolis.com/llms.txt>; rel="describedby", <https://litepolis.com/.well-known/mcp.json>; rel="service-desc", <https://litepolis.com/{md_alt}>; rel="alternate"; type="text/markdown"'
                    }
                if lookup_path in ('/og-card.png', '/x-header-1500x500.png', '/icon-192.png', '/icon-512.png', '/favicon.ico', '/robots.txt', '/sitemap.xml', '/llms.txt', '/c7e9a4b21f8d4e6093a5c2d8f1b7e409.txt'):
                    cc = 'public, max-age=3600'
                elif ctype.startswith('text/html') or ctype.startswith('application/javascript') or ctype.startswith('text/css'):
                    cc = 'public, max-age=180, stale-while-revalidate=300'
                else:
                    cc = 'public, max-age=300'
                self._send_bytes(200, ctype, raw_bytes, extra_headers=extra_hdrs, cache_control=cc, allow_frame=(fname == 'widget.html'))
                return

            if path in WALLET_EXT_FILES:
                fname, ctype = WALLET_EXT_FILES[path]
                fpath = WALLET_EXT_DIR / fname
                if not fpath.is_file():
                    self._send_json(404, {'error': 'wallet extension asset missing'})
                    return
                self._send_bytes(200, ctype, fpath.read_bytes())
                return

            if path == '/health':
                status, payload = route_live('/v1/live/health', {})
                self._send_json(status, payload, extra_headers={'Cache-Control': 'no-store'})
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
    LIVE_HUB['hub'].start_hub_warmer()
    from . import live_feeds
    live_feeds.start_background_warmer()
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
