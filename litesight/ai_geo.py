"""LITEPOLIS AI Agent, MCP, A2A, OpenAPI & GEO/SSR Markdown Engine."""
import json
from . import __version__, shield

SITE_URL = 'https://litepolis.com'
CONTACT_EMAIL = 'hello@litepolis.com'

MCP_TOOLS = [
    {
        'name': 'litecoin_halving_pulse',
        'description': 'Get live Litecoin 2027 Halving #4 countdown (block #3,360,000, reward cutting 6.25 -> 3.125 LTC), current block height, real-time LTC price, and inscription metrics.',
        'inputSchema': {'type': 'object', 'properties': {}, 'additionalProperties': False},
    },
    {
        'name': 'litecoin_mining_profitability',
        'description': 'Get live Litecoin Scrypt network hashrate, mining difficulty, and 7-coin merged-mining yields (LTC + DOGE + BELLS + PEP + LKY + DINGO) plus post-2027 halving shutdown rates.',
        'inputSchema': {'type': 'object', 'properties': {}, 'additionalProperties': False},
    },
    {
        'name': 'litecoin_litvm_status',
        'description': 'Get live LitVM Layer-2 (Chain ID 4441) block height, RPC/gas status, zkLTC faucet links, and ecosystem apps.',
        'inputSchema': {'type': 'object', 'properties': {}, 'additionalProperties': False},
    },
    {
        'name': 'litecoin_mweb_audit',
        'description': 'Live Litecoin Mainnet MWEB (MimbleWimble Extension Blocks) HogEx shielded supply (~490K+ LTC), block-by-block Peg-In/Peg-Out conservation check, and CEX confirmation risk oracle.',
        'inputSchema': {
            'type': 'object',
            'properties': {
                'warn_ltc': {'type': 'integer', 'description': 'Warning threshold in LTC (default 2000).'},
                'crit_ltc': {'type': 'integer', 'description': 'Critical threshold in LTC (default 10000).'},
            },
            'additionalProperties': False,
        },
    },
    {
        'name': 'litecoin_cycle_and_whales',
        'description': 'Get live LTC/BTC exchange rate & relative strength, Grayscale LTCN NAV discount & LITS $108 cost-basis stress meter, 4-cycle halving front-run clock, and live mainnet/mempool whale movements.',
        'inputSchema': {'type': 'object', 'properties': {}, 'additionalProperties': False},
    },
    {
        'name': 'litecoin_payfi_checkout',
        'description': 'Generate a non-custodial Litecoin / .ltc BIP-21 invoice link and compare MWEB-to-clean-USDC cross-chain settlement quotes (NEAR Intents, Chainflip, THORChain).',
        'inputSchema': {
            'type': 'object',
            'properties': {
                'merchant': {'type': 'string', 'description': 'Recipient .ltc domain or ltc1... address (e.g. 888.ltc)'},
                'amount_usd': {'type': 'number', 'description': 'Invoice amount in USD (default 100)'},
                'source_mode': {'type': 'string', 'description': 'LTC_MAINNET, LTC_MWEB, or CBLTC_BASE'},
                'settle_asset': {'type': 'string', 'description': 'LTC_CLEAN, USDC_BASE, USDC_ARB, USDC_TRON, or ZKLTC_LITVM'},
            },
            'additionalProperties': False,
        },
    },
    {
        'name': 'litecoin_resolve_ltc_name',
        'description': 'Dual-standard .ltc domain resolver: checks both Litecoin Ordinals First-is-First inscriptions and Unstoppable Domains (Nexus Wallet / Polygon UNS) on-chain records to prevent cross-standard mis-sends.',
        'inputSchema': {
            'type': 'object',
            'properties': {
                'domain': {'type': 'string', 'description': 'Litecoin domain name such as 888.ltc'},
            },
            'required': ['domain'],
            'additionalProperties': False,
        },
    },
    {
        'name': 'litecoin_live_yield_and_etf',
        'description': 'Get live DeFiLlama mainnet cbLTC/LTC DeFi yield pools (APY & TVL on Base/BSC/Solana) plus real-time Wall Street quotes for Nasdaq Spot ETF (LTCC), Grayscale (LTCN), and Lite Strategy (LITS).',
        'inputSchema': {'type': 'object', 'properties': {}, 'additionalProperties': False},
    },
    {
        'name': 'litecoin_wallet_audit',
        'description': 'Run a 100% read-only Litecoin wallet or domain audit (supports ltc1.../L.../M... mainnet addresses, 0x... LitVM/Base addresses, .ltc names, or comma-separated multi-wallet bundles): returns confirmed balance, UTXO inscription anti-burn classification, dual-standard .ltc ownership, or 0-100 LitVM airdrop readiness score.',
        'inputSchema': {
            'type': 'object',
            'properties': {
                'query': {'type': 'string', 'description': 'Litecoin address, 0x EVM address, .ltc domain (e.g. 888.ltc), or comma-separated bundle'},
            },
            'required': ['query'],
            'additionalProperties': False,
        },
    },
    {
        'name': 'litecoin_portal_health',
        'description': 'Check LITEPOLIS mainnet indexer sync health, API endpoints, and non-custodial verification methodology.',
        'inputSchema': {'type': 'object', 'properties': {}, 'additionalProperties': False},
    },
]


