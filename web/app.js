const I18N = {
  zh: {
    langToggle: 'English',
    verPill: 'V3.5 莱特金融城 · LTC-20 头号平台',
    walletBtn: '🔗 连接钱包 / 多抽屉盘点',
    walletConnected: n => `🟢 已连接 (${n} 个地址)`,
    tagline: 'LTC-20 公立验钞查账 · 废铭文提回真币 · 防骗免托管买卖集市 · 二层秒买秒卖活水池 · 域名收银与生息',
    readonly: '● 零私钥接触 · 资金绝不托管',
    flywheel: [
      ['第一步：公立验钞吸粉', '查清 LTC-20 真假账 + 废铭文提回真莱特币', 'inspect-og'],
      ['第二步：防骗安全买卖', '假卡废单自动拦截 + 一手交钱一手交货集市', 'goto-ltc20-tab'],
      ['第三步：二层活水与生息', '铭文跨二层 2 秒零碎买卖 + 存币生息金库', 'goto-earn']
    ],
    heroTitle: '一秒查清 LTC-20 真假账 · 无损提回废铭文真币 · 防骗买卖与二层秒换活水',
    heroDesc: '支持直接搜铭文代号 ($LITE / lite)、单个或多个地址（逗号隔开）、链上域名 (888.ltc)、纯数字靓号 (12345) 或 #区块号',
    placeholder: '输入铭文代号 ($LITE)、莱特币地址（多个用逗号隔开）、域名 (888.ltc)、靓号 (12345) 或 #区块号...',
    searchBtn: '立即免费查账',
    trySample: '点一下直接看效果：',
    chipLite: '🔥 $LITE · 权威账本与防骗集市',
    chipOg: '✨ 888.ltc · 旧钱包捡回真币实测',
    chipBundle: '📂 同钱包 3 个地址一键合算',
    chipCheckout: '💳 预览 888.ltc 独立收款网页',
    chipNum: '🔢 12345 · 纯数字靓号反查',
    chipB28: '📦 #28 · 最新区块账本',
    tab1: '② 全网区块与巨鲸',
    tab2: '③ 隐私池与交易所报警',
    tab3: '④ 2027 减半与大机构',
    tab4: '🔥 ① LTC-20 铭文浏览器与买卡市场',
    tab5: '⑤ 存币生息金库',
    tab6: '⑥ 域名收银台与换 U',
    tab7: '⑦ 白银与实物铜交易台',
    tab8: '⑧ 拉新获客与开放接口',
    footerMain: 'Litepolis (litepolis.com) · 莱特金融城全生态基础设施 — 真实区块核验 + 隐私池防黑客报警 + 废铭文无损提币 + 域名换 U 收银台 + 存币生息与白银实物铜交易',
    footerSub: '安全承诺：本平台绝不索要助记词或私钥，所有提币、换汇与存币操作均在您自己的本地钱包确认签字，平台绝不托管用户资金。',
    // KPIs
    kHeight: '当前核验区块高度',
    kHeightSub: n => `已核验 ${n} 笔链上真实交易`,
    kMweb: '隐私资金池 (MWEB) 总锁仓',
    kMwebSub: () => '防增发巡检在线 · 账目 100% 吻合',
    kHalving: '距 2027 第四次减半',
    kHalvingVal: d => `${d} 天`,
    kHalvingSub: b => `距 #3,360,000 还剩 ${b.toLocaleString()} 块`,
    kInflation: '减半奖励与新币产出下降',
    kInflationSub: (a, b) => `年新增产出率 ${a}% → ${b}%`,
    kArtifacts: '已确权链上域名与资产',
    kArtifactsSub: (t, d, n) => `${t} 代币 · ${d} 首发域名 · ${n} 纯数字`,
    // Bundle & Single Drawer
    bundleTitle: n => `📂 同一个钱包多地址全家桶账单（已自动汇总 ${n} 个不同格式地址抽屉）`,
    bundleHint: '老玩家同一套助记词往往分出 ltc1p / ltc1q / M / L 多个抽屉，这里一键把所有抽屉的真币、域名和可提废单合算清楚：',
    closeBtn: '收起面板',
    thAddrTag: '抽屉入口 / 地址',
    thTotalLtc: '总余额',
    thPlainLtc: '可自由花普通币',
    thProtCnt: '已上锁保护资产',
    thDustLtc: '废铭文可提真币',
    thAction: '快捷操作',
    inspectOneBtn: '点开提回真币',
    addrReport: '老钱包资产体检与防误烧安全清单',
    ogBadge: '早期老玩家地址',
    totalBal: (ltc, cnt) => `账上总计: ${ltc} LTC（共 ${cnt} 笔未花资金块）`,
    resolvedSns: (dom, addr, dups) => `域名首发正品认证: ${dom} → ${addr}（已自动屏蔽 ${dups} 笔他人重名无效单）`,
    resolvedNum: (num, club, addr, dups) => `纯数字首发认证: #${num} (${club}) → ${addr}（已自动屏蔽 ${dups} 笔无效复刻）`,
    safeLtc: '① 可放心自由使用的干净 LTC',
    safeLtcSub: n => `${n} 笔普通余额（上面没绑任何域名或靓号）`,
    safeSendOpenBtn: '防误烧转账',
    goEarnBtn: '💰 拿去存币生利息',
    lockedLtc: '② 已自动上锁保护的值钱域名与靓号',
    lockedLtcSub: n => `${n} 个首发域名 / 纯数字靓号 / 代币已锁死防误花`,
    lockedTag: '安全锁已开启',
    goPayfiBtn: dom => `💳 预览 ${dom} 收款页`,
    reclaimLtc: '③ 废铭文里压着可白捡回来的真 LTC',
    reclaimLtcSub: n => `${n} 张失效重名或已入账旧回执可安全取回真币`,
    reclaimOpenBtn: '⚡ 一键提取里面的真 LTC',
    sharePosterBtn: '🎉 生成“捡回真钱”分享海报',
    noDustTag: '没有滞留废单',
    lblLtc20: '代币持仓：',
    lblDomains: '名下正品首发域名：',
    lblNumbers: '名下正品纯数字靓号：',
    noneText: '暂无',
    thOutpoint: '资金块编号',
    thValue: '金额',
    thSafety: '防误烧安全状态',
    thAttached: '附带的链上资产说明',
    safetyLabels: {
      PLAIN_SPENDABLE: '干净可自由花',
      PROTECTED_ASSET: '值钱资产已上锁',
      RECLAIMABLE_DUST: '废单可提回真币'
    },
    psbtReclaimTitle: '⚡ 废铭文垫底真币提取器（全程不碰私钥 · 本地钱包确认）',
    psbtReclaimNote: '系统已把您名下全部 16 个值钱域名和靓号安全隔离（绝不触碰），只把 10 张没用的废单合并，把里面压着的真莱特币退回您自己钱包。',
    psbtSendTitle: '🛡️ 防误烧安全转账器（只挑干净零钱付款）',
    psbtSendNote: '收款人支持直接填 888.ltc / whale.ltc 这样的域名，系统只挑没绑任何铭文的干净余额付款。',
    lblFeerate: '网络打包费：',
    lblRecip: '收款人域名或地址：',
    lblAmount: '转账数量 (LTC)：',
    genPsbtBtn: '生成待签字提币包',
    signInWalletBtn: '🖊️ 唤起插件钱包本地签字',
    walletSignTip: '当前浏览器未安装莱特币插件钱包（如 Litescribe / OKX）。点击右侧“复制内容”，粘贴到您常用的本地钱包即可离线核对签字。',
    psbtSummaryReclaim: (cnt, locked, gross, fee, net) =>
      `成功合并 ${cnt} 张废单（${locked} 个值钱域名/靓号毫发无损）· 找回总额 ${gross} LTC · 扣极低网费 ${fee} LTC · 净到手 ${net} LTC`,
    psbtSummarySend: (used, locked, amt, fee, chg, recip) =>
      `仅动用 ${used} 笔干净余额（${locked} 个值钱铭文未触碰）· 转出 ${amt} LTC 给 ${recip} · 网费 ${fee} LTC · 找零 ${chg} LTC`,
    copyBtn: '复制内容',
    copiedBtn: '已复制 ✓',
    // Tab 1
    recentBlocks: '最新已验证区块账本（点区块号看内部每笔交易）',
    thHeight: '区块号',
    thTxs: '交易数',
    thOutLtc: '流转总额',
    thMwebLocked: '隐私池锁仓',
    thArtifacts: '新铭文',
    thHash: '区块指纹',
    whaleAlerts: '全网巨鲸与隐私池大额异动雷达 (≥ 1,000 LTC)',
    thAlertType: '异动类型',
    thVolume: '规模',
    thDest: '接收方 / 隐私池',
    thTxid: '详情',
    alertMap: {
      WHALE_TRANSFER: '主网大户转账',
      MWEB_SHIELD_PEGIN: '转入隐私资金池',
      MWEB_UNSHIELD_PEGOUT: '从隐私资金池转出'
    },
    mainnetArchiveTitle: '2023 莱特币真实主网历史里程碑区块核验档案（真块实测 100% 通过）',
    mainnetArchiveNote: '直接解码验证 2023 年莱特币主网真实原始区块，工作量证明、隐私池锁仓与历史铭文持仓全部精准还原：',
    arCardTitle: '真实主网区块',
    arVerified: '真块核验通过',
    // Tab 2
    shieldTitle: '🛡️ 交易所与跨链桥专用：隐私池异常转出实时防黑客报警台',
    shieldDesc: '独立核对每一块隐私资金池进出总账，一旦发现异常超大额转出立刻亮灯预警，提醒交易所提高确认次数防坏账。',
    shStatus: '当前全网安全等级',
    shConf: '建议交易所入账确认数',
    shConfVal: n => `${n} 个区块确认`,
    shIntegrity: '隐私账本核验吻合率',
    shAlertsTitle: '触发预警的大额转出详情',
    mwebTitle: '隐私资金池 (MWEB) 锁仓总量与单块进出曲线',
    mwebChart1: '隐私池锁仓总量走势 (LTC)',
    mwebChart2: '单块净流入 / 净流出柱状图 (绿=转入隐私池 / 橙=转出到公开地址)',
    // Tab 3
    halvingTitle: h => `2027 第四次减半倒计时仪表盘（目标区块 #${h.toLocaleString()}）`,
    epochDone: p => `本轮周期已走完 ${p}%`,
    halvingSummary: (utc, d1, d2, circ, pct) =>
      `预计减半日期：${utc} · 每天新挖出的莱特币将从 ${d1} 枚直接砍半到 ${d2} 枚 · 目前已挖出总量的 ${pct}%（${circ} LTC）`,
    simLabel: '输入任意未来区块号测算通胀：',
    simBtn: '测算该高度',
    simReset: '恢复当前进度',
    thEpoch: '减半轮次',
    thRange: '区块区间',
    thYear: '年份',
    thSubsidy: '单块挖矿奖励',
    etfTitle: '华尔街现货 ETF、上市公司囤币财库与实物铜上链名录',
    etfNote: '实时追踪纳斯达克 LTCC 现货 ETF、美股上市公司 93 万枚囤币财库、华尔街 Canton 机构链及基金会实物铜代币 CuTT：',
    thCategory: '机构类别',
    thEntity: '基金 / 上市主体',
    thHighlight: '核心规模与进展',
    thStatus: '状态',
    // Tab 4
    checkerTitle: '🔍 链上域名 (.ltc / .lite / .lits) 与纯数字靓号 (1–6位) 一秒真伪查重器',
    checkerDesc: '按“先到先得、全网第一个刻下才算数”的铁律，马上查出某个好名字或靓号还能不能抢注，或者正品在谁手里：',
    checkerPlaceholder: '输入域名 (如 888.ltc / 777.ltc) 或 1–6 位纯数字 (如 12345 / 999999)...',
    checkerBtn: '立即查重验真',
    chkAvail: '太棒了！尚未被注册 · 现在可抢先铭刻',
    chkTaken: '已被抢先注册 · 后续重名跟风单均属无效',
    chkOwner: '正品首发持有人',
    chkMeta: (serial, h, dups) => `首发编号 #${serial} · 登记区块 #${h} · 已自动屏蔽 ${dups} 笔他人无效复刻`,
    premiumBadge: '稀有靓号',
    l2Title: '莱特币智能合约二层网络 (LitVM) 与生态钱包支持进展',
    snsTitle: '已确权正品域名名录（点右侧直接看它的收款页）',
    numTitle: '已确权纯数字靓号名录',
    // Tab 5
    earnTitle: '💰 莱特币“余额宝” —— 存币生息金库（点击下方任意卡片切换档位）',
    earnDesc: '不用卖掉手里的莱特币，通过透明智能合约自动参与二层超额抵押借贷、上市公司同款期权收租及做市分红，本息随时可取：',
    viewSolBtn: '查看金库智能合约代码 (.sol)',
    earnSimTitle: '到期本息收益测算器',
    lblPickVault: '当前选中金库：',
    lblDepAmt: '准备存入数量 (LTC)：',
    lblDays: '计划存入天数：',
    calcEarnBtn: '立即算清收益',
    earnResultTitle: (ltc, usd, endLtc) => `到期净赚利息：+${ltc} LTC（折合约 $${usd} 美元）· 本息合计领回：${endLtc} LTC`,
    earnCalldataHint: '金库智能合约标准存入指令（发往 YLTCVault.sol，合约层面已锁死“随时可无条件提回本金”）：',
    // Tab 6
    payfiProfileTitle: '💳 域名专属收款主页生成器（把您的 .ltc / .lite 域名变成收银台）',
    payfiProfileDesc: '正品域名与纯数字持有人自动生成专属收款网址，不仅跨链换 U 享受三三折 VIP 费率，别人通过您的链接换币还能拿 30% 返佣！',
    genCardBtn: '生成收款卡',
    previewLiveCheckoutBtn: '👁️ 预览买家看到的独立收款网页',
    payfiSwapTitle: '🔄 隐私莱特币 ⇄ 干净美金稳定币 (USDC) 40 秒闪兑收银台',
    payfiSwapDesc: '解决“币安、欧易等交易所和商家拒收隐私莱特币”的卡脖子难题：买家付隐私币或普通 LTC，自动比价换成干净的 USDC 到账！',
    lblPayFrom: '买家拿什么付：',
    lblSettleTo: '收款方想收什么干净币：',
    lblPayAmt: '付款数量 (LTC)：',
    quoteBtn: '全网三通道实时比价',
    bestRouteTag: '到手最多推荐',
    // Tab 7
    perpsTitle: '📈 数字白银 + 实物阴极铜 + 莱特币涨跌合约交易台（点击品种卡片切换行情图）',
    perpsDesc: '紧抓 2027 莱特币减半大行情与基金会“实物铜代币 CuTT”热点：左图实时标出您的绿色开仓线与红色强平警戒线，风险收益一目了然！',
    perpSimTitle: '多空开单与爆仓强平线测算面板',
    lblMarket: '交易品种：',
    lblSide: '开单方向：',
    sideLong: '🟢 看涨做多 (涨了赚钱)',
    sideShort: '🔴 看跌套保 (跌了赚钱/矿工锁价)',
    lblMargin: '投入本金 (LTC)：',
    lblLev: '放大倍数：',
    calcPerpBtn: '刷新图表警戒线与盈亏',
    // Tab 8: Growth & Open API
    growthWhaleTitle: '📢 获客引擎一：推特（X）全自动“巨鲸与隐私池实时播报台”（点一下直接复制发帖）',
    growthWhaleDesc: '把链上每笔大户异动自动变成带 Litepolis 官网链接的精美快讯，天天免费吸引全球炒莱特币的精准粉丝：',
    copyTweetBtn: '复制这条播报推文',
    growthRefTitle: '🤝 获客引擎二：.ltc / .lite 域名持有人拉新分润计算器',
    growthRefDesc: '让手握几万个域名的老玩家自发把收款链接挂上推特帮咱们拉新——算出他每月能分到多少美金奖励：',
    lblRefHandle: '推广人持有的域名：',
    lblRefVol: '每月带来换汇/交易流水 (美金)：',
    calcRefBtn: '测算推广分红',
    growthSdkTitle: '🛡️ 获客引擎三：免费送给第三方钱包接入的“防误烧安全护盾”导流组件',
    devTitle: '⚡ 开发者开放数据接口实时调试台（全部 27 个只读与免托管接口一键实测）'
  },
  en: {
    langToggle: '中文',
    verPill: 'V3.5 Metropolis · LTC-20 #1 Hub',
    walletBtn: '🔗 Connect Wallet / Multi-Scan',
    walletConnected: n => `🟢 Connected (${n} Addrs)`,
    tagline: 'Open LTC-20 Explorer · Trapped LTC Reclaimer · Anti-Fraud Atomic Market · LitVM L2 Instant Pools · PayFi',
    readonly: '● Zero Key Exposure · Non-Custodial',
    flywheel: [
      ['Step 1: Open Consensus Ledger', 'Reconcile LTC-20 balances & reclaim trapped LTC', 'inspect-og'],
      ['Step 2: Anti-Fraud Market', '100% scam/duplicate blocking + atomic PSBT swaps', 'goto-ltc20-tab'],
      ['Step 3: LitVM L2 Liquidity', '2s fractional L2 swaps + 5%–12% yLTC vaults', 'goto-earn']
    ],
    heroTitle: 'Verify True LTC-20 Balances · Reclaim Trapped LTC · Trade Safely & Swap Instantly on L2',
    heroDesc: 'Search any LTC-20 ticker ($LITE), single/multi addresses, .ltc/.lite domain (888.ltc), pure number (12345), or #height',
    placeholder: 'Search LTC-20 ticker ($LITE), Litecoin address(es), domain (888.ltc), number (12345), or #height...',
    searchBtn: 'Free Wallet Scan',
    trySample: 'One-Click Live Demos:',
    chipLite: '🔥 $LITE · Open Ledger & Market',
    chipOg: '✨ 888.ltc · Reclaim Old-Wallet LTC',
    chipBundle: '📂 Scan 3-Address Wallet Bundle',
    chipCheckout: '💳 Preview 888.ltc Live Checkout Page',
    chipNum: '🔢 12345 · Number Club Lookup',
    chipB28: '📦 #28 · Tip Block Ledger',
    tab1: '2. Ledger & Whales',
    tab2: '3. MWEB & CEX Alert',
    tab3: '4. 2027 Halving & RWA',
    tab4: '🔥 1. LTC-20 Explorer & Market',
    tab5: '5. yLTC Yield Vaults',
    tab6: '6. Domain PayFi & USDC',
    tab7: '7. Silver & Copper Perps',
    tab8: '8. Viral Growth & API',
    footerMain: 'Litepolis (litepolis.com) · Full-Suite Litecoin Financial Metropolis — PoW Ledger + MWEB Risk Shield + Dust Reclaimer + PayFi + yLTC + Perps',
    footerSub: 'Security Guarantee: Strictly non-custodial. Never asks for seed phrases or private keys; all transactions sign locally in your own wallet.',
    kHeight: 'Verified Tip Height',
    kHeightSub: n => `${n} verified on-chain txs`,
    kMweb: 'MWEB Shielded Pool',
    kMwebSub: () => 'Anti-Exploit Shield Active · 100% Verified',
    kHalving: '2027 Halving Countdown',
    kHalvingVal: d => `${d} Days`,
    kHalvingSub: b => `${b.toLocaleString()} blocks to #3,360,000`,
    kInflation: 'Subsidy & Inflation Drop',
    kInflationSub: (a, b) => `Annual issuance ${a}% → ${b}%`,
    kArtifacts: 'Canonical On-Chain Assets',
    kArtifactsSub: (t, d, n) => `${t} Tokens · ${d} Domains · ${n} Numbers`,
    bundleTitle: n => `📂 Multi-Path Wallet Bundle (${n} Derived Addresses Combined)`,
    bundleHint: 'Combines ltc1p / ltc1q / M / L paths under one seed so no domains, numbers, or trapped LTC are ever missed:',
    closeBtn: 'Close',
    thAddrTag: 'Entry / Address',
    thTotalLtc: 'Total LTC',
    thPlainLtc: 'Clean Spendable',
    thProtCnt: 'Burn-Locked Assets',
    thDustLtc: 'Reclaimable LTC',
    thAction: 'Action',
    inspectOneBtn: 'Open & Reclaim',
    addrReport: 'Wallet Health Check & Burn-Shield Report',
    ogBadge: 'Early OG Wallet',
    totalBal: (ltc, cnt) => `Total: ${ltc} LTC (${cnt} Live UTXOs)`,
    resolvedSns: (dom, addr, dups) => `Canonical #1 Domain: ${dom} → ${addr} (Blocked duplicates: ${dups})`,
    resolvedNum: (num, club, addr, dups) => `Canonical #1 Number: #${num} (${club}) → ${addr} (Blocked duplicates: ${dups})`,
    safeLtc: '1. Clean Spendable LTC (100% Safe)',
    safeLtcSub: n => `${n} plain UTXOs (zero inscriptions attached)`,
    safeSendOpenBtn: 'Safe Send',
    goEarnBtn: '💰 Earn yLTC Yield',
    lockedLtc: '2. Protected Valuable Domains & Numbers',
    lockedLtcSub: n => `${n} valuable assets locked against accidental burn`,
    lockedTag: 'Burn-Shield Locked',
    goPayfiBtn: dom => `💳 Preview ${dom} Pay`,
    reclaimLtc: '3. Reclaimable Trapped LTC in Dead Inscriptions',
    reclaimLtcSub: n => `${n} duplicate / spent-mint UTXOs ready to sweep`,
    reclaimOpenBtn: '⚡ Reclaim Trapped LTC',
    sharePosterBtn: '🎉 Share Recovery Card',
    noDustTag: 'No trapped dust LTC',
    lblLtc20: 'LTC-20 Balances:',
    lblDomains: 'Canonical Domains:',
    lblNumbers: 'Canonical Numbers:',
    noneText: 'None',
    thOutpoint: 'UTXO Outpoint',
    thValue: 'Value',
    thSafety: 'Burn-Shield Status',
    thAttached: 'Attached Asset',
    safetyLabels: {
      PLAIN_SPENDABLE: 'CLEAN SPENDABLE',
      PROTECTED_ASSET: 'PROTECTED ASSET',
      RECLAIMABLE_DUST: 'RECLAIMABLE LTC'
    },
    psbtReclaimTitle: '⚡ Non-Custodial Trapped LTC Reclaimer (BIP-174 Unsigned PSBT)',
    psbtReclaimNote: 'Isolates all 16 valuable domains/numbers (0 touched) and merges 10 dead UTXOs back into your own wallet.',
    psbtSendTitle: '🛡️ Burn-Protected Safe Send Builder',
    psbtSendNote: 'Spends strictly clean UTXOs. Supports sending directly to .ltc / .lite domains.',
    lblFeerate: 'Miner Fee:',
    lblRecip: 'Recipient Domain or Address:',
    lblAmount: 'Amount (LTC):',
    genPsbtBtn: 'Generate Unsigned PSBT',
    signInWalletBtn: '🖊️ Sign Locally in Wallet Extension',
    walletSignTip: 'No browser wallet extension detected (Litescribe / OKX). Click Copy to sign offline in your desktop/mobile wallet.',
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
    whaleAlerts: 'Whale Transfers & MWEB Flow Radar (≥ 1,000 LTC)',
    thAlertType: 'Flow Type',
    thVolume: 'Volume',
    thDest: 'Destination / Pool',
    thTxid: 'Inspect',
    alertMap: {
      WHALE_TRANSFER: 'L1 Whale Transfer',
      MWEB_SHIELD_PEGIN: 'MWEB Shield Peg-In',
      MWEB_UNSHIELD_PEGOUT: 'MWEB Unshield Peg-Out'
    },
    mainnetArchiveTitle: 'Verified 2023 Real Litecoin Mainnet Landmark Blocks (100% PoW + MWEB Verified)',
    mainnetArchiveNote: 'Directly decoded from authentic 2023 Litecoin mainnet raw blocks:',
    arCardTitle: 'Mainnet Block',
    arVerified: '100% Verified',
    shieldTitle: '🛡️ Exchange & Bridge Real-Time MWEB Anti-Exploit Risk Shield',
    shieldDesc: 'Independently verifies HogEx + BLAKE3 supply conservation and alerts exchanges on abnormal peg-out spikes.',
    shStatus: 'Network Risk Rating',
    shConf: 'Recommended CEX Confirmations',
    shConfVal: n => `${n} Block Confirmations`,
    shIntegrity: 'BLAKE3 Ledger Pass Rate',
    shAlertsTitle: 'Flagged Large Peg-Out Alerts',
    mwebTitle: 'MWEB Privacy Pool Supply & Per-Block Net Flow',
    mwebChart1: 'Total Shielded Pool Trajectory (LTC)',
    mwebChart2: 'Per-Block Net Flow (Green = Shielding / Amber = Unshielding)',
    halvingTitle: h => `2027 Halving #4 Countdown (Target Block #${h.toLocaleString()})`,
    epochDone: p => `${p}% Epoch Complete`,
    halvingSummary: (utc, d1, d2, circ, pct) =>
      `Estimated UTC: ${utc} · Daily issuance drops from ${d1} to ${d2} LTC · Mined: ${circ} LTC (${pct}% of 84M max)`,
    simLabel: 'Simulate Future Block Height:',
    simBtn: 'Simulate',
    simReset: 'Reset',
    thEpoch: 'Epoch',
    thRange: 'Block Range',
    thYear: 'Year',
    thSubsidy: 'Block Subsidy',
    etfTitle: 'Wall Street Spot ETFs, Corporate Treasuries & Physical Copper RWA (CuTT)',
    etfNote: 'Tracking NASDAQ LTCC Spot ETF, Lite Strategy (~930k LTC), Canton Network cLTC, and Toto Finance Physical Copper (CuTT):',
    thCategory: 'Category',
    thEntity: 'Fund / Entity',
    thHighlight: 'Key Scale & Milestone',
    thStatus: 'Status',
    checkerTitle: '🔍 Instant First-is-First Domain (.ltc / .lite / .lits) & Number (1D–6D) Checker',
    checkerDesc: 'Verify whether a domain or number is still available to mint or inspect its canonical #1 owner:',
    checkerPlaceholder: 'Enter domain (888.ltc / 777.ltc) or 1–6 digit number (12345 / 999999)...',
    checkerBtn: 'Check Availability',
    chkAvail: 'AVAILABLE · Unregistered on-chain',
    chkTaken: 'REGISTERED · Canonical #1 Claimed (Duplicates blocked)',
    chkOwner: 'Canonical Owner',
    chkMeta: (serial, h, dups) => `Serial #${serial} · Block #${h} · Blocked Invalid Duplicates: ${dups}`,
    premiumBadge: 'Premium',
    l2Title: 'LitVM Smart-Contract Layer-2 & Ecosystem Wallets',
    snsTitle: 'Canonical Domains (Click Right to Preview Checkout)',
    numTitle: 'Canonical Pure-Number Clubs',
    earnTitle: '💰 yLTC Non-Custodial Yield Vaults (Click Any Card to Select Vault)',
    earnDesc: 'Earn sustainable yield on idle LTC via LitVM lending, corporate covered-call overlays, and Silver/Copper LP fees:',
    viewSolBtn: 'View Smart Contract (.sol)',
    earnSimTitle: 'Compounding Yield & Principal Projection',
    lblPickVault: 'Selected Vault:',
    lblDepAmt: 'Deposit Amount (LTC):',
    lblDays: 'Duration:',
    calcEarnBtn: 'Calculate Returns',
    earnResultTitle: (ltc, usd, endLtc) => `Net Yield Earned: +${ltc} LTC (~$${usd} USD) · Total Redeemable: ${endLtc} LTC`,
    earnCalldataHint: 'ERC-4626 deposit(uint256,address) calldata for YLTCVault.sol (unconditional withdrawal guaranteed):',
    payfiProfileTitle: '💳 .ltc / .lite Domain Checkout Card & Referral Hub',
    payfiProfileDesc: 'Canonical domain owners get a branded checkout page, 67% VIP fee discount, and 30% referral fee share!',
    genCardBtn: 'Load Card',
    previewLiveCheckoutBtn: '👁️ Preview Customer Checkout Page',
    payfiSwapTitle: '🔄 40-Second MWEB Privacy LTC ⇄ Clean Merchant USDC Router',
    payfiSwapDesc: 'Bypasses CEX MWEB deposit blocks: payer sends MWEB/L1 LTC; merchant receives clean USDC on Base/Arb/Tron.',
    lblPayFrom: 'Payer Pays With:',
    lblSettleTo: 'Merchant Receives:',
    lblPayAmt: 'Amount (LTC):',
    quoteBtn: 'Compare 3 Live Routes',
    bestRouteTag: 'Best Net Output',
    perpsTitle: '📈 Digital Silver, Physical Copper (CuTT) & LTC Trading Desk (Click Market Card to Switch)',
    perpsDesc: 'Live chart plots your Green Entry Line vs Red Liquidation Line dynamically as you adjust leverage:',
    perpSimTitle: 'Isolated-Margin Order & Liquidation Calculator',
    lblMarket: 'Market:',
    lblSide: 'Side:',
    sideLong: '🟢 Long (Profit on Rise)',
    sideShort: '🔴 Short (Hedge Drop)',
    lblMargin: 'Margin (zkLTC):',
    lblLev: 'Leverage:',
    calcPerpBtn: 'Update Chart & Liquidation',
    growthWhaleTitle: '📢 Growth Engine 1: Automated X/Twitter Whale & MWEB Broadcast Studio',
    growthWhaleDesc: 'Turns live on-chain whale moves into ready-to-post X alerts linking back to litepolis.com:',
    copyTweetBtn: 'Copy X Broadcast Post',
    growthRefTitle: '🤝 Growth Engine 2: .ltc / .lite Domain Owner Referral Commission Calculator',
    growthRefDesc: 'Domain owners share their checkout/yield link and earn up to 30% of platform fees passively:',
    lblRefHandle: 'Promoter Domain:',
    lblRefVol: 'Monthly Referred Volume (USD):',
    calcRefBtn: 'Calculate Rebate',
    growthSdkTitle: '🛡️ Growth Engine 3: Free Partner Wallet Burn-Shield Embed Widget',
    devTitle: '⚡ Open API Live Playground (All 27 Read-Only & Non-Custodial Endpoints)'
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
  ltc20Market: null,
  ltc20Board: null,
  ltc20Orderbook: null,
  ltc20SelectedTick: 'lite',
  ltc20BoardFilter: 'all',
  ltc20BoardSearch: '',
  ltc20SubSection: 'all',       // 'all' | 'explorer' | 'market' | 'inscribe' | 'names'
  ltc20BuyLayout: 'poker',      // 'poker' (Litescribe 4-col cards) | 'chikun' (60/40 split tiered) | 'l2pool'
  ltc20DetailTab: 'activity',   // 'activity' | 'holders' | 'txs' | 'info'
  ltc20SweepCount: 0,
  ltc20Pools: null,
  ltc20SwapQuote: null,
  ltc20Vip: null,
  preflightResult: null,
  preflightError: '',
  verifyListingResult: null,
  marketBuyPsbt: null,
  marketBuyError: '',
  marketBuyerHandle: 'whale.ltc',
  earnVaults: null,
  earnSim: null,
  payfiProfile: null,
  payfiQuote: null,
  perpMarkets: null,
  perpSim: null,
  growthHub: null,
  refSim: null,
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

function buildQrSvg(bits) {
  const cells = [];
  const arr = bits && bits.length >= 81 ? bits : Array(81).fill(1);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const corner = (r < 3 && c < 3) || (r < 3 && c >= 6) || (r >= 6 && c < 3);
      const on = corner || arr[r * 9 + c] === 1;
      if (on) {
        cells.push(`<rect x="${10 + c * 10}" y="${10 + r * 10}" width="8.5" height="8.5" rx="1.5" fill="${corner ? '#38bdf8' : '#f0f5ff'}"/>`);
      }
    }
  }
  return `<svg viewBox="0 0 110 110" style="width:118px;height:118px;background:#050914;border:1px solid #2b4478;border-radius:12px;">${cells.join('')}</svg>`;
}

