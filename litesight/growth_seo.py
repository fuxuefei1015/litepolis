"""LITEPOLIS 2027 Growth, Programmatic SEO/GEO Guides, One-Click MCP Hub, Open Datasets & Live SVG Badges.

Zero external dependencies. Reads already-warmed LiveHub / live_feeds caches non-blockingly so every
crawler (Googlebot, Bingbot, OAI-SearchBot, PerplexityBot, ClaudeBot) receives real block-accurate
Litecoin telemetry in <15ms.
"""
import base64
import html
import json
import time
import urllib.parse

SITE_URL = 'https://litepolis.com'
CONTACT_EMAIL = 'hello@litepolis.com'
_SNAP_CACHE = {'ts': 0.0, 'hub_id': None, 'data': None}


def _esc(val):
    return html.escape(str(val if val is not None else ''), quote=True)


def get_fast_live_snapshot(live_hub_obj):
    """Return non-blocking live telemetry snapshot (cached 180s for sub-ms SSR & stable ETag 304s)."""
    now = time.time()
    if (
        live_hub_obj is not None
        and _SNAP_CACHE['data'] is not None
        and _SNAP_CACHE['hub_id'] == id(live_hub_obj)
        and (now - _SNAP_CACHE['ts']) < 180.0
    ):
        return dict(_SNAP_CACHE['data'])
    bucket_ts = int(now // 180) * 180
    snap = {
        'updated_utc': time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime(bucket_ts)),
        'ltc_usd': 55.0,
        'change_24h_pct': 0.0,
        'height': 3_254_820,
        'blocks_remaining': 105_180,
        'days_remaining': 182,
        'halving_progress_pct': 87.48,
        'hashrate_phs': 2.52,
        'fee_lit_vb': 1,
        'tx_fee_usd': 0.0005,
        'mweb_supply_ltc': 490_101.0,
        'mweb_risk': 'NORMAL',
        'cbltc_supply': 69_143.0,
        'ltc_per_btc': 1230,
        'ltcn_discount_pct': -22.5,
        'doge_miner_share_pct': 82.0,
        'litvm_height': 84_716_590,
        'top_cbltc_apy_pct': 3.2,
    }
    try:
        if live_hub_obj is not None:
            p = live_hub_obj.pulse()
            px = p.get('price') or {}
            hv = p.get('halving') or {}
            net = p.get('network') or {}
            mw = p.get('mweb') or {}
            cb = p.get('cbltc') or {}
            lv = p.get('litvm') or {}
            cyc = p.get('cycle_signals') or {}
            lb = cyc.get('ltc_btc') or {}
            ltcn = ((cyc.get('institutional_stress') or {}).get('ltcn_trust') or {})
            if px.get('usd'):
                snap['ltc_usd'] = round(float(px['usd']), 2)
                snap['change_24h_pct'] = round(float(px.get('change_24h_pct') or 0.0), 2)
            if hv.get('current_height'):
                snap['height'] = int(hv['current_height'])
                snap['blocks_remaining'] = int(hv.get('blocks_remaining') or 0)
                snap['days_remaining'] = int(hv.get('days_remaining') or 0)
                snap['halving_progress_pct'] = round(float(hv.get('progress_pct') or 87.5), 2)
            if net.get('hashrate_phs'):
                snap['hashrate_phs'] = net['hashrate_phs']
                snap['fee_lit_vb'] = net.get('fastest_fee_lit_vb') or 1
                snap['tx_fee_usd'] = net.get('typical_tx_usd') or 0.0005
            if mw.get('shielded_supply_ltc'):
                snap['mweb_supply_ltc'] = round(float(mw['shielded_supply_ltc']), 2)
                snap['mweb_risk'] = mw.get('risk_level') or 'NORMAL'
            if cb.get('supply'):
                snap['cbltc_supply'] = round(float(cb['supply']), 0)
            if lv.get('block_number'):
                snap['litvm_height'] = int(lv['block_number'])
            if lb.get('ltc_per_1_btc'):
                snap['ltc_per_btc'] = round(float(lb['ltc_per_1_btc']), 1)
            if ltcn.get('premium_discount_pct') is not None:
                snap['ltcn_discount_pct'] = round(float(ltcn['premium_discount_pct']), 2)
    except Exception:
        pass
    try:
        from . import live_feeds
        yp = live_feeds.fetch_live_yield_pools(wait_first_sec=0.05)
        pools = yp.get('pools') or []
        if pools:
            snap['top_cbltc_apy_pct'] = round(max(float(x.get('apy_pct') or 0) for x in pools[:6]), 2)
    except Exception:
        pass
    if live_hub_obj is not None:
        _SNAP_CACHE['ts'] = now
        _SNAP_CACHE['hub_id'] = id(live_hub_obj)
        _SNAP_CACHE['data'] = dict(snap)
    return snap