def build_mcp_server_card():
    return {
        'name': 'com.litepolis/litecoin-mcp',
        'title': 'LITEPOLIS Litecoin 2027 Ecosystem MCP Server',
        'description': 'Free, read-only, zero-key Streamable HTTP MCP server for Litecoin 2027 Halving #4 countdown, Scrypt 7-coin merged-mining calculator, LitVM Layer-2 telemetry, MWEB audits, and .ltc domain resolution.',
        'version': __version__,
        'protocolVersion': '2025-06-18',
        'homepage': SITE_URL,
        'repository': 'https://github.com/fuxuefei1015/litepolis',
        'contact': {'email': CONTACT_EMAIL, 'url': f'{SITE_URL}/about'},
        'authentication': {'type': 'none', 'required': False},
        'transport': {'type': 'streamable-http', 'endpoint': f'{SITE_URL}/mcp'},
        'remotes': [{'type': 'streamable-http', 'url': f'{SITE_URL}/mcp'}],
        'capabilities': {'tools': {'listChanged': False}},
        'tools': MCP_TOOLS,
    }


def build_a2a_agent_card():
    return {
        'name': 'LITEPOLIS Litecoin Intelligence Agent',
        'description': 'Non-custodial Litecoin 2027 super-portal agent providing live Halving #4 countdown, Spot ETF & corporate treasury telemetry, LitVM Layer-2 status, Scrypt merged-mining math, MWEB audits, and LTC-20 inscription lookup.',
        'url': SITE_URL,
        'version': __version__,
        'provider': {'organization': 'LITEPOLIS', 'url': SITE_URL, 'email': CONTACT_EMAIL},
        'documentationUrl': f'{SITE_URL}/llms.txt',
        'capabilities': {'streaming': False, 'pushNotifications': False},
        'defaultInputModes': ['application/json', 'text/plain'],
        'defaultOutputModes': ['application/json', 'text/markdown'],
        'interfaces': [
            {'type': 'mcp', 'transport': 'streamable-http', 'url': f'{SITE_URL}/mcp'},
            {'type': 'openapi', 'url': f'{SITE_URL}/openapi.json'},
            {'type': 'llms-txt', 'url': f'{SITE_URL}/llms.txt'},
        ],
        'skills': [
            {'id': t['name'], 'name': t['name'], 'description': t['description']}
            for t in MCP_TOOLS
        ],
    }