function renderFlywheel() {
  const t = I18N[lang];
  document.getElementById('flywheelStrip').innerHTML = t.flywheel.map(([title, sub, act], idx) => `
    <div class="fw-step" data-action="${esc(act)}">
      <div class="fw-num">0${idx + 1}</div>
      <div>
        <div class="fw-title">${esc(title)}</div>
        <div class="fw-sub">${esc(sub)}</div>
      </div>
    </div>
  `).join('');
}

function applyStaticLabels() {
  const t = I18N[lang];
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.getElementById('langBtn').textContent = t.langToggle;
  document.getElementById('t-verpill').textContent = t.verPill;
  document.getElementById('walletBtn').textContent = state.walletConnectedCount > 0
    ? t.walletConnected(state.walletConnectedCount) : t.walletBtn;
  document.getElementById('t-tagline').textContent = t.tagline;
  document.getElementById('t-readonly').textContent = t.readonly;
  document.getElementById('t-herotitle').textContent = t.heroTitle;
  document.getElementById('t-herodesc').textContent = t.heroDesc;
  document.getElementById('searchInput').placeholder = t.placeholder;
  document.getElementById('searchBtn').textContent = t.searchBtn;
  document.getElementById('t-try').textContent = t.trySample;
  const chipLiteEl = document.getElementById('chip-lite');
  if (chipLiteEl) chipLiteEl.textContent = t.chipLite;
  document.getElementById('chip-og').textContent = t.chipOg;
  document.getElementById('chip-bundle').textContent = t.chipBundle;
  document.getElementById('chip-checkout').textContent = t.chipCheckout;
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
      <div class="v">${blk ? `<button class="link-btn" style="font-size:23px;font-weight:900;" data-action="open-block" data-block="${esc(blk)}" type="button">${esc(v)}</button>` : esc(v)}</div>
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
      <div class="sbox lock"><div class="muted" style="font-size:12px;">${esc(t.thProtCnt)}</div><div class="sbox-val" style="color:#38bdf8;">${esc(s.domains_total)} Domains · ${esc(s.numbers_total)} Numbers</div><div class="muted" style="font-size:12px;">${esc(s.protected_utxo_count)} Locked Assets</div></div>
      <div class="sbox dust"><div class="muted" style="font-size:12px;">${esc(t.thDustLtc)}</div><div class="sbox-val" style="color:#f59e0b;">${esc(s.reclaimable_dust_ltc)} LTC</div><div class="muted" style="font-size:12px;">${esc(s.reclaimable_utxo_count)} Dead UTXOs Ready to Reclaim</div></div>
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
        <span class="mono muted">BIP-174 Unsigned PSBT (Base64)</span>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="emerald-btn" data-action="wallet-sign-psbt" data-psbthex="${esc(r.psbt_hex)}" type="button">${esc(t.signInWalletBtn)}</button>
          <button class="amber-btn" data-action="open-recovery-poster" data-query="${esc(addr)}" type="button">${esc(t.sharePosterBtn)}</button>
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
          <button class="ghost-btn" data-action="open-recovery-poster" data-query="${esc(addr)}" type="button">${esc(t.sharePosterBtn)}</button>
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
    `<button class="chip" style="margin:2px 6px 2px 0;padding:3px 10px;" data-action="open-ltc20-token" data-tick="${esc(b.ticker)}" type="button">🪙 $${esc(b.ticker.toUpperCase())}: ${esc(b.available)} 可用 / ${esc(b.transferable)} 待转卡</button>`
  ).join('') || `<span class="muted">${esc(t.noneText)}</span>`;

  const domList = d.artifacts.canonical_domains.map(x =>
    `<button class="chip" style="margin:2px 6px 2px 0;padding:3px 10px;" data-action="preview-checkout" data-handle="${esc(x.domain)}" type="button">💳 ${esc(x.domain)} (#${esc(x.serial)})</button>`
  ).join('') || `<span class="muted">${esc(t.noneText)}</span>`;

  const numList = d.artifacts.canonical_numbers.map(x =>
    `<span class="badge b-warn" style="margin:2px 6px 2px 0;">#${esc(x.number)} (${esc(x.pattern)})</span>`
  ).join('') || `<span class="muted">${esc(t.noneText)}</span>`;

  const utxoRows = d.utxos.slice(0, 12).map(u => {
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
          ${firstDom ? `<button class="ghost-btn" style="padding:5px 10px;font-size:12px;" data-action="preview-checkout" data-handle="${esc(firstDom)}" type="button">${esc(t.goPayfiBtn(firstDom))}</button>` : ''}
        </div>
      </div>
      <div class="sbox dust">
        <div>
          <div class="muted" style="font-size:12px;">${esc(t.reclaimLtc)}</div>
          <div class="sbox-val" style="color:#f59e0b;">${esc(n.reclaimable_dust_ltc)} LTC</div>
          <div class="muted" style="font-size:12px;">${esc(t.reclaimLtcSub(n.reclaimable_utxo_count))}</div>
        </div>
        ${n.reclaimable_utxo_count > 0
          ? `<div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="amber-btn" data-action="open-psbt-reclaim" type="button">${esc(t.reclaimOpenBtn)}</button>
              <button class="ghost-btn" style="padding:6px 10px;font-size:12px;" data-action="open-recovery-poster" data-query="${esc(d.address)}" type="button">${esc(t.sharePosterBtn)}</button>
            </div>`
          : `<div><span class="muted" style="font-size:12px;">${esc(t.noDustTag)}</span></div>`}
      </div>
    </div>

    ${renderPsbtStudio()}

    <div style="margin:12px 0;font-size:13px;line-height:2;">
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
      <td><button class="link-btn mono" data-action="open-tx" data-txid="${esc(w.txid)}" type="button">${esc(w.txid.slice(0, 8))}...</button></td>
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
        <div><div class="mono muted" style="margin-bottom:4px;">Exchange Webhook Feed JSON:</div><pre class="code-box" style="margin:0;">${esc(JSON.stringify(sh.webhook_sample, null, 2))}</pre></div>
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

function buildLtc20PriceSvg(seriesLits) {
  const pts = (seriesLits && seriesLits.length >= 2) ? seriesLits : [9000, 10000];
  const w = 520, h = 140, padX = 14, padY = 18;
  const lo = Math.min(...pts), hi = Math.max(...pts);
  const span = Math.max(1, hi - lo);
  const coords = pts.map((v, i) => {
    const x = padX + (i / (pts.length - 1)) * (w - padX * 2);
    const y = h - padY - ((v - lo) / span) * (h - padY * 2);
    return [x, y];
  });
  const poly = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${coords[0][0].toFixed(1)},${h - 8} ${poly} ${coords[coords.length - 1][0].toFixed(1)},${h - 8}`;
  const last = coords[coords.length - 1];
  return `
    <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:135px;display:block;">
      <defs>
        <linearGradient id="ltc20AreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      <polygon points="${area}" fill="url(#ltc20AreaGrad)"/>
      <polyline points="${poly}" fill="none" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="4.5" fill="#34d399" stroke="#050912" stroke-width="1.5"/>
    </svg>
  `;
}

function renderTokenAnalyticsSubpane(ob, isZh) {
  const tk = ob.token;
  const dtab = state.ltc20DetailTab || 'activity';
  const tabsHtml = `
    <div class="subnav-group" style="margin-bottom:12px;">
      <button class="sub-pill ${dtab === 'activity' ? 'active' : ''}" data-action="ltc20-dtab" data-dtab="activity" type="button">${isZh ? '📈 价格走势与在售挂单' : '📈 Activity & Chart'}</button>
      <button class="sub-pill ${dtab === 'holders' ? 'active' : ''}" data-action="ltc20-dtab" data-dtab="holders" type="button">${isZh ? `🏆 持币大户榜 (${tk.holders_count})` : `🏆 Holders (${tk.holders_count})`}</button>
      <button class="sub-pill ${dtab === 'txs' ? 'active' : ''}" data-action="ltc20-dtab" data-dtab="txs" type="button">${isZh ? '🔄 链上铭文流水' : '🔄 Transactions'}</button>
      <button class="sub-pill ${dtab === 'info' ? 'active' : ''}" data-action="ltc20-dtab" data-dtab="info" type="button">${isZh ? '📜 铭文参数与三规则验钞' : '📜 Info & 3-Rule Audit'}</button>
    </div>
  `;

  if (dtab === 'holders') {
    const hRows = tk.holders.map(h => `<tr>
      <td><strong>#${esc(h.rank)}</strong></td>
      <td>
        <button class="link-btn mono" data-action="inspect" data-query="${esc(h.domain || h.owner)}" type="button">
          ${esc(h.domain ? `${h.domain} (${shortHash(h.owner, 6)})` : shortHash(h.owner, 10))}
        </button>
      </td>
      <td class="mono">${esc(Number(h.available).toLocaleString())}</td>
      <td class="mono" style="color:#fbbf24;">${esc(Number(h.transferable).toLocaleString())}</td>
      <td><strong style="color:#34d399;">${esc(Number(h.total).toLocaleString())}</strong> <span class="muted">(${esc(h.share_of_minted_pct)}%)</span></td>
    </tr>`).join('');
    return `${tabsHtml}<div class="table-wrap"><table><thead><tr><th>#</th><th>${isZh ? '持币地址 / 域名' : 'Address'}</th><th>${isZh ? '可用余额' : 'Available'}</th><th>${isZh ? '已打包待售卡' : 'In Cards'}</th><th>${isZh ? '总持仓 (占比)' : 'Balance (%)'}</th></tr></thead><tbody>${hRows}</tbody></table></div>`;
  }

  if (dtab === 'txs') {
    const evRows = tk.events.map(ev => `<tr>
      <td>#${esc(ev.height)}</td>
      <td><span class="badge ${ev.action === 'deploy' ? 'b-purple' : (ev.action === 'mint' ? 'b-info' : 'b-ok')}">${esc(ev.action.toUpperCase())}</span></td>
      <td><strong>${esc(ev.amount || '-')}</strong></td>
      <td class="mono">${esc(shortHash(ev.actor || '-', 8))}</td>
      <td class="mono"><button class="link-btn mono" data-action="open-tx" data-txid="${esc(ev.txid)}" type="button">${esc(shortHash(ev.txid, 8))}</button></td>
    </tr>`).join('');
    return `${tabsHtml}<div class="table-wrap"><table><thead><tr><th>${isZh ? '区块' : 'Block'}</th><th>${isZh ? '动作' : 'Action'}</th><th>${isZh ? '数量' : 'Amount'}</th><th>${isZh ? '发起地址' : 'From'}</th><th>${isZh ? '交易哈希' : 'TXID'}</th></tr></thead><tbody>${evRows}</tbody></table></div>`;
  }

  if (dtab === 'info') {
    return `
      ${tabsHtml}
      <div class="archive-card">
        <div class="kv-row"><span class="muted">${isZh ? '代币代号 (Ticker)' : 'Ticker'}</span><strong>${esc(ob.display_ticker)}</strong></div>
        <div class="kv-row"><span class="muted">${isZh ? '首发部署铭文 ID' : 'Deploy Inscription ID'}</span><span class="mono">${esc(shortHash(tk.deploy_inscription_id, 18))}</span></div>
        <div class="kv-row"><span class="muted">${isZh ? '部署区块 / 时间' : 'Deploy Block / Time'}</span><span>#${esc(tk.deploy_height)} (${esc(ob.deployed_utc)} UTC)</span></div>
        <div class="kv-row"><span class="muted">${isZh ? '总发行上限 (Supply)' : 'Max Supply'}</span><strong>${esc(Number(tk.maximum).toLocaleString())}</strong></div>
        <div class="kv-row"><span class="muted">${isZh ? '当前已核验铸造 (Minted)' : 'Supply Minted'}</span><strong style="color:#34d399;">${esc(Number(tk.minted).toLocaleString())} (${esc(tk.mint_progress_pct)}%)</strong></div>
        <div class="kv-row"><span class="muted">${isZh ? '单张限打额度 (Limit per Mint)' : 'Limit per Mint'}</span><span>${esc(Number(tk.mint_limit).toLocaleString())}</span></div>
        <div class="kv-row"><span class="muted">${isZh ? '小数精度 (Decimals)' : 'Decimals'}</span><span>${esc(tk.decimals)}</span></div>
        <div class="kv-row"><span class="muted">${isZh ? '开源三规则对账验钞结论' : '3-Ruleset Open Consensus'}</span><span class="badge b-ok">${esc(isZh ? tk.consensus_audit.verdict_zh : tk.consensus_audit.verdict_en)}</span></div>
      </div>
    `;
  }

  // Default: 'activity' (Price Action Chart + Recent Orderbook Activity Table)
  const actRows = ob.cards.map(c => `<tr>
    <td class="mono">#${esc(c.serial)}</td>
    <td><span class="badge b-ok">${isZh ? '在售真卡' : 'LISTED'}</span></td>
    <td><strong>${esc(Number(c.amount).toLocaleString())} ${esc(ob.display_ticker)}</strong></td>
    <td><span style="color:#38bdf8;">${esc(c.unit_lits.toLocaleString())} ${isZh ? '聪/枚' : 'lits'}</span> <span class="muted">($${esc(c.unit_usd)})</span></td>
    <td><strong style="color:#fbbf24;">Ł ${esc(c.ask_ltc)}</strong> <span class="muted">($${esc(c.ask_usd)})</span></td>
    <td class="mono">${esc(c.seller_domain || shortHash(c.seller, 7))}</td>
  </tr>`).join('');

  return `
    ${tabsHtml}
    <div class="chart-box">
      <div class="chart-caption">
        <span><strong>${esc(ob.display_ticker)}</strong> ${isZh ? '近期成交单价走势（单位：聪 / 枚，1 LTC = 1 亿聪）' : 'Unit Price Action (lits / token)'}</span>
        <span>Low: <strong>${esc(ob.stats.low_lits.toLocaleString())}</strong> · High: <strong>${esc(ob.stats.high_lits.toLocaleString())}</strong> · Last: <strong style="color:#34d399;">${esc(ob.stats.last_lits.toLocaleString())} lits</strong></span>
      </div>
      ${buildLtc20PriceSvg(ob.price_series_lits)}
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>${isZh ? '铭文号' : 'Inscription'}</th><th>${isZh ? '状态' : 'Event'}</th><th>${isZh ? '卡内币数' : 'Quantity'}</th><th>${isZh ? '折合单价' : 'Unit Price'}</th><th>${isZh ? '整包总价' : 'Total'}</th><th>${isZh ? '卖家' : 'Seller'}</th></tr></thead>
        <tbody>${actRows}</tbody>
      </table>
    </div>
  `;
}

function renderArtifacts() {
  if (!state.artifacts || !state.eco || !state.ltc20Board || !state.ltc20Orderbook) return;
  const t = I18N[lang];
  const isZh = lang === 'zh';
  const a = state.artifacts;
  const board = state.ltc20Board;
  const ob = state.ltc20Orderbook;
  const mkt = state.ltc20Market;
  const pools = state.ltc20Pools;
  const sq = state.ltc20SwapQuote;
  const vip = state.ltc20Vip;
  const sec = state.ltc20SubSection || 'all';
  const layout = state.ltc20BuyLayout || 'poker';

  // Top LTC-20 Pro Sub-Navigation Bar (like Litescribe/Chikun top bar)
  const subNavHtml = `
    <div class="ltc20-subnav">
      <div class="subnav-group">
        <button class="sub-pill ${sec === 'all' ? 'active' : ''}" data-action="ltc20-sec" data-sec="all" type="button">${isZh ? '🔥 浏览器大榜 + 买卡大厅' : '🔥 Explorer + Card Market'}</button>
        <button class="sub-pill ${sec === 'market' ? 'active' : ''}" data-action="ltc20-sec" data-sec="market" type="button">${isZh ? `🃏 专心买卡看盘 ($${ob.display_ticker})` : `🃏 Buy Cards ($${ob.display_ticker})`}</button>
        <button class="sub-pill ${sec === 'inscribe' ? 'active' : ''}" data-action="ltc20-sec" data-sec="inscribe" type="button">${isZh ? '✍️ 刻铭文 / 打包卖币上架' : '✍️ Inscribe & List Tokens'}</button>
        <button class="sub-pill ${sec === 'names' ? 'active' : ''}" data-action="ltc20-sec" data-sec="names" type="button">${isZh ? '🏷️ .ltc 域名 & 纯数字靓号集市' : '🏷️ .ltc Names & Numbers'}</button>
      </div>
      <div class="subnav-group">
        <span class="badge b-ok">${isZh ? `VIP 手续费仅 0.20%（老网站 Chikun 收 2.8%，立省 10 倍！）` : `0.20% VIP Fee (vs 2.8% on old markets)`}</span>
      </div>
    </div>
  `;

  // === PART A: Hybrid Chikun + Litescribe LTC-20 Explorer Leaderboard ===
  const fmode = state.ltc20BoardFilter || 'all';
  const qFilter = (state.ltc20BoardSearch || '').trim().toLowerCase();
  const filteredTokens = board.tokens.filter(tk => {
    if (fmode === 'in_progress' && tk.is_fully_minted) return false;
    if (fmode === 'completed' && !tk.is_fully_minted) return false;
    if (qFilter && !tk.ticker.toLowerCase().includes(qFilter)) return false;
    return true;
  });

  const explorerRows = filteredTokens.map(tk => {
    const isSel = tk.ticker === ob.ticker;
    return `
      <tr style="${isSel ? 'background:rgba(56,189,248,0.10);' : ''}">
        <td><strong>#${esc(tk.rank)}</strong></td>
        <td>
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="tok-avatar" style="background:${esc(tk.avatar_color)};">${esc(tk.avatar)}</span>
            <div>
              <button class="link-btn" style="font-size:15px;font-weight:900;" data-action="select-ltc20-market" data-tick="${esc(tk.ticker)}" type="button">${esc(tk.display_ticker)}</button>
              <div class="muted" style="font-size:11px;">${esc(tk.deployed_utc)}</div>
            </div>
          </div>
        </td>
        <td>
          <div class="mono" style="font-weight:800;color:#f8fafc;">Ł ${esc(tk.floor_ltc)}</div>
          <div class="muted" style="font-size:11px;">${esc(tk.floor_lits.toLocaleString())} ${isZh ? '聪' : 'lits'} · $${esc(tk.floor_usd)}</div>
        </td>
        <td><span class="badge ${tk.is_up ? 'b-ok' : 'b-warn'}">${esc(tk.change_24h)}</span></td>
        <td>
          <div class="mono">Ł ${esc(Number(tk.volume_ltc).toLocaleString())}</div>
          <div class="muted" style="font-size:11px;">$${esc(Number(tk.volume_usd).toLocaleString())}</div>
        </td>
        <td>
          <div class="mono">Ł ${esc(Number(tk.market_cap_ltc).toLocaleString())}</div>
          <div class="muted" style="font-size:11px;">$${esc(Number(tk.market_cap_usd).toLocaleString())}</div>
        </td>
        <td>
          <strong>${esc(tk.holders_count)}</strong>
          <div><span class="badge b-info" style="font-size:10px;padding:1px 6px;">${tk.strict_ascii_verified ? (isZh ? '✓三规则一致' : '✓3-Rule') : 'UTF-8'}</span></div>
        </td>
        <td>
          <div class="mint-prog-wrap" title="${esc(tk.minted)} / ${esc(tk.maximum)}">
            <div class="mint-prog-top">
              <span style="color:${tk.is_fully_minted ? '#34d399' : '#fbbf24'};">${esc(tk.mint_progress_pct)}%</span>
              <span class="muted" style="font-size:10px;">${tk.is_fully_minted ? (isZh ? '已打满' : '100%') : (isZh ? '可抢打!' : 'Minting')}</span>
            </div>
            <div class="mint-prog-track">
              <div class="mint-prog-fill ${tk.is_fully_minted ? '' : 'in-prog'}" style="width:${Math.max(6, tk.mint_progress_pct)}%;"></div>
            </div>
          </div>
        </td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="primary-btn" style="padding:6px 11px;font-size:12px;" data-action="select-ltc20-market" data-tick="${esc(tk.ticker)}" type="button">🃏 ${isZh ? `买卡 (${tk.live_cards_count})` : `Trade (${tk.live_cards_count})`}</button>
            ${!tk.is_fully_minted ? `<button class="emerald-btn" style="padding:6px 10px;font-size:12px;" data-action="jump-mint-tick" data-tick="${esc(tk.ticker)}" data-lim="${esc(tk.mint_limit)}" type="button">⚡ ${isZh ? '免费抢打' : 'Mint'}</button>` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');

  const explorerSectionHtml = `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:12px;">
        <div>
          <h3 style="margin:0;"><span>${isZh ? '📊 LTC-20 全币种铭文浏览器大榜（融合行情市值 + 绿色铸造进度条 + 三规则公开验钞）' : '📊 LTC-20 Token Explorer & Market Cap Leaderboard'}</span></h3>
          <div class="muted" style="font-size:12px;margin-top:3px;">
            ${isZh ? '点任意一行直达下方买卡交易大厅；点“还能免费抢打”专门筛选还没到 100% 的铭文去低成本抢注：' : 'Click any row to load its card-buying orderbook below, or filter In-Progress tokens still open to mint:'}
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <button class="sub-pill ${fmode === 'all' ? 'active' : ''}" data-action="ltc20-filter" data-filter="all" type="button">${isZh ? `全部 (${board.total_deployed_tokens})` : `All (${board.total_deployed_tokens})`}</button>
          <button class="sub-pill ${fmode === 'in_progress' ? 'active' : ''}" data-action="ltc20-filter" data-filter="in_progress" type="button">${isZh ? `🔥 还能免费抢打 (${board.in_progress_tokens})` : `🔥 In-Progress (${board.in_progress_tokens})`}</button>
          <button class="sub-pill ${fmode === 'completed' ? 'active' : ''}" data-action="ltc20-filter" data-filter="completed" type="button">${isZh ? `✅ 已 100% 打满 (${board.completed_tokens})` : `✅ Completed (${board.completed_tokens})`}</button>
          <input id="ltc20SearchTickInput" type="text" value="${esc(state.ltc20BoardSearch)}" placeholder="${isZh ? '搜代号 (lite / ords)...' : 'Filter ticker...'}" style="width:155px;padding:7px 11px;border-radius:9px;border:1px solid var(--border);background:var(--surface-2);color:#fff;font-size:12px;">
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>${isZh ? '铭文代号 / 发行时间' : 'Tick / Deployed'}</th>
              <th>${isZh ? '最低地板单价' : 'Floor Price'}</th>
              <th>24h %</th>
              <th>${isZh ? '累计成交额' : 'Total Volume'}</th>
              <th>${isZh ? '总市值' : 'Market Cap'}</th>
              <th>${isZh ? '持币人数' : 'Holders'}</th>
              <th>${isZh ? '铸造进度 (Progress)' : 'Mint Progress'}</th>
              <th>${isZh ? '交易 / 抢打' : 'Action'}</th>
            </tr>
          </thead>
          <tbody>${explorerRows}</tbody>
        </table>
      </div>
    </div>
  `;

  // === PART B: Litescribe Poker-Card Wall x Chikun Split-Screen Sweep Buying Terminal ===
  const buyerAddrPreview = state.marketBuyerHandle || 'whale.ltc';
  const maxSweep = ob.cards.length;
  const sweepN = Math.min(state.ltc20SweepCount || 0, maxSweep);
  const sweptSlice = ob.cards.slice(0, sweepN);
  const sweptTokensSum = sweptSlice.reduce((s, c) => s + Number(c.amount), 0);
  const sweptLtcSum = sweptSlice.reduce((s, c) => s + Number(c.ask_ltc), 0);
  const sweptUsdSum = sweptSlice.reduce((s, c) => s + Number(c.ask_usd), 0);

  let buyPsbtBannerHtml = '';
  if (state.marketBuyError) {
    buyPsbtBannerHtml = `<div class="error-msg" style="margin-bottom:14px;">${esc(state.marketBuyError)}</div>`;
  } else if (state.marketBuyPsbt) {
    const bp = state.marketBuyPsbt;
    const isSweep = bp.mode === 'NON_CUSTODIAL_BATCH_SWEEP_PSBT';
    const headline = isSweep
      ? (isZh
          ? `✅ 批量扫货免托管订单已生成：一次性打包扫走最便宜 ${bp.swept_cards_count} 张卡（共 ${Number(bp.total_tokens_bought).toLocaleString()} 枚 ${bp.display_ticker}），总计 ${bp.total_ask_ltc} LTC (~$${bp.total_ask_usd})`
          : `✅ Batch Sweep PSBT Ready: Swept ${bp.swept_cards_count} floor cards (${bp.total_tokens_bought} ${bp.display_ticker}) for ${bp.total_ask_ltc} LTC`)
      : (isZh
          ? `✅ 单卡免托管买单已生成：买下【${bp.asset.title}】整张真卡，仅需 ${bp.ask_price_ltc} LTC`
          : `✅ Atomic Card Buy PSBT Ready: [${bp.asset.title}] for ${bp.ask_price_ltc} LTC`);
    buyPsbtBannerHtml = `
      <div class="highlight-banner" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <strong style="color:#34d399;font-size:15px;">${esc(headline)}</strong>
          <span class="badge b-ok">${isZh ? `VIP 手续费 ${bp.platform_fee_pct}（比老市场省 90%+）` : `VIP Fee ${bp.platform_fee_pct}`}</span>
        </div>
        <div style="font-size:12px;margin-top:6px;color:#cbd5e1;">
          ${isZh
            ? `买家账号：${bp.buyer_vip_label_zh} · 仅动用 ${bp.buyer_clean_utxos_used} 笔干净莱特币零钱（买家自己名下 ${bp.buyer_protected_assets_locked} 个值钱铭文已上锁保护）· 找零 ${bp.buyer_change_ltc} LTC`
            : `Clean UTXOs spent: ${bp.buyer_clean_utxos_used} (${bp.buyer_protected_assets_locked} buyer inscriptions locked safe) · Change ${bp.buyer_change_ltc} LTC`}
        </div>
        <div class="mono muted" style="font-size:11px;margin-top:4px;">${esc(bp.litoshi_delivery_proof)} · unsigned_txid: ${esc(bp.unsigned_txid)}</div>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
          <button class="emerald-btn" data-action="copy-text" data-copy="${esc(bp.psbt_base64)}" type="button">${isZh ? '📋 复制免托管原子买单包 (BIP-174 PSBT)' : '📋 Copy Atomic Buy PSBT'}</button>
          <button class="ghost-btn" data-action="clear-buy-psbt" type="button">${isZh ? '收起订单框' : 'Dismiss'}</button>
        </div>
        <div class="code-box" style="margin-top:8px;">${esc(bp.psbt_base64)}</div>
      </div>
    `;
  }

  // 1) Litescribe-style 4-Column Poker-Card Grid
  const pokerCardsHtml = ob.cards.length ? `
    <div class="poker-grid">
      ${ob.cards.map((c, idx) => {
        const isSwept = idx < sweepN;
        return `
          <div class="poker-card ${isSwept ? 'swept' : ''}" data-cardidx="${idx}">
            <div>
              <div class="poker-head">
                <span><strong style="color:#cbd5e1;">${esc(c.display_ticker)}</strong> · <span style="color:#34d399;">🛡️${isZh ? '已验真' : 'Verified'}</span></span>
                <span class="mono">#${esc(c.serial)}</span>
              </div>
              <div style="margin-top:6px;min-height:20px;">
                ${c.is_floor ? `<span class="badge b-warn" style="font-size:10px;">🔥 ${isZh ? '全场最低地板单价' : 'BEST FLOOR ASK'}</span>` : ''}
                ${isSwept ? `<span class="badge b-ok" style="font-size:10px;margin-left:4px;">✓ ${isZh ? '已纳入扫货' : 'SWEPT'}</span>` : ''}
              </div>
              <div class="poker-qty-box">
                <div class="poker-qty">${esc(Number(c.amount).toLocaleString())}</div>
                <div class="poker-unit">${esc(c.unit_lits.toLocaleString())} ${isZh ? `聪 / ${c.ticker}` : `lits / ${c.ticker}`}</div>
                <div class="poker-unit-usd">$${esc(c.unit_usd)} / ${isZh ? '枚' : 'unit'}</div>
              </div>
            </div>
            <div>
              <div class="poker-divider"></div>
              <div class="poker-seller">
                <span>${isZh ? '卖家' : 'Seller'}</span>
                <span class="mono" style="color:#93c5fd;">${esc(c.seller_domain || shortHash(c.seller, 7))}</span>
              </div>
              <div class="poker-total-row">
                <span class="poker-total-ltc">Ł ${esc(c.ask_ltc)} LTC</span>
                <span class="poker-total-usd">$${esc(c.ask_usd)}</span>
              </div>
              <button class="poker-buy-btn"
                      data-action="buy-market-item"
                      data-outpoint="${esc(c.outpoint)}"
                      data-ask="${esc(c.ask_ltc)}"
                      data-recbuyer="${esc(c.buyer_suggestion)}"
                      type="button">${isZh ? 'Buy · 免托管买下这张卡' : 'Buy Inscription Card'}</button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  ` : `<div class="warn-banner">${isZh ? `当前 $${ob.display_ticker} 暂无一层挂单铭文卡，您可以去“刻铭文/打包卖币”挂出第一单，或切到“二层零碎秒买池”直接交易！` : 'No active L1 transfer cards listed for this ticker yet.'}</div>`;

  // 2) Chikun-style 60/40 Split-Screen Terminal (Left Chart/Tabs + Right Price-Tiered Cards)
  const chikunTiersHtml = ob.price_tiers.map(tier => `
    <div class="tier-group">
      <div class="tier-hdr">
        <span>Ł ${esc(tier.unit_ltc)} <span class="muted">(${esc(tier.unit_lits.toLocaleString())} ${isZh ? '聪/枚' : 'lits'})</span></span>
        <span>$${esc(tier.unit_usd)} / ${isZh ? '枚' : 'tok'}</span>
      </div>
      ${tier.cards.map(c => {
        const isSwept = c.card_index < sweepN;
        return `
          <div class="chikun-card-row ${isSwept ? 'swept' : ''}" data-cardidx="${c.card_index}">
            <div>
              <div class="chikun-amt">${esc(Number(c.amount).toLocaleString())}</div>
              <div class="mono muted" style="font-size:10px;">#${esc(c.serial)} · ${esc(c.seller_domain || shortHash(c.seller, 6))}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-weight:900;color:#fbbf24;font-size:14px;">Ł ${esc(c.ask_ltc)}</div>
              <div class="muted" style="font-size:11px;">$${esc(c.ask_usd)}</div>
            </div>
            <button class="primary-btn" style="padding:7px 14px;font-size:12px;"
                    data-action="buy-market-item"
                    data-outpoint="${esc(c.outpoint)}"
                    data-ask="${esc(c.ask_ltc)}"
                    data-recbuyer="${esc(c.buyer_suggestion)}"
                    type="button">Buy</button>
          </div>
        `;
      }).join('')}
    </div>
  `).join('') || `<div class="muted">${isZh ? '暂无在售卡片' : 'No listed cards'}</div>`;

  // 3) LitVM L2 Fractional 2-Second Swap Pool View
  const poolCards = (pools ? pools.pools : []).map(p => `
    <div class="selectable-card ${sq && sq.ticker === p.ticker ? 'selected-emerald' : ''}" data-action="pick-l2-pool" data-tick="${esc(p.ticker)}">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <strong style="font-size:15px;">${esc(p.pair)}</strong>
        <span class="badge b-ok">${esc(p.lp_apr_pct)}% APR</span>
      </div>
      <div class="muted" style="font-size:12px;margin-bottom:8px;">${esc(isZh ? p.badge_zh : p.badge_en)}</div>
      <div class="kv-row"><span class="muted">${isZh ? '实时单价' : 'Spot Price'}</span><span><strong>${esc(p.spot_price_zkltc)} LTC</strong> (~$${esc(p.spot_price_usd)})</span></div>
      <div class="kv-row"><span class="muted">${isZh ? '池子总资金' : 'Pool TVL'}</span><span>$${esc(Number(p.tvl_usd).toLocaleString())}</span></div>
    </div>
  `).join('');

  const l2PoolViewHtml = `
    <div class="highlight-banner">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <strong style="color:#34d399;">🌊 ${isZh ? '独家杀手锏：嫌一层整张卡太贵或拆不开？在二层活水池想买 10 块钱就买 10 块钱，2 秒实时成交！' : 'Exclusive LitVM L2 Fractional Pool: Buy or sell any exact fractional amount in 2 seconds!'}</strong>
        <button class="ghost-btn" data-action="view-contract" data-contract="LTC20LitVMPool.sol" type="button">${isZh ? '查看活水池智能合约 (.sol)' : 'View Pool Contract'}</button>
      </div>
    </div>
    <div class="three-col" style="margin-bottom:14px;">${poolCards}</div>
    ${sq ? `
      <div class="two-col">
        <div class="archive-card" style="border-color:#10b981;">
          <div style="font-weight:800;font-size:15px;margin-bottom:10px;color:#34d399;">⚡ ${isZh ? '2 秒零碎买卖计算台' : '2-Second Fractional Swap'}</div>
          <div class="form-grid">
            <div class="field-box"><label>${isZh ? '选择币种池：' : 'Pool:'}</label>
              <select id="l2TickSelect">
                <option value="lite" ${sq.ticker === 'lite' ? 'selected' : ''}>$LITE (wLITE / zkLTC)</option>
                <option value="chik" ${sq.ticker === 'chik' ? 'selected' : ''}>$CHIK (wCHIK / zkLTC)</option>
                <option value="lits" ${sq.ticker === 'lits' ? 'selected' : ''}>$LITS (wLITS / zkLTC)</option>
              </select>
            </div>
            <div class="field-box"><label>${isZh ? '方向：' : 'Side:'}</label>
              <select id="l2SideSelect">
                <option value="BUY" ${sq.side === 'BUY' ? 'selected' : ''}>${isZh ? '🟢 花 LTC 零碎买币' : '🟢 Buy Token'}</option>
                <option value="SELL" ${sq.side === 'SELL' ? 'selected' : ''}>${isZh ? '🔴 卖零碎币换回 LTC' : '🔴 Sell Token'}</option>
              </select>
            </div>
            <div class="field-box"><label>${isZh ? '数量（买填LTC / 卖填币数）：' : 'Amount:'}</label>
              <input id="l2AmtInput" type="text" value="${esc(sq.side === 'BUY' ? '0.5' : '5000')}">
            </div>
          </div>
          <button class="emerald-btn" data-action="run-l2-swap" type="button">${isZh ? '立即测算 2 秒到手额' : 'Quote Swap'}</button>
          <div class="highlight-banner" style="margin-top:12px;margin-bottom:0;">
            <strong style="color:#34d399;">${isZh ? `支付 ${sq.pay_display} → 2 秒到手 ${sq.receive_display} (~$${sq.receive_usd_est})` : `Pay ${sq.pay_display} → Get ${sq.receive_display}`}</strong>
            <div class="muted" style="font-size:12px;margin-top:4px;">${isZh ? `费率 ${sq.fee_pct}（VIP 已省 ${sq.fee_discount_pct}%）· 滑点 ${sq.price_impact_pct}%` : `Fee ${sq.fee_pct} · Impact ${sq.price_impact_pct}%`}</div>
          </div>
        </div>
        <div class="archive-card" style="border-color:#fbbf24;">
          <div style="font-weight:800;font-size:15px;margin-bottom:10px;color:#fbbf24;">👑 ${isZh ? '持 $LITE / .ltc 域名 VIP 手续费打折卡' : 'VIP Discount Pass'}</div>
          <div class="search-bar" style="margin-bottom:10px;">
            <input id="vipCheckInput" class="inline-input" type="text" value="${esc(vip ? vip.queried : '888.ltc')}">
            <button class="amber-btn" data-action="run-vip-check" type="button">${isZh ? '查折扣' : 'Check'}</button>
          </div>
          ${vip ? `
            <div style="font-weight:800;color:#fde68a;margin-bottom:6px;">${esc(isZh ? vip.tier_label_zh : vip.tier_label_en)}</div>
            <div class="kv-row"><span class="muted">${isZh ? '名下 $LITE 持仓' : '$LITE Held'}</span><strong>${esc(vip.lite_balance)} LITE</strong></div>
            <div class="kv-row"><span class="muted">${isZh ? '买铭文卡手续费' : 'Market Fee'}</span><strong style="color:#34d399;">${esc(vip.marketplace_fee_pct)}（立省 ${esc(vip.marketplace_discount_pct)}%）</strong></div>
            <div class="kv-row"><span class="muted">${isZh ? '二层秒换手续费' : 'L2 Swap Fee'}</span><strong style="color:#34d399;">${esc(vip.l2_swap_fee_pct)}（立省 ${esc(vip.l2_swap_discount_pct)}%）</strong></div>
          ` : ''}
        </div>
      </div>
    ` : ''}
  `;

  let activeMarketBodyHtml = '';
  if (layout === 'poker') {
    activeMarketBodyHtml = `
      ${pokerCardsHtml}
      <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border);">
        ${renderTokenAnalyticsSubpane(ob, isZh)}
      </div>
    `;
  } else if (layout === 'chikun') {
    activeMarketBodyHtml = `
      <div class="ltc20-split">
        <div>${renderTokenAnalyticsSubpane(ob, isZh)}</div>
        <div class="chikun-orderbook">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <strong style="font-size:14px;color:#38bdf8;">${isZh ? `在售铭文卡（按单价从低到高分层 · 共 ${ob.cards.length} 张）` : `Orderbook by Unit Price (${ob.cards.length} Asks)`}</strong>
            <span class="badge b-ok">${isZh ? '100% 真卡已核验' : '100% Verified'}</span>
          </div>
          ${chikunTiersHtml}
        </div>
      </div>
    `;
  } else {
    activeMarketBodyHtml = l2PoolViewHtml;
  }

  const marketSectionHtml = `
    <div class="card" id="ltc20MarketAnchor">
      <!-- Token Hero Header (Chikun Avatar + Litescribe Stats Tiles) -->
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;">
        <div style="display:flex;align-items:center;gap:14px;">
          <span class="tok-avatar lg" style="background:${esc(ob.avatar_color)};">${esc(ob.avatar)}</span>
          <div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span style="font-size:26px;font-weight:900;letter-spacing:0.6px;">${esc(ob.display_ticker)}</span>
              <span class="badge ${ob.token.is_fully_minted ? 'b-ok' : 'b-warn'}">${ob.token.is_fully_minted ? (isZh ? '100% 已打满' : '100% Minted') : `${ob.token.mint_progress_pct}% Minting`}</span>
              <span class="badge b-info">${isZh ? '🛡️ 三规则验钞零分歧' : '🛡️ 3-Rule Verified'}</span>
            </div>
            <div class="muted" style="font-size:12px;margin-top:3px;">
              ${isZh
                ? `部署时间 ${ob.deployed_utc} UTC · 总上限 ${Number(ob.token.maximum).toLocaleString()} 枚 · 单张限打 ${Number(ob.token.mint_limit).toLocaleString()} 枚`
                : `Deployed ${ob.deployed_utc} UTC · Max ${Number(ob.token.maximum).toLocaleString()} · Limit ${Number(ob.token.mint_limit).toLocaleString()}`}
            </div>
          </div>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <label class="muted" style="font-size:12px;">${isZh ? '买家钱包：' : 'Buyer:'}</label>
          <select id="marketBuyerSelect" style="padding:7px 10px;border-radius:9px;background:var(--surface-2);color:#fff;border:1px solid var(--border);">
            <option value="whale.ltc" ${buyerAddrPreview === 'whale.ltc' ? 'selected' : ''}>whale.ltc (VIP 0.25%)</option>
            <option value="halving.lite" ${buyerAddrPreview === 'halving.lite' ? 'selected' : ''}>halving.lite (VIP 0.25%)</option>
            <option value="888.ltc" ${buyerAddrPreview === '888.ltc' ? 'selected' : ''}>888.ltc (钻石 VIP 0.20%)</option>
          </select>
          <button class="amber-btn" data-action="jump-pack-sell" data-tick="${esc(ob.ticker)}" type="button">➕ ${isZh ? '我要打包卖币上架' : 'List Tokens'}</button>
        </div>
      </div>

      <div class="token-stat-strip">
        <div class="tstat-tile"><div class="lbl">${isZh ? '最低地板单价 (Best Ask)' : 'Best Ask'}</div><div class="val" style="color:#34d399;">${esc(ob.stats.best_ask_lits.toLocaleString())} ${isZh ? '聪' : 'lits'}</div><div class="muted" style="font-size:11px;">$${esc(ob.stats.best_ask_usd)} / ${esc(ob.ticker)}</div></div>
        <div class="tstat-tile"><div class="lbl">${isZh ? '24h 涨跌幅' : '24h Change'}</div><div class="val" style="color:${ob.stats.is_up ? '#34d399' : '#fbbf24'};">${esc(ob.stats.change_24h)}</div><div class="muted" style="font-size:11px;">Last: ${esc(ob.stats.last_lits.toLocaleString())} lits</div></div>
        <div class="tstat-tile"><div class="lbl">${isZh ? '总市值 (Market Cap)' : 'Market Cap'}</div><div class="val">Ł ${esc(Number(ob.stats.market_cap_ltc).toLocaleString())}</div><div class="muted" style="font-size:11px;">$${esc(Number(ob.stats.market_cap_usd).toLocaleString())}</div></div>
        <div class="tstat-tile"><div class="lbl">${isZh ? '累计成交额 (Volume)' : 'Total Volume'}</div><div class="val">Ł ${esc(Number(ob.stats.volume_total_ltc).toLocaleString())}</div><div class="muted" style="font-size:11px;">$${esc(Number(ob.stats.volume_total_usd).toLocaleString())}</div></div>
        <div class="tstat-tile"><div class="lbl">${isZh ? '在售真卡 / 持币地址' : 'Live Asks / Holders'}</div><div class="val" style="color:#38bdf8;">${esc(ob.stats.live_asks_count)} ${isZh ? '张' : 'Cards'} / ${esc(ob.token.holders_count)}</div><div class="muted" style="font-size:11px;">${isZh ? '假卡空壳已 100% 过滤' : 'Zero fake cards'}</div></div>
        <div class="tstat-tile"><div class="lbl">${isZh ? '平台手续费对比' : 'Marketplace Fee'}</div><div class="val" style="color:#fbbf24;">${esc(ob.stats.our_vip_fee_pct)}</div><div class="muted" style="font-size:11px;">${isZh ? 'Chikun 收 2.8% (贵10倍)' : 'vs 2.8% on Chikun'}</div></div>
      </div>

      <!-- Chikun Sweep Slider + Litescribe / Chikun / L2 Layout Toggle -->
      <div class="sweep-bar">
        <div class="sweep-slider-box">
          <strong style="color:#34d399;font-size:13px;">🧹 ${isZh ? '拖滑条一键扫底价卡：' : 'Sweep Floor Cards:'}</strong>
          <input id="sweepRangeInput" class="sweep-range" type="range" min="0" max="${esc(maxSweep)}" value="${esc(sweepN)}">
          <span class="badge b-ok" id="sweepCountBadge">${sweepN} / ${maxSweep} ${isZh ? '张' : 'Cards'}</span>
          <span id="sweepSummaryZone">
          ${sweepN > 0 ? `
            <span style="font-size:13px;font-weight:800;color:#fde68a;margin-right:8px;">
              ${isZh
                ? `合买 ${sweptTokensSum.toLocaleString()} 枚 ${ob.display_ticker} · 总价 Ł ${sweptLtcSum.toFixed(4)} (~$${sweptUsdSum.toFixed(2)})`
                : `${sweptTokensSum.toLocaleString()} ${ob.display_ticker} · Ł ${sweptLtcSum.toFixed(4)}`}
            </span>
            <button class="emerald-btn" style="padding:6px 13px;font-size:12px;" data-action="exec-sweep-buy" data-tick="${esc(ob.ticker)}" type="button">
              ⚡ ${isZh ? `一键打包扫走这 ${sweepN} 张` : `Sweep ${sweepN} Cards`}
            </button>
          ` : `<span class="muted" style="font-size:12px;">${isZh ? '（往右拉滑条，自动勾选最便宜的前几张卡一次性买走）' : '(Drag slider right to sweep cheapest floor cards in 1 tx)'}</span>`}
          </span>
        </div>

        <div class="subnav-group">
          <button class="sub-pill ${layout === 'poker' ? 'active' : ''}" data-action="ltc20-layout" data-layout="poker" type="button">${isZh ? '🀄 扑克牌方块墙 (Litescribe 风)' : '🀄 Card Grid (Litescribe)'}</button>
          <button class="sub-pill ${layout === 'chikun' ? 'active' : ''}" data-action="ltc20-layout" data-layout="chikun" type="button">${isZh ? '📊 左右分屏扫货 (Chikun 风)' : '📊 Split Orderbook (Chikun)'}</button>
          <button class="sub-pill ${layout === 'l2pool' ? 'active' : ''}" data-action="ltc20-layout" data-layout="l2pool" type="button">${isZh ? '🌊 二层零碎秒买卖 (独家)' : '🌊 L2 Instant Swap'}</button>
        </div>
      </div>

      ${buyPsbtBannerHtml}
      ${activeMarketBodyHtml}
    </div>
  `;

  // === PART C: Anti-Waste Inscribe & List Tokens Studio + Anti-Fraud Listing Gate ===
  let preflightHtml = '';
  if (state.preflightError) {
    preflightHtml = `<div class="error-msg" style="margin-top:10px;">${esc(state.preflightError)}</div>`;
  } else if (state.preflightResult) {
    const pf = state.preflightResult;
    preflightHtml = pf.safe_to_inscribe ? `
      <div class="highlight-banner" style="margin-top:12px;">
        <div style="font-weight:800;color:#34d399;">✅ ${esc(isZh ? pf.reason_zh : pf.reason_en)}</div>
        <div class="muted" style="font-size:12px;margin-top:4px;">${isZh ? `标准铭文内容已生成（预计打包费仅 ${pf.estimated_network_fee_ltc} LTC，不到 1 分钱）：` : `Canonical payload ready (Fee ~${pf.estimated_network_fee_ltc} LTC):`}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px;">
          <code class="mono" style="color:#fde68a;">${esc(pf.payload_text)}</code>
          <button class="ghost-btn" data-action="copy-text" data-copy="${esc(pf.payload_text)}" type="button">${esc(t.copyBtn)}</button>
        </div>
      </div>
    ` : `<div class="error-msg" style="margin-top:12px;"><strong>🛑 ${esc(isZh ? pf.reason_zh : pf.reason_en)}</strong></div>`;
  }

  const realSampleOp = ob.cards.length ? ob.cards[0].outpoint : (mkt && mkt.listings.length ? mkt.listings[0].outpoint : '');
  const scamSamplesHtml = (mkt ? mkt.anti_fraud_test_samples : []).map(s =>
    `<button class="amber-btn" style="padding:6px 11px;font-size:12px;" data-action="test-anti-fraud" data-outpoint="${esc(s.outpoint)}" type="button">🚫 ${esc(isZh ? s.button_zh : s.button_en)}</button>`
  ).join('');
  let verifyBoxHtml = '';
  if (state.verifyListingResult) {
    const vr = state.verifyListingResult;
    verifyBoxHtml = vr.eligible
      ? `<div class="highlight-banner" style="margin-top:10px;"><strong style="color:#34d399;">✅ ${esc(isZh ? vr.reason_zh : vr.reason_en)}</strong><div class="mono muted" style="font-size:11px;margin-top:4px;">UTXO: ${esc(vr.outpoint)}</div></div>`
      : `<div class="error-msg" style="margin-top:10px;"><strong>🛑 ${esc(isZh ? vr.reason_zh : vr.reason_en)}</strong><div class="mono" style="font-size:11px;margin-top:4px;">Blocked UTXO: ${esc(vr.outpoint)} (${esc(vr.verdict)})</div></div>`;
  }

  const inscribeSectionHtml = `
    <div class="card" id="ltc20InscribeAnchor">
      <h3><span>${isZh ? '✍️ 刻铭文 & 打包卖币上架工作台（自带“防花冤枉钱”秒级查重 + 假卡上架拦截器）' : '✍️ Inscribe & List LTC-20 Tokens Studio (with Pre-Flight Anti-Waste Guard)'}</span></h3>
      <div class="section-note">
        ${isZh
          ? '想卖手里的 LTC-20 代币？和 Litescribe / Chikun 一样分两步：① 先在下面选“打包可售转账铭文卡 (Transfer)”把余额包成一张卡片；② 系统验明真身（假域名、0 余额空回执全部当场拦截）即可免托管挂上卡片墙！'
          : 'To sell LTC-20 tokens: 1) Inscribe a Transfer Card below; 2) Verify & list non-custodially (duplicates & empty shells are automatically blocked).'}
      </div>
      <div class="quick-samples" style="margin-bottom:12px;">
        <button class="chip chip-gold" data-action="quick-preflight" data-pfaction="TRANSFER_LTC20" data-pftarget="lite" data-pfamt="1000" type="button">📦 ${isZh ? '实测卖币第一步：把 1,000 LITE 打包成可售铭文卡' : 'Pack 1,000 LITE Transfer Card'}</button>
        <button class="chip chip-gold" data-action="quick-preflight" data-pfaction="MINT_LTC20" data-pftarget="lite" data-pfamt="2000" type="button">⚡ ${isZh ? '实测抢打：打 2,000 枚未满额的 LITE' : 'Test Valid Mint (LITE)'}</button>
        <button class="chip" data-action="quick-preflight" data-pfaction="MINT_LTC20" data-pftarget="ords" data-pfamt="5000" type="button">🛑 ${isZh ? '实测省钱拦截：去打已 100% 打满的 ORDS' : 'Test Blocked 100% Minted ORDS'}</button>
        <button class="chip" data-action="quick-preflight" data-pfaction="REGISTER_DOMAIN" data-pftarget="888.ltc" data-pfamt="" type="button">🛑 ${isZh ? '实测省钱拦截：重复刻已被注册的 888.ltc' : 'Test Blocked Taken 888.ltc'}</button>
      </div>
      <div class="form-grid">
        <div class="field-box">
          <label>${isZh ? '选择刻录类型：' : 'Action:'}</label>
          <select id="pfActionSelect">
            <option value="TRANSFER_LTC20">${isZh ? '📦 打包可售转账铭文卡 (卖币上架必选)' : 'Inscribe Transfer Card (To Sell)'}</option>
            <option value="MINT_LTC20">${isZh ? '⚡ 抢打还没打满的代币 (Mint)' : 'Mint In-Progress LTC-20'}</option>
            <option value="DEPLOY_LTC20">${isZh ? '🚀 首发部署新 4 字母代币 (Deploy)' : 'Deploy New 4-Char LTC-20'}</option>
            <option value="REGISTER_DOMAIN">${isZh ? '🏷️ 抢注 .ltc / .lite 域名或靓号' : 'Register .ltc/.lite or Number'}</option>
          </select>
        </div>
        <div class="field-box"><label>${isZh ? '代币代号 / 域名：' : 'Ticker / Domain:'}</label><input id="pfTargetInput" type="text" value="lite"></div>
        <div class="field-box"><label>${isZh ? '数量（域名留空）：' : 'Amount:'}</label><input id="pfAmtInput" type="text" value="1000"></div>
      </div>
      <button class="primary-btn" data-action="run-preflight" type="button">${isZh ? '🔍 先做防踩坑预检并生成标准铭文包' : '🔍 Run Pre-Flight Check & Build'}</button>
      ${preflightHtml}

      <div class="psbt-studio" style="margin-top:16px;">
        <div style="font-weight:800;font-size:14px;color:#38bdf8;">🔬 ${isZh ? '防骗上架验钞机（为什么在咱们卡片墙买铭文永远不会买到假货空壳？）' : 'Anti-Fraud Listing Gate Tester'}</div>
        <div class="quick-samples" style="margin:10px 0;">
          ${realSampleOp ? `<button class="emerald-btn" style="padding:6px 11px;font-size:12px;" data-action="test-anti-fraud" data-outpoint="${esc(realSampleOp)}" type="button">✅ ${isZh ? '测真卡上架（秒通过）' : 'Test Real Card'}</button>` : ''}
          ${scamSamplesHtml}
        </div>
        ${verifyBoxHtml}
      </div>
    </div>
  `;

  // === PART D: .ltc / .lite Domains & Pure-Number Poker-Card Wall ===
  const nonTokenItems = (mkt ? mkt.listings : []).filter(x => x.category !== 'LTC20');
  const domainPokerCards = nonTokenItems.map(item => `
    <div class="poker-card">
      <div>
        <div class="poker-head">
          <span>${esc(item.category === 'SNS_DOMAIN' ? 'SNS DOMAIN' : 'NUMBER CLUB')}</span>
          <span style="color:#34d399;">🛡️ ${esc(isZh ? item.verification_badge_zh : item.verification_badge_en)}</span>
        </div>
        <div class="poker-qty-box">
          <div class="poker-qty" style="font-size:24px;color:#38bdf8;">${esc(item.title)}</div>
          <div class="poker-unit-usd" style="margin-top:8px;">${esc(isZh ? item.subtitle_zh : item.subtitle_en)}</div>
        </div>
      </div>
      <div>
        <div class="poker-divider"></div>
        <div class="poker-seller"><span>${isZh ? '持有人' : 'Seller'}</span><span class="mono">${esc(item.seller_domain || shortHash(item.seller, 7))}</span></div>
        <div class="poker-total-row">
          <span class="poker-total-ltc">Ł ${esc(item.ask_ltc)} LTC</span>
          <span class="poker-total-usd">$${esc(item.ask_usd)}</span>
        </div>
        <button class="poker-buy-btn"
                data-action="buy-market-item"
                data-outpoint="${esc(item.outpoint)}"
                data-ask="${esc(item.ask_ltc)}"
                data-recbuyer="${esc(item.recommended_buyer)}"
                type="button">${isZh ? 'Buy · 免托管买下正品' : 'Buy Canonical Asset'}</button>
      </div>
    </div>
  `).join('');

  let chkHtml = '';
  if (state.checkerError) {
    chkHtml = `<div class="error-msg">${esc(state.checkerError)}</div>`;
  } else if (state.checkerResult) {
    const cr = state.checkerResult;
    chkHtml = cr.available
      ? `<div class="checker-result"><span class="badge b-ok">${esc(t.chkAvail)}</span> <strong style="margin-left:8px;">${esc(cr.query)}</strong></div>`
      : `<div class="checker-result"><div><span class="badge b-warn">${esc(t.chkTaken)}</span> <strong style="margin-left:8px;">${esc(cr.query)}</strong></div><div class="muted" style="margin-top:4px;font-size:12px;">${esc(t.chkMeta(cr.record.serial, cr.record.registered_height, cr.record.invalid_duplicates_blocked))}</div></div>`;
  }

  const namesSectionHtml = `
    <div class="card">
      <h3><span>${isZh ? '🏷️ 正品首发 .ltc / .lite 域名与纯数字靓号扑克牌集市（重名仿盘 100% 屏蔽）' : '🏷️ Canonical .ltc / .lite Domains & Pure-Number Card Market'}</span></h3>
      <div class="search-bar" style="margin-bottom:12px;">
        <input id="checkerInput" class="inline-input" type="text" value="${esc(state.checkerResult ? state.checkerResult.query : '')}" placeholder="${esc(t.checkerPlaceholder)}">
        <button class="primary-btn" data-action="run-checker" type="button">${esc(t.checkerBtn)}</button>
      </div>
      ${chkHtml}
      <div class="poker-grid" style="margin-top:14px;">${domainPokerCards}</div>
    </div>
  `;

  document.getElementById('panel-artifacts').innerHTML = `
    ${subNavHtml}
    ${(sec === 'all' || sec === 'explorer') ? explorerSectionHtml : ''}
    ${(sec === 'all' || sec === 'market') ? marketSectionHtml : ''}
    ${(sec === 'all' || sec === 'inscribe') ? inscribeSectionHtml : ''}
    ${(sec === 'all' || sec === 'names') ? namesSectionHtml : ''}
  `;
}

function renderEarn() {
  if (!state.earnVaults || !state.earnSim) return;
  const t = I18N[lang];
  const vaults = state.earnVaults.vaults;
  const sim = state.earnSim;

  const cards = vaults.map(v => `
    <div class="selectable-card ${sim.vault.id === v.id ? 'selected-emerald' : ''}" data-action="pick-vault" data-vault="${esc(v.id)}">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong>${esc(lang === 'zh' ? v.name_zh : v.name_en)}</strong>
        <span class="badge b-ok" style="font-size:13px;">${esc(v.net_apy_pct)}% APY</span>
      </div>
      <div style="font-size:12px;color:var(--muted);margin-bottom:10px;">${esc(lang === 'zh' ? v.strategy_zh : v.strategy_en)}</div>
      <div class="kv-row"><span class="muted">Network</span><span>${esc(v.network)}</span></div>
      <div class="kv-row"><span class="muted">TVL</span><span>${esc(v.current_tvl_ltc)} / ${esc(v.tvl_cap_ltc)} LTC</span></div>
      <div class="kv-row"><span class="muted">Safety</span><span>${esc(lang === 'zh' ? v.risk_tier_zh : v.risk_tier_en)}</span></div>
    </div>
  `).join('');

  const opts = vaults.map(v =>
    `<option value="${esc(v.id)}" ${sim.vault.id === v.id ? 'selected' : ''}>${esc(lang === 'zh' ? v.name_zh : v.name_en)} (${esc(v.net_apy_pct)}% APY)</option>`
  ).join('');

  const prinNum = Math.max(0.01, Number(sim.input.deposit_ltc));
  const earnNum = Math.max(0, Number(sim.projection.earned_ltc));
  const earnSharePct = Math.min(35, Math.max(4, (earnNum / (prinNum + earnNum)) * 100 * 3));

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
        <div style="font-size:16px;font-weight:900;color:#34d399;">${esc(t.earnResultTitle(sim.projection.earned_ltc, sim.projection.earned_usd, sim.projection.ending_balance_ltc))}</div>
        <div style="display:flex;height:14px;border-radius:999px;overflow:hidden;margin:10px 0 6px;background:#050914;">
          <div style="width:${(100 - earnSharePct).toFixed(1)}%;background:#2563eb;" title="Principal"></div>
          <div style="width:${earnSharePct.toFixed(1)}%;background:#10b981;" title="Net Yield"></div>
        </div>
        <div class="muted" style="font-size:12px;">Principal: <strong>${esc(sim.input.deposit_ltc)} LTC ($${esc(sim.input.principal_usd)})</strong> + Net Interest: <strong style="color:#34d399;">+${esc(sim.projection.earned_ltc)} LTC (+$${esc(sim.projection.earned_usd)})</strong></div>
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
        <div class="archive-card" style="border-color:#38bdf8;display:flex;gap:16px;align-items:center;flex-wrap:wrap;">
          <div>${buildQrSvg(pf.qr_matrix_9x9)}</div>
          <div style="flex:1;min-width:210px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong style="font-size:18px;">💳 ${esc(pf.handle)}</strong>
              <span class="badge b-ok">${esc(pf.vip_tier)}</span>
            </div>
            <div class="kv-row"><span class="muted">URL</span><span class="mono" style="color:#38bdf8;">${esc(pf.checkout_url)}</span></div>
            <div class="kv-row"><span class="muted">Fee / Rebate</span><strong>${esc(pf.router_fee_pct)} · +${esc(pf.referral_rebate_pct)}% Referral</strong></div>
            <div style="margin-top:10px;">
              <button class="emerald-btn" data-action="preview-checkout" data-handle="${esc(pf.handle)}" type="button">${esc(t.previewLiveCheckoutBtn)}</button>
            </div>
          </div>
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
            <option value="USDC_BASE" ${(qt.x402_payment_intent?.settle_asset || 'USDC_BASE') === 'USDC_BASE' ? 'selected' : ''}>${lang === 'zh' ? '干净 USDC (Base 链)' : 'Clean USDC (Base L2)'}</option>
            <option value="USDC_ARB" ${qt.x402_payment_intent?.settle_asset === 'USDC_ARB' ? 'selected' : ''}>USDC (Arbitrum)</option>
            <option value="USDC_TRON" ${qt.x402_payment_intent?.settle_asset === 'USDC_TRON' ? 'selected' : ''}>USDT/USDC (Tron)</option>
            <option value="ZKLTC_LITVM" ${qt.x402_payment_intent?.settle_asset === 'ZKLTC_LITVM' ? 'selected' : ''}>${lang === 'zh' ? 'zkLTC (LitVM 二层)' : 'zkLTC (LitVM L2)'}</option>
          </select></div>
          <div class="field-box"><label>${esc(t.lblPayAmt)}</label><input id="payfiAmtInput" type="text" value="${esc(qt.input.amount_ltc)}"></div>
        </div>
        <button class="amber-btn" data-action="run-payfi-quote" type="button">${esc(t.quoteBtn)}</button>
        <div class="highlight-banner" style="margin-top:12px;font-size:12px;">${stepsHtml}</div>
        <div class="table-wrap"><table><thead><tr><th>Route</th><th>Merchant Gets</th><th>Time</th><th>How It Works</th></tr></thead><tbody>${routeRows}</tbody></table></div>
      </div>
    </div>
  `;
}

function renderPerps() {
  if (!state.perpMarkets || !state.perpSim) return;
  const t = I18N[lang];
  const mkts = state.perpMarkets.markets;
  const sim = state.perpSim;
  const curMkt = mkts.find(m => m.symbol === sim.market.symbol) || mkts[0];

  const mktCards = mkts.map(m => `
    <div class="selectable-card ${sim.market.symbol === m.symbol ? 'selected-amber' : ''}" data-action="pick-perp-market" data-symbol="${esc(m.symbol)}">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>${esc(m.symbol)}</strong>
        <span class="badge b-ok">${esc(m.change_24h_pct)}</span>
      </div>
      <div style="font-size:21px;font-weight:900;margin:4px 0;">$${esc(m.mark_price_usd)}</div>
      <div class="muted" style="font-size:12px;">${esc(lang === 'zh' ? m.name_zh : m.name_en)}</div>
      <div class="kv-row" style="margin-top:6px;"><span class="muted">24h Range</span><span>$${esc(m.low_24h_usd || m.mark_price_usd)} – $${esc(m.high_24h_usd || m.mark_price_usd)}</span></div>
    </div>
  `).join('');

  // Build Live Trading Chart SVG with Green Entry Line & Red Liquidation Warning Line!
  const series = curMkt.series_24h || [Number(curMkt.mark_price_usd), Number(curMkt.mark_price_usd)];
  const entryPx = Number(sim.order.entry_price_usd);
  const liqPx = Number(sim.order.liquidation_price_usd);
  const allVals = [...series, entryPx, liqPx];
  const minP = Math.min(...allVals) * 0.985;
  const maxP = Math.max(...allVals) * 1.015 || 1;
  const mapY = v => 185 - ((v - minP) / (maxP - minP)) * 155;
  const pts = series.map((v, i) => `${(30 + (i / (series.length - 1)) * 580).toFixed(1)},${mapY(v).toFixed(1)}`).join(' ');
  const yEntry = mapY(entryPx).toFixed(1);
  const yLiq = mapY(liqPx).toFixed(1);

  const chartSvg = `
    <div class="chart-box" style="margin-bottom:0;">
      <div class="chart-caption">
        <span><strong>${esc(curMkt.symbol)}</strong> · 24H Live Price &amp; Liquidation Radar</span>
        <span>
          <span class="badge b-ok">Entry: $${esc(sim.order.entry_price_usd)}</span>
          <span class="badge b-bad" style="margin-left:6px;">Liquidation: $${esc(sim.order.liquidation_price_usd)} (${esc(sim.order.leverage_x)}x ${esc(sim.order.side)})</span>
        </span>
      </div>
      <svg viewBox="0 0 640 205" style="width:100%;height:215px;display:block;">
        <polygon points="30,192 ${pts} 610,192" fill="rgba(56,189,248,0.13)"/>
        <polyline fill="none" stroke="#38bdf8" stroke-width="3" points="${pts}"/>
        <line x1="25" y1="${yEntry}" x2="615" y2="${yEntry}" stroke="#10b981" stroke-width="1.8" stroke-dasharray="6,4"/>
        <text x="32" y="${Math.max(16, Number(yEntry) - 6)}" fill="#34d399" font-size="11" font-weight="700">Entry $${esc(sim.order.entry_price_usd)}</text>
        <line x1="25" y1="${yLiq}" x2="615" y2="${yLiq}" stroke="#ef4444" stroke-width="2" stroke-dasharray="5,4"/>
        <text x="32" y="${Math.min(196, Number(yLiq) + 14)}" fill="#f87171" font-size="11" font-weight="700">Liquidation Warning $${esc(sim.order.liquidation_price_usd)}</text>
      </svg>
    </div>
  `;

  const mktOpts = mkts.map(m =>
    `<option value="${esc(m.symbol)}" ${sim.market.symbol === m.symbol ? 'selected' : ''}>${esc(m.symbol)} ($${esc(m.mark_price_usd)})</option>`
  ).join('');

  document.getElementById('panel-perps').innerHTML = `
    <div class="card">
      <h3>
        <span>${esc(t.perpsTitle)}</span>
        <button class="ghost-btn" data-action="view-contract" data-contract="SilverCopperPerpEngine.sol" type="button">${esc(t.viewSolBtn)}</button>
      </h3>
      <div class="section-note">${esc(t.perpsDesc)}</div>
      <div class="four-col" style="margin-bottom:16px;">${mktCards}</div>

      <div class="trade-grid">
        <div>${chartSvg}</div>
        <div class="archive-card" style="border-color:var(--border-hi);">
          <h4 style="margin-bottom:10px;"><span>${esc(t.perpSimTitle)}</span></h4>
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
          <button class="amber-btn" style="width:100%;padding:10px;" data-action="run-perp-sim" type="button">${esc(t.calcPerpBtn)}</button>
          <div style="margin-top:12px;">
            <div class="kv-row"><span class="muted">Position Value</span><strong>$${esc(sim.order.notional_usd)} (${esc(sim.order.notional_zkltc)} LTC)</strong></div>
            <div class="kv-row"><span class="muted">If +10% Move</span><strong style="color:${Number(sim.scenarios.price_up_10pct_pnl_zkltc) >= 0 ? '#34d399' : '#f87171'};">${esc(sim.scenarios.price_up_10pct_pnl_zkltc)} LTC ($${esc(sim.scenarios.price_up_10pct_pnl_usd)})</strong></div>
            <div class="kv-row"><span class="muted">If -10% Move</span><strong style="color:${Number(sim.scenarios.price_down_10pct_pnl_zkltc) >= 0 ? '#34d399' : '#f87171'};">${esc(sim.scenarios.price_down_10pct_pnl_zkltc)} LTC ($${esc(sim.scenarios.price_down_10pct_pnl_usd)})</strong></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderDevelopers() {
  if (!state.growthHub || !state.refSim) return;
  const t = I18N[lang];
  const gh = state.growthHub;
  const rf = state.refSim;

  const tweetCards = gh.whale_broadcasts.map(p => {
    const txt = lang === 'zh' ? p.tweet_zh : p.tweet_en;
    return `
      <div class="tweet-card">
        <div>
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
            <span class="badge b-info">@LitepolisBot · ${esc(p.tag)}</span>
            <span class="mono muted">Block #${esc(p.height)}</span>
          </div>
          <div style="font-size:13px;line-height:1.5;">${esc(txt)}</div>
        </div>
        <div><button class="ghost-btn" style="font-size:12px;padding:5px 11px;" data-action="copy-text" data-copy="${esc(txt)}" type="button">${esc(t.copyTweetBtn)}</button></div>
      </div>
    `;
  }).join('');

  const presets = [
    '/v1/ltc20/token?tick=lite',
    '/v1/ltc20/market',
    '/v1/ltc20/preflight?action=MINT_LTC20&target=lite&amount=2000',
    '/v1/ltc20/l2-pools',
    '/v1/ltc20/vip?q=888.ltc',
    '/v1/overview',
    '/v1/bundle?q=888.ltc,whale.ltc,halving.lite',
    '/v1/shield/audit',
    '/v1/payfi/quote?merchant=888.ltc&amount_ltc=20',
    '/v1/earn/simulate?amount_ltc=36.75&days=180'
  ];
  const chips = presets.map(p =>
    `<button class="chip mono" data-action="api-preset" data-endpoint="${esc(p)}" type="button">GET ${esc(p.split('?')[0])}</button>`
  ).join('');

  document.getElementById('panel-developers').innerHTML = `
    <div class="card">
      <h3><span>${esc(t.growthWhaleTitle)}</span></h3>
      <div class="section-note">${esc(t.growthWhaleDesc)}</div>
      <div class="two-col">${tweetCards}</div>
    </div>

    <div class="two-col">
      <div class="card">
        <h3><span>${esc(t.growthRefTitle)}</span><span class="badge b-ok">${esc(rf.rebate_share_pct)}% Revenue Share</span></h3>
        <div class="section-note">${esc(t.growthRefDesc)}</div>
        <div class="form-grid">
          <div class="field-box"><label>${esc(t.lblRefHandle)}</label><input id="refHandleInput" type="text" value="${esc(rf.handle)}"></div>
          <div class="field-box"><label>${esc(t.lblRefVol)}</label><input id="refVolInput" type="text" value="${esc(rf.referred_monthly_volume_usd)}"></div>
        </div>
        <button class="emerald-btn" data-action="run-ref-sim" type="button">${esc(t.calcRefBtn)}</button>
        <div class="highlight-banner" style="margin-top:12px;">
          <div style="font-size:16px;font-weight:800;color:#34d399;">Monthly Passive Rebate: $${esc(Number(rf.estimated_monthly_commission_usd).toLocaleString())} USD · Yearly: $${esc(Number(rf.estimated_annual_commission_usd).toLocaleString())} USD</div>
          <div class="mono muted" style="margin-top:4px;">Referral Link: ${esc(rf.referral_url)}</div>
        </div>
      </div>

      <div class="card">
        <h3><span>${esc(t.growthSdkTitle)}</span></h3>
        <div class="archive-card" style="border-color:#10b981;margin-bottom:10px;">
          <div style="font-weight:800;color:#34d399;font-size:13px;">${esc(lang === 'zh' ? gh.partner_wallet_sdk.badge_label_zh : gh.partner_wallet_sdk.badge_label_en)}</div>
          <div class="muted" style="font-size:12px;margin-top:6px;">${esc(lang === 'zh' ? gh.partner_wallet_sdk.integration_benefit_zh : gh.partner_wallet_sdk.integration_benefit_en)}</div>
        </div>
        <div class="code-box">${esc(gh.partner_wallet_sdk.free_api_endpoint)}</div>
      </div>
    </div>

    <div class="card">
      <h3><span>${esc(t.devTitle)}</span>${state.apiMs ? `<span class="badge b-ok">HTTP 200 · ${esc(state.apiMs)} ms</span>` : ''}</h3>
      <div class="search-bar">
        <input id="apiPathInput" class="inline-input mono" type="text" value="${esc(state.apiPath)}">
        <button class="primary-btn" data-action="run-api" type="button">GET</button>
      </div>
      <div class="quick-samples" style="margin-bottom:12px;">${chips}</div>
      <pre class="code-box">${esc(state.apiOutput)}</pre>
    </div>
  `;
}

function renderAll() {
  renderFlywheel();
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

async function openLiveCheckoutPreview(handle) {
  const h = handle || '888.ltc';
  const [pf, qt] = await Promise.all([
    fetch('/v1/payfi/profile?handle=' + encodeURIComponent(h)).then(r => r.json()),
    fetch(`/v1/payfi/quote?merchant=${encodeURIComponent(h)}&amount_ltc=10&source_mode=LTC_MWEB&settle_asset=USDC_BASE`).then(r => r.json())
  ]);
  if (pf.error || qt.error) return;
  const html = `
    <div class="checkout-sheet">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <div class="logo-orb" style="width:30px;height:30px;font-size:16px;">Ł</div>
          <strong>LITEPOLIS PAY</strong>
        </div>
        <span class="badge b-ok">VIP -${esc(pf.fee_discount_pct)}% Fee</span>
      </div>
      <div style="text-align:center;padding:12px 0;">
        <div class="muted" style="font-size:12px;">${lang === 'zh' ? '正在向认证链上域名商户付款' : 'Paying Verified Domain Merchant'}</div>
        <div style="font-size:26px;font-weight:900;margin:4px 0;color:#38bdf8;">${esc(pf.handle)}</div>
        <div class="mono muted" style="font-size:11px;">${esc(pf.checkout_url)}</div>
        <div style="margin:14px auto;display:inline-block;">${buildQrSvg(pf.qr_matrix_9x9)}</div>
      </div>
      <div class="archive-card" style="margin-bottom:14px;">
        <div class="kv-row"><span class="muted">${lang === 'zh' ? '买家支付' : 'Payer Sends'}</span><strong>10 LTC (MWEB / Mainnet)</strong></div>
        <div class="kv-row"><span class="muted">${lang === 'zh' ? '卖家实收干净稳定币' : 'Merchant Receives Clean'}</span><strong style="color:#34d399;">${esc(qt.best_route.estimated_receive)} USDC (Base)</strong></div>
        <div class="kv-row"><span class="muted">${lang === 'zh' ? '预计到账时间' : 'Settlement Time'}</span><span>~${esc(qt.best_route.eta_seconds)}s (${esc(qt.best_route.provider)})</span></div>
      </div>
      <button class="primary-btn" style="width:100%;" data-action="copy-text" data-copy="${esc(pf.checkout_url)}" type="button">
        ${lang === 'zh' ? '复制我的专属收款主页链接' : 'Copy My Checkout Link'}
      </button>
    </div>
  `;
  openModal(lang === 'zh' ? `独立收款网页实景预览 · ${pf.checkout_url}` : `Live Checkout Page Preview · ${pf.checkout_url}`, html);
}

async function openRecoveryPosterModal(query) {
  const res = await fetch('/v1/growth/recovery-card?q=' + encodeURIComponent(query || '888.ltc'));
  const c = await res.json();
  if (!res.ok) return;
  const copyTxt = lang === 'zh' ? c.share_copy_zh : c.share_copy_en;
  const html = `
    <div class="poster-sheet">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <span class="badge b-warn">LITEPOLIS · 2023 WALLET TREASURE HUNT</span>
        <span class="mono muted">${esc(c.handle)}</span>
      </div>
      <div style="font-size:20px;font-weight:900;margin-bottom:6px;">
        ${lang === 'zh' ? '🎉 成功从旧钱包废铭文里找回压箱底真莱特币！' : '🎉 Reclaimed Trapped Real LTC from Old 2023 Inscriptions!'}
      </div>
      <div class="two-col" style="margin:14px 0;">
        <div class="archive-card" style="border-color:#fbbf24;">
          <div class="muted" style="font-size:12px;">${lang === 'zh' ? '无损捡回真莱特币' : 'Reclaimed Real LTC'}</div>
          <div style="font-size:24px;font-weight:900;color:#fbbf24;">+${esc(c.reclaimable_ltc)} LTC</div>
          <div class="muted" style="font-size:12px;">~$${esc(c.reclaimable_usd)} USD (${esc(c.reclaimable_utxo_count)} dead slips)</div>
        </div>
        <div class="archive-card" style="border-color:#38bdf8;">
          <div class="muted" style="font-size:12px;">${lang === 'zh' ? '已自动上锁保护值钱资产' : 'Burn-Locked Valuable Assets'}</div>
          <div style="font-size:24px;font-weight:900;color:#38bdf8;">${esc(c.protected_assets_count)} Assets</div>
          <div class="muted" style="font-size:12px;">${esc(c.domains_owned)} Domains · ${esc(c.numbers_owned)} Pure Numbers</div>
        </div>
      </div>
      <div class="code-box" style="margin-bottom:12px;color:#fde68a;">${esc(copyTxt)}</div>
      <button class="amber-btn" style="width:100%;padding:11px;" data-action="copy-text" data-copy="${esc(copyTxt)}" type="button">
        ${lang === 'zh' ? '一键复制分享文案（带我的专属返佣链接）' : 'Copy Viral Post with My Referral Link'}
      </button>
    </div>
  `;
  openModal(lang === 'zh' ? '老玩家“捡回真钱”裂变战绩海报' : 'Viral Old-Wallet LTC Recovery Card', html);
}

async function openContractModal(name) {
  if (name === 'LTC20LitVMPool.sol') {
    if (!state.ltc20Pools) state.ltc20Pools = await fetch('/v1/ltc20/l2-pools').then(r => r.json());
    const c = state.ltc20Pools.contract;
    openModal(`${c.name} · ${c.standard} (${c.lines} lines)`, `<pre class="code-box" style="max-height:62vh;">${esc(c.source)}</pre>`);
    return;
  }
  if (!state.contracts) state.contracts = await fetch('/v1/contracts').then(r => r.json());
  const c = state.contracts.contracts.find(x => x.name === name);
  if (!c) return;
  openModal(`${c.name} · ${c.standard} (${c.lines} lines)`, `<pre class="code-box" style="max-height:62vh;">${esc(c.source)}</pre>`);
}

async function openTokenModal(ticker) {
  const res = await fetch('/v1/ltc20/token?tick=' + encodeURIComponent(ticker || 'lite'));
  const tk = await res.json();
  if (!res.ok) return;
  const isZh = lang === 'zh';
  const hRows = tk.holders.map(h => `<tr>
    <td>#${esc(h.rank)}</td>
    <td>
      <button class="link-btn mono" data-action="inspect" data-query="${esc(h.domain || h.owner)}" type="button">
        ${esc(h.domain ? `${h.domain} (${shortHash(h.owner, 8)})` : shortHash(h.owner, 12))}
      </button>
    </td>
    <td>${esc(h.available)}</td>
    <td>${esc(h.transferable)}</td>
    <td><strong style="color:#34d399;">${esc(h.total)}</strong> (${esc(h.share_of_minted_pct)}%)</td>
  </tr>`).join('') || `<tr><td colspan="5" class="muted">${isZh ? '暂无持仓地址' : 'No holders yet'}</td></tr>`;

  const cardRows = tk.active_transfer_cards.map(c => `<tr>
    <td class="mono">${esc(shortHash(c.outpoint, 12))}</td>
    <td><strong>${esc(c.amount)} ${esc(tk.display_ticker)}</strong></td>
    <td class="mono">${esc(c.owner_domain || shortHash(c.owner, 10))}</td>
    <td>#${esc(c.created_height)}</td>
  </tr>`).join('') || `<tr><td colspan="4" class="muted">${isZh ? '当前无挂起待转铭文卡' : 'No active transfer cards'}</td></tr>`;

  const loreHtml = tk.mainnet_provenance ? `
    <div class="highlight-banner" style="margin-bottom:12px;">
      <div style="font-weight:800;color:#fbbf24;">📜 ${isZh ? '历史溯源与去黑盒对账说明' : 'Mainnet Provenance & Reconciliation'} (${esc(tk.mainnet_provenance.genesis_utc)})</div>
      <div style="font-size:12px;margin-top:4px;">${esc(isZh ? tk.mainnet_provenance.historical_note_zh : tk.mainnet_provenance.historical_note_en)}</div>
    </div>
  ` : '';

  const html = `
    ${loreHtml}
    <div class="archive-card" style="margin-bottom:12px;">
      <div class="kv-row"><span class="muted">${isZh ? '开源三规则对账结论' : '3-Ruleset Audit'}</span><span class="badge b-ok">${esc(isZh ? tk.consensus_audit.verdict_zh : tk.consensus_audit.verdict_en)}</span></div>
      <div class="kv-row"><span class="muted">${isZh ? '总发行上限 / 单张限额' : 'Max / Mint Limit'}</span><span><strong>${esc(Number(tk.maximum).toLocaleString())}</strong> / ${esc(Number(tk.mint_limit).toLocaleString())}</span></div>
      <div class="kv-row"><span class="muted">${isZh ? '已铸造数量 / 剩余可打' : 'Minted / Remaining'}</span><span><strong style="color:#34d399;">${esc(Number(tk.minted).toLocaleString())}</strong> / ${esc(Number(tk.remaining).toLocaleString())}</span></div>
      <div class="kv-row"><span class="muted">${isZh ? '持币地址数 / 活跃转账卡' : 'Holders / Live Cards'}</span><span>${esc(tk.holders_count)} / ${esc(tk.active_transfer_cards_count)}</span></div>
      <div class="kv-row"><span class="muted">${isZh ? '首发部署铭文编号' : 'Deploy Inscription'}</span><span class="mono">${esc(shortHash(tk.deploy_inscription_id, 16))} (Block #${esc(tk.deploy_height)})</span></div>
    </div>
    <h4 style="margin:12px 0 8px;">🏆 ${isZh ? '链上实名/地址持仓排行榜' : 'Verified Holder Leaderboard'}</h4>
    <div class="table-wrap" style="margin-bottom:12px;">
      <table><thead><tr><th>#</th><th>${isZh ? '持有人' : 'Holder'}</th><th>${isZh ? '可用余额' : 'Available'}</th><th>${isZh ? '已打包待转卡' : 'Transferable'}</th><th>${isZh ? '总持仓' : 'Total'}</th></tr></thead><tbody>${hRows}</tbody></table>
    </div>
    <h4 style="margin:12px 0 8px;">🃏 ${isZh ? '当前链上有效未花费转账铭文卡（可随时上架集市或跨二层）' : 'Live Unspent Transferable Inscription Cards'}</h4>
    <div class="table-wrap">
      <table><thead><tr><th>UTXO</th><th>${isZh ? '面额' : 'Card Amount'}</th><th>${isZh ? '当前持有人' : 'Owner'}</th><th>${isZh ? '打包区块' : 'Block'}</th></tr></thead><tbody>${cardRows}</tbody></table>
    </div>
  `;
  openModal(`${tk.display_ticker} · ${isZh ? 'LTC-20 公立权威验钞总账' : 'Authoritative Open-Consensus Ledger'}`, html);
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
    } catch (_) {}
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
  if (data.result_kind === 'LTC20_TOKEN') {
    switchTab('artifacts');
    state.ltc20SelectedTick = data.token.ticker;
    state.ltc20SweepCount = 0;
    state.ltc20Orderbook = await fetch('/v1/ltc20/orderbook?tick=' + encodeURIComponent(data.token.ticker)).then(r => r.json());
    renderArtifacts();
    document.getElementById('ltc20MarketAnchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
  const [ov, mw, sh, hv, ec, ar, arch, brd, ob, mkt, l2p, l2q, vip, ev, es, pf, pq, pm, ps, gh] = await Promise.all([
    fetch('/v1/overview').then(r => r.json()),
    fetch('/v1/mweb').then(r => r.json()),
    fetch('/v1/shield/audit').then(r => r.json()),
    fetch('/v1/halving').then(r => r.json()),
    fetch('/v1/ecosystem').then(r => r.json()),
    fetch('/v1/artifacts').then(r => r.json()),
    fetch('/v1/mainnet-archive').then(r => r.json()),
    fetch('/v1/ltc20/board').then(r => r.json()),
    fetch('/v1/ltc20/orderbook?tick=lite').then(r => r.json()),
    fetch('/v1/ltc20/market').then(r => r.json()),
    fetch('/v1/ltc20/l2-pools').then(r => r.json()),
    fetch('/v1/ltc20/l2-swap?ticker=lite&side=BUY&amount=0.5&trader=888.ltc').then(r => r.json()),
    fetch('/v1/ltc20/vip?q=888.ltc').then(r => r.json()),
    fetch('/v1/earn/vaults').then(r => r.json()),
    fetch('/v1/earn/simulate?vault_id=yltc-halving-alpha&amount_ltc=36.75&days=180').then(r => r.json()),
    fetch('/v1/payfi/profile?handle=888.ltc').then(r => r.json()),
    fetch('/v1/payfi/quote?merchant=888.ltc&amount_ltc=20&source_mode=LTC_MWEB&settle_asset=USDC_BASE').then(r => r.json()),
    fetch('/v1/perps/markets').then(r => r.json()),
    fetch('/v1/perps/simulate?symbol=CUTT-USD&side=LONG&collateral_ltc=10&leverage=5').then(r => r.json()),
    fetch('/v1/growth/hub').then(r => r.json())
  ]);
  state.overview = ov;
  state.mweb = mw;
  state.shieldAudit = sh;
  state.halving = hv;
  state.eco = ec;
  state.artifacts = ar;
  state.archive = arch;
  state.ltc20Board = brd;
  state.ltc20Orderbook = ob;
  state.ltc20Market = mkt;
  state.ltc20Pools = l2p;
  state.ltc20SwapQuote = l2q;
  state.ltc20Vip = vip;
  state.earnVaults = ev;
  state.earnSim = es;
  state.payfiProfile = pf;
  state.payfiQuote = pq;
  state.perpMarkets = pm;
  state.perpSim = ps;
  state.growthHub = gh;
  state.refSim = gh.default_referral_sim;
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
  } else if (act === 'inspect-og') {
    await inspectQuery('888.ltc');
  } else if (act === 'goto-ltc20-tab') {
    switchTab('artifacts');
  } else if (act === 'goto-ltc20-lite') {
    switchTab('artifacts');
    state.ltc20SelectedTick = 'lite';
    state.ltc20SubSection = 'all';
    state.ltc20Orderbook = await fetch('/v1/ltc20/orderbook?tick=lite').then(r => r.json());
    renderArtifacts();
    document.getElementById('ltc20MarketAnchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (act === 'ltc20-sec') {
    state.ltc20SubSection = btn.dataset.sec;
    renderArtifacts();
  } else if (act === 'ltc20-filter') {
    state.ltc20BoardFilter = btn.dataset.filter;
    renderArtifacts();
  } else if (act === 'ltc20-layout') {
    state.ltc20BuyLayout = btn.dataset.layout;
    renderArtifacts();
  } else if (act === 'ltc20-dtab') {
    state.ltc20DetailTab = btn.dataset.dtab;
    renderArtifacts();
  } else if (act === 'select-ltc20-market') {
    const tick = btn.dataset.tick || 'lite';
    state.ltc20SelectedTick = tick;
    state.ltc20SweepCount = 0;
    state.marketBuyPsbt = null;
    state.marketBuyError = '';
    if (state.ltc20BuyLayout === 'l2pool') state.ltc20BuyLayout = 'poker';
    const res = await fetch('/v1/ltc20/orderbook?tick=' + encodeURIComponent(tick));
    if (res.ok) {
      state.ltc20Orderbook = await res.json();
      renderArtifacts();
      document.getElementById('ltc20MarketAnchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  } else if (act === 'jump-mint-tick') {
    const tick = btn.dataset.tick || 'lite';
    const lim = btn.dataset.lim || '1000';
    state.ltc20SubSection = 'all';
    const res = await fetch(`/v1/ltc20/preflight?action=MINT_LTC20&target=${encodeURIComponent(tick)}&amount=${encodeURIComponent(lim)}&sender=888.ltc`);
    if (res.ok) { state.preflightResult = await res.json(); state.preflightError = ''; }
    renderArtifacts();
    document.getElementById('ltc20InscribeAnchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (act === 'jump-pack-sell') {
    const tick = btn.dataset.tick || 'lite';
    state.ltc20SubSection = 'all';
    const res = await fetch(`/v1/ltc20/preflight?action=TRANSFER_LTC20&target=${encodeURIComponent(tick)}&amount=1000&sender=888.ltc`);
    if (res.ok) { state.preflightResult = await res.json(); state.preflightError = ''; }
    renderArtifacts();
    document.getElementById('ltc20InscribeAnchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (act === 'exec-sweep-buy') {
    const tick = btn.dataset.tick || state.ltc20SelectedTick || 'lite';
    const cnt = Math.max(1, state.ltc20SweepCount || 1);
    const buyer = document.getElementById('marketBuyerSelect')?.value || state.marketBuyerHandle || 'whale.ltc';
    state.marketBuyerHandle = buyer;
    state.marketBuyError = '';
    const res = await fetch(`/v1/ltc20/sweep-psbt?tick=${encodeURIComponent(tick)}&count=${encodeURIComponent(cnt)}&buyer=${encodeURIComponent(buyer)}&feerate=2`);
    const data = await res.json();
    if (res.ok) state.marketBuyPsbt = data;
    else { state.marketBuyPsbt = null; state.marketBuyError = data.error || 'Sweep PSBT failed'; }
    renderArtifacts();
  } else if (act === 'clear-buy-psbt') {
    state.marketBuyPsbt = null;
    state.marketBuyError = '';
    renderArtifacts();
  } else if (act === 'open-ltc20-token') {
    closeModal();
    await openTokenModal(btn.dataset.tick);
  } else if (act === 'buy-market-item') {
    const selEl = document.getElementById('marketBuyerSelect');
    let buyer = selEl ? selEl.value : (btn.dataset.recbuyer || 'whale.ltc');
    state.marketBuyerHandle = buyer;
    state.marketBuyError = '';
    let res = await fetch(`/v1/ltc20/buy-psbt?outpoint=${encodeURIComponent(btn.dataset.outpoint)}&ask_ltc=${encodeURIComponent(btn.dataset.ask)}&buyer=${encodeURIComponent(buyer)}&feerate=2`);
    if (!res.ok && btn.dataset.recbuyer && btn.dataset.recbuyer !== buyer) {
      buyer = btn.dataset.recbuyer;
      state.marketBuyerHandle = buyer;
      res = await fetch(`/v1/ltc20/buy-psbt?outpoint=${encodeURIComponent(btn.dataset.outpoint)}&ask_ltc=${encodeURIComponent(btn.dataset.ask)}&buyer=${encodeURIComponent(buyer)}&feerate=2`);
    }
    const data = await res.json();
    if (res.ok) state.marketBuyPsbt = data;
    else { state.marketBuyPsbt = null; state.marketBuyError = data.error || 'Buy PSBT failed'; }
    renderArtifacts();
  } else if (act === 'test-anti-fraud') {
    const res = await fetch('/v1/ltc20/verify-listing?outpoint=' + encodeURIComponent(btn.dataset.outpoint));
    state.verifyListingResult = await res.json();
    renderArtifacts();
  } else if (act === 'run-verify-outpoint') {
    const op = (document.getElementById('verifyOutpointInput')?.value || '').trim();
    const res = await fetch('/v1/ltc20/verify-listing?outpoint=' + encodeURIComponent(op));
    const data = await res.json();
    state.verifyListingResult = res.ok ? data : { eligible: false, outpoint: op, verdict: 'INVALID_INPUT', reason_zh: data.error, reason_en: data.error };
    renderArtifacts();
  } else if (act === 'quick-preflight') {
    const pfa = btn.dataset.pfaction;
    const pft = btn.dataset.pftarget;
    const pfm = btn.dataset.pfamt || '';
    const res = await fetch(`/v1/ltc20/preflight?action=${encodeURIComponent(pfa)}&target=${encodeURIComponent(pft)}&amount=${encodeURIComponent(pfm)}&sender=888.ltc`);
    const data = await res.json();
    if (res.ok) { state.preflightResult = data; state.preflightError = ''; }
    else { state.preflightResult = null; state.preflightError = data.error; }
    renderArtifacts();
  } else if (act === 'run-preflight') {
    const pfa = document.getElementById('pfActionSelect')?.value || 'MINT_LTC20';
    const pft = document.getElementById('pfTargetInput')?.value || 'lite';
    const pfm = document.getElementById('pfAmtInput')?.value || '';
    const res = await fetch(`/v1/ltc20/preflight?action=${encodeURIComponent(pfa)}&target=${encodeURIComponent(pft)}&amount=${encodeURIComponent(pfm)}&sender=888.ltc`);
    const data = await res.json();
    if (res.ok) { state.preflightResult = data; state.preflightError = ''; }
    else { state.preflightResult = null; state.preflightError = data.error; }
    renderArtifacts();
  } else if (act === 'pick-l2-pool') {
    const tick = btn.dataset.tick || 'lite';
    const side = document.getElementById('l2SideSelect')?.value || 'BUY';
    const amt = side === 'BUY' ? '2.5' : '10000';
    const trader = document.getElementById('vipCheckInput')?.value || '888.ltc';
    const res = await fetch(`/v1/ltc20/l2-swap?ticker=${encodeURIComponent(tick)}&side=${encodeURIComponent(side)}&amount=${encodeURIComponent(amt)}&trader=${encodeURIComponent(trader)}`);
    if (res.ok) { state.ltc20SwapQuote = await res.json(); renderArtifacts(); }
  } else if (act === 'run-l2-swap') {
    const tick = document.getElementById('l2TickSelect')?.value || 'lite';
    const side = document.getElementById('l2SideSelect')?.value || 'BUY';
    const amt = document.getElementById('l2AmtInput')?.value || '2.5';
    const trader = document.getElementById('vipCheckInput')?.value || '888.ltc';
    const res = await fetch(`/v1/ltc20/l2-swap?ticker=${encodeURIComponent(tick)}&side=${encodeURIComponent(side)}&amount=${encodeURIComponent(amt)}&trader=${encodeURIComponent(trader)}`);
    if (res.ok) { state.ltc20SwapQuote = await res.json(); renderArtifacts(); }
  } else if (act === 'run-vip-check') {
    const q = document.getElementById('vipCheckInput')?.value || '888.ltc';
    const res = await fetch('/v1/ltc20/vip?q=' + encodeURIComponent(q));
    if (res.ok) { state.ltc20Vip = await res.json(); renderArtifacts(); }
  } else if (act === 'goto-payfi') {
    switchTab('payfi');
  } else if (act === 'goto-earn') {
    switchTab('earn');
  } else if (act === 'inspect') {
    await inspectQuery(btn.dataset.query);
  } else if (act === 'inspect-bundle') {
    await inspectBundle(btn.dataset.query);
  } else if (act === 'preview-checkout') {
    await openLiveCheckoutPreview(btn.dataset.handle);
  } else if (act === 'open-recovery-poster') {
    await openRecoveryPosterModal(btn.dataset.query);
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
        state.walletSignMsg = `Signed PSBT locally (${signed.slice(0, 24)}...) — Ready for offline review.`;
      } catch (err) {
        state.walletSignMsg = String(err.message || err);
      }
    } else {
      state.walletSignMsg = I18N[lang].walletSignTip;
    }
    renderAddressDrawer();
  } else if (act === 'pick-vault') {
    const vid = btn.dataset.vault;
    const amt = document.getElementById('earnAmtInput')?.value || state.earnSim.input.deposit_ltc;
    const days = document.getElementById('earnDaysSelect')?.value || state.earnSim.input.horizon_days;
    const res = await fetch(`/v1/earn/simulate?vault_id=${encodeURIComponent(vid)}&amount_ltc=${encodeURIComponent(amt)}&days=${encodeURIComponent(days)}`);
    if (res.ok) { state.earnSim = await res.json(); renderEarn(); }
  } else if (act === 'pick-perp-market') {
    const sym = btn.dataset.symbol;
    const side = document.getElementById('perpSideSelect')?.value || state.perpSim.order.side;
    const col = document.getElementById('perpColInput')?.value || state.perpSim.order.collateral_zkltc;
    const lev = document.getElementById('perpLevSelect')?.value || state.perpSim.order.leverage_x;
    const res = await fetch(`/v1/perps/simulate?symbol=${encodeURIComponent(sym)}&side=${encodeURIComponent(side)}&collateral_ltc=${encodeURIComponent(col)}&leverage=${encodeURIComponent(lev)}`);
    if (res.ok) { state.perpSim = await res.json(); renderPerps(); }
  } else if (act === 'jump-earn') {
    switchTab('earn');
    const amt = btn.dataset.amount || '36.75';
    state.earnSim = await fetch(`/v1/earn/simulate?vault_id=yltc-halving-alpha&amount_ltc=${encodeURIComponent(amt)}&days=180`).then(r => r.json());
    renderEarn();
  } else if (act === 'run-earn-sim') {
    const vid = document.getElementById('earnVaultSelect')?.value || 'yltc-halving-alpha';
    const amt = document.getElementById('earnAmtInput')?.value || '36.75';
    const days = document.getElementById('earnDaysSelect')?.value || '180';
    const res = await fetch(`/v1/earn/simulate?vault_id=${encodeURIComponent(vid)}&amount_ltc=${encodeURIComponent(amt)}&days=${encodeURIComponent(days)}`);
    if (res.ok) { state.earnSim = await res.json(); renderEarn(); }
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
    if (res.ok) { state.payfiQuote = await res.json(); renderPayfi(); }
  } else if (act === 'run-perp-sim') {
    const sym = document.getElementById('perpSymSelect')?.value || 'CUTT-USD';
    const side = document.getElementById('perpSideSelect')?.value || 'LONG';
    const col = document.getElementById('perpColInput')?.value || '10';
    const lev = document.getElementById('perpLevSelect')?.value || '5';
    const res = await fetch(`/v1/perps/simulate?symbol=${encodeURIComponent(sym)}&side=${encodeURIComponent(side)}&collateral_ltc=${encodeURIComponent(col)}&leverage=${encodeURIComponent(lev)}`);
    if (res.ok) { state.perpSim = await res.json(); renderPerps(); }
  } else if (act === 'run-ref-sim') {
    const h = document.getElementById('refHandleInput')?.value || '888.ltc';
    const v = document.getElementById('refVolInput')?.value || '200000';
    const res = await fetch(`/v1/growth/referral-sim?handle=${encodeURIComponent(h)}&volume_usd=${encodeURIComponent(v)}`);
    if (res.ok) { state.refSim = await res.json(); renderDevelopers(); }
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

document.addEventListener('input', e => {
  if (e.target && e.target.id === 'sweepRangeInput') {
    const n = Number(e.target.value || 0);
    state.ltc20SweepCount = n;
    const ob = state.ltc20Orderbook;
    if (!ob) return;
    const isZh = lang === 'zh';
    const maxS = ob.cards.length;
    const badge = document.getElementById('sweepCountBadge');
    if (badge) badge.textContent = `${n} / ${maxS} ${isZh ? '张' : 'Cards'}`;
    document.querySelectorAll('[data-cardidx]').forEach(el => {
      el.classList.toggle('swept', Number(el.dataset.cardidx) < n);
    });
    const zone = document.getElementById('sweepSummaryZone');
    if (zone) {
      if (n > 0) {
        const sl = ob.cards.slice(0, n);
        const tSum = sl.reduce((s, c) => s + Number(c.amount), 0);
        const lSum = sl.reduce((s, c) => s + Number(c.ask_ltc), 0);
        const uSum = sl.reduce((s, c) => s + Number(c.ask_usd), 0);
        zone.innerHTML = `
          <span style="font-size:13px;font-weight:800;color:#fde68a;margin-right:8px;">
            ${isZh ? `合买 ${tSum.toLocaleString()} 枚 ${ob.display_ticker} · 总价 Ł ${lSum.toFixed(4)} (~$${uSum.toFixed(2)})` : `${tSum.toLocaleString()} ${ob.display_ticker} · Ł ${lSum.toFixed(4)}`}
          </span>
          <button class="emerald-btn" style="padding:6px 13px;font-size:12px;" data-action="exec-sweep-buy" data-tick="${esc(ob.ticker)}" type="button">
            ⚡ ${isZh ? `一键打包扫走这 ${n} 张` : `Sweep ${n} Cards`}
          </button>
        `;
      } else {
        zone.innerHTML = `<span class="muted" style="font-size:12px;">${isZh ? '（往右拉滑条，自动勾选最便宜的前几张卡一次性买走）' : '(Drag slider right to sweep cheapest floor cards in 1 tx)'}</span>`;
      }
    }
  } else if (e.target && e.target.id === 'ltc20SearchTickInput') {
    state.ltc20BoardSearch = e.target.value || '';
    renderArtifacts();
    const el = document.getElementById('ltc20SearchTickInput');
    if (el) {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }
});
document.addEventListener('change', e => {
  if (e.target && e.target.id === 'marketBuyerSelect') {
    state.marketBuyerHandle = e.target.value;
  }
});

init();

// ============================================================================================
// ⑨ 老域名复活 · 永久档案馆 (Permaweb): legacy .ltc/.lite name revival + permanent archive engine
// Talks only to our own /v1/permaweb/* API (CSP connect-src 'self'); the server queries the ord gateway.
// ============================================================================================
const PW = { names: null, held: null, quote: null, inspect: null, busy: '', err: '',
  namesInput: '888.ltc, 777.ltc, whale.ltc, ai.ltc, vault.lite, halving.lite',
  addrInput: 'ltc1qrmzsmeg7x8nqdqmdngna6q52p98khmk0hwpd6a', manifestInput: '' };

function pwFmtBytes(n) {
  if (n >= 1e9) return (n / 1e9).toFixed(2) + ' GB';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + ' MB';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + ' KB';
  return n + ' B';
}

async function pwGet(url) {
  const r = await fetch(url);
  const j = await r.json().catch(() => ({ error: 'HTTP ' + r.status }));
  if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status));
  return j;
}

function pwStatusBadge(row) {
  if (row.status === 'registered') return '<span class="badge b-ok">已被注册（能用）</span>';
  if (row.status === 'available') return '<span class="badge b-info">还没人注册</span>';
  if (row.status === 'invalid') return `<span class="badge b-bad">格式不算域名</span>`;
  return '<span class="badge b-warn">查询失败</span>';
}

function pwNamesTable() {
  if (!PW.names) return '';
  const s = PW.names.summary;
  const rows = PW.names.names.map(r => {
    const reg = r.registration || {};
    return `<tr>
      <td class="mono">${esc(r.name || r.input)}</td>
      <td>${pwStatusBadge(r)}${r.reason ? `<div class="muted" style="font-size:11px">${esc(r.reason)}</div>` : ''}</td>
      <td class="mono">${reg.height ? '#' + esc(reg.height) : '—'}</td>
      <td class="mono" title="${esc(reg.owner || '')}">${reg.owner ? esc(shortHash(reg.owner, 10)) : '—'}</td>
      <td>${r.points_to ? '<span class="badge b-purple">已指向网站</span>' : (r.status === 'registered' ? '<span class="muted">空着，可以建站</span>' : '—')}</td>
    </tr>`;
  }).join('');
  return `<div class="highlight-banner" style="margin:10px 0;">已注册 ${s.registered} 个 · 没人注册 ${s.available} 个 · 格式不对 ${s.invalid} 个${s.error ? ' · 查询失败 ' + s.error + ' 个' : ''}</div>
    <div class="table-wrap"><table><thead><tr><th>域名</th><th>状态</th><th>第一个刻的区块</th><th>主人地址</th><th>指向</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function pwHeldTable() {
  if (!PW.held) return '';
  const h = PW.held;
  const rows = h.names.map(r => {
    const ok = r.verdict === 'valid_first';
    const first = r.first_registration || {};
    return `<tr>
      <td class="mono">${esc(r.name || '?')}</td>
      <td>${ok ? '<span class="badge b-ok">✅ 有效：你是第一个刻的</span>' : (r.verdict === 'error' ? '<span class="badge b-warn">查询失败</span>' : '<span class="badge b-bad">❌ 重名：别人先刻了</span>')}</td>
      <td class="mono">${r.inscribed_height ? '#' + esc(r.inscribed_height) : '—'}</td>
      <td class="mono">${!ok && first.height ? '#' + esc(first.height) + ' · ' + esc(shortHash(first.owner || '', 8)) : '—'}</td>
    </tr>`;
  }).join('');
  return `<div class="highlight-banner" style="margin:10px 0;">扫了 ${h.inscriptions_scanned} 个铭文：✅ 有效域名 ${h.valid_first} 个 · ❌ 重名无效 ${h.later_duplicate} 个${h.truncated ? '（铭文太多，只扫了前一部分）' : ''}</div>
    ${h.names.length ? `<div class="table-wrap"><table><thead><tr><th>域名</th><th>结论</th><th>你刻的区块</th><th>真正的第一个</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<div class="muted">这个地址里没有找到域名铭文。</div>'}`;
}

function pwQuoteBox() {
  const q = PW.quote;
  if (!q) return '';
  const usd = q.network_fee_usd != null ? `≈ $${esc(q.network_fee_usd)}` : '';
  return `<div class="archive-card" style="border-color:#10b981;margin-top:12px;">
      <div style="font-size:18px;font-weight:800;color:#34d399;">手续费 ${esc(q.network_fee_ltc)} LTC ${usd}</div>
      <div class="kv-row"><span>${q.original_bytes ? '原始大小 / 压缩后' : '要存的大小'}</span><span class="mono">${q.original_bytes ? pwFmtBytes(q.original_bytes) + ' → ' : ''}${pwFmtBytes(q.stored_bytes)}</span></div>
      <div class="kv-row"><span>切成几块</span><span class="mono">${esc(q.data_chunks)} 块数据 + ${esc(q.parity_chunks)} 块备份 + 1 个清单</span></div>
      <div class="kv-row"><span>押在铭文里的零钱（还是你的）</span><span class="mono">${esc(q.postage_ltc)} LTC</span></div>
      <div class="kv-row"><span>当前手续费档位</span><span class="mono">${esc(q.fee_rate_lit_per_vb)} lit/vB${q.ltc_usd ? ' · LTC $' + esc(q.ltc_usd) : ''}</span></div>
      <div class="kv-row"><span>大约多久刻完</span><span class="mono">${esc(q.est_blocks)} 个区块 ≈ ${esc(q.est_minutes)} 分钟</span></div>
      <div class="muted" style="font-size:12px;margin-top:6px;">每组 ${esc(q.group_size)} 块里丢 1 块也能自动补回来。价格按实时手续费算，链上拥堵时会变贵。</div>
    </div>`;
}

function pwInspectBox() {
  const m = PW.inspect;
  if (!m) return '';
  return `<div class="archive-card" style="margin-top:12px;">
      <h4>${esc(m.name || '未命名文件')}</h4>
      <div class="kv-row"><span>类型 / 大小</span><span class="mono">${esc(m.mime)} · ${pwFmtBytes(m.size)}</span></div>
      <div class="kv-row"><span>分块</span><span class="mono">${esc(m.data_chunks)} 数据 + ${esc(m.parity_chunks)} 备份</span></div>
      <div class="kv-row"><span>文件指纹</span><span class="mono">${esc(shortHash(m.sha256, 16))}</span></div>
      ${m.note ? `<div class="muted">${esc(m.note)}</div>` : ''}
      <a class="primary-btn" style="display:inline-block;margin-top:10px;text-decoration:none;" href="/v1/permaweb/download?id=${encodeURIComponent(m.manifest_id)}">从链上拼回来并下载（自动核对指纹）</a>
    </div>`;
}

function renderPermaweb() {
  const el = document.getElementById('panel-permaweb');
  if (!el) return;
  const busy = PW.busy ? `<div class="highlight-banner">⏳ ${esc(PW.busy)}</div>` : '';
  const err = PW.err ? `<div class="error-msg">${esc(PW.err)}</div>` : '';
  el.innerHTML = `
    <div class="card">
      <h3><span>🐔 老域名复活：2023 年刻的 .ltc / .lite 现在能当真域名用了</span><span class="badge b-ok">实时链上数据</span></h3>
      <div class="section-note">新出的莱特币"永久网页"浏览器 noshi 定了规矩：铭文内容就是一行 <span class="mono">名字.结尾</span>，<b>谁第一个刻的谁就是主人，2023 年的老铭文也算</b>。有了域名就能挂一个永久网站、绑收款地址。下面直接查链上的真实登记情况。</div>
      ${busy}${err}
      <div class="two-col">
        <div>
          <div class="field-box"><label>按域名查（逗号或换行隔开，一次最多 200 个）</label>
            <textarea id="pwNamesInput" rows="3" style="width:100%;" class="inline-input mono">${esc(PW.namesInput)}</textarea></div>
          <button class="primary-btn" data-pw="names" type="button">查这些域名</button>
        </div>
        <div>
          <div class="field-box"><label>按钱包地址查：这个地址手里哪些域名有效、哪些是重名</label>
            <input id="pwAddrInput" class="inline-input mono" type="text" placeholder="ltc1q..." value="${esc(PW.addrInput)}"></div>
          <button class="emerald-btn" data-pw="held" type="button">体检这个地址（大约半分钟）</button>
        </div>
      </div>
      ${pwNamesTable()}
      ${pwHeldTable()}
    </div>

    <div class="two-col">
      <div class="card">
        <h3><span>📜 永久保存报价：族谱、家书、相册、作品</span></h3>
        <div class="section-note">选一个文件，浏览器先在你电脑上压缩（文件不会上传），再按莱特币实时手续费报价。参考：BAWK 存 413MB 的 AI 模型，只花了大约 42 美元。</div>
        <input id="pwFileInput" type="file" style="color-scheme:dark;">
        <div class="quick-samples" style="margin-top:8px;">
          <button class="chip" data-pw="preset" data-bytes="10000000" type="button">📖 一本族谱 10MB</button>
          <button class="chip" data-pw="preset" data-bytes="100000000" type="button">🖼️ 一本相册 100MB</button>
          <button class="chip" data-pw="preset" data-bytes="413400000" type="button">🐔 BAWK 模型 413MB</button>
        </div>
        ${pwQuoteBox()}
        <div class="section-note" style="margin-top:12px;">打包上链（在你自己的电脑上，平台不碰私钥）：</div>
        <pre class="code-box" style="white-space:pre-wrap;word-break:break-all;">python3 -m litesight.permavault pack 族谱.pdf --out 族谱包
# 用你自己的 ord 钱包刻: ord wallet batch --fee-rate 1 --batch 族谱包/ord-batch.yaml
python3 -m litesight.permavault finalize --plan 族谱包/plan.json --ord-output ord-output.json --out manifest.json
# 最后把 manifest.json 刻上去，它的编号就是这个文件的永久地址</pre>
      </div>

      <div class="card">
        <h3><span>🔓 从链上还原文件</span></h3>
        <div class="section-note">输入清单铭文的编号，自动把所有碎块从莱特币上拼回来，逐块核对指纹，丢了的块用备份补齐。</div>
        <div class="search-bar">
          <input id="pwManifestInput" class="inline-input mono" type="text" placeholder="清单铭文编号，例如 3b84…c62i0" value="${esc(PW.manifestInput)}">
          <button class="primary-btn" data-pw="inspect" type="button">查看</button>
        </div>
        ${pwInspectBox()}
        <div class="muted" style="font-size:12px;margin-top:10px;">数据来自公开索引 index.noshi.cc；正式上线时换成我们自己跑的莱特币节点和索引。</div>
      </div>
    </div>`;
}

async function pwCompressedSize(file) {
  if (typeof CompressionStream === 'undefined') return file.size;
  try {
    const stream = file.stream().pipeThrough(new CompressionStream('gzip'));
    const reader = stream.getReader();
    let total = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; total += value.length; }
    return Math.min(total, file.size);
  } catch (_) { return file.size; }
}

async function pwRun(kind, label, fn) {
  PW.busy = label; PW.err = ''; renderPermaweb();
  try { await fn(); } catch (e) { PW.err = String(e.message || e); }
  PW.busy = ''; renderPermaweb();
}

document.addEventListener('click', e => {
  const btn = e.target.closest('[data-pw]');
  if (!btn) return;
  const kind = btn.dataset.pw;
  if (kind === 'names') {
    const v = document.getElementById('pwNamesInput').value; PW.namesInput = v;
    pwRun(kind, '正在查链上登记…', async () => { PW.names = await pwGet('/v1/permaweb/names?names=' + encodeURIComponent(v)); });
  } else if (kind === 'held') {
    const v = document.getElementById('pwAddrInput').value.trim(); PW.addrInput = v;
    pwRun(kind, '正在逐个检查这个地址里的铭文…', async () => { PW.held = await pwGet('/v1/permaweb/held?address=' + encodeURIComponent(v)); });
  } else if (kind === 'preset') {
    const b = btn.dataset.bytes;
    pwRun(kind, '正在按实时手续费报价…', async () => { PW.quote = await pwGet('/v1/permaweb/quote?bytes=' + b); });
  } else if (kind === 'inspect') {
    const v = document.getElementById('pwManifestInput').value.trim(); PW.manifestInput = v;
    pwRun(kind, '正在读取链上清单…', async () => { PW.inspect = await pwGet('/v1/permaweb/inspect?id=' + encodeURIComponent(v)); });
  }
});

document.addEventListener('change', e => {
  if (e.target && e.target.id === 'pwFileInput' && e.target.files && e.target.files[0]) {
    const f = e.target.files[0];
    pwRun('file', `正在本地压缩 ${f.name}（不会上传）…`, async () => {
      const stored = await pwCompressedSize(f);
      PW.quote = await pwGet(`/v1/permaweb/quote?bytes=${stored}&original_bytes=${f.size}`);
    });
  }
});

renderPermaweb();