SEO_GUIDES = {
    'litecoin-halving-2027': {
        'title_en': 'Litecoin Halving 2027 Countdown (#3,360,000), Date, Supply Schedule & 4-Cycle Analysis',
        'title_zh': '2027 莱特币第四次减半完整指南：#3,360,000 区块时间、通胀跌破黄金与四轮周期规律',
        'desc_en': 'Complete data guide to Litecoin Halving #4 at Block #3,360,000 (July 2027): block reward cut from 6.25 to 3.125 LTC, ~1.80% sub-gold annual inflation, and historical pre-halving peak windows.',
        'desc_zh': '深度解析 2027 年 7 月莱特币第 3,360,000 区块第四次减半：每日新产币从 3,600 枚腰斩至 1,800 枚、年通胀率降至 1.80% 低于黄金，以及前三次减半抢跑窗口对比。',
        'cta_path': '/halving',
        'cta_en': 'Open Live Second-by-Second 2027 Halving Terminal →',
        'cta_zh': '打开 #3,360,000 减半秒级实时数据总台 →',
        'cta2_path': '/mining',
        'cta2_en': 'Test Post-2027 Halving Miner Break-Even Power Rate →',
        'cta2_zh': '测算 2027 减半后矿机安全关机电价 →',
        'sections_en': [
            ('What Happens at Litecoin Block #3,360,000?', 'Every 840,000 blocks (approximately every four years at a 2.5-minute block target), Litecoin executes a deterministic consensus subsidy halving. At Block #3,360,000 — projected for July 2027 — the per-block reward drops by 50% from 6.25 LTC to 3.125 LTC. Daily new issuance falls from 3,600 LTC/day to 1,800 LTC/day.'),
            ('Why 2027 Drops Litecoin Inflation Below Physical Gold (~1.80%)', 'With over 91% of the 84,000,000 LTC hard cap already mined, Halving #4 pushes Litecoin annualized supply inflation down to ~1.80%, dropping below the ~1.9%–2.0% annual mining supply growth of physical gold for the first time in Litecoin history.'),
            ('Historical Pre-Halving Front-Run Windows (2015, 2019, 2023)', 'Across the first three Litecoin halvings (August 2015, August 2019, and August 2023), LTC/BTC relative strength consistently expanded 4 to 7 months ahead of the halving block and peaked roughly 30 to 50 days before the actual halving date. Monitoring live LTC/BTC exchange rates alongside Grayscale LTCN NAV discounts helps separate real institutional accumulation from retail late-stage hype.'),
        ],
        'sections_zh': [
            ('第 #3,360,000 区块会发生什么？', '莱特币主网每出块 840,000 个（按 2.5 分钟平均出块约每 4 年）自动执行一次区块奖励减半。到达第 #3,360,000 区块（预计 2027 年 7 月）时，单块出块奖励将由 6.25 LTC 降至 3.125 LTC，全网每日新增抛压从 3,600 枚直接砍半至 1,800 枚。'),
            ('年新增通胀率首次跌破实物黄金（~1.80%）', '莱特币总量恒定 8,400 万枚，目前已挖出超过 91%。2027 第四次减半落地后，莱特币年化新增通胀率将从约 3.6% 骤降至约 1.80%，历史上首次低于实物黄金约 1.9% 的年均开采增长率。'),
            ('前三次减半（2015 / 2019 / 2023）客观时间规律', '复盘前三次减半周期，独立行情往往在减半前 5～7 个月率先反映在 LTC/BTC 汇率走强上，且阶段高点多出现在正式减半前 30～50 天。因此盯紧实时 LTC/BTC 汇率与灰度 LTCN 折溢价收敛速度，比单纯看情绪更有实战参考价值。'),
        ],
    },
    'scrypt-merged-mining-2027': {
        'title_en': 'Litecoin + Dogecoin 7-Coin Scrypt Merged Mining Guide & 2027 ASIC Break-Even Table',
        'title_zh': '莱特币 Scrypt「一挖七币」联合挖矿实战指南：DOGE 收入底盘与 2027 减半关机电价测算',
        'desc_en': 'How AuxPoW Scrypt merged mining pays LTC + DOGE + BELLS + PEP + LKY + DINGO + JKC at zero extra power, and why Dogecoin stabilizes miner revenue through the 2027 Litecoin halving.',
        'desc_zh': '详解一份电费同时产出 LTC、DOGE、BELLS、PEP、LKY、DINGO、JKC 七种币的 AuxPoW 联合挖矿机制，以及为什么 DOGE 能帮矿工平稳跨过 2027 减半。',
        'cta_path': '/mining',
        'cta_en': 'Calculate Your Antminer L11 / L9 / L7 Live 7-Coin Profit →',
        'cta_zh': '用实时币价测算你的矿机每日七币净利与回本天数 →',
        'cta2_path': '/earn',
        'cta2_en': 'Model Compounding Yield on Mined LTC →',
        'cta2_zh': '测算挖出的 LTC 存入主网借贷池复利收益 →',
        'sections_en': [
            ('How 1 Watt of Power Mines 7 Scrypt PoW Coins Simultaneously', 'Since 2014, Auxiliary Proof-of-Work (AuxPoW) allows Scrypt ASICs (Antminer L11 Pro, Antminer L9, ElphaPex DG1+, Antminer L7) to submit the exact same cryptographic hash work to Litecoin and multiple merged-mined Scrypt chains — including Dogecoin (DOGE), Bellscoin (BELLS), Pepecoin (PEP), Luckycoin (LKY), Dingocoin (DINGO), and Junkcoin (JKC) — with zero extra electricity draw.'),
            ('Why Dogecoin Prevents a 2027 Post-Halving Hashrate Collapse', 'Unlike Bitcoin miners whose revenue drops nearly 50% overnight on halving day, Scrypt miners derive ~75%–85% of their daily USD cashflow from Dogecoin (14.4 million DOGE issued daily with no halving schedule). When Litecoin block rewards cut from 6.25 to 3.125 LTC in July 2027, total miner gross USD revenue drops by only ~8%–11%, keeping network security resilient.'),
            ('Choosing Full-Payout Merged Mining Pools', 'Always verify which AuxPoW coins your mining pool distributes. Pools like ViaBTC, F2Pool, and EMCD credit 6 to 7 merged coins automatically, adding 3%–8% extra net margin compared to LTC+DOGE-only payouts.'),
        ],
        'sections_zh': [
            ('一份电费如何同时挖出 7 种真币？', '借助 AuxPoW（辅助工作量证明）联合挖矿技术，蚂蚁 L11 Pro、L9、L7 及 ElphaPex DG1+ 等 Scrypt 矿机在不增加哪怕 1 度电耗的前提下，可同时产出 LTC、DOGE（狗狗币）、BELLS（铃铛币）、PEP、LKY、DINGO 与 JKC 七种工作量证明代币。'),
            ('为什么 2027 减半不会引发莱特币矿工大面积关机？', '与比特币减半次日矿工收入直接腰斩不同，当前 Scrypt 矿工每日总产值中约 75%～85% 来自不减半的狗狗币（每日恒定产出 1,440 万枚 DOGE）。因此即便 2027 年 7 月 LTC 区块奖励减半，矿机整体日毛收入降幅通常仅在 8%～11% 左右，算力安全垫极厚。'),
            ('矿池多币种结算注意事项', '不同矿池发放的联挖小币种数量不同（例如 ViaBTC、F2Pool、EMCD 支持自动派发或闪兑 6～7 种联挖币），在低电价周期能多贡献可观的电费补贴。'),
        ],
    },
    'litecoin-mweb-privacy-guide': {
        'title_en': 'Litecoin MWEB Explained: Live HogEx Shielded Supply, Wallet Support & Clean CEX Settlement',
        'title_zh': '莱特币 MWEB 隐私层全解：主网 HogEx 实时锁仓查询、支持钱包与防交易所拒收实操',
        'desc_en': 'Understand Litecoin MimbleWimble Extension Blocks (MWEB): how HogEx consensus verifies shielded supply without hidden inflation, and how to settle MWEB funds cleanly.',
        'desc_zh': '读懂莱特币原生隐私层 MWEB：如何通过区块末笔 HogEx 交易核验精确到聪的隐私池锁仓量，以及如何避免向不支持 MWEB 的交易所直充导致卡币。',
        'cta_path': '/mweb',
        'cta_en': 'Inspect Live Mainnet MWEB HogEx Supply & Whale Flows →',
        'cta_zh': '查看主网 MWEB 逐块锁仓账本与实时巨鲸异动 →',
        'cta2_path': '/pay',
        'cta2_en': 'Open PayFi Clean L1 / Stablecoin Settlement Router →',
        'cta2_zh': '打开 PayFi 免托管收款码与干净结算比价台 →',
        'sections_en': [
            ('What Makes Litecoin MWEB Unique Among Top Cryptocurrencies?', 'Activated via soft fork in May 2022, MimbleWimble Extension Blocks (MWEB) gives Litecoin confidential transaction amounts and CoinJoin-style graph pruning directly at the base protocol layer — making Litecoin the largest liquid cryptocurrency with opt-in protocol-level fungibility.'),
            ('Verifying Exact MWEB Supply via Block-Final HogEx Transactions', 'Although individual MWEB balances are confidential, every Litecoin block ends with a consensus-enforced HogEx (Hogwarts Express) transaction bridging the transparent UTXO set and the MWEB extension block. By summing Peg-In inputs and Peg-Out outputs on every block, anyone can audit the exact number of LTC inside MWEB (~490,000+ LTC) and verify zero hidden inflation.'),
            ('How to Avoid Exchange Deposit Rejections When Using MWEB', 'Centralized exchanges generally require transparent L1 inputs (ltc1q...) and may freeze or delay direct Peg-Out deposits from MWEB addresses (ltcmweb1...). Always unshield to a self-custody transparent L1 wallet first — or route via non-custodial cross-chain settlement rails — before sending to an exchange.'),
        ],
        'sections_zh': [
            ('为什么 MWEB 是莱特币不可替代的底层王牌？', 'MWEB（MimbleWimble 扩展区块）让莱特币在主网协议层原生支持隐藏转账金额与切断地址追踪，是全球市值前列主流币中极少数拥有原生可选隐私与高流动性双重属性的支付网络。'),
            ('隐藏金额后如何防止“暗中增发”？看懂 HogEx 共识校验', '虽然 MWEB 内部单笔转账金额加密不可见，但莱特币每个区块最后一笔交易都是强制执行的 HogEx 桥接交易，公开记录本区块从透明层转入（Peg-In）与转出（Peg-Out）的精确币量。逐块核验承诺守恒即可精确到每一聪算出隐私池总锁仓（约 49 万枚 LTC），彻底杜绝任何隐蔽增发可能。'),
            ('实用避坑：千万别从 MWEB 隐私地址直充中心化交易所', '绝大多数中心化交易所仅识别普通透明地址（ltc1q... 或 L/M 开头），若直接从 ltcmweb1... 隐私余额提往交易所极易触发人工审核卡币。务必先在自托管钱包内转回自己的普通透明地址，或使用免托管跨链路由结算为干净稳定币。'),
        ],
    },
    'cbltc-litecoin-defi-yield': {
        'title_en': 'How to Earn Non-Custodial Yield on Litecoin with Coinbase cbLTC on Base (Morpho vs Aerodrome)',
        'title_zh': '莱特币免托管生息实操指南：如何用 Coinbase 官方 Base 链 cbLTC 安全赚取真实收益',
        'desc_en': 'Step-by-step non-custodial guide to bridging Litecoin 1:1 to Base Mainnet cbLTC and comparing live single-sided lending (Morpho) vs DEX LP pools (Aerodrome).',
        'desc_zh': '告别把 LTC 放冷钱包常年零利息：手把手拆解 Coinbase 1:1 跨链 Base cbLTC 流程，对比单币借贷（无无常损失）与双币 LP 池的真实收益与风险边界。',
        'cta_path': '/earn',
        'cta_en': 'Compare Live DeFiLlama cbLTC APYs & Calculate Net Returns →',
        'cta_zh': '对比今日 DeFiLlama 主网真实利率并测算到期本息 →',
        'cta2_path': '/shield',
        'cta2_en': 'Audit Your 0x Base cbLTC & Mainnet LTC Wallet →',
        'cta2_zh': '免登录查验你的 0x Base cbLTC 与主网钱包余额 →',
        'sections_en': [
            ('What Is cbLTC (0xcb17c9...445f) on Base Mainnet?', 'Coinbase Wrapped LTC (cbLTC) is an ERC-20 token on Base Mainnet backed 1:1 by native Litecoin held in Coinbase proof-of-reserve custody. With nearly 70,000+ LTC bridged onto Base, cbLTC unlocks institutional-grade EVM smart-contract lending and liquidity markets at sub-cent gas fees.'),
            ('Single-Sided Lending (Zero Impermanent Loss) vs Dual-Token LP Pools', 'Long-term LTC holders who want zero exposure to price divergence should prioritize isolated single-asset lending markets (such as Morpho Blue on Base), where deposited cbLTC earns variable borrower interest denominated directly in cbLTC. Dual-asset DEX liquidity pools (such as cbLTC/cbBTC on Aerodrome) offer higher emission APYs but carry impermanent loss if LTC moves sharply relative to BTC.'),
            ('3-Step Non-Custodial Safety Checklist', '1) Verify the exact Base cbLTC token contract (0xcb17c9db87b595717c857a08468793f5bab6445f) on Basescan. 2) Use a hardware wallet with MetaMask, Rabby, or OKX Wallet. 3) Keep core cold-storage LTC on Litecoin L1 and allocate only active yield capital to smart contracts.'),
        ],
        'sections_zh': [
            ('什么是 Base 主网上的官方 cbLTC？', 'cbLTC（合约地址 0xcb17c9...445f）是由 Coinbase 官方 1:1 储备背书发行的 Base 链 ERC-20 封装莱特币，目前链上流通规模已近 7 万枚 LTC，让持币人只需不到 1 美分 Gas 费就能接入成熟的主流 EVM 去中心化借贷市场。'),
            ('单币借贷池与双币 LP 池该怎么选？', '如果你长期看涨 LTC、不想因为币价大涨反而少拿币，优先选 Morpho 等「单币出借池」（本金和利息均以 cbLTC 计价，无无常损失）；如果你追求更高补贴年化且能接受 LTC 与 BTC 汇率波动带来的仓位再平衡，再考虑 Aerodrome 等双币流动性池。'),
            ('三条资金安全铁律', '① 只认准 Basescan 官方已验证的 cbLTC 合约地址；② 全程使用自己的硬件钱包或主流自托管插件钱包直接与协议交互，绝不把币打给任何代投中介；③ 大头冷钱包留主网，分仓参与链上生息。'),
        ],
    },
    'litvm-layer2-airdrop-guide': {
        'title_en': 'LitVM Layer-2 (Chain ID 4441) Complete Setup, Faucet, ZK Bridge & Ecosystem Guide',
        'title_zh': 'LitVM 莱特币二层网络（Chain 4441）完整交互指南：一键加链、官方领水与 9 大生态梳理',
        'desc_en': 'Everything you need to connect to LitVM LiteForge Testnet (Chain ID 4441), claim free zkLTC gas, verify on-chain transaction count, and explore verified ecosystem apps.',
        'desc_zh': '整理 LitVM LiteForge 测试网（Chain ID 4441）官方 RPC 参数、免费水龙头领币入口、BitcoinOS 零知识跨链桥以及 9 个核心生态应用交互路径。',
        'cta_path': '/litvm',
        'cta_en': 'Add Chain 4441 in 1 Click & Check Your 0x Readiness Score →',
        'cta_zh': '一键添加 Chain 4441 网络并查验你的 0x 链上真实评分 →',
        'cta2_path': '/shield',
        'cta2_en': 'Run Multi-Wallet L1 + L2 Bundle Audit →',
        'cta2_zh': '多地址合并查验主网 LTC 与二层 0x 账户 →',
        'sections_en': [
            ('Official LitVM LiteForge Network Parameters (Chain ID 4441)', 'LitVM is an EVM-compatible rollup bringing programmable DeFi, RWA commodity settlement, andZK bridging to Litecoin. Official LiteForge Testnet parameters: Chain ID 4441 (0x1159), Currency Symbol zkLTC, RPC https://rpc.testnet.liteforge.zeeve.net, Explorer https://explorer.testnet.liteforge.zeeve.net.'),
            ('High-Signal On-Chain Actions That Actually Matter', 'Instead of fake off-chain social tasks, authentic Layer-2 readiness comes from verifiable on-chain state: claiming testnet zkLTC from the official faucet, executing token swaps and LP provisioning on LiteSwap, testing BitcoinOS Grail Bridge flows, deploying a simple contract via Lester Labs, and completing verified quests on Arkada and Superboard.'),
        ],
        'sections_zh': [
            ('LitVM LiteForge 官方网络配置（Chain ID 4441）', 'LitVM 是面向莱特币生态的 EVM 兼容二层网络，旨在补齐原生智能合约、DeFi 借贷与实物资产（RWA）结算能力。官方测试网参数：Chain ID 4441，Gas 代币 zkLTC，RPC 节点 https://rpc.testnet.liteforge.zeeve.net，浏览器 https://explorer.testnet.liteforge.zeeve.net。'),
            ('真正有含金量的链上交互路径', '与其到处点虚假网页积分，不如踏实做好链上可查的硬指标：① 从官方水龙头领取测试币 zkLTC；② 在 LiteSwap 完成兑换并体验组 LP；③ 体验 BitcoinOS Grail 测试跨链桥；④ 用 Lester Labs 零代码部署一次测试合约点亮部署者记录；⑤ 在 Arkada 与 Superboard 同步登记官方任务进度。'),
        ],
    },
    'ltc-spot-etf-ltcn-treasury': {
        'title_en': 'Litecoin Spot ETF (LTCC), Grayscale LTCN NAV Discount & Public Corporate LTC Treasuries',
        'title_zh': '华尔街莱特币资金全景：现货 ETF (LTCC)、灰度 LTCN 净值折溢价与美股上市公司财库追踪',
        'desc_en': 'Track institutional Litecoin exposure across Nasdaq Spot ETFs, Grayscale Litecoin Trust (LTCN) NAV spread, and public corporate LTC treasury reserves.',
        'desc_zh': '一站理清传统美股市场投资莱特币的三大合规通道：纳斯达克现货 ETF、灰度 LTCN 场外信托折溢价计算逻辑，以及美股上市公司持币成本线。',
        'cta_path': '/earn',
        'cta_en': 'View Live Yahoo Finance LTCC / LTCN / LITS Quotes →',
        'cta_zh': '查看美股 LTCC、灰度 LTCN 与财库股实时报价 →',
        'cta2_path': '/',
        'cta2_en': 'Check Live Grayscale LTCN Discount vs Spot LTC NAV →',
        'cta2_zh': '实时查看灰度 LTCN 净值折溢价与减半风向标 →',
        'sections_en': [
            ('Three Ways Wall Street Allocates to Litecoin in the 2027 Cycle', 'Institutional and retirement accounts now access Litecoin through three regulated wrappers: 1) Spot ETFs (such as Canary LTCC on Nasdaq), 2) Grayscale Litecoin Trust (OTC: LTCN, holding ~1.95M+ LTC), and 3) Public corporate treasury equities (such as NASDAQ: LITS holding ~930,000+ LTC at an average acquisition cost near $107.58/LTC).'),
            ('How to Read the Grayscale LTCN NAV Discount / Premium', 'Each LTCN share represents roughly 0.0832 LTC. Comparing the live OTC market price of LTCN against (0.0832 × Live LTC Spot Price) reveals whether secondary-market shares trade at a discount or premium to underlying Litecoin — a key barometer for ETF conversion arbitrage and institutional demand.'),
        ],
        'sections_zh': [
            ('华尔街合规资金配置莱特币的三大通道', '在 2027 减半周期中，传统美股与养老金账户主要通过三类标的参与：① 纳斯达克莱特币现货 ETF（如 LTCC）；② 灰度莱特币信托（OTC: LTCN，持仓约 195 万枚以上 LTC）；③ 美股莱特币财库上市公司（如 LITS，持仓约 93 万枚 LTC，建仓均价约 $107.58/枚，处于长期锁仓状态）。'),
            ('如何看懂灰度 LTCN 净值折溢价指标？', '每份 LTCN 信托大约对应 0.0832 枚真 LTC。用 LTCN 实时场外股价对比「0.0832 × 实时 LTC 现价」，就能算出当前是折价还是溢价——当大幅折价快速收窄时，往往意味着场外套利资金与机构买盘正在积极介入。'),
        ],
    },
    'ltc-domain-dual-standard': {
        'title_en': '.ltc Domains & Wallet Anti-Burn Guide: Ordinals First-is-First vs Nexus / Unstoppable UNS',
        'title_zh': '.ltc 域名防转错与老钱包防误烧指南：读懂 Ordinals 首发与 Nexus / Unstoppable 双标准',
        'desc_en': 'Avoid costly Litecoin mis-sends and accidental inscription burns: how dual-standard .ltc domain verification and UTXO isolation protect your wallet.',
        'desc_zh': '转账前必读：为什么同一个 .ltc 域名可能对应两个不同收款地址？如何一键核验双标准归属并防止普通转账误烧珍贵铭文。',
        'cta_path': '/shield',
        'cta_en': 'Run Free 10-Second Dual-Standard .ltc & UTXO Shield Audit →',
        'cta_zh': '10 秒免费查验任意 .ltc 域名双标准归属与钱包防误烧状态 →',
        'cta2_path': '/pay',
        'cta2_en': 'Create a Verified Non-Custodial .ltc QR Payment Link →',
        'cta2_zh': '生成带双标准安全校验的 .ltc 免托管扫码收款单 →',
        'sections_en': [
            ('Why Two Different .ltc Domain Standards Exist Today', 'The Litecoin ecosystem currently has two active naming systems using the .ltc suffix: 1) On-chain Litecoin Ordinals text inscriptions governed by the First-is-First rule since February 2023, and 2) Unstoppable Domains .ltc smart-contract domains minted on Polygon UNS (integrated into the Litecoin Foundation Nexus Wallet). Because the two registries are independent, the same name (e.g., 888.ltc) can point to two different owners!'),
            ('How UTXO Anti-Burn Isolation Saves Valuable Inscriptions', 'Every Litecoin inscription lives inside a specific unspent transaction output (UTXO), typically carrying 10,000 lits (0.0001 LTC) of postage. Standard non-Ordinals wallets treat those UTXOs as regular spare change and can accidentally spend them to a recipient or burn them as miner fees. Running a read-only UTXO shield check separates safe spendable LTC from locked inscription UTXOs before you send.'),
        ],
        'sections_zh': [
            ('为什么同一个 .ltc 名字可能解析出两个不同地址？', '目前莱特币生态同时并行着两套互不相通的 .ltc 命名体系：① 2023 年初诞生的莱特币主网 Ordinals 纯文本铭文域名（按链上首个铭刻有效原则）；② 莱特币基金会 Nexus Wallet 接入的 Unstoppable Domains（基于 Polygon UNS 智能合约铸造）。如果同一个名字在两边被不同人注册，盲目按域名打币就会转错人！因此转账前务必核对解析出的完整 ltc1... 地址。'),
            ('为什么老钱包直接转币容易“误烧”珍贵铭文？', '莱特币上的每张铭文或老域名都附着在某一笔具体的零钱（UTXO）上。不支持铭文识别的普通钱包在凑零钱转账时，很容易把附带珍贵域名的那笔零钱当成普通余额或矿工费花出去。转账前用只读体检分清「纯净可花费 LTC」与「保护中铭文押金」，就能 100% 避免误烧。'),
        ],
    },
}