def build_openapi_spec():
    return {
        'openapi': '3.1.0',
        'info': {
            'title': 'LITEPOLIS — Litecoin 2027 Ecosystem Read-Only API & MCP',
            'version': __version__,
            'description': 'Non-custodial read-only Litecoin API covering 2027 Halving #4 (#3,360,000), Spot ETF (LTCC) & treasury radar, LitVM Layer-2 (Chain 4441), Scrypt 7-coin merged mining, MWEB risk audits, and .ltc names.',
            'contact': {'name': 'LITEPOLIS', 'email': CONTACT_EMAIL, 'url': f'{SITE_URL}/about'},
        },
        'servers': [{'url': SITE_URL}],
        'paths': {
            '/mcp': {'post': {'summary': 'Streamable HTTP MCP JSON-RPC 2.0 endpoint (10 free read-only Litecoin tools)', 'responses': {'200': {'description': 'JSON-RPC 2.0 response'}}}},
            '/mcp-hub': {'get': {'summary': '1-click Cursor / VS Code MCP installer & CC BY 4.0 Open Datasets Hub', 'responses': {'200': {'description': 'HTML page'}}}},
            '/llms-install.md': {'get': {'summary': 'Zero-key MCP auto-installation guide for AI coding agents', 'responses': {'200': {'description': 'Markdown guide'}}}},
            '/.well-known/ai-catalog.json': {'get': {'summary': 'Unified AI service, MCP, A2A, OpenAPI & CC BY 4.0 dataset catalog', 'responses': {'200': {'description': 'Catalog JSON'}}}},
            '/datasets/pulse.json': {'get': {'summary': 'CC BY 4.0 live Litecoin 2027 Halving, price & cycle wind-vane dataset', 'responses': {'200': {'description': 'Dataset JSON'}}}},
            '/v1/live/wallet': {'get': {'summary': 'Read-only Litecoin L1, 0x LitVM/Base & dual-standard .ltc wallet audit (?q=888.ltc)', 'responses': {'200': {'description': 'Wallet audit JSON'}}}},
            '/health': {'get': {'summary': 'Portal sync health and upstream status', 'responses': {'200': {'description': 'Health JSON'}}}},
            '/v1/live/pulse': {'get': {'summary': 'Real-time LTC price, 2027 Halving #4 countdown, MWEB live supply & cycle signals', 'responses': {'200': {'description': 'Live pulse JSON'}}}},
            '/v1/live/mweb': {'get': {'summary': 'Live mainnet MWEB HogEx shielded supply, block Peg-In/Out flow & CEX risk oracle', 'responses': {'200': {'description': 'Live MWEB JSON'}}}},
            '/v1/live/whales': {'get': {'summary': 'Live mainnet & mempool large LTC transfers + MWEB flow radar', 'responses': {'200': {'description': 'Live whales JSON'}}}},
            '/v1/live/cycle-signals': {'get': {'summary': 'LTC/BTC ratio, Grayscale LTCN NAV discount, LITS treasury & 4-cycle halving clock', 'responses': {'200': {'description': 'Cycle signals JSON'}}}},
            '/v1/live/payfi-quote': {'get': {'summary': 'Non-custodial .ltc / LTC BIP-21 checkout invoice & MWEB clean settlement router', 'responses': {'200': {'description': 'PayFi quote JSON'}}}},
            '/v1/live/yield-pools': {'get': {'summary': 'Live DeFiLlama cbLTC/LTC DeFi yield pools (APY & TVL) + ERC-4626 simulator specs', 'responses': {'200': {'description': 'Live yield pools JSON'}}}},
            '/v1/live/institutional': {'get': {'summary': 'Real-time Wall Street Litecoin Spot ETF (LTCC), LTCN & Lite Strategy (LITS) quotes', 'responses': {'200': {'description': 'Institutional quotes JSON'}}}},
            '/v1/live/mining': {'get': {'summary': 'Live Scrypt hashrate, difficulty, and 7-coin merged-mining yields', 'responses': {'200': {'description': 'Mining telemetry JSON'}}}},
            '/v1/live/litvm': {'get': {'summary': 'Live LitVM Layer-2 (Chain ID 4441) block height and gas status', 'responses': {'200': {'description': 'LitVM status JSON'}}}},
            '/v1/live/domain': {'get': {'summary': 'Dual-standard .ltc resolver (Ordinals First-is-First + Polygon UNS / Nexus Wallet)', 'responses': {'200': {'description': 'Dual-standard domain JSON'}}}},
            '/v1/live/health': {'get': {'summary': 'Portal sync health and upstream status', 'responses': {'200': {'description': 'Health JSON'}}}},
            '/v1/shield/audit': {'get': {'summary': 'MWEB privacy layer flow and anomaly audit', 'responses': {'200': {'description': 'MWEB audit JSON'}}}},
            '/v1/names': {'get': {'summary': 'Resolve a .ltc on-chain domain name (?domain=888.ltc)', 'responses': {'200': {'description': 'Domain record JSON'}}}},
            '/.well-known/mcp.json': {'get': {'summary': 'MCP discovery card', 'responses': {'200': {'description': 'MCP metadata JSON'}}}},
            '/.well-known/agent.json': {'get': {'summary': 'Google A2A Agent Card', 'responses': {'200': {'description': 'A2A metadata JSON'}}}},
        },
    }


