const I18N = {
  zh: {
    langToggle: 'English',
    netPill: '莱特币主网共识架构',
    tagline: '新一代莱特币全景数据门户 · MWEB 隐私池透视 · 2027 减半与华尔街机构 · LitVM 二层与安全 UTXO',
    readonly: '● 纯只读非托管终端 · 零私钥接触',
    heroTitle: '莱特币全栈链上透视与安全资产引擎',
    heroDesc: '一键穿透 L1 账本、MWEB 隐私锁仓、链上首发域名 (.ltc / .lite / .lits)、纯数字俱乐部与 UTXO 防误烧体检',
    placeholder: '输入莱特币地址 (ltc1 / L / M / 旧 3)、域名 (888.ltc)、纯数字 (12345)、#区块高度 或交易哈希...',
    searchBtn: '全景透视',
    trySample: '一键实测样本：',
    chipOg: '888.ltc · OG 铭文大户体检',
    chipWhale: 'whale.ltc · MWEB 巨鲸',
    chipNum: '12345 · 纯数字俱乐部反查',
    chipB28: '#28 · 最新区块透视',
    chipB21: '#21 · MWEB 隐私转入块',
    tab1: '① 主网全景与巨鲸雷达',
    tab2: '② MWEB 隐私池透视',
    tab3: '③ 2027 减半与华尔街机构',
    tab4: '④ LitVM 二层与跨链中枢',
    tab5: '⑤ 链上原生资产与防误烧',
    tab6: '⑥ 开发者云与开放 API',
    footerMain: 'Litesight V1.0 开放基础设施 · 100% 独立验证 Scrypt PoW + LIP-0002 MWEB BLAKE3 + 原子级回滚索引 + BIP-174 非托管安全 PSBT',
    footerSub: '安全声明：本门户严格遵循纯只读与非托管架构，绝不索取助记词或私钥，绝不代签或广播真实主网交易。',
    // KPIs
    kHeight: '当前索引区块高度',
    kHeightSub: n => `已核验 ${n} 笔链上交易`,
    kMweb: 'MWEB 隐私池实时锁仓',
    kMwebSub: st => `LIP-0002 状态: ${st}`,
    kHalving: '2027 第四次减半倒计时',
    kHalvingVal: d => `${d} 天`,
    kHalvingSub: b => `距 #3,360,000 还剩 ${b.toLocaleString()} 块`,
    kInflation: '区块奖励与年通胀切换',
    kInflationSub: (a, b) => `年化通胀 ${a}% → ${b}%`,
    kArtifacts: '已确权链上原生资产',
    kArtifactsSub: (t, d, n) => `${t} 代币 · ${d} 首发域名 · ${n} 纯数字`,
    // Tab 1: Overview
    recentBlocks: '最新已验证区块账本（点击高度深度透视）',
    thHeight: '区块高度',
    thTxs: '交易数',
    thOutLtc: '区块产出额',
    thMwebLocked: 'MWEB 锁仓池',
    thArtifacts: '原生资产数',
    thHash: '区块哈希',
    whaleAlerts: '链上巨鲸与 MWEB 隐私池大额异动雷达 (≥ 1,000 LTC)',
    thAlertType: '异动类型',
    thVolume: '规模',
    thDest: '目标地址 / 隐私池',
    thTxid: '交易哈希',
    noWhales: '当前窗口暂无大额异动',
    alertMap: {
      WHALE_TRANSFER: 'L1 巨鲸转账',
      MWEB_SHIELD_PEGIN: 'MWEB 隐私转入 (Peg-In)',
      MWEB_UNSHIELD_PEGOUT: 'MWEB 隐私转出 (Peg-Out)'
    },
    mainnetArchiveTitle: 'Litecoin 真实主网历史里程碑区块核验档案（Scrypt PoW + Witness + MWEB 实测通过）',
    mainnetArchiveNote: '直接解码验证 2023 年真实莱特币主网原始二进制区块，完整通过 Scrypt 工作量证明、隔离见证默克尔树与 HogEx 隐私池余额校验：',
    arCardTitle: '真实主网里程碑',
    arBlockHeight: '真实主网高度',
    arTxCount: '区块内交易总数',
    arSize: '原始字节大小',
    arMweb: '当块 MWEB 隐私锁仓',
    arInscriptions: '解析出铭文信封数',
    arPow: 'Scrypt PoW 与默克尔树',
    arVerified: '100% 验证通过',
    // Tab 2: MWEB
    mwebTitle: 'MWEB 隐私扩展区块共识透视（LIP-0002 HogEx + 纯原生 BLAKE3 校验）',
    mwebLockedBadge: v => `当前隐私池总锁仓: ${v} LTC`,
    mwebKpi1: '当前 MWEB 隐私池锁仓',
    mwebKpi2: '窗口累计透明转入 / 转出',
    mwebKpi3: '最新 MWEB 区块头 BLAKE3 承诺',
    mwebChart1: 'MWEB 隐私池锁仓总量走势 (LTC)',
    mwebChart2: '单块净流入 / 净流出变化 (绿=转入隐私池 / 橙=转出至透明层)',
    thMwebSupply: '隐私池总锁仓',
    thNetFlow: '单块净流向',
    thPegInOut: '透明转入 / 转出',
    thBlake3: 'MWEB 区块头 BLAKE3 哈希承诺',
    // Tab 3: Halving & ETFs
    halvingTitle: h => `莱特币第四次减半倒计时仪表盘（目标高度 #${h.toLocaleString()}）`,
    epochDone: p => `本周期已完成 ${p}%`,
    halvingSummary: (utc, d1, d2, circ, pct) =>
      `预计减半时间：${utc} · 每日新增产出将由 ${d1} LTC 减半至 ${d2} LTC · 当前累计已挖出 ${circ} LTC（占总量 84,000,000 LTC 的 ${pct}%）`,
    simLabel: '减半高度沙盘推演：',
    simBtn: '测算该高度通胀',
    simReset: '恢复当前参考高度',
    thEpoch: '减半周期',
    thRange: '区块区间',
    thYear: '年份',
    thSubsidy: '单块挖矿奖励',
    etfTitle: '华尔街现货 ETF 与美股上市公司莱特币财库追踪',
    etfNote: '数据标注：机构名录基于公开监管文件与上市公司财报披露整理（快照参考日期 2026-12-23）。',
    thCategory: '机构类别',
    thEntity: '基金 / 上市主体',
    thHighlight: '核心进展与持仓规模',
    thStatus: '状态',
    // Tab 4: L2 & Cross-chain
    l2Title: 'LitVM 零知识智能合约二层与跨链流动性中枢 (cbLTC / Charms)',
    thProto: '协议 / 网络',
    thStack: '底层技术栈',
    thOverview: '生态定位与核心价值',
    thStage: '阶段',
    walletTitle: '莱特币主流生态钱包能力矩阵（MWEB / 支付 / 原生资产）',
    thWallet: '钱包名称',
    thCap: '核心支持能力',
    l2ArchTitle: '莱特币 2026–2027 四层全景生态架构',
    l2ArchBoxes: [
      ['第一层：L1 结算与抗审查货币层', '13 年零宕机 Scrypt PoW · 极低手续费 · 2.5 分钟出块 · 全球支付基本盘'],
      ['隐私层：MWEB 原生隐私扩展层', 'LIP-0002 共识级金额隐藏 · 交易图谱裁剪 · HogEx + BLAKE3 可审计总供给'],
      ['合约层：LitVM & 跨链 DeFi 层', 'zkLTC 原生智能合约二层 + Coinbase Base 链 cbLTC 借贷与流动性互通'],
      ['资产层：First-is-First 原生资产层', 'LTC-20 代币 · .ltc/.lite/.lits 链上域名 · 纯数字俱乐部 · 防误烧安全 PSBT']
    ],
    // Tab 5: Artifacts & Checker
    checkerTitle: '链上域名 (.ltc / .lite / .lits) 与纯数字 (1D–6D) 首发确权查重器',
    checkerDesc: '严格执行 First-is-First（先到先得、首次铭刻唯一有效）共识规则，自动识别首发持有人并拦截后续无效复刻单：',
    checkerPlaceholder: '输入域名 (如 888.ltc / 777.ltc / pay.lite) 或 1–6 位纯数字 (如 12345 / 999999)...',
    checkerBtn: '立即查重确权',
    chkAvail: '尚未注册 · 可首发铭刻',
    chkTaken: '已被首发确权 · 后续同名复刻均属无效',
    chkOwner: '当前首发合法持有人',
    chkMeta: (serial, h, dups) => `首发铭文序号 #${serial} · 确权区块 #${h} · 已自动拦截无效复刻 ${dups} 笔`,
    ltc20Title: 'LTC-20 同质化代币索引（多规则集交叉核验）',
    thTicker: '代币名称',
    thProgress: '已铸造 / 总供应量',
    thHolders: '持币地址',
    thDeployBlk: '部署区块',
    snsTitle: '链上首发域名名录 (.ltc / .lite / .lits)',
    thDomain: '链上域名',
    thSerial: '首发序号',
    thOwner: '当前合法持有人',
    numTitle: '纯数字铭文俱乐部 (1D–6D 稀有数字)',
    thNumber: '数字编号',
    thClub: '俱乐部与形态特征',
    premiumBadge: '靓号精选',
    // Tab 6: Developer Cloud & API
    devTitle: 'Litesight 开放 API 实时交互调试台 (Read-Only REST `/v1/*`)',
    devDesc: '面向生态钱包、交易所、LitVM 二层应用与量化机构提供毫秒级只读状态接口与防误烧 UTXO 安全护盾：',
    runApiBtn: '发送实时请求',
    copyBtn: '复制内容',
    copiedBtn: '已复制 ✓',
    tiersTitle: '基础设施商业化服务矩阵（B2B API 与安全 SDK）',
    tiers: [
      ['公共浏览器与社区免费层', '免费开放', '支持全网区块、交易、MWEB 锁仓、2027 减半数据与基础地址体检查询，打造全球莱特币流量入口。'],
      ['钱包防误烧护盾与 PSBT SDK', '企业订阅 API', '为多链钱包与插件钱包提供毫秒级 UTXO 资产识别、防误烧拦截与废铭文垫底 LTC 安全回收 PSBT 构建。'],
      ['机构级数据流与 LitVM 状态预言机', '机构定制 SLA', '提供巨鲸异动实时推送、ETF 托管链上审计以及面向 LitVM 智能合约的 L1 原生资产跨层状态证明。']
    ],
    // Address Drawer & PSBT Studio
    addrReport: '全能链上资产组合与 UTXO 防误烧安全体检单',
    closeDrawer: '收起体检面板',
    ogBadge: '早期 OG 地址',
    totalBal: (ltc, cnt) => `链上总余额: ${ltc} LTC（共 ${cnt} 个未花费 UTXO）`,
    resolvedSns: (dom, addr, dups) => `链上域名首发解析: ${dom} → ${addr}（已自动拦截无效同名复刻 ${dups} 笔）`,
    resolvedNum: (num, club, addr, dups) => `纯数字俱乐部首发反查: #${num} (${club}) → ${addr}（已自动拦截无效复刻 ${dups} 笔）`,
    safeLtc: '① 可安全自由花费普通 LTC',
    safeLtcSub: n => `${n} 个纯净普通 UTXO（零铭文附着）`,
    safeSendOpenBtn: '构建防误烧安全转账 PSBT',
    lockedLtc: '② 受保护高价值资产 UTXO (自动防误烧锁定)',
    lockedLtcSub: n => `${n} 个高价值域名/靓号/代币 UTXO 已保护`,
    lockedTag: '防误烧护盾已开启 · 永不混入普通转账',
    reclaimLtc: '③ 废铭文 / 已入账铸造回执可回收垫底 LTC',
    reclaimLtcSub: n => `${n} 个失效重名/普通废单 UTXO 可安全提取`,
    reclaimOpenBtn: '⚡ 一键提取废铭文垫底 LTC (生成 PSBT)',
    noDustTag: '当前无废铭文滞留 LTC',
    lblLtc20: 'LTC-20 代币持仓：',
    lblDomains: '名下合法首发域名：',
    lblNumbers: '名下合法纯数字铭文：',
    noneText: '暂无',
    thOutpoint: 'UTXO 交易输出点',
    thValue: '面额',
    thSafety: '防误烧安全分级',
    thAttached: '附着链上资产与状态说明',
    safetyLabels: {
      PLAIN_SPENDABLE: '普通可安全花费',
      PROTECTED_ASSET: '高价值资产锁定',
      RECLAIMABLE_DUST: '废铭文可回收 LTC'
    },
    // PSBT Studio
    psbtReclaimTitle: '⚡ 非托管废铭文垫底 LTC 安全提取工作台 (BIP-174 Unsigned PSBT)',
    psbtReclaimNote: '严格剔除所有高价值受保护资产（0 触碰），仅将已入账的铸造回执与重名作废单合并提取回您自己的原地址。',
    psbtSendTitle: '🛡️ 防误烧普通 LTC 安全转账构建器 (仅动用纯净 UTXO)',
    psbtSendNote: '仅挑选零铭文附着的纯净普通 UTXO 构建交易，收款方支持直接填写 .ltc / .lite 域名或任意莱特币地址。',
    lblFeerate: '矿工费率 (lit/vB)：',
    lblRecip: '收款地址或链上域名：',
    lblAmount: '转账金额 (LTC)：',
    genPsbtBtn: '生成未签名安全 PSBT',
    psbtSummaryReclaim: (cnt, locked, gross, fee, net) =>
      `成功合并 ${cnt} 个废铭文 UTXO（已安全跳过并锁定 ${locked} 个高价值资产 UTXO）· 提取总额 ${gross} LTC · 矿工费 ${fee} LTC · 净找回 ${net} LTC 至原地址`,
    psbtSummarySend: (used, locked, amt, fee, chg, recip) =>
      `仅选用 ${used} 个纯净 UTXO（${locked} 个高价值铭文 UTXO 毫发无损）· 发送 ${amt} LTC 至 ${recip} · 矿工费 ${fee} LTC · 找零 ${chg} LTC`,
    psbtSecurityHint: '非托管安全保证：上方为标准 BIP-174 未签名 PSBT (Base64)，请复制到您的硬件钱包或离线自托管钱包核验签名。本平台绝不接触私钥。',
    // Modal
    modalBlockTitle: h => `区块深度透视 · Block #${h}`,
    modalTxTitle: '链上交易深度透视 · Transaction Inspector',
    lblParent: '父区块哈希',
    lblTime: '出块时间戳',
    lblSize: '区块大小',
    lblStateDigest: '确定性状态摘要 (SHA-256)',
    lblBlockTxs: '块内全部交易明细',
    lblBlockIns: '当块新揭示链上铭文',
    lblOutputs: '交易输出 (UTXO 明细与花费状态)',
    thIndex: '序号',
    thRole: '类型',
    thInOut: '输入 / 输出数',
    thFee: '矿工费',
    thAddress: '接收地址',
    thScript: '脚本类型',
    thSpendState: '当前状态',
    stLive: '未花费 (LIVE)',
    stSpent: h => `已花费 @ #${h}`
  },
  en: {
    langToggle: '中文',
    netPill: 'Litecoin Mainnet Architecture',
    tagline: 'Next-Gen Litecoin Explorer · MWEB Privacy Analytics · 2027 Halving & ETFs · LitVM L2 & Safe UTXO',
    readonly: '● Read-Only Non-Custodial · Zero Key Exposure',
    heroTitle: 'Full-Stack Litecoin Intelligence & Safe Asset Engine',
    heroDesc: 'Inspect L1 ledger, MWEB shielded supply, First-is-First SNS domains (.ltc / .lite / .lits), Number Clubs & UTXO burn-protection',
    placeholder: 'Search Litecoin address (ltc1 / L / M / legacy 3), domain (888.ltc), number (12345), #block height, or txid...',
    searchBtn: 'Inspect',
    trySample: 'Live Demo Samples:',
    chipOg: '888.ltc · OG Portfolio Check',
    chipWhale: 'whale.ltc · MWEB Whale',
    chipNum: '12345 · Number Club Lookup',
    chipB28: '#28 · Tip Block Inspector',
    chipB21: '#21 · MWEB Peg-In Block',
    tab1: '1. Mainnet & Whale Radar',
    tab2: '2. MWEB Privacy Shield',
    tab3: '3. 2027 Halving & Wall St ETFs',
    tab4: '4. LitVM L2 & Cross-Chain',
    tab5: '5. On-Chain Artifacts & Safety',
    tab6: '6. Developer Cloud & Open API',
    footerMain: 'Litesight V1.0 Open Infrastructure · Verifiable Scrypt PoW + LIP-0002 MWEB BLAKE3 + Atomic Reorg Undo-Log + BIP-174 Safe PSBT',
    footerSub: 'Security Notice: Strictly read-only & non-custodial. Never asks for seed phrases or private keys; never signs or broadcasts mainnet transactions.',
    // KPIs
    kHeight: 'Indexed Tip Height',
    kHeightSub: n => `${n} verified on-chain txs`,
    kMweb: 'MWEB Shielded Pool Locked',
    kMwebSub: st => `LIP-0002 Status: ${st}`,
    kHalving: '2027 Halving #4 Countdown',
    kHalvingVal: d => `${d} Days`,
    kHalvingSub: b => `${b.toLocaleString()} blocks to #3,360,000`,
    kInflation: 'Subsidy & Inflation Drop',
    kInflationSub: (a, b) => `Annual inflation ${a}% → ${b}%`,
    kArtifacts: 'Canonical On-Chain Artifacts',
    kArtifactsSub: (t, d, n) => `${t} LTC-20 · ${d} Domains · ${n} Numbers`,
    // Tab 1
    recentBlocks: 'Recent Verified Blocks (Click Height to Inspect)',
    thHeight: 'Height',
    thTxs: 'Txs',
    thOutLtc: 'Total Output',
    thMwebLocked: 'MWEB Shield',
    thArtifacts: 'Artifacts',
    thHash: 'Block Hash',
    whaleAlerts: 'Whale Transfers & MWEB Shield Flow Radar (≥ 1,000 LTC)',
    thAlertType: 'Flow Type',
    thVolume: 'Volume',
    thDest: 'Destination / Pool',
    thTxid: 'Transaction',
    noWhales: 'No whale alerts in current window',
    alertMap: {
      WHALE_TRANSFER: 'L1 Whale Transfer',
      MWEB_SHIELD_PEGIN: 'MWEB Shield Peg-In',
      MWEB_UNSHIELD_PEGOUT: 'MWEB Unshield Peg-Out'
    },
    mainnetArchiveTitle: 'Verified Historical Litecoin Mainnet Landmark Blocks (Scrypt PoW + Witness + MWEB)',
    mainnetArchiveNote: 'Decoded directly from raw 2023 Litecoin mainnet binary blocks with full Scrypt PoW, SegWit Merkle & HogEx MWEB supply verification:',
    arCardTitle: 'Mainnet Milestone',
    arBlockHeight: 'Mainnet Block Height',
    arTxCount: 'Total Transactions',
    arSize: 'Raw Block Size',
    arMweb: 'MWEB Shielded Supply',
    arInscriptions: 'Decoded Envelopes',
    arPow: 'Scrypt PoW & Merkle',
    arVerified: '100% Verified',
    // Tab 2
    mwebTitle: 'MWEB Extension Block Consensus Analytics (LIP-0002 HogEx + Pure BLAKE3 Verified)',
    mwebLockedBadge: v => `Current Shielded Pool: ${v} LTC`,
    mwebKpi1: 'Current MWEB Shielded Supply',
    mwebKpi2: 'Window Cumulative Peg-In / Peg-Out',
    mwebKpi3: 'Latest BLAKE3 MWEB Header Commitment',
    mwebChart1: 'MWEB Shielded Pool Total Supply Trajectory (LTC)',
    mwebChart2: 'Per-Block Net Shield Flow (Green = Peg-In Shielding / Amber = Peg-Out Unshielding)',
    thMwebSupply: 'Shielded Supply',
    thNetFlow: 'Net Flow',
    thPegInOut: 'Peg-In / Peg-Out',
    thBlake3: 'BLAKE3 MWEB Header Hash',
    // Tab 3
    halvingTitle: h => `Litecoin Halving #4 Countdown Dashboard (Target Block #${h.toLocaleString()})`,
    epochDone: p => `${p}% Epoch Complete`,
    halvingSummary: (utc, d1, d2, circ, pct) =>
      `Estimated UTC: ${utc} · Daily issuance drops from ${d1} LTC to ${d2} LTC · Circulating supply: ${circ} LTC (${pct}% of 84,000,000 LTC max)`,
    simLabel: 'Block Height Simulator:',
    simBtn: 'Simulate Height',
    simReset: 'Reset to Current Reference',
    thEpoch: 'Epoch',
    thRange: 'Block Range',
    thYear: 'Year',
    thSubsidy: 'Block Subsidy',
    etfTitle: 'Wall Street Spot ETFs & Public Corporate Litecoin Treasuries',
    etfNote: 'Provenance: Curated from public regulatory filings and corporate treasury disclosures (reference snapshot 2026-12-23).',
    thCategory: 'Category',
    thEntity: 'Fund / Public Entity',
    thHighlight: 'Key Milestone & Holdings',
    thStatus: 'Status',
    // Tab 4
    l2Title: 'LitVM ZK Smart-Contract Layer-2 & Cross-Chain Liquidity Hub (cbLTC / Charms)',
    thProto: 'Protocol / Network',
    thStack: 'Architecture Stack',
    thOverview: 'Ecosystem Role & Value Proposition',
    thStage: 'Stage',
    walletTitle: 'Litecoin Ecosystem Wallets Matrix (MWEB / Payments / Artifacts)',
    thWallet: 'Wallet',
    thCap: 'Core Capabilities',
    l2ArchTitle: 'Litecoin 2026–2027 Four-Layer Architecture',
    l2ArchBoxes: [
      ['Layer 1: Sound Money Settlement', '13+ years 100% uptime Scrypt PoW · Sub-cent fees · 2.5-min blocks · Global retail payments'],
      ['Privacy Layer: Native MWEB Shield', 'LIP-0002 confidential amounts · Transaction cut-through · Auditable HogEx + BLAKE3 total supply'],
      ['Smart Layer: LitVM & Cross-Chain DeFi', 'zkLTC EVM+ZK Layer-2 + Coinbase Base cbLTC lending and liquidity interoperability'],
      ['Artifact Layer: First-is-First & Safe UTXO', 'LTC-20 tokens · .ltc/.lite/.lits domains · Number Clubs · Burn-protected non-custodial PSBTs']
    ],
    // Tab 5
    checkerTitle: 'First-is-First Domain (.ltc / .lite / .lits) & Pure-Number (1D–6D) Availability Checker',
    checkerDesc: 'Enforces strict First-is-First consensus rules to verify canonical #1 owners and flag invalid duplicate inscriptions:',
    checkerPlaceholder: 'Enter domain (e.g. 888.ltc / 777.ltc / pay.lite) or 1–6 digit number (e.g. 12345 / 999999)...',
    checkerBtn: 'Check Availability',
    chkAvail: 'AVAILABLE · Unregistered on-chain',
    chkTaken: 'REGISTERED · Canonical #1 Claimed (Later duplicates blocked)',
    chkOwner: 'Canonical Owner',
    chkMeta: (serial, h, dups) => `Canonical Serial #${serial} · Block #${h} · Blocked Invalid Duplicates: ${dups}`,
    ltc20Title: 'LTC-20 Fungible Tokens Directory (Multi-Ruleset Verified)',
    thTicker: 'Ticker',
    thProgress: 'Minted / Max Supply',
    thHolders: 'Holders',
    thDeployBlk: 'Deploy Block',
    snsTitle: 'First-is-First On-Chain Domains (.ltc / .lite / .lits)',
    thDomain: 'Domain',
    thSerial: 'Serial',
    thOwner: 'Canonical Owner',
    numTitle: 'First-is-First Pure-Number Clubs (1D–6D Digits)',
    thNumber: 'Number',
    thClub: 'Club & Pattern Trait',
    premiumBadge: 'Premium',
    // Tab 6
    devTitle: 'Litesight Interactive Open API Playground (Read-Only REST `/v1/*`)',
    devDesc: 'Low-latency read-only state endpoints and UTXO burn-protection shield for wallets, exchanges, LitVM dApps, and funds:',
    runApiBtn: 'Execute Live GET',
    copyBtn: 'Copy',
    copiedBtn: 'Copied ✓',
    tiersTitle: 'Infrastructure Commercialization Tiers (B2B API & Safety SDK)',
    tiers: [
      ['Public Explorer & Community Tier', 'Free Public Access', 'Full access to L1 blocks, txs, MWEB supply, 2027 Halving metrics, and address health checks to drive global organic traffic.'],
      ['Wallet Burn-Shield & Safe PSBT SDK', 'Pro B2B Subscription', 'Real-time UTXO artifact tagging, accidental-burn prevention, and non-custodial Dust LTC Reclamation PSBT builder for wallets.'],
      ['Institutional Feeds & LitVM State Oracle', 'Enterprise SLA', 'Real-time Whale/MWEB flow webhooks, ETF custody proof-of-reserve audits, and L1 asset state proofs for LitVM smart contracts.']
    ],
    // Address Drawer & PSBT
    addrReport: 'Universal On-Chain Portfolio & Safe UTXO Health Check',
    closeDrawer: 'Close Drawer',
    ogBadge: 'Early OG Address',
    totalBal: (ltc, cnt) => `Total Balance: ${ltc} LTC (${cnt} Live UTXOs)`,
    resolvedSns: (dom, addr, dups) => `First-is-First SNS Resolved: ${dom} → ${addr} (Blocked invalid duplicates: ${dups})`,
    resolvedNum: (num, club, addr, dups) => `First-is-First Number Club Resolved: #${num} (${club}) → ${addr} (Blocked duplicates: ${dups})`,
    safeLtc: '1. Plain Spendable LTC (100% Safe)',
    safeLtcSub: n => `${n} clean UTXOs (zero attached inscriptions)`,
    safeSendOpenBtn: 'Build Safe-Send PSBT',
    lockedLtc: '2. Protected Valuable Asset UTXOs (Burn-Locked)',
    lockedLtcSub: n => `${n} valuable domain / number / LTC-20 UTXOs locked`,
    lockedTag: 'Burn-Shield Active · Excluded from plain spends',
    reclaimLtc: '3. Reclaimable Trapped LTC in Dead / Duplicate Inscriptions',
    reclaimLtcSub: n => `${n} spent-mint / duplicate / filler UTXOs reclaimable`,
    reclaimOpenBtn: '⚡ Reclaim Trapped Dust LTC (Build PSBT)',
    noDustTag: 'No trapped dust LTC detected',
    lblLtc20: 'LTC-20 Balances:',
    lblDomains: 'Canonical First-is-First Domains:',
    lblNumbers: 'Canonical First-is-First Numbers:',
    noneText: 'None',
    thOutpoint: 'UTXO Outpoint',
    thValue: 'Value',
    thSafety: 'Burn-Shield Classification',
    thAttached: 'Attached Artifact & Status',
    safetyLabels: {
      PLAIN_SPENDABLE: 'PLAIN SPENDABLE',
      PROTECTED_ASSET: 'PROTECTED ASSET',
      RECLAIMABLE_DUST: 'RECLAIMABLE DUST'
    },
    psbtReclaimTitle: '⚡ Non-Custodial Dust LTC Reclamation Studio (BIP-174 Unsigned PSBT)',
    psbtReclaimNote: 'Cryptographically excludes all Protected Valuable Assets (0 touched), sweeping only dead/duplicate/credited-mint UTXOs back to your own address.',
    psbtSendTitle: '🛡️ Burn-Protected Safe Send Builder (Plain UTXOs Only)',
    psbtSendNote: 'Selects strictly clean plain-LTC UTXOs. Recipient accepts either a .ltc / .lite domain or any Litecoin address.',
    lblFeerate: 'Fee Rate (lit/vB):',
    lblRecip: 'Recipient Address or SNS Domain:',
    lblAmount: 'Amount (LTC):',
    genPsbtBtn: 'Generate Unsigned PSBT',
    psbtSummaryReclaim: (cnt, locked, gross, fee, net) =>
      `Swept ${cnt} reclaimable UTXOs (${locked} valuable protected UTXOs untouched) · Gross ${gross} LTC · Fee ${fee} LTC · Net Reclaimed: ${net} LTC`,
    psbtSummarySend: (used, locked, amt, fee, chg, recip) =>
      `Selected ${used} clean UTXOs (${locked} protected UTXOs untouched) · Send ${amt} LTC to ${recip} · Fee ${fee} LTC · Change ${chg} LTC`,
    psbtSecurityHint: 'Non-Custodial Guarantee: Standards-compliant unsigned BIP-174 PSBT (Base64). Import into your hardware or self-custody wallet to verify and sign offline.',
    // Modal
    modalBlockTitle: h => `Block Deep Inspector · Block #${h}`,
    modalTxTitle: 'Transaction Deep Inspector',
    lblParent: 'Parent Block Hash',
    lblTime: 'Block Timestamp',
    lblSize: 'Raw Size',
    lblStateDigest: 'Deterministic State Digest (SHA-256)',
    lblBlockTxs: 'Block Transactions',
    lblBlockIns: 'Inscriptions Revealed in Block',
    lblOutputs: 'Transaction Outputs (UTXOs & Spend State)',
    thIndex: 'Idx',
    thRole: 'Type',
    thInOut: 'In / Out',
    thFee: 'Miner Fee',
    thAddress: 'Address',
    thScript: 'Script',
    thSpendState: 'Status',
    stLive: 'UNSPENT (LIVE)',
    stSpent: h => `SPENT @ #${h}`
  }
};