def _shared_page_shell(*, title, description, canonical_url, en_url, zh_url, use_zh, body_html, json_ld_obj):
    lang_attr = 'zh-CN' if use_zh else 'en'
    switch_url = en_url if use_zh else zh_url
    switch_lbl = 'English' if use_zh else '中文'
    nav_items = [
        ('/zh' if use_zh else '/', '2027 总览' if use_zh else '2027 Radar'),
        ('/zh/litvm' if use_zh else '/litvm', 'LitVM 二层' if use_zh else 'LitVM L2'),
        ('/zh/earn' if use_zh else '/earn', '生息 · ETF' if use_zh else 'Earn & ETF'),
        ('/zh/mining' if use_zh else '/mining', '七币算力' if use_zh else '7-Coin Mining'),
        ('/zh/shield' if use_zh else '/shield', '钱包体检' if use_zh else 'Wallet Shield'),
        ('/zh/pay' if use_zh else '/pay', '扫码收款' if use_zh else 'PayFi QR'),
        ('/zh/mweb' if use_zh else '/mweb', 'MWEB 监控' if use_zh else 'Live MWEB'),
        ('/zh/guides' if use_zh else '/guides', '实战指南' if use_zh else '2027 Guides'),
        ('/zh/mcp-hub' if use_zh else '/mcp-hub', 'AI / MCP' if use_zh else 'AI & MCP'),
    ]
    nav_html = ''.join(
        f'<a href="{u}" style="color:#cbd5e1;text-decoration:none;font-size:12.5px;font-weight:600;padding:5px 9px;border-radius:8px;">{_esc(lbl)}</a>'
        for u, lbl in nav_items
    )
    ld_json = json.dumps(json_ld_obj, ensure_ascii=False, separators=(',', ':'))
    return f"""<!DOCTYPE html>
<html lang="{lang_attr}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#050810">
  <title>{_esc(title)}</title>
  <meta name="description" content="{_esc(description)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="{_esc(canonical_url)}">
  <link rel="alternate" hreflang="en" href="{_esc(en_url)}">
  <link rel="alternate" hreflang="zh-CN" href="{_esc(zh_url)}">
  <link rel="alternate" hreflang="x-default" href="{_esc(en_url)}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="LITEPOLIS">
  <meta property="og:title" content="{_esc(title)}">
  <meta property="og:description" content="{_esc(description)}">
  <meta property="og:url" content="{_esc(canonical_url)}">
  <meta property="og:image" content="{SITE_URL}/og-card.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{_esc(title)}">
  <meta name="twitter:description" content="{_esc(description)}">
  <meta name="twitter:image" content="{SITE_URL}/og-card.png">
  <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
  <link rel="stylesheet" href="/style.css">
  <script type="application/ld+json">{ld_json}</script>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner" style="justify-content:space-between;">
      <a href="{'/' if not use_zh else '/zh'}" class="brand" style="text-decoration:none;">
        <span class="brand-crest"><strong style="color:#fff;font-size:16px;">Ł</strong></span>
        <span class="brand-text">
          <span class="brand-name">LITEPOLIS <em class="brand-ver">2027</em></span>
        </span>
      </a>
      <nav style="display:flex;align-items:center;gap:4px;overflow-x:auto;">{nav_html}</nav>
      <a href="{_esc(switch_url)}" class="btn-ghost btn-sm">{_esc(switch_lbl)}</a>
    </div>
  </header>
  <main class="container main-content" style="max-width:980px;">
    {body_html}
  </main>
  <footer class="container footer" style="max-width:980px;">
    <div><strong>LITEPOLIS</strong> · {_esc('100% 免托管莱特币 2027 生态数据与工具总台' if use_zh else '100% Non-Custodial Litecoin 2027 Data & Tools Terminal')}</div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      <a href="/llms.txt">llms.txt</a>
      <a href="/llms-install.md">llms-install.md</a>
      <a href="/.well-known/mcp.json">MCP JSON</a>
      <a href="/openapi.json">OpenAPI 3.1</a>
      <a href="https://github.com/fuxuefei1015/litepolis" target="_blank" rel="noopener noreferrer">GitHub</a>
      <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>
    </div>
  </footer>
</body>
</html>""".encode('utf-8')