def handle_mcp_rpc(body, index, route_live_fn):
    req_id = body.get('id')
    method = body.get('method', '')
    params = body.get('params') or {}

    if method == 'initialize':
        return {
            'jsonrpc': '2.0',
            'id': req_id,
            'result': {
                'protocolVersion': '2025-06-18',
                'capabilities': {'tools': {'listChanged': False}},
                'serverInfo': {'name': 'com.litepolis/litecoin-mcp', 'version': __version__},
                'instructions': 'LITEPOLIS provides free, read-only Litecoin 2027 Halving #4, Scrypt 7-coin merged mining, LitVM Layer-2, MWEB audit, and .ltc domain resolution tools.',
            },
        }
    if method == 'ping':
        return {'jsonrpc': '2.0', 'id': req_id, 'result': {}}
    if method == 'notifications/initialized':
        return {'jsonrpc': '2.0', 'id': req_id, 'result': {}}
    if method == 'tools/list':
        return {'jsonrpc': '2.0', 'id': req_id, 'result': {'tools': MCP_TOOLS}}
    if method == 'tools/call':
        tname = params.get('name', '')
        args = params.get('arguments') or {}
        try:
            if tname == 'litecoin_halving_pulse':
                _, data = route_live_fn('/v1/live/pulse', {})
            elif tname == 'litecoin_mining_profitability':
                _, data = route_live_fn('/v1/live/mining', {})
            elif tname == 'litecoin_litvm_status':
                _, data = route_live_fn('/v1/live/litvm', {})
            elif tname == 'litecoin_mweb_audit':
                warn_ltc = str(args.get('warn_ltc', 2000))
                crit_ltc = str(args.get('crit_ltc', 10000))
                _, live_mweb = route_live_fn('/v1/live/mweb', {'warn_ltc': warn_ltc, 'crit_ltc': crit_ltc})
                if live_mweb and live_mweb.get('recent_blocks'):
                    data = live_mweb
                else:
                    data = shield.audit_mweb_risk(index, spike_warn_ltc=int(warn_ltc), spike_crit_ltc=int(crit_ltc))
            elif tname == 'litecoin_cycle_and_whales':
                _, cyc = route_live_fn('/v1/live/cycle-signals', {})
                _, wh = route_live_fn('/v1/live/whales', {})
                data = {'cycle_signals': cyc, 'live_whales': wh}
            elif tname == 'litecoin_payfi_checkout':
                q = {
                    'merchant': str(args.get('merchant', '888.ltc')),
                    'amount_usd': str(args.get('amount_usd', 100)),
                    'source_mode': str(args.get('source_mode', 'LTC_MAINNET')),
                    'settle_asset': str(args.get('settle_asset', 'LTC_CLEAN')),
                }
                _, data = route_live_fn('/v1/live/payfi-quote', q)
            elif tname == 'litecoin_resolve_ltc_name':
                dom = str(args.get('domain', '')).strip()
                if not dom:
                    raise ValueError('domain parameter is required (e.g. 888.ltc)')
                from . import live_feeds
                ord_rec = index.resolve_name(dom) or {'domain': dom, 'registered': False}
                uns_rec = live_feeds.resolve_unstoppable_ltc(dom) if dom.lower().endswith('.ltc') else None
                data = {
                    'domain': dom.lower(),
                    'ordinals_first_is_first': ord_rec,
                    'unstoppable_nexus_uns': uns_rec,
                }
            elif tname == 'litecoin_live_yield_and_etf':
                _, ydata = route_live_fn('/v1/live/yield-pools', {})
                _, idata = route_live_fn('/v1/live/institutional', {})
                data = {
                    'live_mainnet_yield_pools': ydata.get('live_mainnet_pools'),
                    'institutional_quotes': idata.get('institutional'),
                    'quote_source': idata.get('quote_source'),
                }
            elif tname == 'litecoin_wallet_audit':
                q_str = str(args.get('query', '')).strip()
                if not q_str:
                    raise ValueError('query parameter is required (e.g. 888.ltc or ltc1q... or 0x...)')
                st_w, data = route_live_fn('/v1/live/wallet', {'q': q_str})
                if st_w >= 400:
                    raise ValueError(data.get('error') or f'HTTP {st_w}')
            elif tname == 'litecoin_portal_health':
                _, data = route_live_fn('/v1/live/health', {})
            else:
                return {'jsonrpc': '2.0', 'id': req_id, 'error': {'code': -32601, 'message': f'Unknown tool: {tname}'}}
            return {
                'jsonrpc': '2.0',
                'id': req_id,
                'result': {
                    'content': [{'type': 'text', 'text': json.dumps(data, ensure_ascii=False, indent=2)}],
                    'structuredContent': data if isinstance(data, dict) else {'data': data},
                },
            }
        except Exception as exc:
            return {
                'jsonrpc': '2.0',
                'id': req_id,
                'result': {
                    'isError': True,
                    'content': [{'type': 'text', 'text': f'Error executing {tname}: {exc}'}],
                },
            }
    return {'jsonrpc': '2.0', 'id': req_id, 'error': {'code': -32601, 'message': f'Method not found: {method}'}}


