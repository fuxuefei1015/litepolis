const I18N = {
  zh: {
    langToggle: 'English',
    walletBtn: '🔗 连接钱包 / 多地址盘点',
    walletConnected: n => `🟢 已连接 (${n} 个地址)`,
    netPill: '前店流量底座 + 后厂变现闭环',
    tagline: '莱特币全景账本 · 隐私池风控报警 · 域名收银台与换稳定币 · yLTC 存币生息 · 白银与实物铜合约',
    readonly: '● 零私钥接触 · 资金不托管',
    heroTitle: '莱特币全能查账、老铭文提真币与多地址一键盘点',
    heroDesc: '输入单个地址、多个地址（用逗号隔开一键合算全家底）、链上域名 (888.ltc)、纯数字 (12345) 或 #区块高度',
    placeholder: '输入单个或多个地址（逗号隔开）、域名 (888.ltc)、纯数字 (12345) 或 #区块号...',
    searchBtn: '立即查账',
    trySample: '点一下直接体验：',
    chipOg: '888.ltc · 老玩家资产体检+提真币',
    chipBundle: '📂 同钱包 3 个地址一键合并盘点',
    chipNum: '12345 · 纯数字靓号反查',
    chipB28: '#28 · 最新区块明细',
    tab1: '① 主网账本与巨鲸',
    tab2: '② 隐私池与风控报警',
    tab3: '③ 2027 减半与大机构',
    tab4: '④ 二层与域名靓号查重',
    tab5: '⑤ 存币生息金库 (yLTC)',
    tab6: '⑥ 域名收银台与换 U',
    tab7: '⑦ 白银与实物铜合约',
    tab8: '⑧ 开放接口与商业服务',
    footerMain: 'Litesight V2.0 全生态开放基础设施 · 主网区块核验 + 隐私池异常风控 + 非托管老铭文提币 + 域名闪兑收银台 + yLTC 生息与大宗商品合约',
    footerSub: '安全底线：本平台绝不索要助记词或私钥，所有提币与合约操作均在您自己的本地钱包确认签字，平台不托管一分钱资金。',
    // KPIs
    kHeight: '当前同步区块高度',
    kHeightSub: n => `已核验 ${n} 笔链上交易`,
    kMweb: '隐私资金池 (MWEB) 锁仓',
    kMwebSub: () => '风控巡检在线 · 账目 100% 吻合',
    kHalving: '距 2027 第四次减半',
    kHalvingVal: d => `${d} 天`,
    kHalvingSub: b => `距 #3,360,000 还剩 ${b.toLocaleString()} 块`,
    kInflation: '减半奖励与通胀下降',
    kInflationSub: (a, b) => `年新增产出率 ${a}% → ${b}%`,
    kArtifacts: '已确权链上域名与资产',
    kArtifactsSub: (t, d, n) => `${t} 代币 · ${d} 首发域名 · ${n} 纯数字`,
    // Bundle Drawer
    bundleTitle: n => `📂 同钱包多地址全家桶合并账单（共汇总 ${n} 个不同格式地址）`,
    bundleHint: '解决老玩家“同一套助记词分出 ltc1p / ltc1q / M / L 多个抽屉找不到铭文”的痛点，一键把所有抽屉合算清楚：',
    closeBtn: '收起面板',
    thAddrTag: '查询入口 / 地址',
    thTotalLtc: '总余额',
    thPlainLtc: '可自由花普通币',
    thProtCnt: '受保护铭文',
    thDustLtc: '废铭文可提真币',
    thAction: '操作',
    inspectOneBtn: '单独点开并提币',
    // Single Address Drawer
    addrReport: '单地址资产明细与防误烧安全体检单',
    ogBadge: '早期老玩家地址',
    totalBal: (ltc, cnt) => `总余额: ${ltc} LTC（共 ${cnt} 笔未花余额块）`,
    resolvedSns: (dom, addr, dups) => `域名首发确权解析: ${dom} → ${addr}（已自动屏蔽 ${dups} 笔他人无效重名跟风单）`,
    resolvedNum: (num, club, addr, dups) => `纯数字首发反查: #${num} (${club}) → ${addr}（已自动屏蔽 ${dups} 笔无效复刻）`,
    safeLtc: '① 可放心自由使用的普通 LTC',
    safeLtcSub: n => `${n} 笔干净余额（上面没绑任何域名或铭文）`,
    safeSendOpenBtn: '安全转账',
    goEarnBtn: '💰 拿去存币生息',
    lockedLtc: '② 已自动上锁保护的值钱铭文资产',
    lockedLtcSub: n => `${n} 个首发域名 / 靓号 / 代币已防误烧锁定`,
    lockedTag: '防误烧护盾保护中',
    goPayfiBtn: dom => `💳 开启 ${dom} 收款主页`,
    reclaimLtc: '③ 废铭文里垫底可取回的真 LTC',
    reclaimLtcSub: n => `${n} 张失效重名或已入账旧单可合并取回真币`,
    reclaimOpenBtn: '⚡ 一键提取里面的真 LTC',
    noDustTag: '没有滞留废单',
    lblLtc20: '代币持仓：',
    lblDomains: '名下首发域名：',
    lblNumbers: '名下纯数字靓号：',
    noneText: '暂无',
    thOutpoint: '资金块编号',
    thValue: '金额',
    thSafety: '安全分类',
    thAttached: '绑定的资产说明',
    safetyLabels: {
      PLAIN_SPENDABLE: '干净可自由花',
      PROTECTED_ASSET: '值钱资产已保护',
      RECLAIMABLE_DUST: '废单可提回真币'
    },
    // PSBT Studio
    psbtReclaimTitle: '⚡ 废铭文垫底真 LTC 提取单生成器（非托管安全交易包）',
    psbtReclaimNote: '系统已自动绕开全部 16 个值钱域名和靓号（绝不触碰），只把 10 张没用的重名废单和旧回执里的真 LTC 合并退回您自己账上。',
    psbtSendTitle: '🛡️ 防误烧安全转账生成器（只动用干净余额）',
    psbtSendNote: '只挑没有任何铭文的干净余额付款，收款人可以直接填 888.ltc / whale.ltc 这样的域名或普通地址。',
    lblFeerate: '网络打包费档位：',
    lblRecip: '收款人域名或地址：',
    lblAmount: '转账数量 (LTC)：',
    genPsbtBtn: '生成待签字交易包',
    signInWalletBtn: '🖊️ 唤起浏览器钱包本地签字',
    walletSignTip: '未检测到浏览器插件钱包（如 Litescribe / OKX）。您可以点击“复制内容”，粘贴到您常用的本地钱包里离线核对签字。',
    psbtSummaryReclaim: (cnt, locked, gross, fee, net) =>
      `已打包 ${cnt} 张废单（${locked} 个值钱域名/靓号已安全隔离）· 合计找回 ${gross} LTC · 扣极低网费 ${fee} LTC · 实际到手 ${net} LTC`,
    psbtSummarySend: (used, locked, amt, fee, chg, recip) =>
      `仅选用 ${used} 笔干净余额（${locked} 个铭文资产毫发无损）· 转出 ${amt} LTC 给 ${recip} · 网费 ${fee} LTC · 找零 ${chg} LTC`,
    copyBtn: '复制内容',
    copiedBtn: '已复制 ✓',
    // Tab 1: Overview
    recentBlocks: '最新已核验区块账本（点区块号看详情）',
    thHeight: '区块高度',
    thTxs: '交易笔数',
    thOutLtc: '当块流转额',
    thMwebLocked: '隐私池总锁仓',
    thArtifacts: '新铭文数',
    thHash: '区块指纹',
    whaleAlerts: '链上巨鲸与隐私池大额进出雷达 (≥ 1,000 LTC)',
    thAlertType: '资金流向',
    thVolume: '金额',
    thDest: '接收方 / 隐私池',
    thTxid: '交易单号',
    alertMap: {
      WHALE_TRANSFER: '主网巨鲸大额转账',
      MWEB_SHIELD_PEGIN: '转入 MWEB 隐私池',
      MWEB_UNSHIELD_PEGOUT: '从 MWEB 隐私池转出'
    },
    mainnetArchiveTitle: '2023 真实莱特币主网历史里程碑区块核验档案（真块实测通过）',
    mainnetArchiveNote: '直接读取并校验 2023 年莱特币主网真实原始区块，工作量证明、隐私池锁仓与早期铭文数据 100% 还原无误：',
    arCardTitle: '真实主网区块',
    arVerified: '100% 校验通过',
    // Tab 2: MWEB + Risk Shield
    shieldTitle: '🛡️ 交易所与跨链桥专用：隐私池 (MWEB) 异常转出与防增发风控报警台',
    shieldDesc: '针对 2026 年隐私层安全事件专门研发：独立核对每一块隐私池进出总账，一旦发现异常超大额转出立刻给交易所发熔断预警。',
    shStatus: '当前全网风控评级',
    shConf: '建议交易所入账确认数',
    shConfVal: n => `${n} 个区块确认`,
    shIntegrity: '隐私账本哈希校验通过率',
    shAlertsTitle: '最近大额隐私池转出预警记录与自动推送消息预览',
    mwebTitle: 'MWEB 隐私资金池总锁仓与单块进出走势',
    mwebChart1: '隐私池锁仓总量变化曲线 (LTC)',
    mwebChart2: '单块净流入 / 净流出柱状图 (绿=转入隐私 / 橙=转出到公开地址)',
    thNetFlow: '单块净变化',
    thPegInOut: '公开转入 / 转出',
    thBlake3: '隐私池账本校验指纹',
    // Tab 3: Halving & Institutions
    halvingTitle: h => `2027 第四次减半倒计时（目标区块 #${h.toLocaleString()}）`,
    epochDone: p => `本轮周期已走完 ${p}%`,
    halvingSummary: (utc, d1, d2, circ, pct) =>
      `预计减半时间：${utc} · 每天新挖出的莱特币将从 ${d1} 枚砍半到 ${d2} 枚 · 目前已挖出总量的 ${pct}%（${circ} LTC）`,
    simLabel: '输入任意区块高度测算未来产出：',
    simBtn: '立即测算',
    simReset: '恢复当前进度',
    thEpoch: '减半轮次',
    thRange: '区块范围',
    thYear: '年份',
    thSubsidy: '每块奖励',
    etfTitle: '华尔街现货 ETF、上市公司囤币财库与实物铜 RWA 最新进展',
    etfNote: '涵盖美股 LTCC 现货 ETF、上市公司 93 万枚囤币财库、华尔街 Canton 机构链 cLTC 及基金会刚签约的实物铜代币 CuTT：',
    thCategory: '类别',
    thEntity: '机构 / 项目名称',
    thHighlight: '核心看点与规模',
    thStatus: '进展',
    // Tab 4: L2 & First-is-First Checker
    checkerTitle: '🔍 链上域名 (.ltc / .lite / .lits) 与纯数字靓号 (1–6位) 首发真伪查重器',
    checkerDesc: '按“先到先得、全网第一个刻下才算数”的铁律，一秒查出某个域名或数字还能不能抢注，或者现在归谁所有：',
    checkerPlaceholder: '输入想查的域名 (如 888.ltc / 777.ltc) 或纯数字 (如 12345 / 999999)...',
    checkerBtn: '立即查重',
    chkAvail: '太好了！尚未被注册 · 现在可抢先铭刻',
    chkTaken: '已被抢先注册 · 后续同名跟风单均属无效',
    chkOwner: '当前唯一合法持有人',
    chkMeta: (serial, h, dups) => `首发编号 #${serial} · 登记在区块 #${h} · 已自动拦截 ${dups} 笔他人重名废单`,
    premiumBadge: '稀有靓号',
    l2Title: 'LitVM 智能合约二层网络与主流生态钱包一览',
    ltc20Title: 'LTC-20 代币总表',
    snsTitle: '首发有效域名名录 (.ltc / .lite / .lits)',
    numTitle: '纯数字靓号俱乐部名录',
    // Tab 5: yLTC Earn Vaults
    earnTitle: '💰 yLTC 存币生息金库（让躺着吃灰的莱特币每年稳拿收益）',
    earnDesc: '不用卖掉手里的莱特币，通过非托管智能合约自动参与二层借贷、上市公司同款期权收租及大宗商品做市分红，随时可取回本息：',
    viewSolBtn: '查看底层智能合约源码 (.sol)',
    earnSimTitle: '生息收益计算器与非托管存入指令生成',
    lblPickVault: '选择生息金库：',
    lblDepAmt: '存入数量 (LTC)：',
    lblDays: '存入天数：',
    calcEarnBtn: '计算到期收益',
    earnResultTitle: (ltc, usd, endLtc) => `预计净赚利息：+${ltc} LTC（约 $${usd} 美元）· 到期本息合计：${endLtc} LTC`,
    earnCalldataHint: '下方为发往金库智能合约 (YLTCVault.sol) 的标准存入指令数据，在二层钱包确认即可生效，随时可全额赎回：',
    // Tab 6: PayFi Checkout & MWEB Swap
    payfiProfileTitle: '💳 链上域名专属收款主页生成器（把您的 .ltc / .lite 域名变成收银台）',
    payfiProfileDesc: '持有首发 .ltc / .lite 域名或纯数字靓号，不仅拥有好记的专属收款网址，还能享受最高省 67% 的跨链换币VIP费率折扣！',
    lblHandle: '输入您的域名、纯数字或收款地址：',
    genCardBtn: '生成专属收款名片',
    payfiSwapTitle: '🔄 隐私莱特币 ⇄ 干净合规稳定币 (USDC) 闪兑收银台',
    payfiSwapDesc: '解决“所有交易所和商家都拒收 MWEB 隐私币直充”的最大痛点：买家付莱特币或隐私币，40 秒左右自动换成干净的 USDC 到账！',
    lblPayFrom: '买家付款方式：',
    lblSettleTo: '卖家希望收到的干净币种：',
    lblPayAmt: '付款金额 (LTC)：',
    quoteBtn: '全网多通道比价换算',
    bestRouteTag: '最优到手通道',
    // Tab 7: Silver & Copper Perps
    perpsTitle: '📈 LitVM 数字白银与实物大宗商品（LTC / 白银 / 实物铜）链上合约台',
    perpsDesc: '紧抓 2027 莱特币减半行情与基金会“实物铜代币 CuTT”新战略：直接用二层莱特币 (zkLTC) 做本金，一站交易莱特币、白银与实物铜涨跌！',
    perpSimTitle: '合约开单沙盘与强平线安全测算器',
    lblMarket: '选择交易品种：',
    lblSide: '开单方向：',
    sideLong: '看涨做多 (Long)',
    sideShort: '看跌套保 (Short)',
    lblMargin: '投入本金 (zkLTC)：',
    lblLev: '放大倍数 (杠杆)：',
    calcPerpBtn: '测算强平价与盈亏',
    // Tab 8: Developers & B2B
    devTitle: '⚡ 开放数据接口实时调试台（全部 16 类接口点一下直接看实时返回）',
    devDesc: '为外部钱包、交易所风控部门、支付收银台与智能合约提供毫秒级安全数据服务：',
    runApiBtn: '发送实时请求',
    tiersTitle: '平台四大赚钱与商业变现引擎汇总',
    tiers: [
      ['① 存币生息金库分成 (yLTC)', '最高估值主业', '吸引全网闲置 LTC 存入二层金库，收取收益部分的 10%–15% 业绩提成，并可申请官方孵化与发行高估值协议代币。'],
      ['② 隐私换稳定币收银抽成 (PayFi)', '旱涝保收现金流', '帮隐私持币者和跨境商户自动把 LTC 换成干净合规的 USDC，每笔抽 0.10%–0.30% 服务费，同时激活 .ltc 域名商业价值。'],
      ['③ 白银与实物铜合约手续费', '减半周期爆发点', '填补二层网络合约交易所空白，赚取 2027 减半周期与白银/实物铜波动的高频开平仓手续费（0.05%–0.06%）。'],
      ['④ 交易所隐私风控与钱包防误烧订阅', '零风险企业年费', '向交易所、跨链桥和钱包厂商提供隐私池异常熔断报警与老铭文防误烧软件接口，按年收取稳定美金服务费。']
    ]
  },
  en: {
    langToggle: '中文',
    walletBtn: '🔗 Connect Wallet / Multi-Scan',
    walletConnected: n => `🟢 Connected (${n} Addrs)`,
    netPill: 'Explorer Base + DeFi & PayFi Suite',
    tagline: 'Litecoin Ledger · MWEB Risk Shield · Domain PayFi & USDC Router · yLTC Yield Vaults · Silver & Copper Perps',
    readonly: '● Zero Key Exposure · Non-Custodial',
    heroTitle: 'Universal Litecoin Portfolio, Dust LTC Reclaimer & Multi-Address Scanner',
    heroDesc: 'Enter one or multiple addresses (comma-separated), SNS domain (888.ltc), pure number (12345), or #block height',
    placeholder: 'Search single or multiple addresses (comma-separated), domain (888.ltc), number (12345), or #height...',
    searchBtn: 'Inspect',
    trySample: 'Live One-Click Demos:',
    chipOg: '888.ltc · OG Health Check & Reclaim',
    chipBundle: '📂 Scan 3-Address Wallet Bundle',
    chipNum: '12345 · Number Club Lookup',
    chipB28: '#28 · Tip Block Inspector',
    tab1: '1. Ledger & Whales',
    tab2: '2. MWEB & Risk Shield',
    tab3: '3. 2027 Halving & RWA',
    tab4: '4. L2 & Name Checker',
    tab5: '5. yLTC Yield Vaults',
    tab6: '6. PayFi & USDC Swap',
    tab7: '7. Silver & Copper Perps',
    tab8: '8. Open API & B2B Cloud',
    footerMain: 'Litesight V2.0 Open Infrastructure · Mainnet PoW + MWEB Risk Shield + Safe PSBT + PayFi Router + yLTC ERC-4626 + Commodity Perps',
    footerSub: 'Security Guarantee: Strictly non-custodial. Never asks for seed phrases or private keys; all transactions require local wallet approval.',
    kHeight: 'Indexed Tip Height',
    kHeightSub: n => `${n} verified txs`,
    kMweb: 'MWEB Shielded Pool',
    kMwebSub: () => 'Risk Shield Online · 100% BLAKE3 Verified',
    kHalving: '2027 Halving Countdown',
    kHalvingVal: d => `${d} Days`,
    kHalvingSub: b => `${b.toLocaleString()} blocks to #3,360,000`,
    kInflation: 'Subsidy & Inflation Drop',
    kInflationSub: (a, b) => `Inflation ${a}% → ${b}% / yr`,
    kArtifacts: 'Canonical On-Chain Assets',
    kArtifactsSub: (t, d, n) => `${t} Tokens · ${d} Domains · ${n} Numbers`,
    bundleTitle: n => `📂 Multi-Path Wallet Bundle Report (${n} Addresses Combined)`,
    bundleHint: 'Scans all derivation paths (ltc1p / ltc1q / M / L) under one wallet so no domains or trapped LTC are missed:',
    closeBtn: 'Close',
    thAddrTag: 'Query / Address',
    thTotalLtc: 'Total LTC',
    thPlainLtc: 'Clean Spendable',
    thProtCnt: 'Protected Assets',
    thDustLtc: 'Reclaimable LTC',
    thAction: 'Action',
    inspectOneBtn: 'Inspect & Reclaim',
    addrReport: 'Single-Address Portfolio & Burn-Shield Report',
    ogBadge: 'Early OG Wallet',
    totalBal: (ltc, cnt) => `Total: ${ltc} LTC (${cnt} Live UTXOs)`,
    resolvedSns: (dom, addr, dups) => `First-is-First Domain: ${dom} → ${addr} (Blocked duplicates: ${dups})`,
    resolvedNum: (num, club, addr, dups) => `First-is-First Number: #${num} (${club}) → ${addr} (Blocked duplicates: ${dups})`,
    safeLtc: '1. Clean Spendable LTC (100% Safe)',
    safeLtcSub: n => `${n} plain UTXOs (zero inscriptions attached)`,
    safeSendOpenBtn: 'Safe Send',
    goEarnBtn: '💰 Earn Yield (yLTC)',
    lockedLtc: '2. Protected Valuable Assets (Burn-Locked)',
    lockedLtcSub: n => `${n} canonical domain / number / token UTXOs locked`,
    lockedTag: 'Burn-Shield Active',
    goPayfiBtn: dom => `💳 Open ${dom} Checkout`,
    reclaimLtc: '3. Reclaimable Trapped LTC in Dead Inscriptions',
    reclaimLtcSub: n => `${n} duplicate / spent-mint UTXOs ready to sweep`,
    reclaimOpenBtn: '⚡ Reclaim Trapped LTC',
    noDustTag: 'No trapped dust LTC',
    lblLtc20: 'LTC-20 Balances:',
    lblDomains: 'Canonical Domains:',
    lblNumbers: 'Canonical Numbers:',
    noneText: 'None',
    thOutpoint: 'UTXO Outpoint',
    thValue: 'Value',
    thSafety: 'Safety Class',
    thAttached: 'Attached Asset',
    safetyLabels: {
      PLAIN_SPENDABLE: 'CLEAN SPENDABLE',
      PROTECTED_ASSET: 'PROTECTED ASSET',
      RECLAIMABLE_DUST: 'RECLAIMABLE LTC'
    },
    psbtReclaimTitle: '⚡ Non-Custodial Dust LTC Reclamation Builder (BIP-174 PSBT)',
    psbtReclaimNote: 'Automatically locks all 16 valuable domains/numbers (0 touched) and sweeps only dead/duplicate UTXOs back to your own wallet.',
    psbtSendTitle: '🛡️ Burn-Protected Safe Send Builder',
    psbtSendNote: 'Spends strictly clean UTXOs. Recipient accepts .ltc / .lite domains or standard Litecoin addresses.',
    lblFeerate: 'Miner Fee Rate:',
    lblRecip: 'Recipient Domain or Address:',
    lblAmount: 'Amount (LTC):',
    genPsbtBtn: 'Build Unsigned PSBT',
    signInWalletBtn: '🖊️ Sign Locally in Browser Wallet',
    walletSignTip: 'No browser wallet extension detected (e.g. Litescribe / OKX). Copy the Base64 PSBT above to sign offline in your wallet.',
    psbtSummaryReclaim: (cnt, locked, gross, fee, net) =>
      `Swept ${cnt} dead UTXOs (${locked} valuable UTXOs untouched) · Gross ${gross} LTC · Fee ${fee} LTC · Net Reclaimed: ${net} LTC`,
    psbtSummarySend: (used, locked, amt, fee, chg, recip) =>
      `Selected ${used} clean UTXOs (${locked} protected UTXOs untouched) · Send ${amt} LTC to ${recip} · Fee ${fee} LTC · Change ${chg} LTC`,
    copyBtn: 'Copy',
    copiedBtn: 'Copied ✓',
    recentBlocks: 'Recent Verified Blocks (Click Height to Inspect)',
    thHeight: 'Height',
    thTxs: 'Txs',
    thOutLtc: 'Output LTC',
    thMwebLocked: 'MWEB Pool',
    thArtifacts: 'Artifacts',
    thHash: 'Block Hash',
    whaleAlerts: 'Whale Transfers & MWEB Shield Flow Radar (≥ 1,000 LTC)',
    thAlertType: 'Flow Type',
    thVolume: 'Volume',
    thDest: 'Destination / Pool',
    thTxid: 'Txid',
    alertMap: {
      WHALE_TRANSFER: 'L1 Whale Transfer',
      MWEB_SHIELD_PEGIN: 'MWEB Shield Peg-In',
      MWEB_UNSHIELD_PEGOUT: 'MWEB Unshield Peg-Out'
    },
    mainnetArchiveTitle: 'Verified 2023 Real Litecoin Mainnet Landmark Blocks (Scrypt PoW + SegWit + MWEB)',
    mainnetArchiveNote: 'Directly decoded and verified from authentic 2023 Litecoin mainnet raw blocks:',
    arCardTitle: 'Mainnet Block',
    arVerified: '100% Verified',
    shieldTitle: '🛡️ Exchange & Bridge MWEB Anomaly Risk Shield & Circuit-Breaker Feed',
    shieldDesc: 'Built after the 2026 MWEB exploit lessons: independently audits HogEx + BLAKE3 supply conservation and alerts on peg-out spikes.',
    shStatus: 'Current Risk Rating',
    shConf: 'Recommended CEX Confirmations',
    shConfVal: n => `${n} Confirmations`,
    shIntegrity: 'BLAKE3 Commitment Pass Rate',
    shAlertsTitle: 'Flagged Large Peg-Out Events & Live B2B Webhook Payload',
    mwebTitle: 'MWEB Shielded Pool Supply & Net Flow Charts',
    mwebChart1: 'Total Shielded Supply Trajectory (LTC)',
    mwebChart2: 'Per-Block Net Flow (Green = Shielding / Amber = Unshielding)',
    thNetFlow: 'Net Flow',
    thPegInOut: 'Peg-In / Out',
    thBlake3: 'BLAKE3 Header Commitment',
    halvingTitle: h => `2027 Halving #4 Countdown (Target Block #${h.toLocaleString()})`,
    epochDone: p => `${p}% Epoch Complete`,
    halvingSummary: (utc, d1, d2, circ, pct) =>
      `Estimated UTC: ${utc} · Daily issuance drops from ${d1} to ${d2} LTC · Mined: ${circ} LTC (${pct}% of 84M max)`,
    simLabel: 'Simulate Block Height:',
    simBtn: 'Simulate',
    simReset: 'Reset',
    thEpoch: 'Epoch',
    thRange: 'Block Range',
    thYear: 'Year',
    thSubsidy: 'Block Subsidy',
    etfTitle: 'Wall Street Spot ETFs, Corporate Treasuries & Physical Copper RWA (CuTT)',
    etfNote: 'Tracking NASDAQ LTCC Spot ETF, Lite Strategy (~930k LTC), Canton Network cLTC, and Toto Finance Physical Copper (CuTT):',
    thCategory: 'Category',
    thEntity: 'Entity / Asset',
    thHighlight: 'Key Milestone & Scale',
    thStatus: 'Status',
    checkerTitle: '🔍 First-is-First Domain (.ltc / .lite / .lits) & Pure-Number (1D–6D) Checker',
    checkerDesc: 'Instantly check whether a domain or pure number is available to mint or verify its canonical #1 owner:',
    checkerPlaceholder: 'Enter domain (888.ltc / 777.ltc) or 1–6 digit number (12345 / 999999)...',
    checkerBtn: 'Check Now',
    chkAvail: 'AVAILABLE · Unregistered on-chain',
    chkTaken: 'REGISTERED · Canonical #1 Claimed (Duplicates blocked)',
    chkOwner: 'Canonical Owner',
    chkMeta: (serial, h, dups) => `Serial #${serial} · Block #${h} · Blocked Invalid Duplicates: ${dups}`,
    premiumBadge: 'Premium',
    l2Title: 'LitVM ZK Smart-Contract Layer-2 & Ecosystem Wallets',
    ltc20Title: 'LTC-20 Tokens Directory',
    snsTitle: 'Canonical Domains (.ltc / .lite / .lits)',
    numTitle: 'Pure-Number Clubs (1D–6D)',
    earnTitle: '💰 yLTC Omnichain Non-Custodial Yield Vaults (ERC-4626)',
    earnDesc: 'Put idle LTC to work across LitVM Lithium lending, corporate covered-call overlays, and Silver/Copper LP fee sharing:',
    viewSolBtn: 'View Smart Contract Source (.sol)',
    earnSimTitle: 'Yield Calculator & ERC-4626 Deposit Calldata Builder',
    lblPickVault: 'Select Yield Vault:',
    lblDepAmt: 'Deposit Amount (LTC):',
    lblDays: 'Duration (Days):',
    calcEarnBtn: 'Simulate Yield',
    earnResultTitle: (ltc, usd, endLtc) => `Projected Net Yield: +${ltc} LTC (~$${usd} USD) · Ending Balance: ${endLtc} LTC`,
    earnCalldataHint: 'Standard ERC-4626 deposit(uint256,address) calldata for YLTCVault.sol (redeemable anytime):',
    payfiProfileTitle: '💳 .ltc / .lite Domain Checkout Card Generator',
    payfiProfileDesc: 'Canonical .ltc / .lite domain & number holders get a human-readable checkout link plus up to 67% VIP routing fee discount!',
    lblHandle: 'Domain, Number, or Litecoin Address:',
    genCardBtn: 'Generate Checkout Card',
    payfiSwapTitle: '🔄 MWEB Privacy LTC ⇄ Clean Merchant USDC Settlement Router',
    payfiSwapDesc: 'Solves CEX/merchant MWEB deposit blocks: payer sends MWEB or L1 LTC; merchant receives clean USDC on Base/Arb/Tron in ~42s.',
    lblPayFrom: 'Payer Source:',
    lblSettleTo: 'Merchant Receives:',
    lblPayAmt: 'Payment Amount (LTC):',
    quoteBtn: 'Compare Intent Routes',
    bestRouteTag: 'Best Net Route',
    perpsTitle: '📈 LitVM Digital Silver & Physical Copper (LTC / XAG / CuTT) Perp DEX',
    perpsDesc: 'Trade 2027 Halving LTC, Spot Silver (XAG), and COMEX Physical Copper (CuTT) perpetuals using native zkLTC margin:',
    perpSimTitle: 'Position Sandbox & Liquidation Price Calculator',
    lblMarket: 'Select Market:',
    lblSide: 'Direction:',
    sideLong: 'Long (Bullish)',
    sideShort: 'Short (Hedge)',
    lblMargin: 'Margin Collateral (zkLTC):',
    lblLev: 'Leverage:',
    calcPerpBtn: 'Calculate Liquidation & PnL',
    devTitle: '⚡ Interactive Open API Playground (All 16 Read-Only & Non-Custodial Endpoints)',
    devDesc: 'Low-latency data feeds and non-custodial transaction builders for wallets, CEX risk teams, merchants, and LitVM dApps:',
    runApiBtn: 'Execute GET',
    tiersTitle: 'Four Core Commercialization & Revenue Engines',
    tiers: [
      ['1. yLTC Yield Vault Performance Fees', 'Highest Valuation Ceiling', 'Captures idle LTC TVL across LitVM & Base, earning 10%–15% yield performance fees with protocol governance upside.'],
      ['2. PayFi MWEB-to-USDC Routing Fees', 'Cycle-Proof Cashflow', 'Bridges MWEB privacy holders to compliant USDC merchants for 0.10%–0.30% per swap while giving .ltc domains real utility.'],
      ['3. Silver & Copper Perp Trading Fees', '2027 Halving Volume Engine', 'Fills the LitVM Perp DEX white space across LTC, Silver (XAG), and Physical Copper (CuTT) at 0.05%–0.06% taker fees.'],
      ['4. CEX MWEB Risk Shield & Wallet SDK', 'Zero-Risk Enterprise SaaS', 'Recurring B2B API subscriptions for exchanges, bridges, and wallets preventing MWEB exploits and accidental UTXO burns.']
    ]
  }
};