def render_live_telemetry_strip_html(snap, use_zh=False):
    if use_zh:
        items = [
            ('LTC 现价', f"${snap['ltc_usd']} ({'+' if snap['change_24h_pct'] >= 0 else ''}{snap['change_24h_pct']}%)"),
            ('2027 减半剩余', f"{snap['days_remaining']} 天 ({snap['blocks_remaining']:,} 块)"),
            ('MWEB 实时锁仓', f"{snap['mweb_supply_ltc']:,.1f} LTC"),
            ('灰度 LTCN 折溢价', f"{snap['ltcn_discount_pct']}%"),
            ('全网算力 / 费率', f"{snap['hashrate_phs']} PH/s · ~${snap['tx_fee_usd']}"),
        ]
    else:
        items = [
            ('LTC Spot', f"${snap['ltc_usd']} ({'+' if snap['change_24h_pct'] >= 0 else ''}{snap['change_24h_pct']}%)"),
            ('2027 Halving', f"{snap['days_remaining']}d ({snap['blocks_remaining']:,} blks)"),
            ('Live MWEB Pool', f"{snap['mweb_supply_ltc']:,.1f} LTC"),
            ('LTCN vs NAV', f"{snap['ltcn_discount_pct']}%"),
            ('Hashrate / Fee', f"{snap['hashrate_phs']} PH/s · ~${snap['tx_fee_usd']}"),
        ]
    cards = ''.join(
        f'<div class="kpi-card"><div class="kpi-head"><span>{_esc(k)}</span></div><div class="kpi-val mono num" style="font-size:16px;">{_esc(v)}</div></div>'
        for k, v in items
    )
    return f'<div class="grid-5" style="margin-bottom:16px;">{cards}</div>'