ROUTE_SSR_PROFILES = {
    '/': (
        'LITEPOLIS — Litecoin 2027 Halving, Spot ETF, MWEB & Layer-2 Super-Portal',
        'LITEPOLIS — 莱特币 2027 第四次减半、现货 ETF、MWEB 与二层生态总入口',
        'LITEPOLIS is a 100% non-custodial, open-source command center for the Litecoin 2027 cycle: live Halving #4 countdown at Block #3,360,000 (reward dropping from 6.25 to 3.125 LTC and annual inflation falling to ~1.80%), Nasdaq Spot ETF (LTCC) and corporate treasury tracking, LitVM Layer-2 (Chain ID 4441) quests, Base cbLTC yield comparison, Scrypt 7-coin merged-mining calculator, MWEB privacy analytics, LTC-20 inscriptions, and a 10-second read-only UTXO anti-burn audit.',
        'LITEPOLIS 是 100% 非托管、开源透明的莱特币 2027 周期全生态门户：实时追踪第 4 次减半（区块 #3,360,000，区块奖励由 6.25 降至 3.125 LTC，年通胀率降至约 1.80%）、美股现货 ETF (LTCC) 与企业财库、LitVM 二层生态（Chain ID 4441）、Base 链 cbLTC 生息比价、Scrypt 一挖七币矿机收益计算、MWEB 隐私层监控、LTC-20 铭文浏览器与 10 秒免费钱包防误烧体检。',
    ),
    '/halving': (
        'Litecoin 2027 Halving #4 Countdown (#3,360,000) & Inflation Curve',
        '2027 莱特币第四次减半精确倒计时（#3,360,000）与通胀减半曲线',
        'Track Litecoin Halving #4 in real time: every 840,000 blocks (~4 years), Litecoin block subsidy halves. At Block #3,360,000 (projected July 2027), the reward drops from 6.25 LTC to 3.125 LTC, cutting daily new issuance from 3,600 LTC to 1,800 LTC and reducing annual inflation to ~1.80% — lower than physical gold.',
        '实时追踪莱特币第四次减半：每 840,000 个区块（约 4 年）区块奖励减半一次。预计 2027 年 7 月到达第 3,360,000 区块时，区块奖励将从 6.25 LTC 降至 3.125 LTC，每日新增发行从 3,600 枚腰斩至 1,800 枚，年通胀率降至约 1.80%。',
    ),
    '/litvm': (
        'LitVM Layer-2 Ecosystem Directory, zkLTC Faucet & On-Chain Readiness',
        'LitVM 莱特币二层生态实测导航、zkLTC 官方水龙头与 0x 链上交互核验',
        'Explore LitVM (Chain ID 4441), the EVM-compatible zkRollup Layer-2 bringing smart contracts, DeFi liquidity, and RWA commodity settlement to Litecoin. Add Chain 4441 in one click, claim free zkLTC testnet gas, verify live 0x RPC activity, and access 9 verified ecosystem apps including Arkada, Superboard, LiteSwap, BitcoinOS Grail Bridge, Lester Labs, ZNS, and Toto Finance.',
        '一站式接入莱特币二层网络 LitVM（Chain ID 4441）：一键写入钱包网络、直达官方水龙头领币、实时核验 0x 钱包真实链上交易笔数，并直达 Arkada、Superboard、LiteSwap、BitcoinOS Grail 跨链桥、Lester Labs、ZNS 与 Toto Finance 等 9 大实测生态入口。',
    ),
    '/earn': (
        'Live Mainnet Litecoin Yield (Base cbLTC) & Wall Street Spot ETF Tracker',
        '主网 LTC / cbLTC 真实生息比价（DeFiLlama 实时）与华尔街现货 ETF 看板',
        'Compare live DeFiLlama-verified non-custodial Litecoin yields across Base Mainnet cbLTC lending and LP pools (Morpho, Aerodrome) with an instant net-return calculator, while tracking Nasdaq Spot ETF (LTCC), Grayscale LTCN NAV discount, and corporate LTC treasuries.',
        '实时拉取 DeFiLlama 主网已上线 Base cbLTC 借贷与流动性池真实利率并即时测算到期本息，同步追踪纳斯达克现货 ETF (LTCC)、灰度 LTCN 净值折溢价与美股上市公司财库持仓。',
    ),
    '/mining': (
        'Litecoin Scrypt 7-Coin Merged-Mining Calculator & 2027 Shutdown Test',
        '莱特币 Scrypt 一挖七币矿机收益计算器与 2027 减半关机电价测算',
        'Model real-time Scrypt ASIC profitability for Antminer L11 Pro, L9, L7, and ElphaPex DG1+ across 7 merged-mined coins (LTC + DOGE + BELLS + PEP + LKY + DINGO + JKC) and stress-test break-even electricity rates before and after the July 2027 halving.',
        '实时测算蚂蚁 L11 Pro、L9、L7 与 ElphaPex DG1+ 等 Scrypt 矿机同时挖取 LTC + DOGE + BELLS + PEP + LKY + DINGO 七币的每日净收益，并模拟 2027 年减半前后的关机电价线。',
    ),
    '/shield': (
        '10-Second Read-Only Litecoin Wallet Anti-Burn Audit & MWEB Shield',
        '10 秒免费莱特币钱包防误烧体检、.ltc 收款名片与 MWEB 安全盾',
        'Zero-login, 100% read-only Litecoin UTXO inspector: automatically identify rare .ltc domains, Ordinals inscriptions, and dust UTXOs before sending transactions so you never accidentally burn valuable inscriptions, plus real-time MWEB flow monitoring.',
        '免登录、绝不触碰私钥的 100% 只读莱特币钱包体检工具：自动识别并保护珍贵的 .ltc 域名与铭文 UTXO，防止普通转账误烧铭文，同时提供 MWEB 隐私层安全预警。',
    ),
    '/uniscan': (
        'UniScan Litecoin Mainnet Block, Mempool, MWEB & Ordinals Explorer',
        'UniScan 莱特币主网区块、实时内存池、MWEB 与铭文浏览器',
        'Fast, open-source Litecoin blockchain explorer supporting block height lookup, 64-hex transaction inspection, live mempool fee rates, MWEB extension block stats, Runes, and 26.85M+ Ordinals inscriptions.',
        '高速开源的莱特币主网浏览器，支持区块高度查询、64 位交易哈希解析、实时内存池费率、MWEB 隐私扩展块统计、符文与 2,685 万+ 链上铭文检索。',
    ),
    '/ordinals': (
        'Litecoin Ordinals Toolkit: LTC-20 Indexer & Non-Custodial PSBT',
        '莱特币铭文与 LTC-20 三规对账工具箱及免托管 PSBT 市场',
        'Inspect LTC-20 token balances across 3 rulesets, browse .ltc domains and pure-number clubs, verify inscription provenance, and craft non-custodial PSBT transactions without exposing private keys.',
        '支持 LTC-20 三套规则对账、.ltc 域名与纯数字铭文检索、铭文溯源以及全流程免托管 PSBT 交易构造。',
    ),
    '/pay': (
        'Litecoin PayFi Global Non-Custodial Checkout & MWEB Clean Settlement Router',
        '莱特币 PayFi 全球免托管收银台、.ltc 收款链接与 MWEB 干净稳定币结算路由',
        'Create shareable non-custodial Litecoin & .ltc payment links (`/pay/<handle>`) with camera-scannable ISO-18004 QR codes, dual-standard .ltc verification, and MWEB-to-clean-USDC intent settlement quotes across NEAR Intents, Chainflip, and THORChain.',
        '1 秒生成任意莱特币地址或 .ltc 域名的全球免托管收款主页与真扫码二维码，内置双标准 .ltc 防转错校验及 MWEB 隐私币无托管闪兑干净稳定币路由。',
    ),
    '/mweb': (
        'Live Litecoin MWEB Privacy Pool HogEx Supply, Peg-In/Out & Risk Oracle',
        '莱特币 MWEB 隐私池 HogEx 实时锁仓、逐块进出监控与交易所风控预言机',
        'Track exact consensus-enforced Litecoin MWEB shielded pool supply (~490,100+ LTC) directly from mainnet block HogEx transactions, inspect per-block Peg-In and Peg-Out flows, and monitor anti-inflation circuit-breaker status.',
        '直连莱特币主网最新区块 HogEx 共识交易：实时计算精确到每一聪的 MWEB 隐私池总锁仓、每块转入转出（Peg-In/Peg-Out）明细与交易所建议确认数风控等级。',
    ),
}