let lang = 'zh';
const state = {
  overview: null,
  mweb: null,
  halving: null,
  eco: null,
  artifacts: null,
  archive: null,
  address: null,
  psbtMode: null,
  psbtResult: null,
  psbtError: '',
  checkerResult: null,
  checkerError: '',
  apiPath: '/v1/overview',
  apiOutput: '',
  apiMs: 0
};

function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function fmtTime(ts) {
  if (!ts) return '-';
  return new Date(Number(ts) * 1000).toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

function shortHash(h, n = 14) {
  if (!h || h.length <= n * 2) return h || '';
  return `${h.slice(0, n)}...${h.slice(-8)}`;
}

function applyStaticLabels() {
  const t = I18N[lang];
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.getElementById('langBtn').textContent = t.langToggle;
  document.getElementById('t-netpill').textContent = t.netPill;
  document.getElementById('t-tagline').textContent = t.tagline;
  document.getElementById('t-readonly').textContent = t.readonly;
  document.getElementById('t-herotitle').textContent = t.heroTitle;
  document.getElementById('t-herodesc').textContent = t.heroDesc;
  document.getElementById('searchInput').placeholder = t.placeholder;
  document.getElementById('searchBtn').textContent = t.searchBtn;
  document.getElementById('t-try').textContent = t.trySample;
  document.getElementById('chip-og').textContent = t.chipOg;
  document.getElementById('chip-whale').textContent = t.chipWhale;
  document.getElementById('chip-num').textContent = t.chipNum;
  document.getElementById('chip-b28').textContent = t.chipB28;
  document.getElementById('chip-b21').textContent = t.chipB21;
  document.getElementById('tab-overview').textContent = t.tab1;
  document.getElementById('tab-mweb').textContent = t.tab2;
  document.getElementById('tab-halving').textContent = t.tab3;
  document.getElementById('tab-l2').textContent = t.tab4;
  document.getElementById('tab-artifacts').textContent = t.tab5;
  document.getElementById('tab-developers').textContent = t.tab6;
  document.getElementById('t-footer-main').textContent = t.footerMain;
  document.getElementById('t-footer-sub').textContent = t.footerSub;
  renderAll();
}

function renderKPIs() {
  if (!state.overview) return;
  const t = I18N[lang];
  const ov = state.overview.overview;
  const hv = state.overview.halving_summary;
  const c = ov.counts;
  const cards = [
    [t.kHeight, `#${ov.tip.height}`, t.kHeightSub(ov.verified_transactions), ov.tip.height],
    [t.kMweb, `${Number(ov.mweb_locked_ltc).toLocaleString()} LTC`, t.kMwebSub(ov.mweb_status), null],
    [t.kHalving, t.kHalvingVal(hv.days_remaining), t.kHalvingSub(hv.blocks_remaining), null],
    [t.kInflation, `${hv.subsidy_now_ltc} → ${hv.subsidy_next_ltc} LTC`, t.kInflationSub(hv.annual_inflation_now_pct, hv.annual_inflation_post_pct), null],
    [t.kArtifacts, `${c.inscriptions}`, t.kArtifactsSub(c.ltc20_tokens, c.sns_domains, c.number_clubs), null]
  ];
  document.getElementById('kpiStrip').innerHTML = cards.map(([k, v, s, blk]) => `
    <div class="kpi">
      <div class="k">${esc(k)}</div>
      <div class="v">${blk ? `<button class="link-btn" style="font-size:22px;font-weight:800;" data-action="open-block" data-block="${esc(blk)}" type="button">${esc(v)}</button>` : esc(v)}</div>
      <div class="s">${esc(s)}</div>
    </div>
  `).join('');
}

function renderOverview() {
  if (!state.overview) return;
  const t = I18N[lang];
  const ov = state.overview.overview;

  const blocksHtml = ov.recent_blocks.map(b => `<tr>
    <td><button class="link-btn" data-action="open-block" data-block="${esc(b.height)}" type="button">#${esc(b.height)}</button></td>
    <td>${esc(b.tx_count)}</td>
    <td>${esc(b.total_out_ltc)} LTC</td>
    <td><span class="badge b-info">${esc(Number(b.mweb_supply_ltc).toLocaleString())} LTC</span></td>
    <td>${b.artifacts_count > 0 ? `<span class="badge b-purple">${esc(b.artifacts_count)}</span>` : '<span class="muted">0</span>'}</td>
    <td class="mono">${esc(b.hash.slice(0, 14))}...</td>
  </tr>`).join('');

  const whalesHtml = ov.recent_whales.length ? ov.recent_whales.map(w => {
    const badgeCls = w.kind === 'MWEB_SHIELD_PEGIN' ? 'b-purple' : (w.kind === 'MWEB_UNSHIELD_PEGOUT' ? 'b-warn' : 'b-ok');
    const label = t.alertMap[w.kind] || w.kind;
    const addrCell = w.address && w.address.startsWith('ltc1')
      ? `<button class="link-btn mono" data-action="inspect" data-query="${esc(w.address)}" type="button">${esc(shortHash(w.address, 10))}</button>`
      : `<span class="mono">${esc(w.address)}</span>`;
    return `<tr>
      <td><button class="link-btn" data-action="open-block" data-block="${esc(w.height)}" type="button">#${esc(w.height)}</button></td>
      <td><span class="badge ${badgeCls}">${esc(label)}</span></td>
      <td><strong>${esc(Number(w.amount_ltc).toLocaleString())} LTC</strong></td>
      <td>${addrCell}</td>
      <td><button class="link-btn mono" data-action="open-tx" data-txid="${esc(w.txid)}" type="button">${esc(w.txid.slice(0, 10))}...</button></td>
    </tr>`;
  }).join('') : `<tr><td colspan="5" class="muted">${esc(t.noWhales)}</td></tr>`;

  let archiveSection = '';
  if (state.archive && state.archive.available && state.archive.blocks.length) {
    const cards = state.archive.blocks.map(b => `
      <div class="archive-card">
        <h4>
          <span>${esc(t.arCardTitle)} · <strong>$${esc(b.label)}</strong></span>
          <span class="badge b-ok">${esc(t.arVerified)}</span>
        </h4>
        <div class="kv-row"><span class="muted">${esc(t.arBlockHeight)}</span><strong>#${esc(b.height.toLocaleString())}</strong></div>
        <div class="kv-row"><span class="muted">${esc(t.thHash)}</span><span class="mono">${esc(shortHash(b.hash, 10))}</span></div>
        <div class="kv-row"><span class="muted">${esc(t.arTxCount)}</span><span>${esc(b.tx_count)} txs (${esc((b.raw_bytes / 1024).toFixed(1))} KB)</span></div>
        <div class="kv-row"><span class="muted">${esc(t.arMweb)}</span><span class="badge b-info">${esc(Number(b.mweb_shielded_ltc).toLocaleString())} LTC</span></div>
        <div class="kv-row"><span class="muted">${esc(t.arInscriptions)}</span><span>${esc(b.inscriptions_total)} (LTC-20: ${esc(b.ltc20_count)})</span></div>
        <div class="kv-row"><span class="muted">${esc(t.arPow)}</span><span style="color:#34d399;font-weight:700;">Scrypt + SegWit + HogEx ✓</span></div>
      </div>
    `).join('');
    archiveSection = `
      <div class="card">
        <h3><span>${esc(t.mainnetArchiveTitle)}</span></h3>
        <div class="section-note">${esc(t.mainnetArchiveNote)}</div>
        <div class="three-col">${cards}</div>
      </div>
    `;
  }

  document.getElementById('panel-overview').innerHTML = `
    <div class="two-col">
      <div class="card">
        <h3><span>${esc(t.recentBlocks)}</span></h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>${esc(t.thHeight)}</th><th>${esc(t.thTxs)}</th><th>${esc(t.thOutLtc)}</th><th>${esc(t.thMwebLocked)}</th><th>${esc(t.thArtifacts)}</th><th>${esc(t.thHash)}</th></tr></thead>
            <tbody>${blocksHtml}</tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <h3><span>${esc(t.whaleAlerts)}</span></h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>${esc(t.thHeight)}</th><th>${esc(t.thAlertType)}</th><th>${esc(t.thVolume)}</th><th>${esc(t.thDest)}</th><th>${esc(t.thTxid)}</th></tr></thead>
            <tbody>${whalesHtml}</tbody>
          </table>
        </div>
      </div>
    </div>
    ${archiveSection}
  `;
}

function renderMweb() {
  if (!state.mweb) return;
  const t = I18N[lang];
  const m = state.mweb;
  const pts = m.history;

  let areaSvg = '';
  let flowSvg = '';
  if (pts.length >= 2) {
    const vals = pts.map(p => Number(p.supply_ltc));
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const pad = Math.max((maxV - minV) * 0.15, 100);
    const lo = minV - pad;
    const hi = maxV + pad;
    const coords = vals.map((v, i) => {
      const x = 24 + (i / (vals.length - 1)) * 652;
      const y = 132 - ((v - lo) / (hi - lo)) * 106;
      return [x, y];
    });
    const linePts = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const areaPts = `24,136 ${linePts} 676,136`;

    areaSvg = `
      <div class="chart-box">
        <div class="chart-caption">
          <span>${esc(t.mwebChart1)}</span>
          <span class="mono">Min: ${esc(minV.toLocaleString())} LTC · Max: ${esc(maxV.toLocaleString())} LTC</span>
        </div>
        <svg viewBox="0 0 700 148" style="width:100%;height:150px;display:block;">
          <defs>
            <linearGradient id="mwebGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.38"/>
              <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.0"/>
            </linearGradient>
          </defs>
          <polygon points="${areaPts}" fill="url(#mwebGrad)"/>
          <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${linePts}"/>
        </svg>
      </div>
    `;

    const flows = pts.map(p => Number(p.net_flow_ltc));
    const maxAbs = Math.max(...flows.map(f => Math.abs(f)), 1);
    const bw = Math.max(8, Math.floor(620 / flows.length) - 4);
    const bars = flows.map((f, i) => {
      const x = 28 + (i / flows.length) * 644;
      const h = Math.max(2, (Math.abs(f) / maxAbs) * 52);
      const y = f >= 0 ? (68 - h) : 68;
      const color = f >= 0 ? '#10b981' : '#f59e0b';
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="2" fill="${color}"/>`;
    }).join('');

    flowSvg = `
      <div class="chart-box">
        <div class="chart-caption">
          <span>${esc(t.mwebChart2)}</span>
          <span class="mono">+${esc(Number(m.cumulative_peg_in_ltc).toLocaleString())} / -${esc(Number(m.cumulative_peg_out_ltc).toLocaleString())} LTC</span>
        </div>
        <svg viewBox="0 0 700 136" style="width:100%;height:136px;display:block;">
          <line x1="20" y1="68" x2="680" y2="68" stroke="#213154" stroke-width="1"/>
          ${bars}
        </svg>
      </div>
    `;
  }

  const rows = [...pts].reverse().map(p => {
    const nf = Number(p.net_flow_ltc);
    const nfBadge = nf > 0 ? `<span class="badge b-ok">+${esc(nf.toLocaleString())} LTC</span>`
      : (nf < 0 ? `<span class="badge b-warn">${esc(nf.toLocaleString())} LTC</span>` : `<span class="muted">0 LTC</span>`);
    return `<tr>
      <td><button class="link-btn" data-action="open-block" data-block="${esc(p.height)}" type="button">#${esc(p.height)}</button></td>
      <td><strong>${esc(Number(p.supply_ltc).toLocaleString())} LTC</strong></td>
      <td>${nfBadge}</td>
      <td class="mono">+${esc(p.peg_in_ltc)} / -${esc(p.peg_out_ltc)} LTC</td>
      <td class="mono">${esc(shortHash(p.mweb_header_hash || '', 14))}</td>
    </tr>`;
  }).join('');

  document.getElementById('panel-mweb').innerHTML = `
    <div class="three-col" style="margin-bottom:14px;">
      <div class="kpi"><div class="k">${esc(t.mwebKpi1)}</div><div class="v">${esc(Number(m.current_shielded_ltc).toLocaleString())} LTC</div><div class="s">Blocks: ${esc(m.mweb_blocks_indexed)} MWEB Verified</div></div>
      <div class="kpi"><div class="k">${esc(t.mwebKpi2)}</div><div class="v">+${esc(Number(m.cumulative_peg_in_ltc).toLocaleString())} / -${esc(Number(m.cumulative_peg_out_ltc).toLocaleString())}</div><div class="s">Transparent ↔ MWEB HogEx</div></div>
      <div class="kpi"><div class="k">${esc(t.mwebKpi3)}</div><div class="v mono" style="font-size:14px;margin-top:9px;">${esc(shortHash(m.current_mweb_header_hash || '', 14))}</div><div class="s">BLAKE3-256 Consensus Hash</div></div>
    </div>
    <div class="card">
      <h3>
        <span>${esc(t.mwebTitle)}</span>
        <span class="badge b-ok">${esc(t.mwebLockedBadge(Number(m.current_shielded_ltc).toLocaleString()))}</span>
      </h3>
      <div class="two-col">${areaSvg}${flowSvg}</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>${esc(t.thHeight)}</th><th>${esc(t.thMwebSupply)}</th><th>${esc(t.thNetFlow)}</th><th>${esc(t.thPegInOut)}</th><th>${esc(t.thBlake3)}</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>
  `;
}

function renderHalving() {
  if (!state.halving || !state.eco) return;
  const t = I18N[lang];
  const h = state.halving;

  const sched = h.schedule.map(s => {
    const isCur = s.epoch === h.current_epoch;
    return `<tr style="${isCur ? 'background:rgba(56,189,248,0.09);' : ''}">
      <td><strong>Epoch #${esc(s.epoch)}</strong> ${isCur ? '<span class="badge b-info">Current</span>' : ''}</td>
      <td class="mono">${esc(s.height_range)}</td>
      <td>${esc(s.year)}</td>
      <td><strong>${esc(s.subsidy_ltc)} LTC</strong></td>
    </tr>`;
  }).join('');

  const inst = state.eco.institutional.map(i => `<tr>
    <td><span class="badge b-info">${esc(i.category)}</span></td>
    <td><strong>${esc(i.name)}</strong><div class="mono muted">${esc(i.ticker)}</div></td>
    <td>${esc(lang === 'zh' ? i.highlight_zh : i.highlight_en)}</td>
    <td><span class="badge b-ok">${esc(i.status)}</span></td>
  </tr>`).join('');

  document.getElementById('panel-halving').innerHTML = `
    <div class="two-col">
      <div class="card">
        <h3>
          <span>${esc(t.halvingTitle(h.target_halving_height))}</span>
          <span class="badge b-warn">${esc(t.epochDone(h.epoch_progress_pct))}</span>
        </h3>
        <div class="progress-track"><div class="progress-fill" style="width:${esc(h.epoch_progress_pct)}%"></div></div>
        <p style="font-size:13px;color:var(--muted);margin:10px 0 14px;">
          ${esc(t.halvingSummary(h.estimated_halving_utc, Number(h.daily_issuance_now_ltc).toLocaleString(), Number(h.daily_issuance_post_ltc).toLocaleString(), Number(h.circulating_supply_ltc).toLocaleString(), h.circulating_pct_of_max))}
        </p>
        <div class="psbt-controls" style="margin-bottom:14px;">
          <span class="muted" style="font-size:12px;">${esc(t.simLabel)}</span>
          <input id="simHeightInput" type="number" min="1" max="6000000" value="${esc(h.current_height)}" style="width:140px;">
          <button class="ghost-btn" data-action="sim-halving" type="button">${esc(t.simBtn)}</button>
          <button class="ghost-btn" data-action="reset-halving" type="button">${esc(t.simReset)}</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>${esc(t.thEpoch)}</th><th>${esc(t.thRange)}</th><th>${esc(t.thYear)}</th><th>${esc(t.thSubsidy)}</th></tr></thead>
            <tbody>${sched}</tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <h3><span>${esc(t.etfTitle)}</span></h3>
        <div class="section-note">${esc(t.etfNote)}</div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>${esc(t.thCategory)}</th><th>${esc(t.thEntity)}</th><th>${esc(t.thHighlight)}</th><th>${esc(t.thStatus)}</th></tr></thead>
            <tbody>${inst}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderL2() {
  if (!state.eco) return;
  const t = I18N[lang];

  const archCards = t.l2ArchBoxes.map(([title, desc]) => `
    <div class="archive-card">
      <h4 style="color:var(--accent);">${esc(title)}</h4>
      <div style="font-size:12px;color:var(--muted);">${esc(desc)}</div>
    </div>
  `).join('');

  const l2rows = state.eco.layer2_and_crosschain.map(x => `<tr>
    <td><strong>${esc(x.name)}</strong></td>
    <td class="mono">${esc(x.architecture)}</td>
    <td>${esc(lang === 'zh' ? x.highlight_zh : x.highlight_en)}</td>
    <td><span class="badge b-purple">${esc(x.status)}</span></td>
  </tr>`).join('');

  const wrows = state.eco.wallets.map(w => `<tr>
    <td><strong>${esc(w.name)}</strong></td>
    <td>${esc(lang === 'zh' ? w.focus_zh : w.focus_en)}</td>
  </tr>`).join('');

  document.getElementById('panel-l2').innerHTML = `
    <div class="card">
      <h3><span>${esc(t.l2ArchTitle)}</span></h3>
      <div class="two-col">${archCards}</div>
    </div>
    <div class="two-col">
      <div class="card">
        <h3><span>${esc(t.l2Title)}</span></h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>${esc(t.thProto)}</th><th>${esc(t.thStack)}</th><th>${esc(t.thOverview)}</th><th>${esc(t.thStage)}</th></tr></thead>
            <tbody>${l2rows}</tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <h3><span>${esc(t.walletTitle)}</span></h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>${esc(t.thWallet)}</th><th>${esc(t.thCap)}</th></tr></thead>
            <tbody>${wrows}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderArtifacts() {
  if (!state.artifacts) return;
  const t = I18N[lang];
  const a = state.artifacts;

  let chkHtml = '';
  if (state.checkerError) {
    chkHtml = `<div class="error-msg">${esc(state.checkerError)}</div>`;
  } else if (state.checkerResult) {
    const cr = state.checkerResult;
    if (cr.available) {
      chkHtml = `<div class="checker-result">
        <div><span class="badge b-ok">${esc(t.chkAvail)}</span> <strong style="margin-left:8px;font-size:15px;">${esc(cr.query)}</strong>
        ${cr.is_premium ? `<span class="badge b-warn" style="margin-left:6px;">${esc(t.premiumBadge)}</span>` : ''}
        ${cr.club ? `<span class="badge b-info" style="margin-left:6px;">${esc(cr.club)} · ${esc(cr.pattern)}</span>` : ''}</div>
      </div>`;
    } else {
      const r = cr.record;
      chkHtml = `<div class="checker-result">
        <div><span class="badge b-warn">${esc(t.chkTaken)}</span> <strong style="margin-left:8px;font-size:15px;">${esc(cr.query)}</strong>
        ${cr.is_premium ? `<span class="badge b-purple" style="margin-left:6px;">${esc(t.premiumBadge)}</span>` : ''}</div>
        <div style="margin-top:8px;font-size:13px;">
          ${esc(t.chkOwner)}: <button class="link-btn mono" data-action="inspect" data-query="${esc(r.owner)}" type="button">${esc(r.owner)}</button>
        </div>
        <div class="muted" style="margin-top:4px;font-size:12px;">${esc(t.chkMeta(r.serial, r.registered_height, r.invalid_duplicates_blocked))}</div>
      </div>`;
    }
  }

  const tokRows = a.ltc20_tokens.map(tk => {
    const pct = Number(tk.maximum) > 0 ? Math.min(100, (Number(tk.minted) / Number(tk.maximum)) * 100) : 0;
    return `<tr>
      <td><strong>${esc(tk.ticker.toUpperCase())}</strong></td>
      <td>${esc(Number(tk.minted).toLocaleString())} / ${esc(Number(tk.maximum).toLocaleString())}
        <span class="mini-bar"><span style="width:${pct.toFixed(1)}%"></span></span>
      </td>
      <td>${esc(tk.holders)}</td>
      <td><button class="link-btn" data-action="open-block" data-block="${esc(tk.deploy_height)}" type="button">#${esc(tk.deploy_height)}</button></td>
    </tr>`;
  }).join('');

  const domRows = a.sns_domains.map(d => `<tr>
    <td><button class="link-btn" data-action="inspect" data-query="${esc(d.domain)}" type="button">${esc(d.domain)}</button>
      ${d.premium ? `<span class="badge b-warn">${esc(t.premiumBadge)}</span>` : ''}</td>
    <td>#${esc(d.serial)}</td>
    <td><button class="link-btn mono" data-action="inspect" data-query="${esc(d.owner)}" type="button">${esc(shortHash(d.owner, 11))}</button></td>
  </tr>`).join('');

  const numRows = a.number_clubs.map(n => `<tr>
    <td><button class="link-btn" data-action="inspect" data-query="${esc(n.number)}" type="button">#${esc(n.number)}</button></td>
    <td>${esc(n.club)} · <span class="badge ${n.premium ? 'b-warn' : 'b-info'}">${esc(n.pattern)}</span></td>
    <td><button class="link-btn mono" data-action="inspect" data-query="${esc(n.owner)}" type="button">${esc(shortHash(n.owner, 11))}</button></td>
  </tr>`).join('');

  document.getElementById('panel-artifacts').innerHTML = `
    <div class="card">
      <h3><span>${esc(t.checkerTitle)}</span></h3>
      <div class="section-note">${esc(t.checkerDesc)}</div>
      <div class="search-bar">
        <input id="checkerInput" class="inline-input" type="text" value="${esc(state.checkerResult ? state.checkerResult.query : '')}" placeholder="${esc(t.checkerPlaceholder)}">
        <button class="primary-btn" data-action="run-checker" type="button">${esc(t.checkerBtn)}</button>
      </div>
      <div class="quick-samples">
        <button class="chip" data-action="quick-check" data-check="888.ltc" type="button">888.ltc</button>
        <button class="chip" data-action="quick-check" data-check="777.ltc" type="button">777.ltc</button>
        <button class="chip" data-action="quick-check" data-check="12345" type="button">12345</button>
        <button class="chip" data-action="quick-check" data-check="999999" type="button">999999</button>
      </div>
      ${chkHtml}
    </div>
    <div class="two-col">
      <div class="card">
        <h3><span>${esc(t.ltc20Title)}</span></h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>${esc(t.thTicker)}</th><th>${esc(t.thProgress)}</th><th>${esc(t.thHolders)}</th><th>${esc(t.thDeployBlk)}</th></tr></thead>
            <tbody>${tokRows}</tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <h3><span>${esc(t.snsTitle)}</span></h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>${esc(t.thDomain)}</th><th>${esc(t.thSerial)}</th><th>${esc(t.thOwner)}</th></tr></thead>
            <tbody>${domRows}</tbody>
          </table>
        </div>
      </div>
    </div>
    <div class="card">
      <h3><span>${esc(t.numTitle)}</span></h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>${esc(t.thNumber)}</th><th>${esc(t.thClub)}</th><th>${esc(t.thOwner)}</th></tr></thead>
          <tbody>${numRows}</tbody>
        </table>
      </div>
    </div>
  `;
}

function renderDevelopers() {
  const t = I18N[lang];
  const presets = [
    '/v1/overview',
    '/v1/mweb',
    '/v1/halving',
    '/v1/mainnet-archive',
    '/v1/address?q=888.ltc',
    '/v1/check-artifact?q=12345',
    '/v1/psbt/reclaim?address=888.ltc&feerate=2',
    '/v1/block?q=28'
  ];
  const chips = presets.map(p =>
    `<button class="chip mono" data-action="api-preset" data-endpoint="${esc(p)}" type="button">GET ${esc(p)}</button>`
  ).join('');

  const tierCards = t.tiers.map(([name, tag, desc]) => `
    <div class="archive-card">
      <h4><span>${esc(name)}</span><span class="badge b-info">${esc(tag)}</span></h4>
      <div style="font-size:12px;color:var(--muted);margin-top:6px;">${esc(desc)}</div>
    </div>
  `).join('');

  document.getElementById('panel-developers').innerHTML = `
    <div class="card">
      <h3>
        <span>${esc(t.devTitle)}</span>
        ${state.apiMs ? `<span class="badge b-ok">HTTP 200 · ${esc(state.apiMs)} ms</span>` : ''}
      </h3>
      <div class="section-note">${esc(t.devDesc)}</div>
      <div class="search-bar">
        <input id="apiPathInput" class="inline-input mono" type="text" value="${esc(state.apiPath)}">
        <button class="primary-btn" data-action="run-api" type="button">${esc(t.runApiBtn)}</button>
      </div>
      <div class="quick-samples" style="margin-bottom:12px;">${chips}</div>
      <pre class="code-box">${esc(state.apiOutput || '// Click any GET endpoint chip above to inspect live JSON output')}</pre>
    </div>
    <div class="card">
      <h3><span>${esc(t.tiersTitle)}</span></h3>
      <div class="three-col">${tierCards}</div>
    </div>
  `;
}

function renderPsbtStudio() {
  if (!state.address || !state.psbtMode) return '';
  const t = I18N[lang];
  const addr = state.address.address;

  let resultBox = '';
  if (state.psbtError) {
    resultBox = `<div class="error-msg">${esc(state.psbtError)}</div>`;
  } else if (state.psbtResult) {
    const r = state.psbtResult;
    const summary = r.mode === 'NON_CUSTODIAL_DUST_RECLAIM_PSBT'
      ? t.psbtSummaryReclaim(r.reclaimed_utxo_count, r.protected_utxos_locked_count, r.gross_trapped_ltc, r.miner_fee_ltc, r.net_reclaimed_ltc)
      : t.psbtSummarySend(r.selected_plain_utxos, r.protected_utxos_untouched, r.amount_ltc, r.miner_fee_ltc, r.change_ltc, r.recipient_queried);
    resultBox = `
      <div style="margin-top:10px;padding:11px 13px;border-radius:10px;background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.3);font-size:12px;">
        <div style="color:#34d399;font-weight:700;margin-bottom:4px;">${esc(summary)}</div>
        <div class="mono muted">unsigned_txid: ${esc(r.unsigned_txid)} · ${esc(r.psbt_bytes)} bytes (~${esc(r.estimated_vsize)} vB)</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 6px;">
        <span class="mono muted">BIP-174 PSBT (Base64)</span>
        <button class="ghost-btn" data-action="copy-text" data-copy="${esc(r.psbt_base64)}" type="button">${esc(t.copyBtn)}</button>
      </div>
      <div class="code-box">${esc(r.psbt_base64)}</div>
      <div class="muted" style="font-size:11px;margin-top:6px;">${esc(t.psbtSecurityHint)}</div>
    `;
  }

  if (state.psbtMode === 'reclaim') {
    return `
      <div class="psbt-studio">
        <div style="font-weight:800;font-size:14px;color:#fbbf24;">${esc(t.psbtReclaimTitle)}</div>
        <div class="muted" style="font-size:12px;margin-top:3px;">${esc(t.psbtReclaimNote)}</div>
        <div class="psbt-controls">
          <label class="muted" style="font-size:12px;">${esc(t.lblFeerate)}</label>
          <select id="psbtFeeSelect">
            <option value="1">1 lit/vB (Economy)</option>
            <option value="2" selected>2 lit/vB (Standard)</option>
            <option value="5">5 lit/vB (Priority)</option>
          </select>
          <button class="amber-btn" data-action="exec-reclaim-psbt" data-address="${esc(addr)}" type="button">${esc(t.genPsbtBtn)}</button>
        </div>
        ${resultBox}
      </div>
    `;
  }

  return `
    <div class="psbt-studio">
      <div style="font-weight:800;font-size:14px;color:#34d399;">${esc(t.psbtSendTitle)}</div>
      <div class="muted" style="font-size:12px;margin-top:3px;">${esc(t.psbtSendNote)}</div>
      <div class="psbt-controls">
        <label class="muted" style="font-size:12px;">${esc(t.lblRecip)}</label>
        <input id="psbtRecipInput" type="text" value="whale.ltc" style="min-width:180px;">
        <label class="muted" style="font-size:12px;">${esc(t.lblAmount)}</label>
        <input id="psbtAmtInput" type="text" value="1.5" style="width:95px;">
        <label class="muted" style="font-size:12px;">${esc(t.lblFeerate)}</label>
        <select id="psbtSendFeeSelect">
          <option value="1">1 lit/vB</option>
          <option value="2" selected>2 lit/vB</option>
          <option value="5">5 lit/vB</option>
        </select>
        <button class="emerald-btn" data-action="exec-send-psbt" data-address="${esc(addr)}" type="button">${esc(t.genPsbtBtn)}</button>
      </div>
      ${resultBox}
    </div>
  `;
}

function renderAddressDrawer() {
  const el = document.getElementById('addressDrawer');
  if (!state.address) {
    el.classList.add('hidden');
    return;
  }
  el.classList.remove('hidden');
  const d = state.address;
  const t = I18N[lang];
  const n = d.native_ltc;

  let banner = '';
  if (d.resolved_domain) {
    const rd = d.resolved_domain;
    banner = `<div style="margin-bottom:10px;"><span class="badge b-ok">${esc(t.resolvedSns(rd.domain, d.address, rd.invalid_duplicates_blocked))}</span></div>`;
  } else if (d.resolved_number) {
    const rn = d.resolved_number;
    banner = `<div style="margin-bottom:10px;"><span class="badge b-purple">${esc(t.resolvedNum(rn.number, rn.club, d.address, rn.invalid_duplicates_blocked))}</span></div>`;
  }

  const tokList = d.artifacts.ltc20_balances.map(b =>
    `<span class="badge b-info" style="margin:2px 6px 2px 0;">${esc(b.ticker.toUpperCase())}: ${esc(b.available)} avail / ${esc(b.transferable)} reserved</span>`
  ).join('') || `<span class="muted">${esc(t.noneText)}</span>`;

  const domList = d.artifacts.canonical_domains.map(x =>
    `<span class="badge b-ok" style="margin:2px 6px 2px 0;">${esc(x.domain)} (#${esc(x.serial)})</span>`
  ).join('') || `<span class="muted">${esc(t.noneText)}</span>`;

  const numList = d.artifacts.canonical_numbers.map(x =>
    `<span class="badge b-warn" style="margin:2px 6px 2px 0;">#${esc(x.number)} (${esc(x.pattern)})</span>`
  ).join('') || `<span class="muted">${esc(t.noneText)}</span>`;

  const utxoRows = d.utxos.slice(0, 18).map(u => {
    const [txid, vout] = u.outpoint.split(':');
    const cls = u.safety === 'PLAIN_SPENDABLE' ? 'b-ok' : (u.safety === 'PROTECTED_ASSET' ? 'b-info' : 'b-warn');
    const desc = u.inscriptions.map(i => `${i.kind}:${i.label || ''} (${i.status})`).join(', ') || 'Plain Native LTC';
    return `<tr>
      <td><button class="link-btn mono" data-action="open-tx" data-txid="${esc(txid)}" type="button">${esc(txid.slice(0, 16))}...:${esc(vout)}</button></td>
      <td><strong>${esc(u.value_ltc)} LTC</strong></td>
      <td><span class="badge ${cls}">${esc(t.safetyLabels[u.safety] || u.safety)}</span></td>
      <td>${esc(desc)}</td>
    </tr>`;
  }).join('');

  el.innerHTML = `
    ${banner}
    <div class="drawer-topbar">
      <div>
        <strong>${esc(t.addrReport)}</strong> · <span class="mono">${esc(d.address)}</span>
        ${d.is_og_address ? `<span class="badge b-warn" style="margin-left:6px;">${esc(t.ogBadge)}</span>` : ''}
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <strong>${esc(t.totalBal(n.total_ltc, n.utxo_count))}</strong>
        <button class="ghost-btn" data-action="close-drawer" type="button">${esc(t.closeDrawer)}</button>
      </div>
    </div>

    <div class="safety-boxes">
      <div class="sbox safe">
        <div>
          <div class="muted" style="font-size:12px;">${esc(t.safeLtc)}</div>
          <div class="sbox-val" style="color:#10b981;">${esc(n.plain_spendable_ltc)} LTC</div>
          <div class="muted" style="font-size:12px;">${esc(t.safeLtcSub(n.plain_utxo_count))}</div>
        </div>
        ${n.plain_utxo_count > 0 ? `<div><button class="emerald-btn" data-action="open-psbt-send" type="button">${esc(t.safeSendOpenBtn)}</button></div>` : ''}
      </div>
      <div class="sbox lock">
        <div>
          <div class="muted" style="font-size:12px;">${esc(t.lockedLtc)}</div>
          <div class="sbox-val" style="color:#38bdf8;">${esc(n.protected_asset_ltc)} LTC</div>
          <div class="muted" style="font-size:12px;">${esc(t.lockedLtcSub(n.protected_utxo_count))}</div>
        </div>
        <div><span class="badge b-info">${esc(t.lockedTag)}</span></div>
      </div>
      <div class="sbox dust">
        <div>
          <div class="muted" style="font-size:12px;">${esc(t.reclaimLtc)}</div>
          <div class="sbox-val" style="color:#f59e0b;">${esc(n.reclaimable_dust_ltc)} LTC</div>
          <div class="muted" style="font-size:12px;">${esc(t.reclaimLtcSub(n.reclaimable_utxo_count))}</div>
        </div>
        ${n.reclaimable_utxo_count > 0
          ? `<div><button class="amber-btn" data-action="open-psbt-reclaim" type="button">${esc(t.reclaimOpenBtn)}</button></div>`
          : `<div><span class="muted" style="font-size:12px;">${esc(t.noDustTag)}</span></div>`}
      </div>
    </div>

    ${renderPsbtStudio()}

    <div style="margin:12px 0;font-size:13px;line-height:1.9;">
      <div><strong>${esc(t.lblLtc20)}</strong> ${tokList}</div>
      <div><strong>${esc(t.lblDomains)}</strong> ${domList}</div>
      <div><strong>${esc(t.lblNumbers)}</strong> ${numList}</div>
    </div>

    <div class="table-wrap">
      <table>
        <thead><tr><th>${esc(t.thOutpoint)}</th><th>${esc(t.thValue)}</th><th>${esc(t.thSafety)}</th><th>${esc(t.thAttached)}</th></tr></thead>
        <tbody>${utxoRows}</tbody>
      </table>
    </div>
  `;
}

function renderAll() {
  renderKPIs();
  renderOverview();
  renderMweb();
  renderHalving();
  renderL2();
  renderArtifacts();
  renderDevelopers();
  renderAddressDrawer();
}

function openModal(title, html) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('inspectorModal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('inspectorModal').classList.add('hidden');
}

async function openBlockModal(heightOrHash) {
  const t = I18N[lang];
  const res = await fetch('/v1/block?q=' + encodeURIComponent(heightOrHash));
  const b = await res.json();
  if (!res.ok) return;

  const txRows = b.transactions.map(tx => {
    const role = tx.is_coinbase ? '<span class="badge b-ok">Coinbase</span>'
      : (tx.is_hogex ? '<span class="badge b-purple">MWEB HogEx</span>' : '<span class="badge b-info">Standard</span>');
    return `<tr>
      <td>#${esc(tx.tx_index)}</td>
      <td>${role}</td>
      <td><button class="link-btn mono" data-action="open-tx" data-txid="${esc(tx.txid)}" type="button">${esc(shortHash(tx.txid, 14))}</button></td>
      <td>${esc(tx.vin_count)} / ${esc(tx.vout_count)}</td>
      <td><strong>${esc(tx.out_ltc)} LTC</strong></td>
      <td>${esc(tx.fee_ltc)} LTC</td>
    </tr>`;
  }).join('');

  const insRows = b.inscriptions.length ? b.inscriptions.map(i => `<tr>
    <td>#${esc(i.serial)}</td>
    <td><span class="badge b-purple">${esc(i.kind)}</span></td>
    <td><strong>${esc(i.label || '-')}</strong></td>
    <td><span class="badge ${i.status === 'accepted' ? 'b-ok' : 'b-warn'}">${esc(i.status)}</span></td>
    <td class="mono">${esc(shortHash(i.owner || '-', 12))}</td>
  </tr>`).join('') : '';

  const html = `
    <div class="two-col" style="margin-bottom:14px;">
      <div class="archive-card">
        <div class="kv-row"><span class="muted">${esc(t.thHash)}</span><span class="mono">${esc(shortHash(b.hash, 13))}</span></div>
        <div class="kv-row"><span class="muted">${esc(t.lblParent)}</span><span class="mono">${esc(shortHash(b.parent, 13))}</span></div>
        <div class="kv-row"><span class="muted">${esc(t.lblTime)}</span><span>${esc(fmtTime(b.time))}</span></div>
        <div class="kv-row"><span class="muted">${esc(t.lblSize)}</span><span>${esc(b.raw_bytes.toLocaleString())} bytes (${esc(b.tx_count)} txs)</span></div>
      </div>
      <div class="archive-card">
        <div class="kv-row"><span class="muted">${esc(t.thMwebLocked)}</span><span class="badge b-info">${esc(Number(b.mweb_supply_ltc).toLocaleString())} LTC (${esc(b.mweb_status)})</span></div>
        <div class="kv-row"><span class="muted">${esc(t.thPegInOut)}</span><span>+${esc(b.mweb_peg_in_ltc)} / -${esc(b.mweb_peg_out_ltc)} LTC</span></div>
        <div class="kv-row"><span class="muted">MWEB BLAKE3</span><span class="mono">${esc(shortHash(b.mweb_header_hash || '-', 12))}</span></div>
        <div class="kv-row"><span class="muted">${esc(t.lblStateDigest)}</span><span class="mono">${esc(shortHash(b.block_digest, 12))}</span></div>
      </div>
    </div>
    <h4 style="margin:10px 0 8px;">${esc(t.lblBlockTxs)} (${esc(b.transactions.length)})</h4>
    <div class="table-wrap">
      <table>
        <thead><tr><th>${esc(t.thIndex)}</th><th>${esc(t.thRole)}</th><th>${esc(t.thTxid)}</th><th>${esc(t.thInOut)}</th><th>${esc(t.thOutLtc)}</th><th>${esc(t.thFee)}</th></tr></thead>
        <tbody>${txRows}</tbody>
      </table>
    </div>
    ${insRows ? `<h4 style="margin:16px 0 8px;">${esc(t.lblBlockIns)} (${esc(b.inscriptions.length)})</h4>
      <div class="table-wrap"><table><thead><tr><th>Serial</th><th>Kind</th><th>Label</th><th>Status</th><th>Owner</th></tr></thead><tbody>${insRows}</tbody></table></div>` : ''}
  `;
  openModal(t.modalBlockTitle(b.height), html);
}

async function openTxModal(txid) {
  const t = I18N[lang];
  const res = await fetch('/v1/tx?txid=' + encodeURIComponent(txid));
  const tx = await res.json();
  if (!res.ok) return;

  const outRows = tx.outputs.map(o => {
    const addrBtn = o.address && !o.address.startsWith('OP_') && !o.address.startsWith('mweb_')
      ? `<button class="link-btn mono" data-action="inspect-from-modal" data-query="${esc(o.address)}" type="button">${esc(o.address)}</button>`
      : `<span class="mono">${esc(o.address)}</span>`;
    return `<tr>
      <td>#${esc(o.vout)}</td>
      <td><strong>${esc(o.value_ltc)} LTC</strong></td>
      <td>${addrBtn}</td>
      <td class="mono">${esc(o.script_kind)}</td>
      <td>${o.spent_height == null ? `<span class="badge b-ok">${esc(t.stLive)}</span>` : `<span class="badge b-warn">${esc(t.stSpent(o.spent_height))}</span>`}</td>
    </tr>`;
  }).join('');

  const html = `
    <div class="archive-card" style="margin-bottom:14px;">
      <div class="kv-row"><span class="muted">TXID</span><span class="mono">${esc(tx.txid)}</span></div>
      <div class="kv-row"><span class="muted">${esc(t.thHeight)}</span><button class="link-btn" data-action="open-block" data-block="${esc(tx.height)}" type="button">#${esc(tx.height)} (tx #${esc(tx.tx_index)})</button></div>
      <div class="kv-row"><span class="muted">${esc(t.thOutLtc)} / ${esc(t.thFee)}</span><span><strong>${esc(tx.out_ltc)} LTC</strong> · Fee: ${esc(tx.fee_ltc)} LTC (${esc(tx.size_bytes)} bytes)</span></div>
    </div>
    <h4 style="margin:10px 0 8px;">${esc(t.lblOutputs)} (${esc(tx.outputs.length)})</h4>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Vout</th><th>${esc(t.thValue)}</th><th>${esc(t.thAddress)}</th><th>${esc(t.thScript)}</th><th>${esc(t.thSpendState)}</th></tr></thead>
        <tbody>${outRows}</tbody>
      </table>
    </div>
  `;
  openModal(t.modalTxTitle, html);
}

async function inspectQuery(q) {
  const errEl = document.getElementById('searchError');
  errEl.classList.add('hidden');
  errEl.textContent = '';
  const clean = (q || '').trim();
  if (!clean) return;
  document.getElementById('searchInput').value = clean;

  const res = await fetch('/v1/address?q=' + encodeURIComponent(clean));
  const data = await res.json();
  if (!res.ok) {
    errEl.textContent = data.error || ('HTTP ' + res.status);
    errEl.classList.remove('hidden');
    return;
  }
  if (data.result_kind === 'BLOCK') {
    await openBlockModal(data.block.height);
    return;
  }
  if (data.result_kind === 'TX') {
    await openTxModal(data.tx.txid);
    return;
  }
  state.address = data;
  state.psbtMode = data.native_ltc.reclaimable_utxo_count > 0 ? 'reclaim' : null;
  state.psbtResult = null;
  state.psbtError = '';
  renderAddressDrawer();
}

async function runReclaimPsbt(address) {
  const feeEl = document.getElementById('psbtFeeSelect');
  const rate = feeEl ? feeEl.value : '2';
  state.psbtError = '';
  const res = await fetch(`/v1/psbt/reclaim?address=${encodeURIComponent(address)}&feerate=${encodeURIComponent(rate)}`);
  const data = await res.json();
  if (!res.ok) {
    state.psbtResult = null;
    state.psbtError = data.error || 'PSBT build error';
  } else {
    state.psbtResult = data;
  }
  renderAddressDrawer();
}

async function runSafeSendPsbt(sender) {
  const to = (document.getElementById('psbtRecipInput')?.value || '').trim();
  const amt = (document.getElementById('psbtAmtInput')?.value || '').trim();
  const rate = document.getElementById('psbtSendFeeSelect')?.value || '2';
  state.psbtError = '';
  const url = `/v1/psbt/safe-send?from=${encodeURIComponent(sender)}&to=${encodeURIComponent(to)}&amount_ltc=${encodeURIComponent(amt)}&feerate=${encodeURIComponent(rate)}`;
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok) {
    state.psbtResult = null;
    state.psbtError = data.error || 'PSBT build error';
  } else {
    state.psbtResult = data;
  }
  renderAddressDrawer();
}

async function runArtifactChecker(q) {
  const clean = (q || '').trim();
  if (!clean) return;
  state.checkerError = '';
  const res = await fetch('/v1/check-artifact?q=' + encodeURIComponent(clean));
  const data = await res.json();
  if (!res.ok) {
    state.checkerResult = null;
    state.checkerError = data.error || 'Invalid query';
  } else {
    state.checkerResult = data;
  }
  renderArtifacts();
}

async function runApiPlayground(path) {
  const clean = (path || '').trim();
  if (!clean.startsWith('/v1/')) return;
  state.apiPath = clean;
  const t0 = performance.now();
  const res = await fetch(clean);
  const data = await res.json();
  state.apiMs = Math.max(1, Math.round(performance.now() - t0));
  state.apiOutput = JSON.stringify(data, null, 2);
  renderDevelopers();
}

async function init() {
  const [ov, mw, hv, ec, ar, arch] = await Promise.all([
    fetch('/v1/overview').then(r => r.json()),
    fetch('/v1/mweb').then(r => r.json()),
    fetch('/v1/halving').then(r => r.json()),
    fetch('/v1/ecosystem').then(r => r.json()),
    fetch('/v1/artifacts').then(r => r.json()),
    fetch('/v1/mainnet-archive').then(r => r.json())
  ]);
  state.overview = ov;
  state.mweb = mw;
  state.halving = hv;
  state.eco = ec;
  state.artifacts = ar;
  state.archive = arch;
  state.apiOutput = JSON.stringify(ov, null, 2);
  state.apiMs = 2;
  applyStaticLabels();
}

// Unified CSP-Safe Event Delegation
document.addEventListener('click', async e => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const act = btn.dataset.action;

  if (act === 'inspect') {
    await inspectQuery(btn.dataset.query);
  } else if (act === 'inspect-from-modal') {
    closeModal();
    await inspectQuery(btn.dataset.query);
  } else if (act === 'close-drawer') {
    state.address = null;
    renderAddressDrawer();
  } else if (act === 'open-block') {
    await openBlockModal(btn.dataset.block);
  } else if (act === 'open-tx') {
    await openTxModal(btn.dataset.txid);
  } else if (act === 'open-psbt-reclaim') {
    state.psbtMode = 'reclaim';
    state.psbtResult = null;
    state.psbtError = '';
    await runReclaimPsbt(state.address.address);
  } else if (act === 'open-psbt-send') {
    state.psbtMode = 'send';
    state.psbtResult = null;
    state.psbtError = '';
    renderAddressDrawer();
  } else if (act === 'exec-reclaim-psbt') {
    await runReclaimPsbt(btn.dataset.address);
  } else if (act === 'exec-send-psbt') {
    await runSafeSendPsbt(btn.dataset.address);
  } else if (act === 'copy-text') {
    if (navigator.clipboard && btn.dataset.copy) {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = I18N[lang].copiedBtn;
    }
  } else if (act === 'run-checker') {
    await runArtifactChecker(document.getElementById('checkerInput')?.value);
  } else if (act === 'quick-check') {
    await runArtifactChecker(btn.dataset.check);
  } else if (act === 'api-preset') {
    await runApiPlayground(btn.dataset.endpoint);
  } else if (act === 'run-api') {
    await runApiPlayground(document.getElementById('apiPathInput')?.value);
  } else if (act === 'sim-halving') {
    const val = document.getElementById('simHeightInput')?.value || '';
    if (val) {
      state.halving = await fetch('/v1/halving?height=' + encodeURIComponent(val)).then(r => r.json());
      renderHalving();
    }
  } else if (act === 'reset-halving') {
    state.halving = await fetch('/v1/halving').then(r => r.json());
    renderHalving();
  }
});

document.getElementById('langBtn').addEventListener('click', () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  applyStaticLabels();
});
document.getElementById('searchBtn').addEventListener('click', () => {
  inspectQuery(document.getElementById('searchInput').value);
});
document.getElementById('searchInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') inspectQuery(e.target.value);
});
document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
document.getElementById('inspectorModal').addEventListener('click', e => {
  if (e.target.id === 'inspectorModal') closeModal();
});

document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');
  const target = tab.dataset.tab;
  document.querySelectorAll('.tab-panel').forEach(p => {
    p.classList.toggle('hidden', p.id !== 'panel-' + target);
  });
}));

init();