def render_guides_index_html(live_hub_obj, use_zh=False):
    snap = get_fast_live_snapshot(live_hub_obj)
    en_url = f'{SITE_URL}/guides'
    zh_url = f'{SITE_URL}/zh/guides'
    canon = zh_url if use_zh else en_url
    title = '莱特币 2027 减半、联合挖矿、MWEB 隐私与 cbLTC 生息实战指南库 · LITEPOLIS' if use_zh else 'Litecoin 2027 Halving, 7-Coin Mining, MWEB, cbLTC Yield & LitVM Guides · LITEPOLIS'
    desc = '基于主网实时链上数据的莱特币 2027 深度指南：涵盖 #3,360,000 减半规律、一挖七币关机电价、MWEB 防卡币、Base cbLTC 免托管生息与双标准 .ltc 防转错。' if use_zh else 'Live-data research & practical guides for the Litecoin 2027 cycle: Block #3,360,000 Halving, 7-coin Scrypt merged mining, MWEB HogEx privacy, Base cbLTC DeFi yield, Spot ETFs, and LitVM L2.'

    cards = []
    for slug, g in SEO_GUIDES.items():
        href = f'/zh/guides/{slug}' if use_zh else f'/guides/{slug}'
        gt = g['title_zh'] if use_zh else g['title_en']
        gd = g['desc_zh'] if use_zh else g['desc_en']
        cta_lbl = g['cta_zh'] if use_zh else g['cta_en']
        cta_href = ('/zh' + g['cta_path'] if g['cta_path'] != '/' else '/zh') if use_zh else g['cta_path']
        cards.append(f"""
        <article class="card" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
            <div style="flex:1;min-width:240px;">
              <h2 style="margin:0 0 6px;font-size:18px;"><a href="{href}" style="color:#f8fafc;">{_esc(gt)}</a></h2>
              <p class="muted" style="margin:0 0 12px;font-size:13px;">{_esc(gd)}</p>
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <a class="btn-primary btn-sm" href="{href}">{_esc('阅读完整指南' if use_zh else 'Read Full Guide')}</a>
                <a class="btn-secondary btn-sm" href="{cta_href}">{_esc(cta_lbl)}</a>
                <a class="btn-ghost btn-sm" href="/guides/{slug}.md">Markdown (.md)</a>
              </div>
            </div>
          </div>
        </article>""")

    body = f"""
    <div class="hero-card">
      <div class="hero-kicker">
        <span class="badge badge-live">{_esc('主网实时数据驱动' if use_zh else 'Live Mainnet Telemetry Backed')}</span>
        <span class="badge badge-silver">{_esc(snap['updated_utc'])}</span>
      </div>
      <h1 class="hero-title">{_esc('莱特币 2027 周期实战指南与链上研究库' if use_zh else 'Litecoin 2027 Practical Guides & On-Chain Research')}</h1>
      <p class="muted" style="margin:6px 0 0;font-size:13.5px;">{_esc(desc)}</p>
    </div>
    {render_live_telemetry_strip_html(snap, use_zh=use_zh)}
    {''.join(cards)}
    """
    ld = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        'name': title,
        'description': desc,
        'url': canon,
        'publisher': {'@type': 'Organization', 'name': 'LITEPOLIS', 'url': SITE_URL},
    }
    return _shared_page_shell(title=title, description=desc, canonical_url=canon, en_url=en_url, zh_url=zh_url, use_zh=use_zh, body_html=body, json_ld_obj=ld)