def render_ssr_overview_html(canon_path, use_zh=False, live_hub_obj=None):
    from . import growth_seo
    prof = ROUTE_SSR_PROFILES.get(canon_path) or ROUTE_SSR_PROFILES['/']
    h1 = prof[1] if use_zh else prof[0]
    summary = prof[3] if use_zh else prof[2]
    other_summary = prof[2] if use_zh else prof[3]
    snap = growth_seo.get_fast_live_snapshot(live_hub_obj)
    p_prefix = '/zh' if use_zh else ''
    guide_links = ''.join(
        f'<li><a href="{p_prefix}/guides/{slug}">{growth_seo._esc(g["title_zh"] if use_zh else g["title_en"])}</a></li>'
        for slug, g in growth_seo.SEO_GUIDES.items()
    )
    live_bullet_html = (
        f'<h2>Live Litecoin Mainnet Telemetry ({growth_seo._esc(snap["updated_utc"])})</h2>'
        '<ul>'
        f'<li><strong>LTC Spot Price</strong>: ${snap["ltc_usd"]} ({("+" if snap["change_24h_pct"] >= 0 else "")}{snap["change_24h_pct"]}% 24h) · 1 BTC = {snap["ltc_per_btc"]} LTC</li>'
        f'<li><strong>2027 Halving #4 (#3,360,000)</strong>: Current Block #{snap["height"]:,} · {snap["days_remaining"]} days ({snap["blocks_remaining"]:,} blocks) remaining · Cycle progress {snap["halving_progress_pct"]}% · Reward cuts 6.25 → 3.125 LTC (~1.80% annual inflation)</li>'
        f'<li><strong>Live MWEB HogEx Shielded Pool</strong>: {snap["mweb_supply_ltc"]:,.2f} LTC ({snap["mweb_risk"]}) · Consensus balanced</li>'
        f'<li><strong>Base Mainnet cbLTC &amp; Institutional</strong>: {snap["cbltc_supply"]:,.0f} cbLTC bridged (top DeFiLlama APY ~{snap["top_cbltc_apy_pct"]}%) · Grayscale LTCN vs NAV: {snap["ltcn_discount_pct"]}%</li>'
        f'<li><strong>Scrypt 7-Coin Merged Mining</strong>: {snap["hashrate_phs"]} PH/s network hashrate · Typical L1 fee ~${snap["tx_fee_usd"]} ({snap["fee_lit_vb"]} lit/vB)</li>'
        '</ul>'
    )
    return (
        '<article class="ssr-seo-shell" style="padding:20px 0;line-height:1.7;">'
        f'<h1 style="font-size:28px;margin:0 0 12px;">{growth_seo._esc(h1)}</h1>'
        f'<p>{growth_seo._esc(summary)}</p>'
        f'<p>{growth_seo._esc(other_summary)}</p>'
        f'{live_bullet_html}'
        '<h2>Core Litecoin 2027 Tools &amp; Live Trackers</h2>'
        '<ul>'
        f'<li><a href="{p_prefix}/halving">2027 Litecoin Halving #4 Countdown (#3,360,000 · 6.25 -> 3.125 LTC)</a> · <a href="/halving.md">Markdown</a></li>'
        f'<li><a href="{p_prefix}/litvm">LitVM Layer-2 (Chain ID 4441) Faucet, 0x Readiness &amp; 9 Verified Apps</a> · <a href="/litvm.md">Markdown</a></li>'
        f'<li><a href="{p_prefix}/earn">Live DeFiLlama Base cbLTC Yield Calculator &amp; Spot ETF (LTCC / LTCN) Tracker</a> · <a href="/earn.md">Markdown</a></li>'
        f'<li><a href="{p_prefix}/mining">Scrypt 7-Coin Merged-Mining Calculator (LTC + DOGE + BELLS + PEP + LKY + DINGO + JKC)</a> · <a href="/mining.md">Markdown</a></li>'
        f'<li><a href="{p_prefix}/shield">10-Second Read-Only Wallet Anti-Burn Audit &amp; Dual-Standard .ltc Verifier</a> · <a href="/shield.md">Markdown</a></li>'
        f'<li><a href="{p_prefix}/pay">PayFi Non-Custodial .ltc QR Checkout &amp; MWEB Clean Settlement Router</a> · <a href="/pay.md">Markdown</a></li>'
        f'<li><a href="{p_prefix}/mweb">Live Mainnet MWEB HogEx Shielded Pool &amp; Whale Stream</a> · <a href="/mweb.md">Markdown</a></li>'
        f'<li><a href="{p_prefix}/uniscan">UniScan Mainnet Block, Mempool &amp; Runes Explorer</a> · <a href="{p_prefix}/ordinals">LTC-20 &amp; Ordinals Toolkit</a></li>'
        '</ul>'
        f'<h2><a href="{p_prefix}/guides">Litecoin 2027 Practical Guides &amp; Research</a></h2>'
        f'<ul>{guide_links}</ul>'
        f'<h2><a href="{p_prefix}/mcp-hub">Free AI Agent, 10-Tool MCP Server &amp; CC BY 4.0 Open Datasets</a></h2>'
        '<p>Connect AI agents directly to <code>POST https://litepolis.com/mcp</code> (Streamable HTTP MCP, 10 free read-only Litecoin tools, zero API key) or visit '
        f'<a href="{p_prefix}/mcp-hub">1-Click Cursor / VS Code MCP Hub</a> · <a href="/llms.txt">llms.txt</a> · <a href="/llms-install.md">llms-install.md</a> · <a href="/llms-full.txt">llms-full.txt</a> · '
        '<a href="/.well-known/mcp.json">MCP Card</a> · <a href="/.well-known/agent.json">A2A Agent Card</a> · <a href="/.well-known/ai-catalog.json">AI Catalog</a> · '
        '<a href="/datasets/pulse.json">CC BY 4.0 Live JSON Datasets</a> · <a href="/openapi.json">OpenAPI 3.1</a> · <a href="/faq">FAQ</a> · '
        f'Contact: <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a></p>'
        '</article>'
    )