let lang = 'zh';
const state = {
  overview: null,
  mweb: null,
  shieldAudit: null,
  halving: null,
  eco: null,
  artifacts: null,
  archive: null,
  earnVaults: null,
  earnSim: null,
  payfiProfile: null,
  payfiQuote: null,
  perpMarkets: null,
  perpSim: null,
  contracts: null,
  address: null,
  bundle: null,
  walletConnectedCount: 0,
  psbtMode: null,
  psbtResult: null,
  psbtError: '',
  walletSignMsg: '',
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

function shortHash(h, n = 12) {
  if (!h || h.length <= n * 2) return h || '';
  return `${h.slice(0, n)}...${h.slice(-8)}`;
}

function fmtTime(ts) {
  if (!ts) return '-';
  return new Date(Number(ts) * 1000).toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

function switchTab(tabName) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tabName));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('hidden', p.id !== 'panel-' + tabName));
}

function applyStaticLabels() {
  const t = I18N[lang];
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.getElementById('langBtn').textContent = t.langToggle;
  document.getElementById('walletBtn').textContent = state.walletConnectedCount > 0
    ? t.walletConnected(state.walletConnectedCount) : t.walletBtn;
  document.getElementById('t-netpill').textContent = t.netPill;
  document.getElementById('t-tagline').textContent = t.tagline;
  document.getElementById('t-readonly').textContent = t.readonly;
  document.getElementById('t-herotitle').textContent = t.heroTitle;
  document.getElementById('t-herodesc').textContent = t.heroDesc;
  document.getElementById('searchInput').placeholder = t.placeholder;
  document.getElementById('searchBtn').textContent = t.searchBtn;
  document.getElementById('t-try').textContent = t.trySample;
  document.getElementById('chip-og').textContent = t.chipOg;
  document.getElementById('chip-bundle').textContent = t.chipBundle;
  document.getElementById('chip-num').textContent = t.chipNum;
  document.getElementById('chip-b28').textContent = t.chipB28;
  document.getElementById('tab-overview').textContent = t.tab1;
  document.getElementById('tab-mweb').textContent = t.tab2;
  document.getElementById('tab-halving').textContent = t.tab3;
  document.getElementById('tab-artifacts').textContent = t.tab4;
  document.getElementById('tab-earn').textContent = t.tab5;
  document.getElementById('tab-payfi').textContent = t.tab6;
  document.getElementById('tab-perps').textContent = t.tab7;
  document.getElementById('tab-developers').textContent = t.tab8;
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
    [t.kMweb, `${Number(ov.mweb_locked_ltc).toLocaleString()} LTC`, t.kMwebSub(), null],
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

function renderBundleDrawer() {
  const el = document.getElementById('bundleDrawer');
  if (!state.bundle) {
    el.classList.add('hidden');
    return;
  }
  el.classList.remove('hidden');
  const t = I18N[lang];
  const b = state.bundle;
  const s = b.summary;

  const rows = b.accounts.map(a => `<tr>
    <td><strong>${esc(a.queried)}</strong><div class="mono muted">${esc(a.address)}</div></td>
    <td><strong>${esc(a.total_ltc)} LTC</strong></td>
    <td style="color:#10b981;font-weight:700;">${esc(a.plain_spendable_ltc)} LTC</td>
    <td><span class="badge b-info">${esc(a.protected_utxo_count)} (${esc(a.domains_count)} dom / ${esc(a.numbers_count)} num)</span></td>
    <td>${a.reclaimable_utxo_count > 0 ? `<span class="badge b-warn">${esc(a.reclaimable_dust_ltc)} LTC (${esc(a.reclaimable_utxo_count)})</span>` : '<span class="muted">0</span>'}</td>
    <td><button class="amber-btn" data-action="inspect" data-query="${esc(a.address)}" type="button">${esc(t.inspectOneBtn)}</button></td>
  </tr>`).join('');

  el.innerHTML = `
    <div class="drawer-topbar">
      <div>
        <strong style="font-size:15px;color:#38bdf8;">${esc(t.bundleTitle(b.address_count))}</strong>
        <div class="muted" style="font-size:12px;margin-top:2px;">${esc(t.bundleHint)}</div>
      </div>
      <button class="ghost-btn" data-action="close-bundle" type="button">${esc(t.closeBtn)}</button>
    </div>
    <div class="safety-boxes">
      <div class="sbox safe"><div class="muted" style="font-size:12px;">${esc(t.thPlainLtc)}</div><div class="sbox-val" style="color:#10b981;">${esc(s.plain_spendable_ltc)} LTC</div><div class="muted" style="font-size:12px;">Total: ${esc(s.total_ltc)} LTC (${esc(s.utxo_count)} UTXOs)</div></div>
      <div class="sbox lock"><div class="muted" style="font-size:12px;">${esc(t.thProtCnt)}</div><div class="sbox-val" style="color:#38bdf8;">${esc(s.domains_total)} Domains · ${esc(s.numbers_total)} Numbers</div><div class="muted" style="font-size:12px;">${esc(s.protected_utxo_count)} Protected UTXOs</div></div>
      <div class="sbox dust"><div class="muted" style="font-size:12px;">${esc(t.thDustLtc)}</div><div class="sbox-val" style="color:#f59e0b;">${esc(s.reclaimable_dust_ltc)} LTC</div><div class="muted" style="font-size:12px;">${esc(s.reclaimable_utxo_count)} Reclaimable Dead UTXOs</div></div>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>${esc(t.thAddrTag)}</th><th>${esc(t.thTotalLtc)}</th><th>${esc(t.thPlainLtc)}</th><th>${esc(t.thProtCnt)}</th><th>${esc(t.thDustLtc)}</th><th>${esc(t.thAction)}</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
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
      <div class="highlight-banner" style="margin-top:10px;margin-bottom:8px;">
        <div style="color:#34d399;font-weight:700;margin-bottom:3px;">${esc(summary)}</div>
        <div class="mono muted">unsigned_txid: ${esc(r.unsigned_txid)} · ${esc(r.psbt_bytes)} bytes (~${esc(r.estimated_vsize)} vB)</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0 6px;">
        <span class="mono muted">BIP-174 PSBT (Base64)</span>
        <div style="display:flex;gap:8px;">
          <button class="emerald-btn" data-action="wallet-sign-psbt" data-psbthex="${esc(r.psbt_hex)}" type="button">${esc(t.signInWalletBtn)}</button>
          <button class="ghost-btn" data-action="copy-text" data-copy="${esc(r.psbt_base64)}" type="button">${esc(t.copyBtn)}</button>
        </div>
      </div>
      ${state.walletSignMsg ? `<div class="warn-banner">${esc(state.walletSignMsg)}</div>` : ''}
      <div class="code-box">${esc(r.psbt_base64)}</div>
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
            <option value="1">1 lit/vB</option>
            <option value="2" selected>2 lit/vB</option>
            <option value="5">5 lit/vB</option>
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
        <input id="psbtRecipInput" type="text" value="whale.ltc" style="min-width:170px;">
        <label class="muted" style="font-size:12px;">${esc(t.lblAmount)}</label>
        <input id="psbtAmtInput" type="text" value="1.5" style="width:90px;">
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

  const firstDom = d.artifacts.canonical_domains[0]?.domain || null;

  const tokList = d.artifacts.ltc20_balances.map(b =>
    `<span class="badge b-info" style="margin:2px 6px 2px 0;">${esc(b.ticker.toUpperCase())}: ${esc(b.available)} / ${esc(b.transferable)}</span>`
  ).join('') || `<span class="muted">${esc(t.noneText)}</span>`;

  const domList = d.artifacts.canonical_domains.map(x =>
    `<span class="badge b-ok" style="margin:2px 6px 2px 0;">${esc(x.domain)} (#${esc(x.serial)})</span>`
  ).join('') || `<span class="muted">${esc(t.noneText)}</span>`;

  const numList = d.artifacts.canonical_numbers.map(x =>
    `<span class="badge b-warn" style="margin:2px 6px 2px 0;">#${esc(x.number)} (${esc(x.pattern)})</span>`
  ).join('') || `<span class="muted">${esc(t.noneText)}</span>`;

  const utxoRows = d.utxos.slice(0, 14).map(u => {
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
        <button class="ghost-btn" data-action="close-drawer" type="button">${esc(t.closeBtn)}</button>
      </div>
    </div>

    <div class="safety-boxes">
      <div class="sbox safe">
        <div>
          <div class="muted" style="font-size:12px;">${esc(t.safeLtc)}</div>
          <div class="sbox-val" style="color:#10b981;">${esc(n.plain_spendable_ltc)} LTC</div>
          <div class="muted" style="font-size:12px;">${esc(t.safeLtcSub(n.plain_utxo_count))}</div>
        </div>
        ${n.plain_utxo_count > 0 ? `<div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="emerald-btn" data-action="open-psbt-send" type="button">${esc(t.safeSendOpenBtn)}</button>
          <button class="ghost-btn" data-action="jump-earn" data-amount="${esc(n.plain_spendable_ltc)}" type="button">${esc(t.goEarnBtn)}</button>
        </div>` : ''}
      </div>
      <div class="sbox lock">
        <div>
          <div class="muted" style="font-size:12px;">${esc(t.lockedLtc)}</div>
          <div class="sbox-val" style="color:#38bdf8;">${esc(n.protected_asset_ltc)} LTC</div>
          <div class="muted" style="font-size:12px;">${esc(t.lockedLtcSub(n.protected_utxo_count))}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <span class="badge b-info">${esc(t.lockedTag)}</span>
          ${firstDom ? `<button class="ghost-btn" style="padding:5px 10px;font-size:12px;" data-action="jump-payfi" data-handle="${esc(firstDom)}" type="button">${esc(t.goPayfiBtn(firstDom))}</button>` : ''}
        </div>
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

  const whalesHtml = ov.recent_whales.map(w => {
    const badgeCls = w.kind === 'MWEB_SHIELD_PEGIN' ? 'b-purple' : (w.kind === 'MWEB_UNSHIELD_PEGOUT' ? 'b-warn' : 'b-ok');
    const addrCell = w.address && w.address.startsWith('ltc1')
      ? `<button class="link-btn mono" data-action="inspect" data-query="${esc(w.address)}" type="button">${esc(shortHash(w.address, 10))}</button>`
      : `<span class="mono">${esc(w.address)}</span>`;
    return `<tr>
      <td><button class="link-btn" data-action="open-block" data-block="${esc(w.height)}" type="button">#${esc(w.height)}</button></td>
      <td><span class="badge ${badgeCls}">${esc(t.alertMap[w.kind] || w.kind)}</span></td>
      <td><strong>${esc(Number(w.amount_ltc).toLocaleString())} LTC</strong></td>
      <td>${addrCell}</td>
      <td><button class="link-btn mono" data-action="open-tx" data-txid="${esc(w.txid)}" type="button">${esc(w.txid.slice(0, 10))}...</button></td>
    </tr>`;
  }).join('');

  let archiveSection = '';
  if (state.archive && state.archive.available && state.archive.blocks.length) {
    const cards = state.archive.blocks.map(b => `
      <div class="archive-card">
        <h4><span>${esc(t.arCardTitle)} · <strong>$${esc(b.label)}</strong></span><span class="badge b-ok">${esc(t.arVerified)}</span></h4>
        <div class="kv-row"><span class="muted">${esc(t.thHeight)}</span><strong>#${esc(b.height.toLocaleString())}</strong></div>
        <div class="kv-row"><span class="muted">${esc(t.thTxs)}</span><span>${esc(b.tx_count)} (${esc((b.raw_bytes / 1024).toFixed(1))} KB)</span></div>
        <div class="kv-row"><span class="muted">${esc(t.thMwebLocked)}</span><span class="badge b-info">${esc(Number(b.mweb_shielded_ltc).toLocaleString())} LTC</span></div>
        <div class="kv-row"><span class="muted">${esc(t.thArtifacts)}</span><span>${esc(b.inscriptions_total)} (LTC-20: ${esc(b.ltc20_count)})</span></div>
      </div>
    `).join('');
    archiveSection = `<div class="card"><h3><span>${esc(t.mainnetArchiveTitle)}</span></h3><div class="section-note">${esc(t.mainnetArchiveNote)}</div><div class="three-col">${cards}</div></div>`;
  }

  document.getElementById('panel-overview').innerHTML = `
    <div class="two-col">
      <div class="card">
        <h3><span>${esc(t.recentBlocks)}</span></h3>
        <div class="table-wrap"><table><thead><tr><th>${esc(t.thHeight)}</th><th>${esc(t.thTxs)}</th><th>${esc(t.thOutLtc)}</th><th>${esc(t.thMwebLocked)}</th><th>${esc(t.thArtifacts)}</th><th>${esc(t.thHash)}</th></tr></thead><tbody>${blocksHtml}</tbody></table></div>
      </div>
      <div class="card">
        <h3><span>${esc(t.whaleAlerts)}</span></h3>
        <div class="table-wrap"><table><thead><tr><th>${esc(t.thHeight)}</th><th>${esc(t.thAlertType)}</th><th>${esc(t.thVolume)}</th><th>${esc(t.thDest)}</th><th>${esc(t.thTxid)}</th></tr></thead><tbody>${whalesHtml}</tbody></table></div>
      </div>
    </div>
    ${archiveSection}
  `;
}

function renderMweb() {
  if (!state.mweb || !state.shieldAudit) return;
  const t = I18N[lang];
  const m = state.mweb;
  const sh = state.shieldAudit;
  const pts = m.history;

  const riskBadge = sh.risk_level === 'NORMAL'
    ? '<span class="badge b-ok">NORMAL (6 Confs)</span>'
    : (sh.risk_level === 'ELEVATED_WATCH' ? '<span class="badge b-warn">ELEVATED WATCH</span>' : '<span class="badge b-bad">CIRCUIT BREAKER</span>');

  const alertRows = sh.alerts.map(a => `<tr>
    <td><button class="link-btn" data-action="open-block" data-block="${esc(a.height)}" type="button">#${esc(a.height)}</button></td>
    <td><span class="badge ${a.severity === 'CRITICAL' ? 'b-bad' : 'b-warn'}">${esc(a.severity)}</span></td>
    <td><strong>${esc(Number(a.amount_ltc).toLocaleString())} LTC</strong></td>
    <td>${esc(lang === 'zh' ? a.note_zh : a.note_en)}</td>
  </tr>`).join('');

  let areaSvg = '';
  let flowSvg = '';
  if (pts.length >= 2) {
    const vals = pts.map(p => Number(p.supply_ltc));
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const pad = Math.max((maxV - minV) * 0.15, 100);
    const lo = minV - pad;
    const hi = maxV + pad;
    const linePts = vals.map((v, i) => {
      const x = 24 + (i / (vals.length - 1)) * 652;
      const y = 128 - ((v - lo) / (hi - lo)) * 102;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    areaSvg = `
      <div class="chart-box">
        <div class="chart-caption"><span>${esc(t.mwebChart1)}</span><span class="mono">${esc(minV.toLocaleString())} → ${esc(maxV.toLocaleString())} LTC</span></div>
        <svg viewBox="0 0 700 142" style="width:100%;height:142px;display:block;">
          <polygon points="24,132 ${linePts} 676,132" fill="rgba(56,189,248,0.18)"/>
          <polyline fill="none" stroke="#38bdf8" stroke-width="2.8" points="${linePts}"/>
        </svg>
      </div>`;

    const flows = pts.map(p => Number(p.net_flow_ltc));
    const maxAbs = Math.max(...flows.map(f => Math.abs(f)), 1);
    const bw = Math.max(8, Math.floor(620 / flows.length) - 4);
    const bars = flows.map((f, i) => {
      const x = 28 + (i / flows.length) * 644;
      const h = Math.max(2, (Math.abs(f) / maxAbs) * 50);
      const y = f >= 0 ? (66 - h) : 66;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="2" fill="${f >= 0 ? '#10b981' : '#f59e0b'}"/>`;
    }).join('');
    flowSvg = `
      <div class="chart-box">
        <div class="chart-caption"><span>${esc(t.mwebChart2)}</span><span class="mono">+${esc(m.cumulative_peg_in_ltc)} / -${esc(m.cumulative_peg_out_ltc)} LTC</span></div>
        <svg viewBox="0 0 700 132" style="width:100%;height:132px;display:block;"><line x1="20" y1="66" x2="680" y2="66" stroke="#213154"/>${bars}</svg>
      </div>`;
  }

  document.getElementById('panel-mweb').innerHTML = `
    <div class="card">
      <h3><span>${esc(t.shieldTitle)}</span>${riskBadge}</h3>
      <div class="section-note">${esc(t.shieldDesc)}</div>
      <div class="three-col" style="margin-bottom:14px;">
        <div class="archive-card"><div class="muted" style="font-size:12px;">${esc(t.shStatus)}</div><div style="font-size:18px;font-weight:800;margin-top:4px;color:#fbbf24;">${esc(sh.risk_level)}</div></div>
        <div class="archive-card"><div class="muted" style="font-size:12px;">${esc(t.shConf)}</div><div style="font-size:18px;font-weight:800;margin-top:4px;color:#38bdf8;">${esc(t.shConfVal(sh.recommended_cex_confirmations))}</div></div>
        <div class="archive-card"><div class="muted" style="font-size:12px;">${esc(t.shIntegrity)}</div><div style="font-size:18px;font-weight:800;margin-top:4px;color:#10b981;">${esc(sh.integrity_rate_pct)}% (${esc(sh.blake3_commitments_passed)}/${esc(sh.blake3_commitments_audited)})</div></div>
      </div>
      <div class="two-col">
        <div class="table-wrap"><table><thead><tr><th>${esc(t.thHeight)}</th><th>Level</th><th>${esc(t.thVolume)}</th><th>${esc(t.shAlertsTitle)}</th></tr></thead><tbody>${alertRows}</tbody></table></div>
        <div><div class="mono muted" style="margin-bottom:4px;">B2B Exchange Risk Webhook JSON:</div><pre class="code-box" style="margin:0;">${esc(JSON.stringify(sh.webhook_sample, null, 2))}</pre></div>
      </div>
    </div>
    <div class="card">
      <h3><span>${esc(t.mwebTitle)}</span><span class="badge b-ok">${esc(Number(m.current_shielded_ltc).toLocaleString())} LTC</span></h3>
      <div class="two-col">${areaSvg}${flowSvg}</div>
    </div>
  `;
}

function renderHalving() {
  if (!state.halving || !state.eco) return;
  const t = I18N[lang];
  const h = state.halving;

  const sched = h.schedule.map(s => `<tr style="${s.epoch === h.current_epoch ? 'background:rgba(56,189,248,0.09);' : ''}">
    <td><strong>Epoch #${esc(s.epoch)}</strong></td><td class="mono">${esc(s.height_range)}</td><td>${esc(s.year)}</td><td><strong>${esc(s.subsidy_ltc)} LTC</strong></td>
  </tr>`).join('');

  const inst = state.eco.institutional.map(i => `<tr>
    <td><span class="badge b-info">${esc(i.category)}</span></td>
    <td><strong>${esc(i.name)}</strong><div class="mono muted">${esc(i.ticker)}</div></td>
    <td>${esc(lang === 'zh' ? i.highlight_zh : i.highlight_en)}</td>
    <td><span class="badge b-ok">${esc(i.status)}</span></td>
  </tr>`).join('');

  document.getElementById('panel-halving').innerHTML = `
    <div class="two-col">
      <div class="card">
        <h3><span>${esc(t.halvingTitle(h.target_halving_height))}</span><span class="badge b-warn">${esc(t.epochDone(h.epoch_progress_pct))}</span></h3>
        <div class="progress-track"><div class="progress-fill" style="width:${esc(h.epoch_progress_pct)}%"></div></div>
        <p class="muted" style="font-size:13px;">${esc(t.halvingSummary(h.estimated_halving_utc, Number(h.daily_issuance_now_ltc).toLocaleString(), Number(h.daily_issuance_post_ltc).toLocaleString(), Number(h.circulating_supply_ltc).toLocaleString(), h.circulating_pct_of_max))}</p>
        <div class="psbt-controls">
          <span class="muted" style="font-size:12px;">${esc(t.simLabel)}</span>
          <input id="simHeightInput" type="number" min="1" max="6000000" value="${esc(h.current_height)}" style="width:135px;">
          <button class="ghost-btn" data-action="sim-halving" type="button">${esc(t.simBtn)}</button>
          <button class="ghost-btn" data-action="reset-halving" type="button">${esc(t.simReset)}</button>
        </div>
        <div class="table-wrap"><table><thead><tr><th>${esc(t.thEpoch)}</th><th>${esc(t.thRange)}</th><th>${esc(t.thYear)}</th><th>${esc(t.thSubsidy)}</th></tr></thead><tbody>${sched}</tbody></table></div>
      </div>
      <div class="card">
        <h3><span>${esc(t.etfTitle)}</span></h3>
        <div class="section-note">${esc(t.etfNote)}</div>
        <div class="table-wrap"><table><thead><tr><th>${esc(t.thCategory)}</th><th>${esc(t.thEntity)}</th><th>${esc(t.thHighlight)}</th><th>${esc(t.thStatus)}</th></tr></thead><tbody>${inst}</tbody></table></div>
      </div>
    </div>
  `;
}

function renderArtifacts() {
  if (!state.artifacts || !state.eco) return;
  const t = I18N[lang];
  const a = state.artifacts;

  let chkHtml = '';
  if (state.checkerError) {
    chkHtml = `<div class="error-msg">${esc(state.checkerError)}</div>`;
  } else if (state.checkerResult) {
    const cr = state.checkerResult;
    if (cr.available) {
      chkHtml = `<div class="checker-result"><span class="badge b-ok">${esc(t.chkAvail)}</span> <strong style="margin-left:8px;">${esc(cr.query)}</strong> ${cr.is_premium ? `<span class="badge b-warn">${esc(t.premiumBadge)}</span>` : ''}</div>`;
    } else {
      const r = cr.record;
      chkHtml = `<div class="checker-result">
        <div><span class="badge b-warn">${esc(t.chkTaken)}</span> <strong style="margin-left:8px;">${esc(cr.query)}</strong></div>
        <div style="margin-top:6px;font-size:13px;">${esc(t.chkOwner)}: <button class="link-btn mono" data-action="inspect" data-query="${esc(r.owner)}" type="button">${esc(r.owner)}</button></div>
        <div class="muted" style="margin-top:4px;font-size:12px;">${esc(t.chkMeta(r.serial, r.registered_height, r.invalid_duplicates_blocked))}</div>
      </div>`;
    }
  }

  const l2rows = state.eco.layer2_and_crosschain.map(x => `<tr>
    <td><strong>${esc(x.name)}</strong></td><td class="mono">${esc(x.architecture)}</td><td>${esc(lang === 'zh' ? x.highlight_zh : x.highlight_en)}</td><td><span class="badge b-purple">${esc(x.status)}</span></td>
  </tr>`).join('');

  const domRows = a.sns_domains.map(d => `<tr>
    <td><button class="link-btn" data-action="inspect" data-query="${esc(d.domain)}" type="button">${esc(d.domain)}</button> ${d.premium ? `<span class="badge b-warn">${esc(t.premiumBadge)}</span>` : ''}</td>
    <td>#${esc(d.serial)}</td>
    <td><button class="link-btn mono" data-action="jump-payfi" data-handle="${esc(d.domain)}" type="button">💳 PayFi</button></td>
  </tr>`).join('');

  const numRows = a.number_clubs.map(n => `<tr>
    <td><button class="link-btn" data-action="inspect" data-query="${esc(n.number)}" type="button">#${esc(n.number)}</button></td>
    <td>${esc(n.club)} · <span class="badge ${n.premium ? 'b-warn' : 'b-info'}">${esc(n.pattern)}</span></td>
    <td><button class="link-btn mono" data-action="inspect" data-query="${esc(n.owner)}" type="button">${esc(shortHash(n.owner, 10))}</button></td>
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
    <div class="card">
      <h3><span>${esc(t.l2Title)}</span></h3>
      <div class="table-wrap"><table><thead><tr><th>Protocol</th><th>Stack</th><th>Overview</th><th>Status</th></tr></thead><tbody>${l2rows}</tbody></table></div>
    </div>
    <div class="two-col">
      <div class="card"><h3><span>${esc(t.snsTitle)}</span></h3><div class="table-wrap"><table><thead><tr><th>Domain</th><th>Serial</th><th>PayFi</th></tr></thead><tbody>${domRows}</tbody></table></div></div>
      <div class="card"><h3><span>${esc(t.numTitle)}</span></h3><div class="table-wrap"><table><thead><tr><th>Number</th><th>Trait</th><th>Owner</th></tr></thead><tbody>${numRows}</tbody></table></div></div>
    </div>
  `;
}

function renderEarn() {
  if (!state.earnVaults || !state.earnSim) return;
  const t = I18N[lang];
  const vaults = state.earnVaults.vaults;
  const sim = state.earnSim;

  const cards = vaults.map(v => `
    <div class="archive-card" style="border-color:${sim.vault.id === v.id ? '#10b981' : 'var(--border)'};">
      <h4><span>${esc(lang === 'zh' ? v.name_zh : v.name_en)}</span><span class="badge b-ok">${esc(v.net_apy_pct)}% APY</span></h4>
      <div style="font-size:12px;color:var(--muted);margin-bottom:8px;">${esc(lang === 'zh' ? v.strategy_zh : v.strategy_en)}</div>
      <div class="kv-row"><span class="muted">Network</span><span>${esc(v.network)} (${esc(v.underlying)})</span></div>
      <div class="kv-row"><span class="muted">TVL</span><span>${esc(v.current_tvl_ltc)} / ${esc(v.tvl_cap_ltc)} LTC</span></div>
      <div class="kv-row"><span class="muted">Risk</span><span>${esc(lang === 'zh' ? v.risk_tier_zh : v.risk_tier_en)}</span></div>
    </div>
  `).join('');

  const opts = vaults.map(v =>
    `<option value="${esc(v.id)}" ${sim.vault.id === v.id ? 'selected' : ''}>${esc(lang === 'zh' ? v.name_zh : v.name_en)} (${esc(v.net_apy_pct)}% APY)</option>`
  ).join('');

  document.getElementById('panel-earn').innerHTML = `
    <div class="card">
      <h3>
        <span>${esc(t.earnTitle)}</span>
        <button class="ghost-btn" data-action="view-contract" data-contract="YLTCVault.sol" type="button">${esc(t.viewSolBtn)}</button>
      </h3>
      <div class="section-note">${esc(t.earnDesc)}</div>
      <div class="three-col">${cards}</div>
    </div>
    <div class="card">
      <h3><span>${esc(t.earnSimTitle)}</span></h3>
      <div class="form-grid">
        <div class="field-box"><label>${esc(t.lblPickVault)}</label><select id="earnVaultSelect">${opts}</select></div>
        <div class="field-box"><label>${esc(t.lblDepAmt)}</label><input id="earnAmtInput" type="text" value="${esc(sim.input.deposit_ltc)}"></div>
        <div class="field-box"><label>${esc(t.lblDays)}</label><select id="earnDaysSelect">
          <option value="30" ${sim.input.horizon_days === 30 ? 'selected' : ''}>30 Days</option>
          <option value="90" ${sim.input.horizon_days === 90 ? 'selected' : ''}>90 Days</option>
          <option value="180" ${sim.input.horizon_days === 180 ? 'selected' : ''}>180 Days (2027 Halving)</option>
          <option value="365" ${sim.input.horizon_days === 365 ? 'selected' : ''}>365 Days (1 Year)</option>
        </select></div>
      </div>
      <button class="emerald-btn" data-action="run-earn-sim" type="button">${esc(t.calcEarnBtn)}</button>
      <div class="highlight-banner" style="margin-top:14px;">
        <div style="font-size:15px;font-weight:800;color:#34d399;">${esc(t.earnResultTitle(sim.projection.earned_ltc, sim.projection.earned_usd, sim.projection.ending_balance_ltc))}</div>
        <div class="muted" style="font-size:12px;margin-top:4px;">Vault Contract: <span class="mono">${esc(sim.evm_tx_preview.to)}</span> · Mint: <strong>${esc(sim.projection.yltc_shares_minted)} yLTC</strong></div>
      </div>
      <div class="muted" style="font-size:12px;margin-bottom:6px;">${esc(t.earnCalldataHint)}</div>
      <div class="code-box">${esc(sim.evm_tx_preview.calldata)}</div>
    </div>
  `;
}

function renderPayfi() {
  if (!state.payfiProfile || !state.payfiQuote) return;
  const t = I18N[lang];
  const pf = state.payfiProfile;
  const qt = state.payfiQuote;

  const routeRows = qt.all_routes.map((r, idx) => `<tr>
    <td><strong>${esc(r.provider)}</strong> ${idx === 0 ? `<span class="badge b-ok">${esc(t.bestRouteTag)}</span>` : ''}</td>
    <td><strong style="color:#34d399;">${esc(r.estimated_receive)} ${esc(r.receive_symbol)}</strong> (${esc(r.receive_network)})</td>
    <td>~${esc(r.eta_seconds)}s</td>
    <td style="font-size:12px;" class="muted">${esc(lang === 'zh' ? r.mechanism_zh : r.mechanism_en)}</td>
  </tr>`).join('');

  const stepsHtml = (lang === 'zh' ? qt.execution_steps_zh : qt.execution_steps_en)
    .map(s => `<div style="margin-bottom:4px;">• ${esc(s)}</div>`).join('');

  document.getElementById('panel-payfi').innerHTML = `
    <div class="two-col">
      <div class="card">
        <h3><span>${esc(t.payfiProfileTitle)}</span><span class="badge b-warn">VIP -${esc(pf.fee_discount_pct)}% Fee</span></h3>
        <div class="section-note">${esc(t.payfiProfileDesc)}</div>
        <div class="search-bar" style="margin-bottom:14px;">
          <input id="payfiHandleInput" class="inline-input" type="text" value="${esc(pf.handle)}">
          <button class="primary-btn" data-action="run-payfi-profile" type="button">${esc(t.genCardBtn)}</button>
        </div>
        <div class="archive-card" style="border-color:#38bdf8;">
          <h4><span style="font-size:16px;">💳 ${esc(pf.handle)}</span><span class="badge b-ok">${esc(pf.vip_tier)}</span></h4>
          <div class="kv-row"><span class="muted">Checkout Link</span><span class="mono" style="color:#38bdf8;">${esc(pf.checkout_url)}</span></div>
          <div class="kv-row"><span class="muted">Owner L1 Address</span><span class="mono">${esc(shortHash(pf.owner_address, 12))}</span></div>
          <div class="kv-row"><span class="muted">Router Service Fee</span><strong>${esc(pf.router_fee_pct)} (Saved ${esc(pf.fee_discount_pct)}%)</strong></div>
          <div class="kv-row"><span class="muted">Accepted Coins</span><span>LTC · MWEB Privacy · cbLTC · zkLTC</span></div>
        </div>
      </div>

      <div class="card">
        <h3><span>${esc(t.payfiSwapTitle)}</span></h3>
        <div class="section-note">${esc(t.payfiSwapDesc)}</div>
        <div class="form-grid">
          <div class="field-box"><label>${esc(t.lblPayFrom)}</label><select id="payfiSrcSelect">
            <option value="LTC_MWEB" ${qt.input.source_mode === 'LTC_MWEB' ? 'selected' : ''}>${lang === 'zh' ? 'MWEB 隐私币防冻转出' : 'MWEB Privacy LTC (Unshield)'}</option>
            <option value="LTC_MAINNET" ${qt.input.source_mode === 'LTC_MAINNET' ? 'selected' : ''}>${lang === 'zh' ? '主网普通 LTC' : 'Mainnet Transparent LTC'}</option>
            <option value="CBLTC_BASE" ${qt.input.source_mode === 'CBLTC_BASE' ? 'selected' : ''}>${lang === 'zh' ? 'Base 链 cbLTC' : 'Base L2 cbLTC'}</option>
          </select></div>
          <div class="field-box"><label>${esc(t.lblSettleTo)}</label><select id="payfiDstSelect">
            <option value="USDC_BASE" ${(qt.x402_payment_intent?.settle_asset || 'USDC_BASE') === 'USDC_BASE' ? 'selected' : ''}>${lang === 'zh' ? 'USDC (Base 合规稳定币)' : 'Clean USDC (Base L2)'}</option>
            <option value="USDC_ARB" ${qt.x402_payment_intent?.settle_asset === 'USDC_ARB' ? 'selected' : ''}>USDC (Arbitrum)</option>
            <option value="USDC_TRON" ${qt.x402_payment_intent?.settle_asset === 'USDC_TRON' ? 'selected' : ''}>USDT/USDC (Tron)</option>
            <option value="ZKLTC_LITVM" ${qt.x402_payment_intent?.settle_asset === 'ZKLTC_LITVM' ? 'selected' : ''}>${lang === 'zh' ? 'zkLTC (LitVM 二层)' : 'zkLTC (LitVM L2)'}</option>
          </select></div>
          <div class="field-box"><label>${esc(t.lblPayAmt)}</label><input id="payfiAmtInput" type="text" value="${esc(qt.input.amount_ltc)}"></div>
        </div>
        <button class="amber-btn" data-action="run-payfi-quote" type="button">${esc(t.quoteBtn)}</button>
        <div class="highlight-banner" style="margin-top:12px;font-size:12px;">${stepsHtml}</div>
        <div class="table-wrap"><table><thead><tr><th>Solver</th><th>Net Receive</th><th>ETA</th><th>Mechanism</th></tr></thead><tbody>${routeRows}</tbody></table></div>
      </div>
    </div>
  `;
}

function renderPerps() {
  if (!state.perpMarkets || !state.perpSim) return;
  const t = I18N[lang];
  const mkts = state.perpMarkets.markets;
  const sim = state.perpSim;

  const mktCards = mkts.map(m => `
    <div class="archive-card" style="border-color:${sim.market.symbol === m.symbol ? '#fbbf24' : 'var(--border)'};">
      <h4><span>${esc(m.symbol)}</span><span class="badge b-ok">${esc(m.change_24h_pct)}</span></h4>
      <div style="font-size:20px;font-weight:800;margin:4px 0;">$${esc(m.mark_price_usd)}</div>
      <div class="muted" style="font-size:12px;">${esc(lang === 'zh' ? m.name_zh : m.name_en)}</div>
      <div class="kv-row" style="margin-top:6px;"><span class="muted">Max Lev</span><span>${esc(m.max_leverage)}x · OI $${esc(m.open_interest_usd)}</span></div>
    </div>
  `).join('');

  const mktOpts = mkts.map(m =>
    `<option value="${esc(m.symbol)}" ${sim.market.symbol === m.symbol ? 'selected' : ''}>${esc(m.symbol)} · ${esc(lang === 'zh' ? m.name_zh : m.name_en)} ($${esc(m.mark_price_usd)})</option>`
  ).join('');

  document.getElementById('panel-perps').innerHTML = `
    <div class="card">
      <h3>
        <span>${esc(t.perpsTitle)}</span>
        <button class="ghost-btn" data-action="view-contract" data-contract="SilverCopperPerpEngine.sol" type="button">${esc(t.viewSolBtn)}</button>
      </h3>
      <div class="section-note">${esc(t.perpsDesc)}</div>
      <div class="four-col">${mktCards}</div>
    </div>
    <div class="card">
      <h3><span>${esc(t.perpSimTitle)}</span></h3>
      <div class="form-grid">
        <div class="field-box"><label>${esc(t.lblMarket)}</label><select id="perpSymSelect">${mktOpts}</select></div>
        <div class="field-box"><label>${esc(t.lblSide)}</label><select id="perpSideSelect">
          <option value="LONG" ${sim.order.side === 'LONG' ? 'selected' : ''}>${esc(t.sideLong)}</option>
          <option value="SHORT" ${sim.order.side === 'SHORT' ? 'selected' : ''}>${esc(t.sideShort)}</option>
        </select></div>
        <div class="field-box"><label>${esc(t.lblMargin)}</label><input id="perpColInput" type="text" value="${esc(sim.order.collateral_zkltc)}"></div>
        <div class="field-box"><label>${esc(t.lblLev)}</label><select id="perpLevSelect">
          <option value="2" ${sim.order.leverage_x === 2 ? 'selected' : ''}>2x</option>
          <option value="5" ${sim.order.leverage_x === 5 ? 'selected' : ''}>5x</option>
          <option value="10" ${sim.order.leverage_x === 10 ? 'selected' : ''}>10x</option>
          <option value="15" ${sim.order.leverage_x === 15 ? 'selected' : ''}>15x</option>
        </select></div>
      </div>
      <button class="amber-btn" data-action="run-perp-sim" type="button">${esc(t.calcPerpBtn)}</button>
      <div class="three-col" style="margin-top:14px;">
        <div class="archive-card"><div class="muted" style="font-size:12px;">Position Size</div><div style="font-size:18px;font-weight:800;">$${esc(sim.order.notional_usd)} (${esc(sim.order.notional_zkltc)} zkLTC)</div></div>
        <div class="archive-card"><div class="muted" style="font-size:12px;">Entry → Liquidation Price</div><div style="font-size:18px;font-weight:800;color:#fbbf24;">$${esc(sim.order.entry_price_usd)} → $${esc(sim.order.liquidation_price_usd)}</div></div>
        <div class="archive-card"><div class="muted" style="font-size:12px;">±10% Move PnL</div><div style="font-size:15px;font-weight:700;color:#34d399;">+10%: ${esc(sim.scenarios.price_up_10pct_pnl_zkltc)} zkLTC ($${esc(sim.scenarios.price_up_10pct_pnl_usd)})<br>-10%: ${esc(sim.scenarios.price_down_10pct_pnl_zkltc)} zkLTC</div></div>
      </div>
      <div class="mono muted" style="margin:10px 0 5px;">SilverCopperPerpEngine.sol · openPosition Calldata (value: ${esc(sim.evm_tx_preview.value_wei_hex)} wei):</div>
      <div class="code-box">${esc(sim.evm_tx_preview.calldata)}</div>
    </div>
  `;
}

function renderDevelopers() {
  const t = I18N[lang];
  const presets = [
    '/v1/overview',
    '/v1/bundle?q=888.ltc,whale.ltc,halving.lite',
    '/v1/shield/audit',
    '/v1/payfi/quote?merchant=888.ltc&amount_ltc=20&source_mode=LTC_MWEB&settle_asset=USDC_BASE',
    '/v1/earn/simulate?vault_id=yltc-halving-alpha&amount_ltc=36.75&days=180',
    '/v1/perps/simulate?symbol=CUTT-USD&side=LONG&collateral_ltc=10&leverage=5',
    '/v1/psbt/reclaim?address=888.ltc&feerate=2',
    '/v1/contracts'
  ];
  const chips = presets.map(p =>
    `<button class="chip mono" data-action="api-preset" data-endpoint="${esc(p)}" type="button">GET ${esc(p.split('?')[0])}</button>`
  ).join('');

  const tierCards = t.tiers.map(([name, tag, desc]) => `
    <div class="archive-card">
      <h4><span>${esc(name)}</span><span class="badge b-info">${esc(tag)}</span></h4>
      <div style="font-size:12px;color:var(--muted);margin-top:6px;">${esc(desc)}</div>
    </div>
  `).join('');

  document.getElementById('panel-developers').innerHTML = `
    <div class="card">
      <h3><span>${esc(t.devTitle)}</span>${state.apiMs ? `<span class="badge b-ok">HTTP 200 · ${esc(state.apiMs)} ms</span>` : ''}</h3>
      <div class="section-note">${esc(t.devDesc)}</div>
      <div class="search-bar">
        <input id="apiPathInput" class="inline-input mono" type="text" value="${esc(state.apiPath)}">
        <button class="primary-btn" data-action="run-api" type="button">${esc(t.runApiBtn)}</button>
      </div>
      <div class="quick-samples" style="margin-bottom:12px;">${chips}</div>
      <pre class="code-box">${esc(state.apiOutput)}</pre>
    </div>
    <div class="card">
      <h3><span>${esc(t.tiersTitle)}</span></h3>
      <div class="two-col">${tierCards}</div>
    </div>
  `;
}

function renderAll() {
  renderKPIs();
  renderBundleDrawer();
  renderAddressDrawer();
  renderOverview();
  renderMweb();
  renderHalving();
  renderArtifacts();
  renderEarn();
  renderPayfi();
  renderPerps();
  renderDevelopers();
}

function openModal(title, html) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('inspectorModal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('inspectorModal').classList.add('hidden');
}

async function openContractModal(name) {
  if (!state.contracts) {
    state.contracts = await fetch('/v1/contracts').then(r => r.json());
  }
  const c = state.contracts.contracts.find(x => x.name === name);
  if (!c) return;
  openModal(`${c.name} · ${c.standard} (${c.lines} lines)`, `<pre class="code-box" style="max-height:62vh;">${esc(c.source)}</pre>`);
}

async function openBlockModal(heightOrHash) {
  const res = await fetch('/v1/block?q=' + encodeURIComponent(heightOrHash));
  const b = await res.json();
  if (!res.ok) return;
  const txRows = b.transactions.map(tx => `<tr>
    <td>#${esc(tx.tx_index)}</td>
    <td>${tx.is_coinbase ? '<span class="badge b-ok">Coinbase</span>' : (tx.is_hogex ? '<span class="badge b-purple">MWEB HogEx</span>' : '<span class="badge b-info">Standard</span>')}</td>
    <td><button class="link-btn mono" data-action="open-tx" data-txid="${esc(tx.txid)}" type="button">${esc(shortHash(tx.txid, 14))}</button></td>
    <td><strong>${esc(tx.out_ltc)} LTC</strong></td>
    <td>${esc(tx.fee_ltc)} LTC</td>
  </tr>`).join('');
  openModal(`Block #${b.height} (${b.tx_count} txs · MWEB ${Number(b.mweb_supply_ltc).toLocaleString()} LTC)`, `
    <div class="archive-card" style="margin-bottom:12px;">
      <div class="kv-row"><span class="muted">Block Hash</span><span class="mono">${esc(b.hash)}</span></div>
      <div class="kv-row"><span class="muted">Time</span><span>${esc(fmtTime(b.time))}</span></div>
      <div class="kv-row"><span class="muted">MWEB BLAKE3</span><span class="mono">${esc(b.mweb_header_hash || '-')}</span></div>
    </div>
    <div class="table-wrap"><table><thead><tr><th>#</th><th>Role</th><th>TXID</th><th>Output</th><th>Fee</th></tr></thead><tbody>${txRows}</tbody></table></div>
  `);
}

async function openTxModal(txid) {
  const res = await fetch('/v1/tx?txid=' + encodeURIComponent(txid));
  const tx = await res.json();
  if (!res.ok) return;
  const outRows = tx.outputs.map(o => `<tr>
    <td>#${esc(o.vout)}</td>
    <td><strong>${esc(o.value_ltc)} LTC</strong></td>
    <td class="mono">${esc(o.address)}</td>
    <td>${o.spent_height == null ? '<span class="badge b-ok">LIVE</span>' : `<span class="badge b-warn">SPENT @ #${esc(o.spent_height)}</span>`}</td>
  </tr>`).join('');
  openModal(`Transaction · Block #${tx.height}`, `
    <div class="archive-card" style="margin-bottom:12px;">
      <div class="kv-row"><span class="muted">TXID</span><span class="mono">${esc(tx.txid)}</span></div>
      <div class="kv-row"><span class="muted">Output / Fee</span><span><strong>${esc(tx.out_ltc)} LTC</strong> · Fee ${esc(tx.fee_ltc)} LTC</span></div>
    </div>
    <div class="table-wrap"><table><thead><tr><th>Vout</th><th>Value</th><th>Address</th><th>State</th></tr></thead><tbody>${outRows}</tbody></table></div>
  `);
}

async function inspectBundle(raw) {
  const errEl = document.getElementById('searchError');
  errEl.classList.add('hidden');
  document.getElementById('searchInput').value = raw;
  const res = await fetch('/v1/bundle?q=' + encodeURIComponent(raw));
  const data = await res.json();
  if (!res.ok) {
    errEl.textContent = data.error || 'Bundle scan error';
    errEl.classList.remove('hidden');
    return;
  }
  state.bundle = data;
  state.walletConnectedCount = data.address_count;
  document.getElementById('walletBtn').textContent = I18N[lang].walletConnected(data.address_count);
  renderBundleDrawer();
}

async function connectBrowserOrDemoWallet() {
  const provider = window.litescribe || (window.okxwallet && window.okxwallet.litecoin) || null;
  if (provider && typeof provider.requestAccounts === 'function') {
    try {
      const accounts = await provider.requestAccounts();
      if (accounts && accounts.length) {
        await inspectBundle(accounts.join(', '));
        return;
      }
    } catch (_) {
      // Fallback to multi-path showcase bundle if user cancels extension popup
    }
  }
  await inspectBundle('888.ltc, whale.ltc, halving.lite');
}

async function inspectQuery(q) {
  const errEl = document.getElementById('searchError');
  errEl.classList.add('hidden');
  const clean = (q || '').trim();
  if (!clean) return;
  if (clean.includes(',') || clean.includes(';')) {
    await inspectBundle(clean);
    return;
  }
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
  state.walletSignMsg = '';
  renderAddressDrawer();
}

async function runReclaimPsbt(address) {
  const rate = document.getElementById('psbtFeeSelect')?.value || '2';
  state.psbtError = '';
  state.walletSignMsg = '';
  const res = await fetch(`/v1/psbt/reclaim?address=${encodeURIComponent(address)}&feerate=${encodeURIComponent(rate)}`);
  const data = await res.json();
  if (!res.ok) state.psbtError = data.error || 'PSBT error';
  else state.psbtResult = data;
  renderAddressDrawer();
}

async function runSafeSendPsbt(sender) {
  const to = (document.getElementById('psbtRecipInput')?.value || '').trim();
  const amt = (document.getElementById('psbtAmtInput')?.value || '').trim();
  const rate = document.getElementById('psbtSendFeeSelect')?.value || '2';
  state.psbtError = '';
  state.walletSignMsg = '';
  const res = await fetch(`/v1/psbt/safe-send?from=${encodeURIComponent(sender)}&to=${encodeURIComponent(to)}&amount_ltc=${encodeURIComponent(amt)}&feerate=${encodeURIComponent(rate)}`);
  const data = await res.json();
  if (!res.ok) state.psbtError = data.error || 'PSBT error';
  else state.psbtResult = data;
  renderAddressDrawer();
}

async function init() {
  const [ov, mw, sh, hv, ec, ar, arch, ev, es, pf, pq, pm, ps] = await Promise.all([
    fetch('/v1/overview').then(r => r.json()),
    fetch('/v1/mweb').then(r => r.json()),
    fetch('/v1/shield/audit').then(r => r.json()),
    fetch('/v1/halving').then(r => r.json()),
    fetch('/v1/ecosystem').then(r => r.json()),
    fetch('/v1/artifacts').then(r => r.json()),
    fetch('/v1/mainnet-archive').then(r => r.json()),
    fetch('/v1/earn/vaults').then(r => r.json()),
    fetch('/v1/earn/simulate?vault_id=yltc-halving-alpha&amount_ltc=36.75&days=180').then(r => r.json()),
    fetch('/v1/payfi/profile?handle=888.ltc').then(r => r.json()),
    fetch('/v1/payfi/quote?merchant=888.ltc&amount_ltc=20&source_mode=LTC_MWEB&settle_asset=USDC_BASE').then(r => r.json()),
    fetch('/v1/perps/markets').then(r => r.json()),
    fetch('/v1/perps/simulate?symbol=CUTT-USD&side=LONG&collateral_ltc=10&leverage=5').then(r => r.json())
  ]);
  state.overview = ov;
  state.mweb = mw;
  state.shieldAudit = sh;
  state.halving = hv;
  state.eco = ec;
  state.artifacts = ar;
  state.archive = arch;
  state.earnVaults = ev;
  state.earnSim = es;
  state.payfiProfile = pf;
  state.payfiQuote = pq;
  state.perpMarkets = pm;
  state.perpSim = ps;
  state.apiOutput = JSON.stringify(ov, null, 2);
  state.apiMs = 2;
  applyStaticLabels();
}

document.addEventListener('click', async e => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const act = btn.dataset.action;

  if (act === 'connect-wallet') {
    await connectBrowserOrDemoWallet();
  } else if (act === 'inspect') {
    await inspectQuery(btn.dataset.query);
  } else if (act === 'inspect-bundle') {
    await inspectBundle(btn.dataset.query);
  } else if (act === 'close-bundle') {
    state.bundle = null;
    renderBundleDrawer();
  } else if (act === 'close-drawer') {
    state.address = null;
    renderAddressDrawer();
  } else if (act === 'open-block') {
    await openBlockModal(btn.dataset.block);
  } else if (act === 'open-tx') {
    await openTxModal(btn.dataset.txid);
  } else if (act === 'view-contract') {
    await openContractModal(btn.dataset.contract);
  } else if (act === 'open-psbt-reclaim') {
    state.psbtMode = 'reclaim';
    await runReclaimPsbt(state.address.address);
  } else if (act === 'open-psbt-send') {
    state.psbtMode = 'send';
    state.psbtResult = null;
    renderAddressDrawer();
  } else if (act === 'exec-reclaim-psbt') {
    await runReclaimPsbt(btn.dataset.address);
  } else if (act === 'exec-send-psbt') {
    await runSafeSendPsbt(btn.dataset.address);
  } else if (act === 'wallet-sign-psbt') {
    const provider = window.litescribe || (window.okxwallet && window.okxwallet.litecoin) || null;
    if (provider && typeof provider.signPsbt === 'function') {
      try {
        const signed = await provider.signPsbt(btn.dataset.psbthex, { autoFinalized: false });
        state.walletSignMsg = `Signed PSBT locally (${signed.slice(0, 24)}...) — Ready for offline review (Not broadcast).`;
      } catch (err) {
        state.walletSignMsg = String(err.message || err);
      }
    } else {
      state.walletSignMsg = I18N[lang].walletSignTip;
    }
    renderAddressDrawer();
  } else if (act === 'jump-earn') {
    switchTab('earn');
    const amt = btn.dataset.amount || '36.75';
    state.earnSim = await fetch(`/v1/earn/simulate?vault_id=yltc-halving-alpha&amount_ltc=${encodeURIComponent(amt)}&days=180`).then(r => r.json());
    renderEarn();
  } else if (act === 'jump-payfi') {
    switchTab('payfi');
    const h = btn.dataset.handle || '888.ltc';
    const [pf, pq] = await Promise.all([
      fetch('/v1/payfi/profile?handle=' + encodeURIComponent(h)).then(r => r.json()),
      fetch(`/v1/payfi/quote?merchant=${encodeURIComponent(h)}&amount_ltc=20&source_mode=LTC_MWEB&settle_asset=USDC_BASE`).then(r => r.json())
    ]);
    if (!pf.error) state.payfiProfile = pf;
    if (!pq.error) state.payfiQuote = pq;
    renderPayfi();
  } else if (act === 'run-earn-sim') {
    const vid = document.getElementById('earnVaultSelect')?.value || 'yltc-halving-alpha';
    const amt = document.getElementById('earnAmtInput')?.value || '36.75';
    const days = document.getElementById('earnDaysSelect')?.value || '180';
    const res = await fetch(`/v1/earn/simulate?vault_id=${encodeURIComponent(vid)}&amount_ltc=${encodeURIComponent(amt)}&days=${encodeURIComponent(days)}`);
    const data = await res.json();
    if (res.ok) { state.earnSim = data; renderEarn(); }
  } else if (act === 'run-payfi-profile') {
    const h = document.getElementById('payfiHandleInput')?.value || '888.ltc';
    const [pf, pq] = await Promise.all([
      fetch('/v1/payfi/profile?handle=' + encodeURIComponent(h)).then(r => r.json()),
      fetch(`/v1/payfi/quote?merchant=${encodeURIComponent(h)}&amount_ltc=20&source_mode=LTC_MWEB&settle_asset=USDC_BASE`).then(r => r.json())
    ]);
    if (!pf.error) state.payfiProfile = pf;
    if (!pq.error) state.payfiQuote = pq;
    renderPayfi();
  } else if (act === 'run-payfi-quote') {
    const h = state.payfiProfile?.handle || '888.ltc';
    const src = document.getElementById('payfiSrcSelect')?.value || 'LTC_MWEB';
    const dst = document.getElementById('payfiDstSelect')?.value || 'USDC_BASE';
    const amt = document.getElementById('payfiAmtInput')?.value || '20';
    const res = await fetch(`/v1/payfi/quote?merchant=${encodeURIComponent(h)}&amount_ltc=${encodeURIComponent(amt)}&source_mode=${encodeURIComponent(src)}&settle_asset=${encodeURIComponent(dst)}`);
    const data = await res.json();
    if (res.ok) { state.payfiQuote = data; renderPayfi(); }
  } else if (act === 'run-perp-sim') {
    const sym = document.getElementById('perpSymSelect')?.value || 'CUTT-USD';
    const side = document.getElementById('perpSideSelect')?.value || 'LONG';
    const col = document.getElementById('perpColInput')?.value || '10';
    const lev = document.getElementById('perpLevSelect')?.value || '5';
    const res = await fetch(`/v1/perps/simulate?symbol=${encodeURIComponent(sym)}&side=${encodeURIComponent(side)}&collateral_ltc=${encodeURIComponent(col)}&leverage=${encodeURIComponent(lev)}`);
    const data = await res.json();
    if (res.ok) { state.perpSim = data; renderPerps(); }
  } else if (act === 'copy-text') {
    if (navigator.clipboard && btn.dataset.copy) {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = I18N[lang].copiedBtn;
    }
  } else if (act === 'run-checker') {
    const q = document.getElementById('checkerInput')?.value || '';
    const res = await fetch('/v1/check-artifact?q=' + encodeURIComponent(q));
    const data = await res.json();
    if (res.ok) { state.checkerResult = data; state.checkerError = ''; }
    else { state.checkerResult = null; state.checkerError = data.error; }
    renderArtifacts();
  } else if (act === 'quick-check') {
    const res = await fetch('/v1/check-artifact?q=' + encodeURIComponent(btn.dataset.check));
    state.checkerResult = await res.json();
    state.checkerError = '';
    renderArtifacts();
  } else if (act === 'api-preset') {
    state.apiPath = btn.dataset.endpoint;
    const t0 = performance.now();
    const data = await fetch(state.apiPath).then(r => r.json());
    state.apiMs = Math.max(1, Math.round(performance.now() - t0));
    state.apiOutput = JSON.stringify(data, null, 2);
    renderDevelopers();
  } else if (act === 'run-api') {
    const p = (document.getElementById('apiPathInput')?.value || '').trim();
    if (p.startsWith('/v1/')) {
      state.apiPath = p;
      const t0 = performance.now();
      const data = await fetch(p).then(r => r.json());
      state.apiMs = Math.max(1, Math.round(performance.now() - t0));
      state.apiOutput = JSON.stringify(data, null, 2);
      renderDevelopers();
    }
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
document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));

init();