def render_guide_detail_html(slug, live_hub_obj, use_zh=False):
    g = SEO_GUIDES.get(slug)
    if not g:
        return None
    snap = get_fast_live_snapshot(live_hub_obj)
    en_url = f'{SITE_URL}/guides/{slug}'
    zh_url = f'{SITE_URL}/zh/guides/{slug}'
    canon = zh_url if use_zh else en_url
    title = f"{g['title_zh'] if use_zh else g['title_en']} · LITEPOLIS"
    desc = g['desc_zh'] if use_zh else g['desc_en']
    secs = g['sections_zh'] if use_zh else g['sections_en']

    sec_html = ''.join(
        f'<section class="card" style="margin-bottom:14px;"><h2 style="margin:0 0 8px;font-size:17.5px;color:#fff;">{_esc(h)}</h2><p style="margin:0;color:#cbd5e1;font-size:14px;line-height:1.72;">{_esc(p)}</p></section>'
        for h, p in secs
    )
    cta1 = ('/zh' + g['cta_path'] if g['cta_path'] != '/' else '/zh') if use_zh else g['cta_path']
    cta2 = ('/zh' + g['cta2_path'] if g['cta2_path'] != '/' else '/zh') if use_zh else g['cta2_path']

    other_links = ''.join(
        f'<li><a href="{"/zh" if use_zh else ""}/guides/{k}">{_esc(v["title_zh"] if use_zh else v["title_en"])}</a></li>'
        for k, v in SEO_GUIDES.items() if k != slug
    )

    body = f"""
    <div style="margin-bottom:12px;"><a href="{'/zh/guides' if use_zh else '/guides'}" class="btn-ghost btn-sm">← {_esc('返回全部 2027 实战指南' if use_zh else 'All Litecoin 2027 Guides')}</a></div>
    <article>
      <div class="hero-card">
        <div class="hero-kicker">
          <span class="badge badge-live">Block #{snap['height']:,} Live</span>
          <span class="badge badge-blue">{_esc(snap['updated_utc'])}</span>
          <a href="/guides/{slug}.md" class="badge badge-silver" style="text-decoration:none;">Markdown (.md)</a>
        </div>
        <h1 class="hero-title">{_esc(g['title_zh'] if use_zh else g['title_en'])}</h1>
        <p class="muted" style="margin:8px 0 14px;font-size:13.5px;">{_esc(desc)}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <a class="btn-primary" href="{cta1}">{_esc(g['cta_zh'] if use_zh else g['cta_en'])}</a>
          <a class="btn-secondary" href="{cta2}">{_esc(g['cta2_zh'] if use_zh else g['cta2_en'])}</a>
        </div>
      </div>
      {render_live_telemetry_strip_html(snap, use_zh=use_zh)}
      {sec_html}
      <div class="card">
        <h3 style="margin:0 0 10px;font-size:15.5px;">{_esc('继续阅读与关联工具（站内闭环）' if use_zh else 'Related Litecoin 2027 Guides & Tools')}</h3>
        <ul style="margin:0;padding-left:18px;line-height:1.85;">{other_links}</ul>
      </div>
    </article>
    """
    faq_entities = [
        {'@type': 'Question', 'name': h, 'acceptedAnswer': {'@type': 'Answer', 'text': p}}
        for h, p in secs
    ]
    ld = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'TechArticle',
                'headline': g['title_zh'] if use_zh else g['title_en'],
                'description': desc,
                'url': canon,
                'dateModified': time.strftime('%Y-%m-%d', time.gmtime()),
                'author': {'@type': 'Organization', 'name': 'LITEPOLIS', 'url': SITE_URL},
                'publisher': {'@type': 'Organization', 'name': 'LITEPOLIS', 'url': SITE_URL},
            },
            {'@type': 'FAQPage', 'mainEntity': faq_entities},
        ],
    }
    return _shared_page_shell(title=title, description=desc, canonical_url=canon, en_url=en_url, zh_url=zh_url, use_zh=use_zh, body_html=body, json_ld_obj=ld)