def build_markdown_mirror(slug, live_hub_obj=None):
    from . import growth_seo
    if slug == 'mcp-hub':
        return growth_seo.build_llms_install_md(MCP_TOOLS)
    canon = '/' if slug in ('index', '') else '/' + slug
    prof = ROUTE_SSR_PROFILES.get(canon)
    if not prof:
        return None
    snap = growth_seo.get_fast_live_snapshot(live_hub_obj)
    title_en, title_zh, desc_en, desc_zh = prof
    zh_url = f'{SITE_URL}/zh' if canon == '/' else f'{SITE_URL}/zh{canon}'
    lines = [
        f'# {title_en}',
        f'## {title_zh}',
        '',
        f'> Canonical URL: {SITE_URL}{canon}',
        f'> Chinese URL: {zh_url}',
        f'> Contact: {CONTACT_EMAIL}',
        f'> Free Read-Only MCP Server: `POST {SITE_URL}/mcp` (10 tools · Zero API key required)',
        f'> 1-Click MCP Installer: {SITE_URL}/mcp-hub ({SITE_URL}/llms-install.md)',
        '',
        '## Overview (English)',
        desc_en,
        '',
        '## 概览（中文）',
        desc_zh,
        '',
        f'## Live Mainnet Snapshot ({snap["updated_utc"]})',
        f'- **LTC Spot Price**: `${snap["ltc_usd"]}` (`{"+" if snap["change_24h_pct"] >= 0 else ""}{snap["change_24h_pct"]}%` 24h) | `1 BTC = {snap["ltc_per_btc"]} LTC`',
        f'- **Mainnet Height**: `#{snap["height"]:,}` | **2027 Halving #4 (`#3,360,000`)**: `{snap["days_remaining"]} days` (`{snap["blocks_remaining"]:,} blocks`) remaining (`{snap["halving_progress_pct"]}%` epoch progress)',
        '- **Block Subsidy Cut**: `6.25 LTC -> 3.125 LTC` (`3,600 -> 1,800 LTC/day`, annualized inflation drops to `~1.80%`, below physical gold)',
        f'- **Live MWEB HogEx Shielded Supply**: `{snap["mweb_supply_ltc"]:,.2f} LTC` (Risk status: `{snap["mweb_risk"]}`)',
        f'- **Base Mainnet cbLTC**: `{snap["cbltc_supply"]:,.0f} cbLTC` | **Grayscale LTCN vs NAV**: `{snap["ltcn_discount_pct"]}%`',
        f'- **Scrypt Network Hashrate**: `{snap["hashrate_phs"]} PH/s` | **Typical L1 Fee**: `~${snap["tx_fee_usd"]}` (`{snap["fee_lit_vb"]} lit/vB`)',
        '',
        '## Live Machine-Readable Endpoints & Open Datasets (CC BY 4.0)',
        f'- Streamable HTTP MCP Server: `POST {SITE_URL}/mcp` (10 free read-only tools)',
        f'- Live Datasets: `{SITE_URL}/datasets/pulse.json` · `{SITE_URL}/datasets/mweb.json` · `{SITE_URL}/datasets/mining.json` · `{SITE_URL}/datasets/yield.json`',
        f'- Live JSON APIs: `GET {SITE_URL}/v1/live/pulse` · `GET {SITE_URL}/v1/live/mweb` · `GET {SITE_URL}/v1/live/mining` · `GET {SITE_URL}/v1/live/yield-pools` · `GET {SITE_URL}/v1/live/litvm` · `GET {SITE_URL}/v1/live/wallet?q=888.ltc`',
        f'- Discovery: `{SITE_URL}/.well-known/mcp.json` · `{SITE_URL}/.well-known/agent.json` · `{SITE_URL}/.well-known/ai-catalog.json` · `{SITE_URL}/openapi.json` · `{SITE_URL}/llms-full.txt`',
        '',
    ]
    return '\n'.join(lines)