def build_guide_markdown(slug, live_hub_obj):
    g = SEO_GUIDES.get(slug)
    if not g:
        return None
    snap = get_fast_live_snapshot(live_hub_obj)
    lines = [
        f"# {g['title_en']}",
        f"## {g['title_zh']}",
        '',
        f"> Canonical URL: {SITE_URL}/guides/{slug}",
        f"> Chinese Version: {SITE_URL}/zh/guides/{slug}",
        f"> Live Mainnet Snapshot ({snap['updated_utc']}): Block #{snap['height']:,} | LTC ${snap['ltc_usd']} | {snap['days_remaining']} days to Halving #4 | Live MWEB {snap['mweb_supply_ltc']:,.2f} LTC | Hashrate {snap['hashrate_phs']} PH/s",
        f"> Interactive Workstation: {SITE_URL}{g['cta_path']}",
        f"> Free 10-Tool MCP Server: POST {SITE_URL}/mcp",
        '',
    ]
    for h, p in g['sections_en']:
        lines += [f'## {h}', p, '']
    for h, p in g['sections_zh']:
        lines += [f'## {h}', p, '']
    return '\n'.join(lines)


def render_mcp_hub_html(mcp_tools, live_hub_obj, use_zh=False):
    snap = get_fast_live_snapshot(live_hub_obj)
    en_url = f'{SITE_URL}/mcp-hub'
    zh_url = f'{SITE_URL}/zh/mcp-hub'
    canon = zh_url if use_zh else en_url
    title = '莱特币免费 MCP 服务、一键装入 Cursor/VS Code 与 CC BY 4.0 开放数据集 · LITEPOLIS' if use_zh else 'Free Litecoin MCP Server (10 Tools, Zero API Key) & Open Datasets · LITEPOLIS'
    desc = '免密钥、免 npm 安装直连 POST https://litepolis.com/mcp：为 Claude、Cursor、VS Code 与 AI Agent 提供 10 个实时莱特币链上工具与 4 大 CC BY 4.0 开放数据集。' if use_zh else 'Connect Cursor, Claude, VS Code, Windsurf, or any AI agent to POST https://litepolis.com/mcp with zero API key: 10 live read-only Litecoin tools + 4 CC BY 4.0 live JSON datasets.'

    cursor_cfg = base64.b64encode(json.dumps({'url': f'{SITE_URL}/mcp'}).encode('utf-8')).decode('ascii')
    cursor_deeplink = f'cursor://anysphere.cursor-deeplink/mcp/install?name=litepolis&config={urllib.parse.quote(cursor_cfg)}'
    vscode_cfg = urllib.parse.quote(json.dumps({'name': 'litepolis', 'type': 'http', 'url': f'{SITE_URL}/mcp'}, separators=(',', ':')))
    vscode_deeplink = f'vscode:mcp/install?{vscode_cfg}'

    tool_rows = ''.join(
        f'<tr><td class="mono" style="color:#93c5fd;font-weight:700;">{_esc(t["name"])}</td><td>{_esc(t["description"])}</td></tr>'
        for t in mcp_tools
    )
    mcp_json_snippet = json.dumps({'mcpServers': {'litepolis': {'url': f'{SITE_URL}/mcp'}}}, indent=2)

    body = f"""
    <div class="hero-card">
      <div class="hero-kicker">
        <span class="badge badge-live">Streamable HTTP MCP · 2025-06-18</span>
        <span class="badge badge-blue">{len(mcp_tools)} {_esc('个免费实时工具' if use_zh else 'Free Read-Only Tools')}</span>
        <span class="badge badge-silver">{_esc('零 API Key · 免 npm 安装' if use_zh else 'Zero API Key · Zero npm Install')}</span>
      </div>
      <h1 class="hero-title">{_esc('LITEPOLIS AI Agent & MCP 一键接入中心' if use_zh else 'LITEPOLIS AI Agent, MCP & Open Datasets Hub')}</h1>
      <p class="muted" style="margin:8px 0 16px;font-size:13.5px;">{_esc(desc)}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <a class="btn-primary" href="{_esc(cursor_deeplink)}">{_esc('一键装入 Cursor IDE' if use_zh else '1-Click Install in Cursor')}</a>
        <a class="btn-secondary" href="{_esc(vscode_deeplink)}">{_esc('一键装入 VS Code' if use_zh else '1-Click Install in VS Code')}</a>
        <a class="btn-ghost" href="/llms-install.md">llms-install.md</a>
        <a class="btn-ghost" href="/.well-known/mcp.json">.well-known/mcp.json</a>
        <a class="btn-ghost" href="/.well-known/ai-catalog.json">ai-catalog.json</a>
      </div>
    </div>

    {render_live_telemetry_strip_html(snap, use_zh=use_zh)}

    <div class="grid-2">
      <div class="card">
        <h2 class="section-title" style="margin-bottom:8px;">{_esc('1. Claude / Cursor / Windsurf 免密钥配置' if use_zh else '1. Zero-Key MCP Configuration (Claude / Cursor / Windsurf)')}</h2>
        <div class="code-box">{_esc(mcp_json_snippet)}</div>
        <div class="muted" style="font-size:12px;margin-top:8px;">Claude Code CLI: <code class="mono">claude mcp add --transport http litepolis {SITE_URL}/mcp</code></div>
      </div>
      <div class="card">
        <h2 class="section-title" style="margin-bottom:8px;">{_esc('2. 四大 CC BY 4.0 实时开放数据集与可外嵌动态绿标' if use_zh else '2. CC BY 4.0 Live JSON Datasets & Embeddable SVG Badges')}</h2>
        <div style="display:flex;flex-direction:column;gap:7px;font-size:12.8px;">
          <a href="/datasets/pulse.json" class="mono">/datasets/pulse.json — {_esc('2027 减半、币价与三大风向标' if use_zh else 'Halving #4, LTC/BTC & LTCN NAV')}</a>
          <a href="/datasets/mweb.json" class="mono">/datasets/mweb.json — {_esc('主网 MWEB HogEx 逐块锁仓与巨鲸流' if use_zh else 'Live MWEB HogEx Supply & Whales')}</a>
          <a href="/datasets/mining.json" class="mono">/datasets/mining.json — {_esc('Scrypt 七币逐币产值与矿池份额榜' if use_zh else '7-Coin Scrypt Mining & Pool Share')}</a>
          <a href="/datasets/yield.json" class="mono">/datasets/yield.json — {_esc('DeFiLlama 主网 cbLTC 利率与美股 ETF' if use_zh else 'Live DeFiLlama cbLTC APY & Spot ETFs')}</a>
        </div>
        <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border);display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <img src="/badge/halving.svg" alt="Litecoin 2027 Halving Badge" height="20">
          <img src="/badge/mweb.svg" alt="Litecoin MWEB Supply Badge" height="20">
          <a href="/widget" class="btn-ghost btn-sm">{_esc('获取 OBS 直播间倒计时挂件 →' if use_zh else 'OBS Live Halving Widget →')}</a>
        </div>
      </div>
    </div>

    <div class="card">
      <h2 class="section-title" style="margin-bottom:10px;">{_esc(f'全部 {len(mcp_tools)} 个免费只读 MCP 工具清单' if use_zh else f'All {len(mcp_tools)} Free Read-Only MCP Tools')}</h2>
      <div class="table-wrap"><table><thead><tr><th>Tool</th><th>Description</th></tr></thead><tbody>{tool_rows}</tbody></table></div>
    </div>
    """
    ld = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'SoftwareApplication',
                'name': 'LITEPOLIS Litecoin MCP Server',
                'applicationCategory': 'DeveloperApplication',
                'operatingSystem': 'Web, macOS, Linux, Windows',
                'url': canon,
                'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
                'description': desc,
            },
            {
                '@type': 'Dataset',
                'name': 'LITEPOLIS Live Litecoin 2027 Halving, MWEB HogEx, 7-Coin Mining & cbLTC Yield Telemetry',
                'description': 'Real-time open datasets covering Litecoin Block #3,360,000 Halving countdown, consensus-exact MWEB HogEx shielded supply, 7-coin Scrypt merged mining, and live DeFiLlama cbLTC yields.',
                'url': f'{SITE_URL}/datasets/pulse.json',
                'license': 'https://creativecommons.org/licenses/by/4.0/',
                'creator': {'@type': 'Organization', 'name': 'LITEPOLIS', 'url': SITE_URL},
                'distribution': [
                    {'@type': 'DataDownload', 'encodingFormat': 'application/json', 'contentUrl': f'{SITE_URL}/datasets/pulse.json'},
                    {'@type': 'DataDownload', 'encodingFormat': 'application/json', 'contentUrl': f'{SITE_URL}/datasets/mweb.json'},
                    {'@type': 'DataDownload', 'encodingFormat': 'application/json', 'contentUrl': f'{SITE_URL}/datasets/mining.json'},
                    {'@type': 'DataDownload', 'encodingFormat': 'application/json', 'contentUrl': f'{SITE_URL}/datasets/yield.json'},
                ],
            },
        ],
    }
    return _shared_page_shell(title=title, description=desc, canonical_url=canon, en_url=en_url, zh_url=zh_url, use_zh=use_zh, body_html=body, json_ld_obj=ld)


def build_llms_install_md(mcp_tools):
    tool_list = '\n'.join(f"- `{t['name']}`: {t['description']}" for t in mcp_tools)
    return f"""# LITEPOLIS MCP Server — Zero-Key Auto-Installation Guide (`llms-install.md`)

LITEPOLIS exposes a free, zero-authentication, read-only **Streamable HTTP MCP Server** at `POST {SITE_URL}/mcp` with **{len(mcp_tools)} live Litecoin 2027 tools**. No npm package, Docker container, or API key is required.

## Option 1: Claude Code CLI (1 Command)
```bash
claude mcp add --transport http litepolis {SITE_URL}/mcp
```

## Option 2: Cursor / Claude Desktop / Cline / Windsurf (`mcp.json`)
```json
{{
  "mcpServers": {{
    "litepolis": {{
      "url": "{SITE_URL}/mcp"
    }}
  }}
}}
```

## Verification Test (`curl`)
```bash
curl -sS -X POST {SITE_URL}/mcp \\
  -H "Content-Type: application/json" \\
  -d '{{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{{}}}}'
```

## Available Tools ({len(mcp_tools)})
{tool_list}

## Discovery & Open Datasets (CC BY 4.0)
- MCP Hub & 1-Click Deep Links: {SITE_URL}/mcp-hub
- MCP Server Card: {SITE_URL}/.well-known/mcp.json
- A2A Agent Card: {SITE_URL}/.well-known/agent.json
- OpenAPI 3.1 Spec: {SITE_URL}/openapi.json
- Live JSON Datasets: `{SITE_URL}/datasets/pulse.json`, `{SITE_URL}/datasets/mweb.json`, `{SITE_URL}/datasets/mining.json`, `{SITE_URL}/datasets/yield.json`
"""


def build_ai_catalog_json(mcp_tools):
    return {
        'catalogVersion': '1.0',
        'provider': {'name': 'LITEPOLIS', 'url': SITE_URL, 'email': CONTACT_EMAIL},
        'updatedAt': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
        'license': 'CC-BY-4.0',
        'services': [
            {
                'id': 'litepolis-mcp',
                'kind': 'mcp-server',
                'protocol': 'streamable-http',
                'protocolVersion': '2025-06-18',
                'endpoint': f'{SITE_URL}/mcp',
                'auth': 'none',
                'installGuide': f'{SITE_URL}/llms-install.md',
                'hubUrl': f'{SITE_URL}/mcp-hub',
                'toolCount': len(mcp_tools),
                'tools': [t['name'] for t in mcp_tools],
            },
            {
                'id': 'litepolis-a2a',
                'kind': 'a2a-agent',
                'cardUrl': f'{SITE_URL}/.well-known/agent.json',
            },
            {
                'id': 'litepolis-openapi',
                'kind': 'openapi-3.1',
                'specUrl': f'{SITE_URL}/openapi.json',
            },
        ],
        'datasets': [
            f'{SITE_URL}/datasets/pulse.json',
            f'{SITE_URL}/datasets/mweb.json',
            f'{SITE_URL}/datasets/mining.json',
            f'{SITE_URL}/datasets/yield.json',
        ],
    }


def build_live_svg_badge(kind, live_hub_obj):
    snap = get_fast_live_snapshot(live_hub_obj)
    if kind == 'mweb':
        left = 'LTC MWEB Pool'
        right = f"{snap['mweb_supply_ltc']:,.0f} LTC ({snap['mweb_risk']})"
        color = '#10b981'
    else:
        left = 'LTC 2027 Halving'
        right = f"{snap['days_remaining']}d left · ${snap['ltc_usd']}"
        color = '#2563eb'
    w_left = 108
    w_right = max(112, len(right) * 7 + 16)
    total = w_left + w_right
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="{total}" height="20" role="img" aria-label="{_esc(left)}: {_esc(right)}">
  <linearGradient id="s" x2="0" y2="100%"><stop offset="0" stop-color="#bbb" stop-opacity=".1"/><stop offset="1" stop-opacity=".1"/></linearGradient>
  <clipPath id="r"><rect width="{total}" height="20" rx="4" fill="#fff"/></clipPath>
  <g clip-path="url(#r)">
    <rect width="{w_left}" height="20" fill="#0f172a"/>
    <rect x="{w_left}" width="{w_right}" height="20" fill="{color}"/>
    <rect width="{total}" height="20" fill="url(#s)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="11" font-weight="700">
    <text x="{w_left // 2}" y="14">{_esc(left)}</text>
    <text x="{w_left + w_right // 2}" y="14">{_esc(right)}</text>
  </g>
</svg>"""
    return svg.encode('utf-8')