def build_llms_full_txt():
    sections = [
        '# LITEPOLIS — Complete Litecoin 2027 Ecosystem & AI Agent Reference (llms-full.txt)',
        '',
        f'> Official Portal: {SITE_URL}',
        f'> Contact: {CONTACT_EMAIL}',
        '> Open-Source Repository: https://github.com/fuxuefei1015/litepolis',
        f'> Free Streamable HTTP MCP Server: POST {SITE_URL}/mcp (Zero authentication required)',
        f'> Discovery Cards: {SITE_URL}/.well-known/mcp.json | {SITE_URL}/.well-known/agent.json | {SITE_URL}/openapi.json',
        '',
        '## 10 Free Read-Only MCP Tools (`POST https://litepolis.com/mcp`)',
    ]
    for t in MCP_TOOLS:
        sections.append(f"- `{t['name']}`: {t['description']}")
    sections.append('')
    sections.append('## All Core Pages & Markdown Mirrors')
    for path, (ten, tzh, den, dzh) in ROUTE_SSR_PROFILES.items():
        md_slug = 'index.md' if path == '/' else path.lstrip('/') + '.md'
        sections += [
            f'### {ten} ({SITE_URL}{path})',
            f'- 中文标题: {tzh}',
            f'- Markdown Mirror: {SITE_URL}/{md_slug}',
            f'- Summary: {den}',
            f'- 中文说明: {dzh}',
            '',
        ]
    return '\n'.join(sections)
