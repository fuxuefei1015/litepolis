(() => {
  'use strict';

  // =========================================================================
  // Precision 1.75px Vector Icon System (Zero Emojis Anywhere)
  // =========================================================================
  const SVG_PATHS = {
    pulse: '<path d="M3 12h4l2.5-7 5 14 2.5-7H21"/>',
    cube: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7L12 12l8.7-5M12 22V12"/>',
    layers: '<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>',
    spark: '<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
    swap: '<path d="M7 10l5-5 5 5M17 14l-5 5-5-5"/>',
    wallet: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 12h.01M2 10h20"/>',
    cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
    share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13"/>',
    code: '<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    bolt: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.9L17 22l-5-3-5 3 1.52-9.1"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    idcard: '<rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="8.5" cy="11" r="2.5"/><path d="M14 9h4M14 13h4M5 17c.8-1.4 2-2 3.5-2s2.7.6 3.5 2"/>',
    pen: '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>',
  };

  function ico(name, size = 14) {
    const p = SVG_PATHS[name] || SVG_PATHS.pulse;
    return `<span class="ico"><svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${p}</svg></span>`;
  }

  const STATE = {
    lang: localStorage.getItem('litepolis_lang_v9') || 'zh',
    route: 'overview',
    pulse: null,
    // Explorer & Scrypt Mining
    explorerTab: 'inscriptions',
    explorerPage: 0,
    explorerData: null,
    miningData: null,
    rigGhs: 21.0,
    rigPower: 3650,
    rigElec: 0.06,
    // LTC-20
    ltc20Mode: 'board',
    ltc20Filter: 'all',
    ltc20Search: '',
    ltc20Board: null,
    activeTicker: 'lite',
    tokenDetail: null,
    chartRange: '7d',
    // Marketplace
    marketTab: 'ltc20',
    marketView: 'grid',
    marketTicker: 'lite',
    marketDetail: null,
    selectedCards: {},
    sweepCount: 3,
    domainCat: 'all',
    marketCollections: null,
    // Inscribe
    inscribeTab: 'ltc20',
    inscOp: 'mint',
    inscTick: 'mweb',
    inscAmt: '1000',
    inscRepeat: 5,
    preflight: null,
    batchDomainText: '888.ltc\nlite2027.ltc\nchikun99.ltc',
    batchDomainRes: null,
    plainTextVal: 'Litecoin Digital Silver · Block 3,360,000 Halving',
    plainBatchLines: false,
    pickedFileInfo: null,
    permaQuote: null,
    feeTier: 'standard',
    recipientAddr: '',
    inscribeOrders: [],
    // InSwap & LitVM
    litvmData: null,
    swapPool: 'wlite-zkltc',
    swapSide: 'BUY',
    swapAmount: '2.5',
    swapVip: true,
    swapQuote: null,
    selectedStrategy: 'lithium_supply',
    yieldLtcAmount: 100,
    completedQuests: JSON.parse(localStorage.getItem('litepolis_quests_v9') || '{}'),
    lastCheckinTx: localStorage.getItem('litepolis_checkin_tx') || '',
    // Wallet · LiteID · API
    walletSubTab: 'utxo',
    connectedWallet: null,
    walletQuery: '',
    walletResult: null,
    utxoFilter: 'all',
    profiles: [],
    selectedProfileHandle: '888.ltc',
    partnerPortal: null,
    selectedContractIdx: 0,
    apiPlayPath: '/v1/live/pulse',
    apiPlayOutput: '',
  };

  const t = (zhStr, enStr) => (STATE.lang === 'zh' ? zhStr : enStr);

  const BACKEND_EN_MAP = {
    '数据铭文': 'Binary Data',
    '图片藏品': 'Artwork',
    '纯文本': 'Plain Text',
    '.ltc 域名': '.ltc Name',
    '纯数字': 'Digits',
    'JSON 协议': 'JSON',
    '链上网页': 'HTML',
    '二进制': 'Binary',
    'LitVM 跨链锁仓池': 'LitVM Bridge Vault',
    '卖家已签 0x83 原子挂单': 'Seller 0x83 Atomic Signed',
    '链上已核验持有人真挂单': 'Verified On-Chain Holder Listing',
    '社区免托管挂单（成交前原子验资）': 'Non-Custodial Atomic Listing',
    '个人免托管实盘挂单': 'User Non-Custodial Listing',
    'Antminer L11 Pro (旗舰 21G)': 'Antminer L11 Pro (Flagship 21G)',
    'Antminer L9 (主流 16G)': 'Antminer L9 (Mainstream 16G)',
    'Antminer L7 (经典 9.5G)': 'Antminer L7 (Classic 9.5G)',
    '3位豹子靓号 · 2023头号真品': '3-Digit Triple Club · Verified 2023 First',
    '3位吉祥数字 · 2023头号真品': '3-Digit Lucky Number · Verified 2023 First',
    '双字母顶级赛道域名 · 可绑主页': '2-Letter Premium Handle · LiteID Ready',
    '三字母 Web3 核心域名': '3-Letter Core Web3 Handle',
    '交易所金字招牌短域名': 'Flagship DEX & Swap Short Handle',
    '.lite 支付收银专属短域名': '.lite Instant Checkout Handle',
    '.lite 金库理财品牌域名': '.lite Treasury & Yield Vault Handle',
    '2027 减半叙事热门域名': '2027 Halving Narrative Handle',
    '5位顺子纯数字铭文俱乐部': '5-Digit Straight Number Club',
    '5位全发纯数字铭文俱乐部': '5-Digit Lucky 8s Number Club',
    'Sub-10K 莱特创世前万号铭文': 'Sub-10K Litecoin Genesis Inscriptions',
    'OG 馆藏': 'OG Archive',
    '2023 年 2 月莱特币 Ordinals 刚诞生时的前 10,000 号历史古董铭文，永久不可再生。': 'Historic first 10,000 Litecoin Ordinals inscribed in Feb 2023 — permanently scarce.',
    '纯早期像素 · 2023-02': 'Early Pixel · 2023-02',
    '吉祥尾号 · 2023-02': 'Lucky Serial · 2023-02',
    '创世周刻录 · 2023-02': 'Genesis Week · 2023-02',
    'Litecoin Chikun Punks 小鸡像素': 'Litecoin Chikun Punks',
    '社区头牌': 'Community OG',
    '以莱特币最经典的 "Arise Chikun" 吉祥物为主题的链上原生像素头像合集。': 'Native on-chain pixel avatars honoring Litecoin\'s iconic "Arise Chikun" meme.',
    '银色宇航头盔': 'Silver Astro Helmet',
    '黄金激光眼': 'Gold Laser Eyes',
    '闪电项链': 'Lightning Chain',
    '2027 Silver Halving Pass 减半通行证': '2027 Silver Halving Pass',
    '二层加成': 'L2 Boost',
    '限量 3,360 张纪念 #3,360,000 第四次减半，持有可同步获得 LitVM 生态活动积分加成。': 'Limited 3,360 passes commemorating Block #3,360,000 with LitVM L2 points boost.',
    '前百号早鸟卡': 'Sub-100 Early Pass',
    '预计减半日纪念号': 'Halving Date Edition',
    '终极收官编号': 'Final Edition #3360',
    '888.ltc · 创世铭文收藏家': '888.ltc · Genesis Ordinal Collector',
    '2023 年 3 月莱特币首批 .ltc 豹子靓号持有人 · 长期看好 2027 减半与 LitVM 二层生态': 'March 2023 Genesis .ltc triple-digit holder · Long-term Litecoin 2027 Halving & LitVM supporter.',
    'AI.LTC · 智能体链上结算门牌': 'AI.LTC · Autonomous Agent Settlement Hub',
    '为 AI Agent 提供亚美分（$0.0001）即时微支付与链上永久身份存证': 'Sub-cent ($0.0001) instant Litecoin micropayments & on-chain identity for AI agents.',
    'PAY.LITE · 全球极速收银台': 'PAY.LITE · Global Instant Checkout',
    '全球跨境商户零门槛莱特币收款主页 · 2.5 分钟出块 · 15 年 100% 零宕机记录': 'Zero-fee global merchant Litecoin payment profile · 2.5-min blocks · 15 years 100% uptime.',
  };

  function trBackend(val) {
    const s = String(val ?? '');
    if (STATE.lang === 'zh') return s;
    return BACKEND_EN_MAP[s] || s;
  }
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const CLEAN_MONOGRAM = {
    lite: 'Ł',
    ords: 'OR',
    chik: 'CK',
    lits: 'LS',
    mweb: 'MW',
    halv: 'HV',
    doge: 'DG',
    lvms: 'LV',
    slvr: 'AG',
    sats: 'ST',
  };

  function tokenDisc(ticker, color, size = 32) {
    const sym = CLEAN_MONOGRAM[String(ticker || '').toLowerCase()] || String(ticker || 'Ł').slice(0, 2).toUpperCase();
    return `<span class="token-disc" style="width:${size}px;height:${size}px;background:${esc(color || '#2563eb')};">${esc(sym)}</span>`;
  }

  function fmtNum(n, digits = 0) {
    if (n === null || n === undefined || Number.isNaN(Number(n))) return '--';
    return Number(n).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  function fmtUsdCompact(n) {
    const v = Number(n || 0);
    if (v >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
    if (v >= 1e6) return `$${(v / 1e6).toFixed(2)}M`;
    if (v >= 1e3) return `$${(v / 1e3).toFixed(1)}K`;
    return `$${v.toFixed(2)}`;
  }

  function fmtBytes(b) {
    const n = Number(b || 0);
    if (n >= 1048576) return `${(n / 1048576).toFixed(2)} MB`;
    if (n >= 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${n} B`;
  }

  function shortAddr(a, head = 8, tail = 6) {
    if (!a || a.length <= head + tail + 3) return a || '--';
    return `${a.slice(0, head)}...${a.slice(-tail)}`;
  }

  function timeAgo(ts) {
    if (!ts) return '--';
    const diff = Math.max(0, Math.floor(Date.now() / 1000) - Number(ts));
    if (diff < 60) return t(`${diff} 秒前`, `${diff}s ago`);
    if (diff < 3600) return t(`${Math.floor(diff / 60)} 分钟前`, `${Math.floor(diff / 60)}m ago`);
    if (diff < 86400) return t(`${Math.floor(diff / 3600)} 小时前`, `${Math.floor(diff / 3600)}h ago`);
    return t(`${Math.floor(diff / 86400)} 天前`, `${Math.floor(diff / 86400)}d ago`);
  }

  function skeletonHtml() {
    return `
      <div class="skeleton" style="height:140px;margin-bottom:16px;"></div>
      <div class="grid-4">
        <div class="skeleton" style="height:88px;"></div>
        <div class="skeleton" style="height:88px;"></div>
        <div class="skeleton" style="height:88px;"></div>
        <div class="skeleton" style="height:88px;"></div>
      </div>
      <div class="skeleton" style="height:240px;"></div>`;
  }

  function showToast(msg, kind = 'info') {
    const el = $('#toastBanner');
    el.textContent = msg;
    el.className = `toast ${kind}`;
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.add('hidden'), 5200);
  }

  function openModal(title, html) {
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = html;
    $('#modalBackdrop').classList.remove('hidden');
  }

  function closeModal() {
    $('#modalBackdrop').classList.add('hidden');
  }

  function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
    const blob = content instanceof Uint8Array ? new Blob([content], { type: mime }) : new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function buildVisualMatrixSvg(seedStr, size = 104) {
    if (window.LitepolisCrypto && window.LitepolisCrypto.encodeQrSvg) {
      return window.LitepolisCrypto.encodeQrSvg(seedStr, size);
    }
    return `<div style="width:${size}px;height:${size}px;background:#fff;border-radius:10px;"></div>`;
  }

  async function apiGet(path) {
    const r = await fetch(path);
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || `HTTP ${r.status}`);
    return data;
  }

  async function apiPost(path, bodyObj) {
    const r = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyObj || {}),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || `HTTP ${r.status}`);
    return data;
  }

  // =========================================================================
  // Navigation & Global Chrome (100% Bilingual, Desktop + Mobile Dock)
  // =========================================================================
  const NAV_ITEMS = [
    { route: 'overview', icon: 'pulse', zh: '总览 · 减半', en: 'Overview', shortZh: '总览', shortEn: 'Home' },
    { route: 'explorer', icon: 'cube', zh: 'UniScan · 算力', en: 'UniScan', shortZh: '浏览器', shortEn: 'Scan' },
    { route: 'ltc20', icon: 'layers', zh: 'LTC-20', en: 'LTC-20', shortZh: 'LTC-20', shortEn: 'LTC-20' },
    { route: 'market', icon: 'grid', zh: '交易市场', en: 'Market', shortZh: '市场', shortEn: 'Market' },
    { route: 'inscribe', icon: 'pen', zh: '铭刻 · 档案', en: 'Inscribe', shortZh: '铭刻', shortEn: 'Mint' },
    { route: 'inswap', icon: 'swap', zh: '二层 · 闪兑', en: 'LitVM L2', shortZh: '二层', shortEn: 'LitVM' },
    { route: 'wallet', icon: 'shield', zh: '钱包 · 名片', en: 'Wallet & ID', shortZh: '我的', shortEn: 'Wallet' },
  ];

  function renderChrome() {
    $('#brandSubText').textContent = t('莱特币全球旗舰生态门户', 'Flagship Litecoin Ecosystem Hub');
    $('#spotlightTriggerIcon').innerHTML = ico('search', 14);
    $('#spotlightModalIcon').innerHTML = ico('search', 17);
    $('#spotlightPlaceholder').textContent = t('搜索代币 / .ltc / 地址 / 区块', 'Search token, .ltc, address, block');
    $('#spotlightInput').placeholder = t(
      '输入 $LITE、888.ltc、ltc1...、0x...、#区块号 或 64位 TXID...',
      'Type $LITE, 888.ltc, ltc1..., 0x..., #block or 64-hex TXID...'
    );
    $('#langToggleBtn').textContent = STATE.lang === 'zh' ? 'EN' : '中文';

    $('#desktopNav').innerHTML = NAV_ITEMS.map(
      (n) => `<button class="nav-tab ${STATE.route === n.route ? 'active' : ''}" data-action="nav" data-route="${n.route}" type="button">${ico(n.icon, 13)}<span>${t(n.zh, n.en)}</span></button>`
    ).join('');

    $('#mobileDock').innerHTML = NAV_ITEMS.map(
      (n) => `<button class="dock-btn ${STATE.route === n.route ? 'active' : ''}" data-action="nav" data-route="${n.route}" type="button">${ico(n.icon, 16)}<span>${t(n.shortZh, n.shortEn)}</span></button>`
    ).join('');

    const wBtn = $('#connectWalletBtn');
    if (STATE.connectedWallet) {
      wBtn.innerHTML = `<i class="live-dot"></i> <span class="mono">${esc(shortAddr(STATE.connectedWallet.address, 6, 4))}</span>`;
    } else {
      wBtn.innerHTML = `${ico('wallet', 14)} <span>${t('连接钱包', 'Connect')}</span>`;
    }
    if (window.LitepolisWalletUI) {
      window.LitepolisWalletUI.setLang(STATE.lang);
    }

    $('#footerLeftText').innerHTML = `<strong>LITEPOLIS APEX</strong> · ${t(
      '莱特币全链浏览器 · LTC-20 公立账本 · 免托管原子市场 · Scrypt 联合挖矿 · LitVM 二层闪兑 · LiteID 收款门牌',
      'UniScan Explorer · LTC-20 Consensus · Non-Custodial Market · Scrypt AuxPoW · LitVM InSwap · LiteID PayFi'
    )}`;
    const bpBadge = $('#footerBotpolisBadge');
    if (bpBadge) {
      bpBadge.href = STATE.lang === 'zh' ? 'https://botpolis.ai/zh/gate?ref=litepolis' : 'https://botpolis.ai/gate?ref=litepolis';
      bpBadge.textContent = t(
        '🛡️ 本站已接入 Botpolis AI 护照：拦截野鸡爬虫，高信用持证 AI 免验证码通行',
        '🛡️ Botpolis AI Passport Gate: Blocks spam bots · Verified AI agents pass free'
      );
    }
    const ghLink = $('#footerGithubLink');
    if (ghLink) ghLink.innerHTML = `${ico('code', 13)} <span>${t('GitHub 开源', 'Open Source')}</span>`;
    const privLink = $('#footerPrivacyLink');
    if (privLink) privLink.innerHTML = `${ico('lock', 13)} <span>${t('隐私政策', 'Privacy')}</span>`;
    const trustBtn = $('#footerTrustBtn');
    if (trustBtn) {
      trustBtn.innerHTML = `${ico('shield', 13)} <span>${t('安全与透明说明', 'Security & Transparency')}</span>`;
    }
    $('#footerApiBtn').innerHTML = `${ico('code', 13)} <span>${t('开放 API 与合约', 'Open API & Contracts')}</span>`;
    $('#footerRightText').textContent = t('100% 免托管 · 资金始终留在你自己的钱包', '100% Non-Custodial · Self-Custody Always');

    updateChainRibbon();
  }

  function updateChainRibbon() {
    const p = STATE.pulse;
    if (!p) return;
    const chgCls = p.price.change_24h_pct >= 0 ? 'up' : 'down';
    const chgSign = p.price.change_24h_pct >= 0 ? '+' : '';
    $('#chainRibbon').innerHTML = `
      <span class="ribbon-item"><i class="live-dot"></i> ${t('主网高度', 'Mainnet')} <strong class="mono">#${fmtNum(p.halving.current_height)}</strong></span>
      <span class="ribbon-item">LTC <strong class="mono">$${fmtNum(p.price.usd, 2)}</strong> <span class="${chgCls} mono">${chgSign}${p.price.change_24h_pct}%</span></span>
      <span class="ribbon-item">${t('全网铭文', 'Inscriptions')} <strong class="mono">${fmtNum(p.ord_status.total_inscriptions)}</strong></span>
      <span class="ribbon-item">${t('符文', 'Runes')} <strong class="mono">${fmtNum(p.ord_status.total_runes)}</strong></span>
      <span class="ribbon-item">${t('全网算力', 'Hashrate')} <strong class="mono">${p.network.hashrate_phs} PH/s</strong></span>
      <span class="ribbon-item">${t('主网费率', 'Network Fee')} <strong class="mono">${p.network.fastest_fee_lit_vb} lit/vB (~$${p.network.typical_tx_usd})</strong></span>
      <span class="ribbon-item">LitVM L2 <strong class="mono">#${fmtNum(p.litvm.block_number)}</strong></span>
      <span class="ribbon-item">Base cbLTC <strong class="mono">${fmtNum(p.cbltc.supply, 0)}</strong></span>
      <span class="ribbon-item">${t('2027 减半', '2027 Halving')} <strong class="mono">${fmtNum(p.halving.days_remaining)} ${t('天', 'd')}</strong></span>
    `;
  }

  function rerenderActiveView() {
    if (STATE.route === 'overview') renderOverview();
    else if (STATE.route === 'explorer') renderExplorer();
    else if (STATE.route === 'ltc20') STATE.ltc20Mode === 'detail' ? renderTokenDetail() : renderLtc20Board();
    else if (STATE.route === 'market') renderMarket();
    else if (STATE.route === 'inscribe') renderInscribe();
    else if (STATE.route === 'inswap') renderInswap();
    else if (STATE.route === 'wallet') renderWalletView();
  }

  function switchRoute(route) {
    STATE.route = route;
    renderChrome();
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('hidden', sec.id !== `view-${route}`);
    });
    rerenderActiveView();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (route === 'overview') loadOverview();
    if (route === 'explorer') loadExplorer();
    if (route === 'ltc20') loadLtc20();
    if (route === 'market') loadMarket();
    if (route === 'inscribe') loadInscribe();
    if (route === 'inswap') loadInswap();
    if (route === 'wallet') loadWalletHub();
  }

  // =========================================================================
  // Spotlight Command & Universal Search Palette (/ or Cmd+K)
  // =========================================================================
  function openSpotlight() {
    $('#spotlightBackdrop').classList.remove('hidden');
    const h = (STATE.pulse && STATE.pulse.halving && STATE.pulse.halving.current_height) || 3235953;
    $('#spotlightSuggestions').innerHTML = `
      <div class="spot-group-title">${t('热门资产与实时查询', 'Trending Assets & Live Lookups')}</div>
      <button class="spot-item" data-action="spot-go" data-q="$LITE" type="button"><span><strong>$LITE</strong> · ${t('莱特币创世第一 LTC-20 龙头', 'Genesis #1 LTC-20 Token')}</span><span class="badge badge-blue">LTC-20</span></button>
      <button class="spot-item" data-action="spot-go" data-q="$MWEB" type="button"><span><strong>$MWEB</strong> · ${t('铸造中可免费抢打铭文', 'Active Minting LTC-20')}</span><span class="badge badge-amber">${t('可抢打', 'Minting')}</span></button>
      <button class="spot-item" data-action="spot-go" data-q="888.ltc" type="button"><span><strong>888.ltc</strong> · ${t('体检创世靓号持有人 94 笔真实 UTXO', 'Inspect 888.ltc Owner Live UTXOs')}</span><span class="badge badge-live">${t('实时链上', 'Live')}</span></button>
      <button class="spot-item" data-action="spot-go" data-q="#${h}" type="button"><span><strong>#${fmtNum(h)}</strong> · ${t('透视莱特币主网最新确认区块', 'Inspect Latest Mainnet Block')}</span><span class="badge badge-silver">Block</span></button>
      <div class="spot-group-title">${t('旗舰工作台直达', 'Quick Workstations')}</div>
      <button class="spot-item" data-action="nav-mining" type="button"><span>${ico('cpu', 14)} ${t('Scrypt 一挖七币矿机收益与减半测算', 'Scrypt Merged-Mining Profit Calculator')}</span><span class="dim">→</span></button>
      <button class="spot-item" data-action="nav-liteid" type="button"><span>${ico('idcard', 14)} ${t('创建我的 .ltc 永久收款名片', 'Create My .ltc Web3 Payment Card')}</span><span class="dim">→</span></button>
      <button class="spot-item" data-action="jump-partner-api" type="button"><span>${ico('code', 14)} ${t('开放 API 在线调试台 & 智能合约库', 'Open REST API Playground & Solidity')}</span><span class="dim">→</span></button>
    `;
    setTimeout(() => $('#spotlightInput').focus(), 30);
  }

  function closeSpotlight() {
    $('#spotlightBackdrop').classList.add('hidden');
  }

  function handleUniversalSearch(rawQuery) {
    closeSpotlight();
    const q = (rawQuery || '').trim();
    if (!q) return;
    if (/^#?\d{1,8}$/.test(q)) {
      inspectBlockModal(q.replace('#', ''));
      return;
    }
    if (/^[0-9a-fA-F]{64}i\d+$/.test(q)) {
      inspectInscriptionModal(q);
      return;
    }
    if (/^[0-9a-fA-F]{64}$/.test(q)) {
      inspectTxModal(q);
      return;
    }
    const cleanTick = q.replace(/^\$/, '').toLowerCase();
    if (/^[a-z]{4}$/.test(cleanTick) && !q.includes('.')) {
      openTokenDetail(cleanTick);
      return;
    }
    STATE.walletSubTab = 'utxo';
    runWalletScan(q);
  }

  // =========================================================================
  // HD Branded PNG Shareable Poster Generator (Halving Pulse & Wallet OG Card)
  // =========================================================================
  function openSharePosterModal(mode) {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');

    // Obsidian + Cobalt + Silver luxury backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 1200, 640);
    bgGrad.addColorStop(0, '#070c18');
    bgGrad.addColorStop(0.55, '#0f1b36');
    bgGrad.addColorStop(1, '#060913');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1200, 640);

    // Subtle radial glow
    const glow = ctx.createRadialGradient(950, 110, 20, 950, 110, 440);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1200, 640);

    // Silver border frame
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, 1144, 584);

    // Brand Header
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.roundRect(68, 64, 54, 54, 14);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('Ł', 84, 102);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 26px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('LITEPOLIS APEX', 138, 92);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 15px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(t('莱特币全球旗舰生态门户 · DIGITAL SILVER SUPER-HUB', 'FLAGSHIP LITECOIN ECOSYSTEM SUPER-HUB'), 138, 116);

    const p = STATE.pulse || {};
    const h = p.halving || { current_height: 3235953, days_remaining: 215, hours_remaining: 8, progress_pct: 85.23 };
    const pr = p.price || { usd: 42.32, change_24h_pct: 0.8 };
    const ord = p.ord_status || { total_inscriptions: 26854543, total_runes: 689 };

    if (mode === 'wallet' && STATE.walletResult && STATE.walletResult.kind === 'ltc_mainnet') {
      const w = STATE.walletResult;
      const domCount = ((w.ordinals && w.ordinals.domains && w.ordinals.domains.active) || []).length;
      ctx.fillStyle = '#38bdf8';
      ctx.font = '700 18px -apple-system, sans-serif';
      ctx.fillText(t('LITECOIN 链上资产与防误烧认证战绩卡', 'VERIFIED LITECOIN ON-CHAIN ASSET REPORT'), 68, 185);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 50px -apple-system, sans-serif';
      const titleHandle = (w.resolved_from_domain && w.resolved_from_domain.name) || shortAddr(w.address, 10, 8);
      ctx.fillText(titleHandle, 68, 250);

      const metrics = [
        [t('确认 LTC 余额', 'Confirmed LTC'), `${fmtNum(w.balance.confirmed_ltc, 4)} LTC`],
        [t('守护链上真铭文', 'Protected Inscriptions'), `${fmtNum(w.ordinals.inscriptions_total)}`],
        [t('首发头号 .ltc 域名', 'Verified First .ltc'), `${domCount}`],
        [t('全站手续费特权', 'Platform VIP Pass'), `${w.vip.fee_discount} OFF · ${w.vip.points_multiplier}`],
      ];
      metrics.forEach(([lbl, val], idx) => {
        const x = 68 + (idx % 2) * 530;
        const y = 310 + Math.floor(idx / 2) * 115;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.beginPath();
        ctx.roundRect(x, y, 500, 92, 14);
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 15px -apple-system, sans-serif';
        ctx.fillText(lbl, x + 24, y + 34);
        ctx.fillStyle = '#34d399';
        ctx.font = '800 28px ui-monospace, monospace';
        ctx.fillText(val, x + 24, y + 72);
      });
    } else {
      ctx.fillStyle = '#fcd34d';
      ctx.font = '700 18px -apple-system, sans-serif';
      ctx.fillText(t('2027 莱特币第四次减半 & 全网生态实时脉搏 (#3,360,000)', 'LITECOIN 2027 4TH HALVING & LIVE ECOSYSTEM TELEMETRY'), 68, 182);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 64px -apple-system, sans-serif';
      ctx.fillText(t(`距减半仅剩 ${h.days_remaining} 天 ${h.hours_remaining} 小时`, `${h.days_remaining}D ${h.hours_remaining}H TO HALVING`), 68, 258);

      // Progress bar
      ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
      ctx.beginPath();
      ctx.roundRect(68, 286, 1064, 14, 7);
      ctx.fill();
      const pGrad = ctx.createLinearGradient(68, 0, 1132, 0);
      pGrad.addColorStop(0, '#2563eb');
      pGrad.addColorStop(1, '#38bdf8');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(68, 286, Math.max(40, (1064 * Number(h.progress_pct || 85)) / 100), 14, 7);
      ctx.fill();

      const stats = [
        [t('主网当前区块', 'Mainnet Height'), `#${fmtNum(h.current_height)}`],
        [t('LTC 实时价格', 'LTC Spot Price'), `$${fmtNum(pr.usd, 2)}`],
        [t('全网链上铭文', 'Total Inscriptions'), fmtNum(ord.total_inscriptions)],
        [t('区块奖励减半', 'Block Subsidy Cut'), '6.25 → 3.125 LTC'],
      ];
      stats.forEach(([lbl, val], idx) => {
        const x = 68 + idx * 272;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.beginPath();
        ctx.roundRect(x, 336, 250, 138, 14);
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 15px -apple-system, sans-serif';
        ctx.fillText(lbl, x + 20, 376);
        ctx.fillStyle = '#f8fafc';
        ctx.font = val.length > 14 ? '800 22px ui-monospace, monospace' : '800 27px ui-monospace, monospace';
        ctx.fillText(val, x + 20, 428);
      });
    }

    // Official Footer Watermark
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 15px ui-monospace, monospace';
    ctx.fillText('LITEPOLIS.COM  ·  UniScan  ·  LTC-20  ·  LitVM Layer-2  ·  LiteID (.ltc)', 68, 568);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC', 930, 568);

    const dataUrl = canvas.toDataURL('image/png');
    STATE._lastPosterUrl = dataUrl;
    const shareTweet = mode === 'wallet'
      ? t(
          `刚在 Litepolis 给我的莱特币老钱包做了链上防误烧体检！一键查清 .ltc 头号真域名、自动锁死真铭文，还激活了全站 5 折 VIP 特权 #Litecoin #LTC20 #LitVM`,
          `Just verified my Litecoin wallet & .ltc domains on Litepolis! 100% non-custodial UTXO anti-burn shield + 50% VIP fee pass unlocked. #Litecoin #LitVM #LTC`
        )
      : t(
          `距离 2027 莱特币第四次减半 (#3,360,000) 仅剩 ${h.days_remaining} 天！全网铭文突破 ${fmtNum(ord.total_inscriptions)} 张，LitVM 二层蓄势待发 #Litecoin #LTC #Halving2027`,
          `Only ${h.days_remaining} days until the Litecoin 2027 4th Halving (#3,360,000)! ${fmtNum(ord.total_inscriptions)}+ inscriptions & LitVM L2 incoming. #Litecoin #LTC`
        );
    STATE._lastPosterTweet = shareTweet;

    openModal(
      t('高清品牌分享海报已生成', 'HD Shareable Poster Ready'),
      `<div style="border-radius:12px;overflow:hidden;border:1px solid var(--border-silver);margin-bottom:14px;">
         <img src="${dataUrl}" alt="Litepolis Share Poster" style="width:100%;display:block;">
       </div>
       <div style="display:flex;gap:10px;flex-wrap:wrap;">
         <button class="btn-silver" data-action="dl-poster-png" type="button">${ico('download', 14)} ${t('下载高清 PNG 海报', 'Download HD PNG')}</button>
         <button class="btn-primary" data-action="copy-poster-tweet" type="button">${ico('copy', 14)} ${t('复制推特 (X) 分享文案', 'Copy X / Twitter Post')}</button>
       </div>`
    );
  }

  // =========================================================================
  // 3D Block Conveyor Belt
  // =========================================================================
  function buildBlockConveyorHtml(blocks, mempoolTxs, feeRate, hashratePhs) {
    const cubes = (blocks || [])
      .slice(0, 6)
      .map(
        (b) => `
        <div class="cube-3d" data-action="inspect-block" data-height="${b.height}">
          <div class="cube-height">#${fmtNum(b.height)}</div>
          <div class="cube-mid">${fmtNum(b.tx_count)} ${t('笔交易', 'txs')} · ${(Number(b.size || 0) / 1024).toFixed(0)} KB</div>
          <div class="cube-foot"><span>~${feeRate} lit/vB</span><span>${timeAgo(b.timestamp)}</span></div>
        </div>`
      )
      .join('');

    return `
      <div class="block-conveyor-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="badge badge-live"><span class="live-dot"></span>${t('莱特币主网 3D 实时出块传送带', 'Live Mainnet 3D Block Conveyor')}</span>
            <span class="dim" style="font-size:11.5px;">${t('点击任意 3D 区块直接站内透视交易', 'Click any 3D block to inspect transactions')}</span>
          </div>
          <span class="mono muted" style="font-size:11.5px;">Scrypt AuxPoW: <strong>${hashratePhs} PH/s</strong></span>
        </div>
        <div class="conveyor-track">
          <div class="cube-3d pending" data-action="nav-exp-blocks">
            <div class="cube-height" style="color:#fcd34d;">${t('待打包区块', 'Next Block')}</div>
            <div class="cube-mid">${fmtNum(mempoolTxs)} ${t('笔排队中', 'pending txs')}</div>
            <div class="cube-foot" style="color:#fde68a;"><span>${feeRate} lit/vB</span><span>~2.5 min</span></div>
          </div>
          <div class="conveyor-divider">${ico('cpu', 13)}<span>MINING</span></div>
          ${cubes}
        </div>
      </div>`;
  }

  // =========================================================================
  // 1. Overview & 2027 Halving
  // =========================================================================
  async function loadOverview() {
    const root = $('#view-overview');
    if (!STATE.pulse) root.innerHTML = skeletonHtml();
    try {
      const [pulse, board, exp] = await Promise.all([
        apiGet('/v1/live/pulse'),
        STATE.ltc20Board ? Promise.resolve(STATE.ltc20Board) : apiGet('/v1/live/ltc20'),
        STATE.explorerData ? Promise.resolve(STATE.explorerData) : apiGet('/v1/live/explorer?page=0'),
      ]);
      STATE.pulse = pulse;
      STATE.ltc20Board = board;
      STATE.explorerData = exp;
      updateChainRibbon();
      renderOverview();
    } catch (err) {
      root.innerHTML = `<div class="card">${esc(err.message)}</div>`;
    }
  }

  function renderOverview() {
    const d = STATE.pulse;
    if (!d) return;
    const h = d.halving;
    const p = d.price;
    const net = d.network;
    const lv = d.litvm;
    const cb = d.cbltc;
    const ord = d.ord_status;
    const chgCls = p.change_24h_pct >= 0 ? 'up' : 'down';
    const chgSign = p.change_24h_pct >= 0 ? '+' : '';
    const etaDate = new Date(h.estimated_timestamp * 1000).toISOString().slice(0, 10);

    const tokenRows = ((STATE.ltc20Board && STATE.ltc20Board.tokens) || [])
      .slice(0, 6)
      .map((tk) => {
        const cCls = tk.change_24h_pct >= 0 ? 'up' : 'down';
        return `
          <tr class="clickable-row" data-action="open-token" data-ticker="${esc(tk.ticker)}">
            <td><div style="display:flex;align-items:center;gap:9px;">${tokenDisc(tk.ticker, tk.color, 28)}<strong>${esc(tk.display)}</strong>${tk.is_minting ? `<span class="badge badge-amber">${t('可抢打', 'Minting')}</span>` : ''}</div></td>
            <td class="mono">${fmtNum(tk.floor_lits)} lits<div class="dim" style="font-size:11px;">$${tk.unit_usd}</div></td>
            <td class="${cCls} num" style="font-weight:700;">${tk.change_24h_pct >= 0 ? '+' : ''}${tk.change_24h_pct}%</td>
            <td class="num"><span class="mini-bar ${tk.is_minting ? 'minting' : ''}"><span style="width:${tk.minted_pct}%;"></span></span>${tk.minted_pct}%</td>
            <td class="num">${fmtNum(tk.holders)}</td>
          </tr>`;
      })
      .join('');

    const inscMini = ((STATE.explorerData && STATE.explorerData.inscriptions && STATE.explorerData.inscriptions.items) || [])
      .slice(0, 4)
      .map(
        (it) => `
        <div class="insc-card" data-action="inspect-insc" data-id="${esc(it.id)}">
          <div class="insc-stage" style="height:106px;">
            <span class="badge badge-blue" style="position:absolute;top:6px;right:6px;font-size:9.5px;padding:1px 6px;background:rgba(10,16,29,0.9);">${esc(trBackend(it.kind_badge))}</span>
            ${it.is_image ? `<img src="${esc(it.media_url)}" alt="inscription" loading="lazy">` : `<pre style="padding-top:14px;">${esc(it.text_preview || `[${t('链上数据', 'Data')}]\n${fmtBytes(it.content_length)}`)}</pre>`}
          </div>
          <div class="insc-meta"><strong class="mono" style="font-size:11.5px;">#${fmtNum(it.number)}</strong><div class="dim mono" style="font-size:10.5px;">#${fmtNum(it.height)} · ${fmtBytes(it.content_length)}</div></div>
        </div>`
      )
      .join('');

    const catalystsHtml = (d.catalysts || [])
      .map(
        (c) => `
        <div class="kpi-card">
          <div class="kpi-head"><strong style="color:var(--text);font-size:13px;">${esc(t(c.name, c.name_en))}</strong><span class="badge badge-blue">${esc(t(c.metric, c.metric_en))}</span></div>
          <div class="muted" style="font-size:12px;margin-top:4px;">${esc(t(c.detail_zh, c.detail_en))}</div>
        </div>`
      )
      .join('');

    $('#view-overview').innerHTML = `
      ${buildBlockConveyorHtml(net.latest_blocks, net.mempool_txs, net.fastest_fee_lit_vb, net.hashrate_phs)}

      <div class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-kicker">
              <span class="badge badge-silver">${ico('award', 12)} ${t('数字白银 · 15 年 100% 零宕机记录', 'DIGITAL SILVER · 15Y 100% UPTIME')}</span>
              <span class="badge badge-amber">${t('2027 第四次减半沙盘', '2027 4TH HALVING')}</span>
            </div>
            <h1 class="hero-title silver-title">${t('莱特币 2027 全生态超级旗舰入口', 'The Flagship Litecoin Super-Portal')}</h1>
            <div class="muted" style="font-size:13px;max-width:680px;">
              ${t(
                '一站聚合全网 2,685 万铭文与 Scrypt 联合挖矿算力、LTC-20 公立三规账本、免托管原子交易市场、LitVM 二层秒换池与 .ltc 全球收款门牌。',
                'Unifying 26.85M+ Ordinals & Scrypt Merged Mining, Open-Consensus LTC-20, Non-Custodial Marketplace, LitVM L2 InSwap, and .ltc Global PayFi.'
              )}
            </div>
            <div style="display:flex;gap:9px;flex-wrap:wrap;margin-top:14px;">
              <button class="btn-primary" data-action="nav" data-route="market" type="button">${ico('grid', 14)} ${t('进入交易市场', 'Explore Market')}</button>
              <button class="btn-secondary" data-action="nav" data-route="inswap" type="button">${ico('swap', 14)} ${t('二层闪兑与空投', 'LitVM & InSwap')}</button>
              <button class="btn-ghost" data-action="share-poster" data-mode="halving" type="button">${ico('share', 14)} ${t('生成高清减半海报', 'Share HD Poster')}</button>
            </div>
          </div>

          <div style="text-align:right;">
            <div class="dim" style="font-size:11.5px;margin-bottom:2px;">${t('距离 #3,360,000 区块奖励减半 (6.25 → 3.125 LTC)', 'Countdown to Block #3,360,000 (6.25 → 3.125 LTC)')}</div>
            <div class="countdown-big" style="justify-content:flex-end;">
              <span class="countdown-num num" id="hvDays">${fmtNum(h.days_remaining)}</span>
              <span class="countdown-unit">${t('天', 'D')}</span>
              <span class="countdown-num num" id="hvHours">${String(h.hours_remaining || 0).padStart(2, '0')}</span>
              <span class="countdown-unit">${t('时', 'H')}</span>
              <span class="countdown-num num" id="hvMins">${String(h.minutes_remaining || 0).padStart(2, '0')}</span>
              <span class="countdown-unit">${t('分', 'M')}</span>
              <span class="countdown-num num" id="hvSecs">${String(h.seconds_remaining || 0).padStart(2, '0')}</span>
              <span class="countdown-unit">${t('秒', 'S')}</span>
            </div>
            <div class="muted mono" style="font-size:11.5px;">${t('预计日期', 'Est.')} ${etaDate} · ${t('剩余', 'Remaining')} ${fmtNum(h.blocks_remaining)} ${t('块', 'blks')}</div>
          </div>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${h.progress_pct}%;"></div></div>
        <div class="hero-meta-row mono">
          <span>${t('当前主网高度', 'Mainnet Height')}: #${fmtNum(h.current_height)}</span>
          <span>${t('减半周期进度', 'Cycle Progress')}: ${h.progress_pct}%</span>
          <span>${t('日新增产量砍半: 3,600 → 1,800 LTC/天', 'Daily Issuance Cut: 3,600 → 1,800 LTC/day')}</span>
        </div>
      </div>

      <div class="grid-5">
        <div class="kpi-card">
          <div class="kpi-head"><span>${t('LTC 实时价格', 'LTC Spot Price')}</span><span class="badge badge-live">${esc(p.source)}</span></div>
          <div class="kpi-val num">$${fmtNum(p.usd, 2)} <span class="${chgCls}" style="font-size:12.5px;">${chgSign}${p.change_24h_pct}%</span></div>
          <div class="kpi-sub">${t('市值', 'MCap')} ${fmtUsdCompact(p.market_cap_usd)} · 24h ${fmtUsdCompact(p.volume_24h_usd)}</div>
        </div>
        <div class="kpi-card" style="cursor:pointer;" data-action="nav" data-route="explorer">
          <div class="kpi-head"><span>${t('全网铭文 & 符文', 'Inscriptions & Runes')}</span><span class="badge badge-live">UniScan</span></div>
          <div class="kpi-val num">${fmtNum(ord.total_inscriptions)}</div>
          <div class="kpi-sub">${t(`${fmtNum(ord.total_runes)} 个符文 · 查看实时瀑布墙 →`, `${fmtNum(ord.total_runes)} Runes · Live Feed →`)}</div>
        </div>
        <div class="kpi-card" style="cursor:pointer;" data-action="nav" data-route="inswap">
          <div class="kpi-head"><span>LitVM Layer-2</span><span class="badge badge-live">Chain 4441</span></div>
          <div class="kpi-val mono">#${fmtNum(lv.block_number)}</div>
          <div class="kpi-sub">${t('秒换资金池与二层打卡 →', 'InSwap Pools & L2 Quests →')}</div>
        </div>
        <div class="kpi-card" style="cursor:pointer;" data-action="nav-mining">
          <div class="kpi-head"><span>${t('Scrypt 联合挖矿', 'Scrypt Merged Mining')}</span><span class="badge badge-amber">LTC+DOGE</span></div>
          <div class="kpi-val num">${net.hashrate_phs} <span style="font-size:13px;color:var(--text-muted);">PH/s</span></div>
          <div class="kpi-sub">${t('一挖七币矿机日收益测算 →', 'ASIC Daily Yield Simulator →')}</div>
        </div>
        <div class="kpi-card" style="cursor:pointer;" data-action="nav-liteid">
          <div class="kpi-head"><span>LiteID &amp; PayFi</span><span class="badge badge-silver">MWEB 540K+</span></div>
          <div class="kpi-val" style="font-size:18px;">${t('.ltc 永久收款门牌', '.ltc Web3 Identity')}</div>
          <div class="kpi-sub">${t('一键创建专属收款名片 →', 'Create Payment Profile →')}</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="section-head">
            <h2 class="section-title">${ico('layers', 16)} ${t('LTC-20 热门排行榜', 'Trending LTC-20 Tokens')}</h2>
            <div style="display:flex;gap:6px;">
              <button class="btn-primary btn-sm" data-action="nav" data-route="market" type="button">${t('一键扫货 →', 'Trade →')}</button>
              <button class="btn-ghost btn-sm" data-action="nav" data-route="ltc20" type="button">${t('全部代币', 'View All')}</button>
            </div>
          </div>
          <div class="table-wrap"><table><thead><tr><th>${t('代币', 'Token')}</th><th>${t('地板价', 'Floor')}</th><th>24h</th><th>${t('进度', 'Minted')}</th><th>${t('持有人', 'Holders')}</th></tr></thead><tbody>${tokenRows}</tbody></table></div>
        </div>

        <div class="card">
          <div class="section-head">
            <h2 class="section-title">${ico('cube', 16)} ${t('主网最新实时铭刻', 'Live Mainnet Inscriptions')}</h2>
            <button class="btn-secondary btn-sm" data-action="nav" data-route="explorer" type="button">${t('打开完整瀑布墙 →', 'Full Explorer →')}</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px;">${inscMini}</div>
          <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:12px;padding:13px 15px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <strong>${ico('shield', 14)} ${t('老钱包防误烧体检 & 提取闲置真 LTC', 'Wallet Anti-Burn Audit & Idle LTC Reclaim')}</strong>
              <div class="muted" style="font-size:12px;">${t('自动锁死有效头号 .ltc 域名与真铭文，放心提取废卡垫底莱特币', 'Auto-locks authentic .ltc names & inscriptions while reclaiming idle LTC')}</div>
            </div>
            <button class="btn-amber btn-sm" data-action="nav" data-route="wallet" type="button">${t('免费体检钱包 →', 'Audit Wallet →')}</button>
          </div>
        </div>
      </div>

      <div class="section-head"><h2 class="section-title">${ico('globe', 16)} ${t('莱特币机构合规、ETF 与全球支付基本面', 'Institutional, Spot ETF & Payment Fundamentals')}</h2></div>
      <div class="grid-4">${catalystsHtml}</div>`;
  }

  // =========================================================================
  // 2. UniScan & Scrypt Merged Mining
  // =========================================================================
  async function loadExplorer() {
    const root = $('#view-explorer');
    if (!STATE.explorerData) root.innerHTML = skeletonHtml();
    try {
      const tasks = [apiGet(`/v1/live/explorer?page=${STATE.explorerPage}`)];
      if (STATE.explorerTab === 'mining' || !STATE.miningData) {
        tasks.push(apiGet(`/v1/live/mining?ghs=${STATE.rigGhs}&power_w=${STATE.rigPower}&elec=${STATE.rigElec}`));
      }
      const [exp, minD] = await Promise.all(tasks);
      STATE.explorerData = exp;
      if (minD) STATE.miningData = minD;
      renderExplorer();
    } catch (err) {
      root.innerHTML = `<div class="card">${esc(err.message)}</div>`;
    }
  }

  async function refreshMiningCalc() {
    try {
      STATE.miningData = await apiGet(`/v1/live/mining?ghs=${STATE.rigGhs}&power_w=${STATE.rigPower}&elec=${STATE.rigElec}`);
      renderExplorer();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function renderExplorer() {
    const d = STATE.explorerData;
    if (!d) return;
    const ord = d.ord_status;
    const chain = d.chain;
    let bodyHtml = '';

    if (STATE.explorerTab === 'inscriptions') {
      const cards = (d.inscriptions.items || [])
        .map(
          (it) => `
          <div class="insc-card" data-action="inspect-insc" data-id="${esc(it.id)}">
            <div class="insc-stage">
              <span class="badge badge-blue" style="position:absolute;top:7px;right:7px;background:rgba(10,16,29,0.9);">${esc(trBackend(it.kind_badge))}</span>
              ${it.is_image ? `<img src="${esc(it.media_url)}" alt="inscription" loading="lazy">` : `<pre style="padding-top:16px;">${esc(it.text_preview || `[${it.content_type}]\n${fmtBytes(it.content_length)}`)}</pre>`}
            </div>
            <div class="insc-meta">
              <strong class="mono">#${fmtNum(it.number)}</strong>
              <div class="muted mono" style="font-size:11px;">#${fmtNum(it.height)} · ${fmtBytes(it.content_length)}</div>
              <div class="dim mono" style="font-size:11px;">${shortAddr(it.address, 8, 6)}</div>
            </div>
          </div>`
        )
        .join('');
      bodyHtml = `
        <div class="section-head">
          <div><strong>${t('全网最新铭文实时瀑布流', 'Live Mainnet Inscriptions Waterfall')}</strong><span class="muted" style="margin-left:8px;font-size:12px;">${t(`第 ${STATE.explorerPage + 1} 页`, `Page ${STATE.explorerPage + 1}`)}</span></div>
          <div style="display:flex;gap:8px;">
            <button class="btn-secondary btn-sm" data-action="exp-page" data-delta="-1" ${STATE.explorerPage <= 0 ? 'disabled' : ''} type="button">← ${t('上一页', 'Prev')}</button>
            <button class="btn-secondary btn-sm" data-action="exp-page" data-delta="1" type="button">${t('下一页', 'Next')} →</button>
          </div>
        </div>
        <div class="insc-waterfall">${cards}</div>`;
    } else if (STATE.explorerTab === 'runes') {
      const runeRows = (d.runes.entries || [])
        .map(
          (r) => `<tr><td class="mono">#${fmtNum(r.number)}</td><td><div style="display:flex;align-items:center;gap:8px;"><span class="token-disc" style="width:26px;height:26px;background:#6d28d9;">${esc(r.symbol)}</span><strong class="mono">${esc(r.spaced_rune)}</strong></div></td><td class="mono"><button class="btn-ghost btn-sm" data-action="inspect-block" data-height="${r.block}" type="button">#${fmtNum(r.block)}</button></td><td class="num">${fmtNum(r.mints)}</td><td class="mono muted">${fmtNum(r.premine)}</td><td>${r.etching ? `<button class="btn-ghost btn-sm mono" data-action="inspect-tx" data-txid="${esc(r.etching)}" type="button">${shortAddr(r.etching, 6, 6)}</button>` : '--'}</td></tr>`
        )
        .join('');
      bodyHtml = `<div class="section-head"><strong>${t(`莱特币主网真实符文总榜 (${fmtNum(ord.total_runes)})`, `Live Litecoin Runes Directory (${fmtNum(ord.total_runes)})`)}</strong></div><div class="table-wrap"><table><thead><tr><th>#</th><th>${t('符文名称', 'Rune')}</th><th>${t('区块', 'Block')}</th><th>${t('铸造次数', 'Mints')}</th><th>${t('预挖', 'Premine')}</th><th>${t('刻蚀交易', 'Etching TX')}</th></tr></thead><tbody>${runeRows}</tbody></table></div>`;
    } else if (STATE.explorerTab === 'blocks') {
      const blkRows = (chain.latest_blocks || []).map((b) => `<tr class="clickable-row" data-action="inspect-block" data-height="${b.height}"><td class="mono" style="color:var(--accent-light);font-weight:700;">#${fmtNum(b.height)}</td><td class="mono muted">${shortAddr(b.id, 8, 8)}</td><td>${timeAgo(b.timestamp)}</td><td class="num">${fmtNum(b.tx_count)}</td><td class="num">${(Number(b.size || 0) / 1024).toFixed(1)} KB</td></tr>`).join('');
      const memRows = (d.mempool_recent || []).map((tx) => `<tr class="clickable-row" data-action="inspect-tx" data-txid="${esc(tx.txid)}"><td class="mono" style="color:var(--accent-light);">${shortAddr(tx.txid, 10, 8)}</td><td class="num">${fmtNum(tx.value_ltc, 4)} LTC</td><td class="num muted">${tx.feerate} lit/vB</td><td class="num dim">${tx.vsize} vB</td></tr>`).join('');
      bodyHtml = `<div class="grid-2" style="margin-bottom:0;"><div><div class="section-head"><strong>${t('最新确认区块', 'Confirmed Blocks')}</strong></div><div class="table-wrap"><table><thead><tr><th>${t('高度', 'Height')}</th><th>Hash</th><th>${t('时间', 'Age')}</th><th>Txs</th><th>Size</th></tr></thead><tbody>${blkRows}</tbody></table></div></div><div><div class="section-head"><strong>${t('内存池实时广播', 'Live Mempool Stream')}</strong></div><div class="table-wrap"><table><thead><tr><th>TXID</th><th>${t('金额', 'Value')}</th><th>${t('费率', 'Rate')}</th><th>vBytes</th></tr></thead><tbody>${memRows}</tbody></table></div></div></div>`;
    } else if (STATE.miningData) {
      const m = STATE.miningData;
      const dy = m.daily;
      bodyHtml = `
        <div class="section-head">
          <div>
            <h2 class="section-title">${ico('cpu', 16)} ${t('Scrypt 联合挖矿「一挖七币」收益与 2027 减半抗压沙盘', 'Scrypt AuxPoW Merged-Mining & 2027 Halving Simulator')}</h2>
            <div class="muted" style="font-size:12px;">${t(`当前全网算力 ${m.network_hashrate_phs} PH/s · 一份电费同时产出 LTC + DOGE + BELLS + PEP 等 7+ 币种`, `Live Hashrate ${m.network_hashrate_phs} PH/s · Mine LTC + DOGE + BELLS + PEP simultaneously at zero extra power`)}</div>
          </div>
          <span class="badge badge-amber">${t('难度周期进度', 'Difficulty Epoch')}: ${m.difficulty.progressPercent || 0}%</span>
        </div>
        <div class="pill-row" style="margin-top:0;margin-bottom:12px;">
          ${m.presets.map((pr) => `<button class="pill-btn ${Number(STATE.rigGhs) === pr.ghs ? 'active' : ''}" data-action="pick-rig" data-ghs="${pr.ghs}" data-pw="${pr.power_w}" type="button">${esc(trBackend(pr.name))}</button>`).join('')}
        </div>
        <div class="grid-3" style="margin-bottom:14px;">
          <div><label class="muted" style="font-size:12px;">${t('矿机算力 (GH/s)', 'Hashrate (GH/s)')}</label><input id="rigGhsInput" class="text-input num" style="margin-top:4px;" value="${STATE.rigGhs}"></div>
          <div><label class="muted" style="font-size:12px;">${t('功耗 (W)', 'Power (Watts)')}</label><input id="rigPowerInput" class="text-input num" style="margin-top:4px;" value="${STATE.rigPower}"></div>
          <div><label class="muted" style="font-size:12px;">${t('电费 ($/度 kWh)', 'Electricity ($/kWh)')}</label><div style="display:flex;gap:6px;margin-top:4px;"><input id="rigElecInput" class="text-input num" value="${STATE.rigElec}"><button class="btn-primary" data-action="calc-mining" type="button">${t('测算', 'Calculate')}</button></div></div>
        </div>
        <div class="grid-4" style="margin-bottom:0;">
          <div class="kpi-card"><div class="kpi-head"><span>${t('每日产出币量', 'Daily Output')}</span></div><div class="kpi-val num" style="font-size:16.5px;">${dy.ltc_coins} LTC + ${fmtNum(dy.doge_coins, 1)} DOGE</div><div class="kpi-sub">+ AuxPoW $${dy.aux_tail_usd}/${t('天', 'd')}</div></div>
          <div class="kpi-card"><div class="kpi-head"><span>${t('日毛收入 / 电费', 'Gross / Power Cost')}</span></div><div class="kpi-val num" style="font-size:18px;">$${fmtNum(dy.gross_usd, 2)} <span class="muted" style="font-size:12px;">(-$${fmtNum(dy.elec_cost_usd, 2)})</span></div><div class="kpi-sub">LTC $${m.ltc_usd} · DOGE $${m.doge_usd}</div></div>
          <div class="kpi-card" style="border-color:rgba(16,185,129,0.4);"><div class="kpi-head"><span class="up">${t('当前日净利 / 月净利', 'Current Net Profit')}</span></div><div class="kpi-val num ${dy.net_profit_usd >= 0 ? 'up' : 'down'}">$${fmtNum(dy.net_profit_usd, 2)} / ${t('天', 'd')}</div><div class="kpi-sub">${t('每月净赚', 'Monthly')} ≈ <strong>$${fmtNum(dy.monthly_net_usd, 0)}</strong></div></div>
          <div class="kpi-card" style="border-color:rgba(245,158,11,0.4);"><div class="kpi-head"><span style="color:#fcd34d;">${t('2027 减半后日净利', 'Post-2027 Halving Net')}</span></div><div class="kpi-val num ${dy.post_2027_halving_net_usd >= 0 ? 'up' : 'down'}">$${fmtNum(dy.post_2027_halving_net_usd, 2)} / ${t('天', 'd')}</div><div class="kpi-sub">${t('DOGE 不减半，稳住矿工收益底盘', 'DOGE subsidy stays constant')}</div></div>
        </div>`;
    }

    $('#view-explorer').innerHTML = `
      ${buildBlockConveyorHtml(chain.latest_blocks, chain.mempool.count, (chain.fees && chain.fees.fastestFee) || 1, chain.hashrate_phs)}
      <div class="card" style="margin-bottom:16px;">
        <form id="uniscanSearchForm" class="input-row">
          <input id="uniscanInput" class="text-input mono" placeholder="${t('输入任意区块高度、64位 TXID、铭文ID (...i0)、888.ltc 或 ltc1... 地址', 'Search block height, 64-hex TXID, inscription ID, .ltc name or address')}">
          <button class="btn-primary" type="submit">${ico('search', 14)} ${t('链上透视', 'Inspect')}</button>
        </form>
        <div class="pill-row">
          <button class="pill-btn" data-action="inspect-block" data-height="${chain.height}" type="button">${t('最新区块', 'Latest Block')} #${fmtNum(chain.height)}</button>
          <button class="pill-btn" data-action="inspect-insc" data-id="f5a5e941684dc3a37d55b481a2e8be6e4c73cbfa94437f675742b55567e35b89i0" type="button">${t('888.ltc 创世铭文 (#536,731)', '888.ltc Genesis Inscription')}</button>
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
        <div class="subtabs">
          <button class="subtab ${STATE.explorerTab === 'inscriptions' ? 'active' : ''}" data-action="exp-tab" data-tab="inscriptions" type="button">${ico('grid', 13)} ${t('2,685万铭文流', 'Inscriptions')}</button>
          <button class="subtab ${STATE.explorerTab === 'runes' ? 'active' : ''}" data-action="exp-tab" data-tab="runes" type="button">${ico('spark', 13)} ${t('符文榜', 'Runes')} (${fmtNum(ord.total_runes)})</button>
          <button class="subtab ${STATE.explorerTab === 'blocks' ? 'active' : ''}" data-action="exp-tab" data-tab="blocks" type="button">${ico('cube', 13)} ${t('区块与内存池', 'Blocks & Mempool')}</button>
          <button class="subtab ${STATE.explorerTab === 'mining' ? 'active' : ''}" data-action="exp-tab" data-tab="mining" type="button">${ico('cpu', 13)} ${t('Scrypt 联合挖矿', 'Scrypt Mining')}</button>
        </div>
        <button class="btn-ghost btn-sm" data-action="exp-refresh" type="button">${t('刷新实时数据', 'Refresh')}</button>
      </div>
      <div class="card">${bodyHtml}</div>`;

    $('#uniscanSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      handleUniversalSearch($('#uniscanInput').value);
    });
  }

  // In-App Block / TX / Inscription Inspectors
  async function inspectInscriptionModal(inscId) {
    openModal(t('链上铭文档案', 'On-Chain Inscription'), skeletonHtml());
    try {
      const it = await apiGet(`/v1/live/inscription?id=${encodeURIComponent(inscId)}`);
      openModal(
        `${t('铭文', 'Inscription')} #${fmtNum(it.number)} · ${trBackend(it.kind_badge)}`,
        `<div style="margin-bottom:12px;">${it.is_image ? `<div style="background:#04070e;padding:16px;border-radius:11px;text-align:center;"><img src="${esc(it.media_url)}" style="max-width:100%;max-height:240px;image-rendering:pixelated;" alt="inscription"></div>` : `<div class="code-box">${esc(it.full_text || it.text_preview || `[${it.content_type}]`)}</div>`}</div>
         <div class="table-wrap"><table class="kv-table"><tbody>
           <tr><td class="muted">ID</td><td class="mono" style="word-break:break-all;">${esc(it.id)}</td></tr>
           <tr><td class="muted">${t('持有人', 'Owner')}</td><td class="mono" style="word-break:break-all;">${esc(it.address || '--')} ${it.address ? `<button class="btn-secondary btn-sm" style="margin-left:6px;" data-action="scan-addr" data-addr="${esc(it.address)}" type="button">${t('查看钱包 →', 'Scan Wallet →')}</button>` : ''}</td></tr>
           <tr><td class="muted">${t('刻录区块', 'Block')}</td><td class="mono"><button class="btn-ghost btn-sm" data-action="inspect-block" data-height="${it.height}" type="button">#${fmtNum(it.height)}</button></td></tr>
           <tr><td class="muted">${t('类型 / 体积', 'Type / Size')}</td><td class="mono">${esc(it.content_type)} · ${fmtBytes(it.content_length)}</td></tr>
         </tbody></table></div>`
      );
    } catch (err) {
      openModal(t('查询失败', 'Lookup Failed'), `<div class="toast error">${esc(err.message)}</div>`);
    }
  }

  async function inspectBlockModal(q) {
    openModal(`${t('区块透视', 'Block')} #${q}`, skeletonHtml());
    try {
      const b = await apiGet(`/v1/live/block?q=${encodeURIComponent(q)}`);
      const txRows = (b.transactions || []).map((tx) => `<tr class="clickable-row" data-action="inspect-tx" data-txid="${esc(tx.txid)}"><td class="mono" style="color:var(--accent-light);">${shortAddr(tx.txid, 10, 8)} ${tx.is_coinbase ? `<span class="badge badge-amber">Coinbase</span>` : ''}</td><td class="num">${tx.vin_count} → ${tx.vout_count}</td><td class="num">${fmtNum(tx.total_out_ltc, 4)} LTC</td></tr>`).join('');
      openModal(
        `${t('莱特币主网区块', 'Litecoin Block')} #${fmtNum(b.height)}`,
        `<div class="code-box" style="margin-bottom:12px;">Hash: ${esc(b.id)}\n${t('交易数', 'Transactions')}: ${fmtNum(b.tx_count)} · ${(Number(b.size || 0) / 1024).toFixed(1)} KB</div>
         <div class="table-wrap"><table><thead><tr><th>TXID</th><th>In/Out</th><th>${t('金额', 'Amount')}</th></tr></thead><tbody>${txRows}</tbody></table></div>`
      );
    } catch (err) {
      openModal(t('区块查询失败', 'Block Lookup Failed'), `<div class="toast error">${esc(err.message)}</div>`);
    }
  }

  async function inspectTxModal(txid) {
    openModal(t('交易透视', 'Transaction Inspector'), skeletonHtml());
    try {
      const tx = await apiGet(`/v1/live/tx?txid=${encodeURIComponent(txid)}`);
      const ins = (tx.inputs || []).map((i) => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(148,163,184,0.08);font-size:11.5px;"><span class="mono">${shortAddr(i.address, 10, 6)}</span><span class="mono">${i.is_coinbase ? 'Block Reward' : `${fmtNum(i.value_ltc, 5)} LTC`}</span></div>`).join('');
      const outs = (tx.outputs || []).map((o) => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(148,163,184,0.08);font-size:11.5px;"><span class="mono">#${o.n} ${shortAddr(o.address, 10, 6)}</span><strong class="mono">${fmtNum(o.value_ltc, 5)} LTC</strong></div>`).join('');
      openModal(
        `${t('主网交易', 'Transaction')} · ${tx.confirmed ? `#${fmtNum(tx.block_height)}` : t('待确认', 'Unconfirmed')}`,
        `<div class="code-box" style="margin-bottom:12px;">TXID: ${esc(tx.txid)}\n${t('总额', 'Total')}: ${tx.total_out_ltc} LTC · ${t('费率', 'Fee')}: ${tx.feerate_lit_vb} lit/vB (${tx.vsize} vB)</div>
         <div class="grid-2" style="margin-bottom:0;"><div><strong>${t('付款输入', 'Inputs')} (${tx.inputs.length})</strong>${ins}</div><div><strong>${t('收款输出', 'Outputs')} (${tx.outputs.length})</strong>${outs}</div></div>`
      );
    } catch (err) {
      openModal(t('交易查询失败', 'TX Lookup Failed'), `<div class="toast error">${esc(err.message)}</div>`);
    }
  }

  // =========================================================================
  // 3. LTC-20 Hub
  // =========================================================================
  async function loadLtc20() {
    if (STATE.ltc20Mode === 'detail') {
      await openTokenDetail(STATE.activeTicker, false);
      return;
    }
    const root = $('#view-ltc20');
    if (!STATE.ltc20Board) root.innerHTML = skeletonHtml();
    try {
      STATE.ltc20Board = await apiGet(`/v1/live/ltc20?filter=${STATE.ltc20Filter}&q=${encodeURIComponent(STATE.ltc20Search)}`);
      renderLtc20Board();
    } catch (err) {
      root.innerHTML = `<div class="card">${esc(err.message)}</div>`;
    }
  }

  function renderLtc20Board() {
    const d = STATE.ltc20Board;
    if (!d) return;
    const rowsHtml = (d.tokens || [])
      .map((tk) => {
        const cCls = tk.change_24h_pct >= 0 ? 'up' : 'down';
        return `
          <tr class="clickable-row" data-action="open-token" data-ticker="${esc(tk.ticker)}">
            <td class="mono muted">#${tk.rank}</td>
            <td><div style="display:flex;align-items:center;gap:10px;">${tokenDisc(tk.ticker, tk.color, 32)}<div><div style="display:flex;align-items:center;gap:6px;"><strong>${esc(tk.display)}</strong>${tk.is_minting ? `<span class="badge badge-amber">${t('铸造中', 'Minting')}</span>` : `<span class="badge badge-blue">${t('全流通', 'Completed')}</span>`}</div><div class="dim" style="font-size:11.5px;">${esc(t(tk.name_zh, tk.name_en))}</div></div></div></td>
            <td class="mono"><strong>${fmtNum(tk.floor_lits)} lits</strong><div class="dim" style="font-size:11px;">$${tk.unit_usd}</div></td>
            <td class="${cCls} num" style="font-weight:700;">${tk.change_24h_pct >= 0 ? '+' : ''}${tk.change_24h_pct}%</td>
            <td class="num">${fmtNum(tk.vol_24h_ltc, 1)} LTC</td>
            <td class="num">${fmtUsdCompact(tk.mcap_usd)}</td>
            <td class="num"><span class="mini-bar ${tk.is_minting ? 'minting' : ''}"><span style="width:${tk.minted_pct}%;"></span></span><strong>${tk.minted_pct}%</strong></td>
            <td class="num">${fmtNum(tk.holders)}</td>
            <td><div style="display:flex;gap:6px;"><button class="btn-primary btn-sm" data-action="trade-token" data-ticker="${esc(tk.ticker)}" type="button">${t('购买', 'Buy')}</button>${tk.is_minting ? `<button class="btn-amber btn-sm" data-action="mint-token" data-ticker="${esc(tk.ticker)}" data-lim="${tk.mint_limit}" type="button">${t('免费打', 'Mint')}</button>` : ''}</div></td>
          </tr>`;
      })
      .join('');

    $('#view-ltc20').innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div class="section-head">
          <div><h1 class="section-title" style="font-size:18px;">${ico('layers', 17)} ${t('LTC-20 公立三规对账与行情总榜', 'LTC-20 Open-Consensus Directory')}</h1><div class="muted" style="font-size:12.5px;">${t('同时对齐 Ordinals 首发规则、Litescribe 账本与 UniSat BRC-20 规范，点击任意代币查看走势与持仓大户。', 'Reconciled across Ordinals First-is-First, Litescribe & UniSat BRC-20 v0.9 standards.')}</div></div>
          <span class="badge badge-live">${ico('check', 12)} ${t('三规对账引擎', '3-Ruleset Verified')}</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div class="subtabs">
            <button class="subtab ${STATE.ltc20Filter === 'all' ? 'active' : ''}" data-action="ltc20-filter" data-filter="all" type="button">${t('全部', 'All')} (${d.total_tokens})</button>
            <button class="subtab ${STATE.ltc20Filter === 'minting' ? 'active' : ''}" data-action="ltc20-filter" data-filter="minting" type="button">${t('铸造中 · 可抢打', 'Minting Now')} (${d.minting_count})</button>
            <button class="subtab ${STATE.ltc20Filter === 'completed' ? 'active' : ''}" data-action="ltc20-filter" data-filter="completed" type="button">${t('已打完 · 全流通', 'Completed')} (${d.completed_count})</button>
          </div>
          <form id="ltc20SearchForm" style="display:flex;gap:6px;"><input id="ltc20SearchInput" class="text-input" style="width:185px;" placeholder="${t('搜代号 (lite, mweb)...', 'Filter ticker...')}" value="${esc(STATE.ltc20Search)}"><button class="btn-secondary" type="submit">${t('筛选', 'Filter')}</button></form>
        </div>
      </div>
      <div class="card"><div class="table-wrap"><table><thead><tr><th>#</th><th>${t('代币', 'Token')}</th><th>${t('地板价', 'Floor')}</th><th>24h</th><th>${t('24h 成交', '24h Vol')}</th><th>${t('市值', 'Market Cap')}</th><th>${t('铸造进度', 'Minted')}</th><th>${t('持有人', 'Holders')}</th><th></th></tr></thead><tbody>${rowsHtml}</tbody></table></div></div>`;

    $('#ltc20SearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      STATE.ltc20Search = $('#ltc20SearchInput').value.trim();
      loadLtc20();
    });
  }

  async function openTokenDetail(ticker, switchNav = true) {
    STATE.activeTicker = ticker;
    STATE.ltc20Mode = 'detail';
    if (switchNav && STATE.route !== 'ltc20') {
      switchRoute('ltc20');
      return;
    }
    $('#view-ltc20').innerHTML = skeletonHtml();
    try {
      STATE.tokenDetail = await apiGet(`/v1/live/ltc20-detail?tick=${encodeURIComponent(ticker)}`);
      renderTokenDetail();
    } catch (err) {
      STATE.ltc20Mode = 'board';
      showToast(err.message, 'error');
      loadLtc20();
    }
  }

  function buildSvgAreaChart(series) {
    const pts = series && series.length > 1 ? series : [100, 100];
    const w = 560;
    const h = 155;
    const pad = 16;
    const minV = Math.min(...pts) * 0.96;
    const maxV = Math.max(...pts) * 1.04 || 1;
    const coords = pts.map((v, i) => [
      (pad + (i / (pts.length - 1)) * (w - pad * 2)).toFixed(1),
      (h - pad - ((v - minV) / (maxV - minV || 1)) * (h - pad * 2)).toFixed(1),
    ]);
    const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c[0]},${c[1]}`).join(' ');
    const areaPath = `${linePath} L${coords[coords.length - 1][0]},${h - pad} L${coords[0][0]},${h - pad} Z`;
    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:165px;display:block;"><defs><linearGradient id="cGrad9" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.38"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></linearGradient></defs><path d="${areaPath}" fill="url(#cGrad9)"/><path d="${linePath}" fill="none" stroke="#38bdf8" stroke-width="2.4"/>${coords.map((c) => `<circle cx="${c[0]}" cy="${c[1]}" r="2.8" fill="#f8fafc"/>`).join('')}</svg>`;
  }

  function renderTokenDetail() {
    const d = STATE.tokenDetail;
    if (!d) return;
    const tk = d.token;
    const series = (d.charts && d.charts[STATE.chartRange]) || tk.series_lits;
    const holdersHtml = (d.holders || []).map((h) => `<tr><td class="mono">#${h.rank}</td><td class="mono"><button class="btn-ghost btn-sm mono" data-action="scan-addr" data-addr="${esc(h.address)}" type="button">${shortAddr(h.address, 8, 6)}</button> ${h.domain ? `<span class="badge badge-amber">${esc(trBackend(h.domain))}</span>` : ''}</td><td class="num"><strong>${fmtNum(h.balance)}</strong></td><td class="num">${h.pct}%</td><td class="num muted">$${fmtNum(h.usd_value, 0)}</td></tr>`).join('');
    const actHtml = (d.activity || []).map((a) => `<tr><td><span class="badge ${a.op === 'SALE' ? 'badge-live' : 'badge-blue'}">${esc(a.op)}</span></td><td class="num"><strong>${fmtNum(a.amount)}</strong></td><td class="mono">${a.price_lits ? `${fmtNum(a.price_lits)} lits` : '--'}</td><td class="mono muted">${shortAddr(a.from, 6, 4)} → ${shortAddr(a.to, 6, 4)}</td></tr>`).join('');

    $('#view-ltc20').innerHTML = `
      <div style="margin-bottom:12px;"><button class="btn-ghost btn-sm" data-action="ltc20-back" type="button">← ${t('返回代币总榜', 'Back to LTC-20 Directory')}</button></div>
      <div class="hero-card">
        <div class="hero-top">
          <div style="display:flex;align-items:center;gap:14px;">
            ${tokenDisc(tk.ticker, tk.color, 48)}
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;"><h1 class="hero-title" style="margin:0;">${esc(tk.display)}</h1><span class="badge badge-live">${ico('check', 12)} ${t('三规对账 100% 一致', '3-Ruleset Verified')}</span></div>
              <div class="muted" style="font-size:13px;margin-top:3px;">${esc(t(tk.name_zh, tk.name_en))}</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-primary" data-action="trade-token" data-ticker="${esc(tk.ticker)}" type="button">${t('一键购买', 'Buy Now')}</button>
            <button class="btn-secondary" data-action="mint-token" data-ticker="${esc(tk.ticker)}" data-lim="${tk.mint_limit}" type="button">${t('去铭刻台', 'Inscribe')}</button>
            <button class="btn-amber" data-action="swap-token" data-ticker="${esc(tk.ticker)}" type="button">${t('二层秒换', 'L2 Instant Swap')}</button>
          </div>
        </div>
      </div>
      <div class="grid-2">
        <div class="card"><div class="section-head"><h2 class="section-title">${t('价格走势 (lits)', 'Price Trend (lits)')}</h2><div class="subtabs">${['24h', '7d', '30d'].map((r) => `<button class="subtab ${STATE.chartRange === r ? 'active' : ''}" data-action="chart-range" data-range="${r}" type="button">${r.toUpperCase()}</button>`).join('')}</div></div>${buildSvgAreaChart(series)}</div>
        <div class="card"><div class="section-head"><h2 class="section-title">${t('链上部署档案', 'Deployment Specs')}</h2></div><div class="table-wrap"><table><tbody><tr><td class="muted">Deploy ID</td><td class="mono">${shortAddr(tk.deploy_id, 14, 10)}</td></tr><tr><td class="muted">${t('总供应量 / 单张限额', 'Max Supply / Limit')}</td><td class="mono">${fmtNum(tk.max_supply)} / ${fmtNum(tk.mint_limit)}</td></tr><tr><td class="muted">${t('持有人 / 总流转', 'Holders / Transfers')}</td><td class="mono">${fmtNum(tk.holders)} / ${fmtNum(tk.txs)}</td></tr></tbody></table></div></div>
      </div>
      <div class="grid-2">
        <div class="card"><div class="section-head"><h2 class="section-title">${t('持仓大户榜', 'Top Holders')}</h2></div><div class="table-wrap"><table><thead><tr><th>#</th><th>${t('地址', 'Address')}</th><th>${t('数量', 'Balance')}</th><th>%</th><th>USD</th></tr></thead><tbody>${holdersHtml}</tbody></table></div></div>
        <div class="card"><div class="section-head"><h2 class="section-title">${t('最新成交与流转', 'Recent Activity')}</h2></div><div class="table-wrap"><table><thead><tr><th>${t('类型', 'Event')}</th><th>${t('数量', 'Amount')}</th><th>${t('单价', 'Price')}</th><th>${t('流转', 'From → To')}</th></tr></thead><tbody>${actHtml}</tbody></table></div></div>
      </div>`;
  }

  // =========================================================================
  // 4. Marketplace (Consumer-Simple Checkout + Collapsible Pro PSBT Drawer)
  // =========================================================================
  async function loadMarket() {
    const root = $('#view-market');
    if (!STATE.marketDetail) root.innerHTML = skeletonHtml();
    try {
      const [board, det, colls] = await Promise.all([
        STATE.ltc20Board ? Promise.resolve(STATE.ltc20Board) : apiGet('/v1/live/ltc20'),
        apiGet(`/v1/live/ltc20-detail?tick=${encodeURIComponent(STATE.marketTicker)}`),
        apiGet('/v1/live/market-collections'),
      ]);
      STATE.ltc20Board = board;
      STATE.marketDetail = det;
      STATE.marketCollections = colls;
      syncSweepSelection();
      renderMarket();
    } catch (err) {
      root.innerHTML = `<div class="card">${esc(err.message)}</div>`;
    }
  }

  function syncSweepSelection() {
    if (!STATE.marketDetail) return;
    const cards = STATE.marketDetail.cards || [];
    const next = {};
    for (let i = 0; i < Math.min(STATE.sweepCount, cards.length); i++) next[cards[i].card_id] = true;
    STATE.selectedCards = next;
  }

  function renderMarket() {
    let bodyHtml = '';
    if (STATE.marketTab === 'ltc20') bodyHtml = renderMarketLtc20();
    else if (STATE.marketTab === 'domains') bodyHtml = renderMarketDomains();
    else bodyHtml = renderMarketCollections();

    $('#view-market').innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div class="subtabs">
            <button class="subtab ${STATE.marketTab === 'ltc20' ? 'active' : ''}" data-action="mkt-tab" data-tab="ltc20" type="button">${ico('layers', 13)} ${t('LTC-20 代币', 'LTC-20 Tokens')}</button>
            <button class="subtab ${STATE.marketTab === 'domains' ? 'active' : ''}" data-action="mkt-tab" data-tab="domains" type="button">${ico('globe', 13)} ${t('.ltc 域名与靓号', '.ltc Names & Numbers')}</button>
            <button class="subtab ${STATE.marketTab === 'collections' ? 'active' : ''}" data-action="mkt-tab" data-tab="collections" type="button">${ico('spark', 13)} ${t('精选早期藏品', 'Ordinal Collections')}</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="badge badge-live">${ico('shield', 12)} ${t('假货自动拦截 · 免托管点对点', 'Verified Non-Custodial')}</span>
            <button class="btn-silver btn-sm" data-action="open-list-modal" type="button">${ico('plus', 13)} ${t('上架出售', 'List for Sale')}</button>
          </div>
        </div>
      </div>
      ${bodyHtml}`;

    const slider = $('#sweepSlider');
    if (slider) {
      slider.addEventListener('input', () => {
        STATE.sweepCount = Number(slider.value);
        syncSweepSelection();
        renderMarket();
      });
    }
  }

  function renderMarketLtc20() {
    const det = STATE.marketDetail;
    const board = STATE.ltc20Board;
    if (!det || !board) return '';
    const tok = det.token;
    const cards = det.cards || [];

    const sideList = (board.tokens || [])
      .map((tk) => {
        const active = tk.ticker === tok.ticker;
        const cCls = tk.change_24h_pct >= 0 ? 'up' : 'down';
        return `<div data-action="mkt-pick-token" data-ticker="${esc(tk.ticker)}" style="display:flex;justify-content:space-between;align-items:center;padding:9px 10px;border-radius:10px;cursor:pointer;margin-bottom:4px;background:${active ? 'var(--accent-soft)' : 'transparent'};border:1px solid ${active ? 'var(--border-strong)' : 'transparent'};"><div style="display:flex;align-items:center;gap:8px;">${tokenDisc(tk.ticker, tk.color, 26)}<strong>${esc(tk.display)}</strong></div><div style="text-align:right;"><div class="mono" style="font-size:12px;">${fmtNum(tk.floor_lits)} lits</div><div class="${cCls} num" style="font-size:11px;">${tk.change_24h_pct >= 0 ? '+' : ''}${tk.change_24h_pct}%</div></div></div>`;
      })
      .join('');

    const chosen = cards.filter((c) => STATE.selectedCards[c.card_id]);
    const totalAmt = chosen.reduce((s, c) => s + c.amount, 0);
    const totalLtc = chosen.reduce((s, c) => s + c.total_ltc, 0);
    const totalUsd = chosen.reduce((s, c) => s + c.total_usd, 0);
    const avgLits = totalAmt > 0 ? Math.round((totalLtc * 1e8) / totalAmt) : 0;

    let mainHtml = '';
    if (STATE.marketView === 'grid') {
      mainHtml = `<div class="poker-grid">${cards.map((c) => {
        const isSel = !!STATE.selectedCards[c.card_id];
        return `
          <div class="poker-card ${isSel ? 'swept' : ''} ${c.is_user_listing ? 'user-own' : ''}" data-action="toggle-card" data-card="${esc(c.card_id)}">
            <div class="poker-top">
              <span class="mono muted">#${fmtNum(c.insc_num)}</span>
              ${c.is_user_listing ? `<span class="badge ${c.maker_signed ? 'badge-live' : 'badge-amber'}">${c.maker_signed ? t('卖家已签 0x83', '0x83 Signed') : t('真实挂单', 'Live Listing')}</span>` : `<span class="badge ${isSel ? 'badge-blue' : 'badge-amber'}">${isSel ? t('已选', 'Selected') : t('参考示例', 'Sample Demo')}</span>`}
            </div>
            <div class="poker-center">
              <div class="poker-amt num">${fmtNum(c.amount)}</div>
              <div style="font-size:11px;color:var(--text-muted);">${esc(tok.display)}</div>
              <div class="poker-unit mono">${fmtNum(c.unit_lits)} lits</div>
            </div>
            <div>
              <div class="poker-foot"><strong class="num" style="font-size:15px;">${c.total_ltc} LTC</strong><span class="dim num" style="font-size:11px;">$${fmtNum(c.total_usd, 2)}</span></div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
                <span class="dim mono" style="font-size:10px;">${shortAddr(c.seller, 6, 4)}</span>
                ${c.is_user_listing ? `<button class="btn-ghost btn-sm" data-action="cancel-user-listing" data-lid="${esc(c.listing_id)}" type="button">${t('撤单', 'Cancel')}</button>` : ''}
              </div>
            </div>
          </div>`;
      }).join('')}</div>`;
    } else {
      let cum = 0;
      mainHtml = `<div class="table-wrap"><table><thead><tr><th>${t('单价 (lits)', 'Unit Price')}</th><th>${t('深度', 'Depth')}</th><th>${t('张数', 'Cards')}</th><th>${t('可买总量', 'Total Qty')}</th><th>LTC</th><th></th></tr></thead><tbody>${(det.price_tiers || []).map((tr) => {
        cum += tr.cards_count;
        return `<tr><td class="mono up"><strong>${fmtNum(tr.unit_lits)} lits</strong></td><td><span class="depth-bar" style="width:${Math.max(12, tr.depth_pct * 1.1)}px;"></span></td><td class="num">${tr.cards_count}</td><td class="num"><strong>${fmtNum(tr.total_amount)} ${esc(tok.display)}</strong></td><td class="mono">${tr.total_ltc} LTC</td><td><button class="btn-secondary btn-sm" data-action="sweep-to-tier" data-count="${cum}" type="button">${t(`扫到此档 (${cum})`, `Sweep (${cum})`)}</button></td></tr>`;
      }).join('')}</tbody></table></div>`;
    }

    return `
      <div class="split-terminal">
        <div class="card"><div class="section-head" style="margin-bottom:8px;"><strong>${t('选择币种', 'Select Token')}</strong></div>${sideList}</div>
        <div class="card">
          <div class="section-head">
            <div style="display:flex;align-items:center;gap:10px;">${tokenDisc(tok.ticker, tok.color, 34)}<div><strong style="font-size:16px;">${esc(tok.display)} ${t('在售挂单', 'Orderbook')}</strong><div class="muted" style="font-size:12px;">${t('地板价', 'Floor')} ${fmtNum(tok.floor_lits)} lits · 24h ${tok.vol_24h_ltc} LTC</div></div></div>
            <div class="subtabs">
              <button class="subtab ${STATE.marketView === 'grid' ? 'active' : ''}" data-action="mkt-view" data-view="grid" type="button">${ico('grid', 12)} ${t('卡片视图', 'Cards')}</button>
              <button class="subtab ${STATE.marketView === 'book' ? 'active' : ''}" data-action="mkt-view" data-view="book" type="button">${ico('list', 12)} ${t('阶梯深度', 'Depth')}</button>
            </div>
          </div>
          <div class="notice-strip">
            <span>${t('💡 透明提示：标有「参考示例」的卡片为盘口演示挂单，便于体验免托管 PSBT 扫货流程；点击右上角「上架出售」可发布经主网 UTXO 验资的真实用户挂单。', '💡 Transparency Note: Cards marked "Sample Demo" illustrate the non-custodial PSBT sweep flow. Click "List for Sale" above to publish a live UTXO-verified listing.')}</span>
          </div>
          ${mainHtml}
          <div class="sweep-bar">
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
              <strong>${t('一键扫底价', 'Quick Sweep')}</strong>
              <input id="sweepSlider" class="range-slider" type="range" min="0" max="${cards.length}" value="${chosen.length}">
              <span class="badge badge-blue">${chosen.length} ${t('张', 'items')}</span>
            </div>
            <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
              <div style="text-align:right;">
                <div style="font-weight:700;">${fmtNum(totalAmt)} ${esc(tok.display)} · ${t('均价', 'Avg')} ${fmtNum(avgLits)} lits</div>
                <div class="muted mono" style="font-size:12px;">${fmtNum(totalLtc, 4)} LTC (≈ $${fmtNum(totalUsd, 2)})</div>
              </div>
              <button class="btn-primary btn-lg" data-action="exec-sweep-psbt" type="button" ${chosen.length === 0 ? 'disabled' : ''}>
                ${ico('bolt', 14)} ${t(`立即购买 (${chosen.length} 张)`, `Buy Now (${chosen.length})`)}
              </button>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderMarketDomains() {
    const colls = STATE.marketCollections;
    if (!colls) return '';
    const list = (colls.domains || []).filter((d) => STATE.domainCat === 'all' || d.category === STATE.domainCat);
    const cards = list.map((d) => `
      <div class="poker-card ${d.is_user_listing ? 'user-own' : ''}">
        <div class="poker-top"><span class="mono muted">#${fmtNum(d.insc_num)}</span>${d.is_user_listing ? `<span class="badge ${d.maker_signed ? 'badge-live' : 'badge-amber'}">${d.maker_signed ? t('卖家已签 0x83', '0x83 Signed') : t('真实挂单', 'Live Listing')}</span>` : `<span class="badge badge-amber">${t('参考示例', 'Sample Demo')}</span>`}</div>
        <div class="poker-center"><div class="poker-amt" style="color:#f8fafc;">${esc(d.name)}</div><div class="muted" style="font-size:11px;margin-top:4px;">${esc(trBackend(d.tag_zh))}</div></div>
        <div>
          <div class="poker-foot" style="margin-bottom:8px;"><strong class="num" style="font-size:15px;">${d.price_ltc} LTC</strong><span class="dim num" style="font-size:11px;">≈ $${fmtNum(d.price_usd, 0)}</span></div>
          <div style="display:flex;gap:6px;">
            <button class="btn-primary btn-sm" style="flex:1;" data-action="buy-single-psbt" data-name="${esc(d.name)}" data-ltc="${d.price_ltc}" data-seller="${esc(d.seller || '')}" data-op="${esc(d.outpoint || '')}" type="button">${t('立即购买', 'Buy')}</button>
            <button class="btn-secondary btn-sm" data-action="verify-domain-live" data-name="${esc(d.name)}" type="button">${t('链上验真', 'Verify')}</button>
            ${d.is_user_listing ? `<button class="btn-ghost btn-sm" data-action="cancel-user-listing" data-lid="${esc(d.listing_id)}" type="button">${t('撤单', 'Cancel')}</button>` : ''}
          </div>
        </div>
      </div>`).join('');
    return `
      <div class="card">
        <div class="section-head">
          <div><h2 class="section-title">${t('.ltc / .lite 首发域名与纯数字靓号专场', 'Verified .ltc / .lite Domains & Number Club')}</h2></div>
          <div class="subtabs">
            ${[['all', t('全部', 'All')], ['3d', t('3位靓号', '3-Digit')], ['short', t('短字母', 'Short')], ['lite', '.lite'], ['num', t('纯数字', 'Numbers')]].map(([k, lbl]) => `<button class="subtab ${STATE.domainCat === k ? 'active' : ''}" data-action="dom-cat" data-cat="${k}" type="button">${lbl}</button>`).join('')}
          </div>
        </div>
        <div class="notice-strip">
          <span>${t('💡 透明提示：点「链上验真」将实时直查莱特币主网首发归属；标有「参考示例」的报价为展示盘口，点击右上角「上架出售」可挂出你的真实域名。', '💡 Transparency Note: "Verify" queries live Litecoin mainnet first-is-first ownership in real time. "Sample Demo" prices are illustrative until sellers list via "List for Sale".')}</span>
        </div>
        <div class="poker-grid">${cards}</div>
      </div>`;
  }

  function renderMarketCollections() {
    const colls = (STATE.marketCollections && STATE.marketCollections.collections) || [];
    const monograms = { 'sub10k-genesis': '10K', 'chikun-punks': 'CP', 'halving-2027-pass': 'H27' };
    return colls.map((c) => `
      <div class="card" style="margin-bottom:16px;">
        <div class="section-head">
          <div style="display:flex;align-items:center;gap:12px;">
            <span class="token-disc" style="width:42px;height:42px;font-size:14px;background:${esc(c.color)};">${esc(monograms[c.id] || 'OG')}</span>
            <div><strong style="font-size:16px;">${esc(trBackend(c.name))}</strong> <span class="badge badge-silver">${esc(trBackend(c.badge))}</span><div class="muted" style="font-size:12px;">${esc(trBackend(c.desc_zh))}</div></div>
          </div>
          <div style="display:flex;gap:16px;text-align:right;" class="mono"><div><div class="dim" style="font-size:11px;">${t('地板价', 'Floor')}</div><strong>${c.floor_ltc} LTC</strong></div><div><div class="dim" style="font-size:11px;">24h</div><strong>${c.vol_24h_ltc} LTC</strong></div></div>
        </div>
        <div class="grid-3" style="margin-bottom:0;">
          ${c.items.map((it) => `<div class="poker-card"><div class="poker-top"><span class="mono muted">#${fmtNum(it.insc_num)}</span><span class="badge badge-purple">${esc(trBackend(it.trait))}</span></div><div class="poker-center" style="padding:18px 8px;"><strong>${esc(it.title)}</strong></div><div class="poker-foot"><strong class="num">${it.price_ltc} LTC</strong><button class="btn-primary btn-sm" data-action="buy-single-psbt" data-name="${esc(it.title)}" data-ltc="${it.price_ltc}" type="button">${t('立即购买', 'Buy')}</button></div></div>`).join('')}
        </div>
      </div>`).join('');
  }

  function openCreateListingModal() {
    const defSeller = (STATE.connectedWallet && STATE.connectedWallet.chain === 'LTC' && STATE.connectedWallet.address.startsWith('ltc1'))
      ? STATE.connectedWallet.address
      : 'ltc1q6d043sjl6njrumr5x5urlnxa8yhx3kdsshgkce';
    openModal(
      t('免托管上架出售资产', 'Non-Custodial Asset Listing'),
      `<div class="muted" style="margin-bottom:12px;">${t('上架期间资产始终留在你自己钱包里，只有买家按标价付款同一秒才会点对点交割，随时可撤单。', 'Assets stay in your wallet until atomic settlement. Cancel anytime for free.')}</div>
       <form id="createListingForm">
         <div class="grid-2" style="margin-bottom:10px;">
           <div><label class="muted" style="font-size:12px;">${t('资产类型', 'Category')}</label><select id="lstCatField" class="select-input" style="margin-top:4px;"><option value="ltc20" ${STATE.marketTab === 'ltc20' ? 'selected' : ''}>LTC-20 Token</option><option value="domain" ${STATE.marketTab === 'domains' ? 'selected' : ''}>.ltc / .lite Name</option></select></div>
           <div><label class="muted" style="font-size:12px;">${t('代号或域名', 'Ticker or Domain')}</label><input id="lstNameField" class="text-input mono" style="margin-top:4px;" value="${STATE.marketTab === 'domains' ? '999.ltc' : esc(STATE.marketTicker)}" required></div>
         </div>
         <div class="grid-2" style="margin-bottom:10px;">
           <div><label class="muted" style="font-size:12px;">${t('数量 (域名填 1)', 'Quantity')}</label><input id="lstAmtField" class="text-input num" style="margin-top:4px;" value="${STATE.marketTab === 'domains' ? '1' : '2000'}" required></div>
           <div><label class="muted" style="font-size:12px;">${t('出售总价 (LTC)', 'Total Ask Price (LTC)')}</label><input id="lstPriceField" class="text-input num" style="margin-top:4px;" value="${STATE.marketTab === 'domains' ? '6.6' : '0.21'}" required></div>
         </div>
         <div style="margin-bottom:12px;"><label class="muted" style="font-size:12px;">${t('你的收款莱特币地址', 'Your Payout LTC Address')}</label><input id="lstSellerField" class="text-input mono" style="margin-top:4px;" value="${esc(defSeller)}" required></div>
         <details class="pro-drawer" style="margin-bottom:14px;"><summary>${t('高级选项：指定铭文所在 UTXO (选填)', 'Advanced: Specify Exact Inscription UTXO (Optional)')}</summary><input id="lstOutpointField" class="text-input mono" placeholder="txid:vout"></details>
         <button class="btn-primary btn-lg" style="width:100%;" type="submit">${ico('shield', 14)} ${t('唤起钱包签发 0x83 免托管卖单并上架', 'Sign 0x83 Atomic Maker Listing & Publish')}</button>
       </form>`
    );
    $('#createListingForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const basePayload = {
        category: $('#lstCatField').value,
        asset_name: $('#lstNameField').value.trim(),
        amount: $('#lstAmtField').value,
        price_ltc: $('#lstPriceField').value,
        seller_address: $('#lstSellerField').value.trim(),
        outpoint: ($('#lstOutpointField') && $('#lstOutpointField').value.trim()) || '',
      };
      try {
        let signedMakerB64 = '';
        const w = window.litepolis || window.litescribe || window.unisat || (window.okxwallet && window.okxwallet.litecoin);
        if (w && w.signPsbt) {
          const prep = await apiPost('/v1/action/prepare-maker-psbt', basePayload);
          const sigRes = await w.signPsbt(prep.maker_psbt.psbt_base64, { sighashType: 0x83 });
          signedMakerB64 = (sigRes && typeof sigRes === 'object') ? (sigRes.signedPsbtBase64 || '') : (typeof sigRes === 'string' ? sigRes : '');
          basePayload.outpoint = prep.outpoint;
        }
        const res = await apiPost('/v1/action/create-listing', {
          ...basePayload,
          signed_maker_psbt_base64: signedMakerB64,
        });
        STATE.marketTab = res.listing.category === 'domain' ? 'domains' : 'ltc20';
        if (STATE.marketTab === 'ltc20') STATE.marketTicker = res.listing.asset_name;
        closeModal();
        showToast(
          res.maker_signed
            ? t('0x83 免托管卖单已在钱包离线签名并置顶上架！买家可直接拼单成交。', '0x83 Atomic Maker Listing signed & published to top of orderbook!')
            : t('上架成功！已排在交易市场首位。', 'Listing published to the top of the orderbook!'),
          'success'
        );
        loadMarket();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  // Consumer-Simple Checkout Top + Collapsible Pro BIP-174 Drawer Underneath!
  async function launchBuyPsbtModal(items, summaryTitle) {
    openModal(t('正在准备安全结账...', 'Preparing Non-Custodial Checkout...'), skeletonHtml());
    const buyerAddr = (STATE.connectedWallet && STATE.connectedWallet.chain === 'LTC' && STATE.connectedWallet.address.startsWith('ltc1'))
      ? STATE.connectedWallet.address
      : 'ltc1qeuekx88205tdm2fv9yn5znmn67j3d0l8dvrqzq';
    try {
      const res = await apiPost('/v1/action/build-buy-psbt', { buyer_address: buyerAddr, feerate_lit_vb: 1, vip: true, items });
      STATE._lastPsbt = res;
      openModal(
        `${t('确认购买', 'Checkout')} · ${summaryTitle}`,
        `<div class="toast success" style="margin-bottom:12px;">
           ${ico('shield', 14)} ${res.maker_presigned_count > 0
             ? t(`双边原子拼单就绪：已合并卖家预签 0x83 授权 ×${res.maker_presigned_count}，你只需补齐买家付款签名即可直接上链过户！`, `Two-Sided Atomic Merge Ready: Merged ${res.maker_presigned_count} Seller 0x83 signature(s) — co-sign to settle on-chain!`)
             : t('防误烧与防假货保护已开启：自动隔离保护你钱包里的全部铭文资产。', 'Asset Shield Active: All inscriptions in your wallet are isolated from payment inputs.')}
         </div>
         <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:12px;padding:14px;margin-bottom:14px;">
           <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">${t('购买内容', 'Order')}</span><strong>${esc(summaryTitle)}</strong></div>
           <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">${t('VIP 服务费 (5 折优惠)', 'VIP Fee (50% Off)')}</span><span class="mono">${res.platform_fee_ltc} LTC</span></div>
           <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">${t('主网矿工网络费', 'Network Miner Fee')}</span><span class="mono">${res.miner_fee_ltc} LTC</span></div>
           <div style="display:flex;justify-content:space-between;padding-top:8px;border-top:1px solid var(--border);font-size:15px;"><strong>${t('应付总额', 'Total Due')}</strong><strong class="mono">${res.total_required_ltc} LTC</strong></div>
         </div>

         <button class="btn-primary btn-lg" style="width:100%;" data-action="sign-psbt-wallet" type="button">
           ${ico('wallet', 15)} ${t('唤起钱包一键确认付款', 'Confirm & Sign in Wallet')}
         </button>

         <details class="pro-drawer">
           <summary>${t('展开桌面钱包签名 (.psbt 下载) 与手动广播高级选项', 'Advanced: Desktop Wallet (.psbt) & Raw TX Broadcast')}</summary>
           <div class="code-box" style="max-height:95px;margin-bottom:10px;">${esc(res.psbt_base64)}</div>
           <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
             <button class="btn-secondary btn-sm" data-action="download-psbt-file" type="button">${ico('download', 13)} ${t('下载 .psbt 文件', 'Download .psbt')}</button>
             <button class="btn-ghost btn-sm" data-action="copy-psbt-b64" type="button">${ico('copy', 13)} ${t('复制签名串', 'Copy Base64')}</button>
           </div>
           <div class="input-row">
             <input id="modalBroadcastHex" class="text-input mono" placeholder="${t('粘贴已签名交易 Hex 广播上主网...', 'Paste signed raw TX hex to broadcast...')}">
             <button class="btn-green btn-sm" data-action="broadcast-modal-hex" type="button">${t('广播上链', 'Broadcast')}</button>
           </div>
         </details>`
      );
    } catch (err) {
      openModal(t('结账准备失败', 'Checkout Error'), `<div class="toast error">${esc(err.message)}</div>`);
    }
  }

  // =========================================================================
  // 5. Inscribe & Permanent Archive Vault
  // =========================================================================
  async function loadInscribe() {
    try {
      const tasks = [];
      if (!STATE.pulse) tasks.push(apiGet('/v1/live/pulse').then((p) => { STATE.pulse = p; updateChainRibbon(); }));
      tasks.push(apiGet('/v1/live/inscribe-orders').then((o) => { STATE.inscribeOrders = o.orders || []; }));
      await Promise.all(tasks);
    } catch {}
    if (STATE.inscribeTab === 'ltc20' && !STATE.preflight) {
      await refreshPreflight();
      return;
    }
    renderInscribe();
  }

  async function refreshPreflight() {
    try {
      STATE.preflight = await apiGet(`/v1/live/ltc20-preflight?op=${encodeURIComponent(STATE.inscOp)}&tick=${encodeURIComponent(STATE.inscTick)}&amt=${encodeURIComponent(STATE.inscAmt)}&repeat=${STATE.inscRepeat}`);
    } catch (err) {
      STATE.preflight = { ok: false, verdict_zh: err.message };
    }
    if (STATE.route === 'inscribe') renderInscribe();
  }

  function estimateOrderCheckout() {
    const ltcUsd = (STATE.pulse && STATE.pulse.price && STATE.pulse.price.usd) || 42.3;
    const baseRate = (STATE.pulse && STATE.pulse.network && STATE.pulse.network.fastest_fee_lit_vb) || 1;
    const rate = STATE.feeTier === 'fast' ? baseRate + 1 : baseRate;
    let itemCount = 1;
    let totalBytes = 64;
    let summaryLabel = '';
    let itemsPayload = [];

    if (STATE.inscribeTab === 'ltc20') {
      itemCount = STATE.inscOp === 'mint' ? STATE.inscRepeat : 1;
      totalBytes = 60 * itemCount;
      summaryLabel = `LTC-20 ${STATE.inscOp.toUpperCase()} $${STATE.inscTick.toUpperCase()} × ${itemCount}`;
      const pStr = (STATE.preflight && STATE.preflight.payload) || JSON.stringify({ p: 'ltc-20', op: STATE.inscOp, tick: STATE.inscTick, amt: STATE.inscAmt });
      itemsPayload = Array(itemCount).fill(pStr);
    } else if (STATE.inscribeTab === 'domain') {
      const avail = STATE.batchDomainRes
        ? (STATE.batchDomainRes.names || []).filter((n) => n.status === 'available').map((n) => n.name)
        : STATE.batchDomainText.split(/\n+/).map((s) => s.trim()).filter(Boolean);
      itemsPayload = avail.length ? avail : ['my2027.ltc'];
      itemCount = itemsPayload.length;
      totalBytes = 12 * itemCount;
      summaryLabel = `.ltc Domains × ${itemCount}`;
    } else if (STATE.inscribeTab === 'text') {
      itemsPayload = STATE.plainBatchLines ? STATE.plainTextVal.split(/\n+/).map((s) => s.trim()).filter(Boolean) : [STATE.plainTextVal];
      if (!itemsPayload.length) itemsPayload = ['Litecoin'];
      itemCount = itemsPayload.length;
      totalBytes = Math.max(10, new Blob([STATE.plainTextVal]).size);
      summaryLabel = `Text × ${itemCount}`;
    } else if (STATE.inscribeTab === 'file') {
      itemCount = 1;
      totalBytes = (STATE.pickedFileInfo && STATE.pickedFileInfo.size) || 20480;
      summaryLabel = STATE.pickedFileInfo ? STATE.pickedFileInfo.name : 'File (20 KB)';
      itemsPayload = [summaryLabel];
    } else {
      const q = STATE.permaQuote;
      itemCount = q ? Number(q.inscriptions || 1) : 31;
      totalBytes = q ? Number(q.content_bytes || q.stored_bytes || 10485760) : 10485760;
      summaryLabel = `PermaVault × ${itemCount} chunks`;
      itemsPayload = [`lvault:${summaryLabel}`];
    }

    const vbytes = itemCount * 260 + Math.ceil(totalBytes / 4);
    const minerLits = Math.ceil(vbytes * rate);
    const postageLits = itemCount * 10000;
    const totalLtc = (minerLits + postageLits) / 1e8;
    return { rate, itemCount, summaryLabel, itemsPayload, minerLtc: (minerLits / 1e8).toFixed(6), postageLtc: (postageLits / 1e8).toFixed(6), totalLtc: totalLtc.toFixed(6), totalUsd: (totalLtc * ltcUsd).toFixed(3) };
  }

  function renderInscribe() {
    const pf = STATE.preflight;
    const est = estimateOrderCheckout();
    let leftStudio = '';

    if (STATE.inscribeTab === 'ltc20') {
      leftStudio = `
        <div class="section-head"><h2 class="section-title">${t('LTC-20 批量铭刻（自带防废单自动拦截）', 'LTC-20 Batch Inscriber (Anti-Waste Guard)')}</h2><span class="badge badge-live">1~50x Repeat</span></div>
        <div class="pill-row" style="margin-top:0;margin-bottom:12px;">
          <button class="pill-btn ${STATE.inscTick === 'mweb' ? 'active' : ''}" data-action="pick-mint-tick" data-tick="mweb" data-lim="1000" type="button">MWEB (${t('余35.8% 可打', '35.8% Left')})</button>
          <button class="pill-btn ${STATE.inscTick === 'halv' ? 'active' : ''}" data-action="pick-mint-tick" data-tick="halv" data-lim="500" type="button">HALV (${t('余58.2% 可打', '58.2% Left')})</button>
          <button class="pill-btn ${STATE.inscTick === 'lite' ? 'active' : ''}" data-action="pick-mint-tick" data-tick="lite" data-lim="4000" type="button">LITE (${t('测试已打完拦截', 'Test Sold-Out Guard')})</button>
        </div>
        <div class="grid-3" style="margin-bottom:12px;">
          <div><label class="muted" style="font-size:12px;">${t('动作', 'Action')}</label><select id="inscOpField" class="select-input" style="margin-top:4px;"><option value="mint" ${STATE.inscOp === 'mint' ? 'selected' : ''}>Mint</option><option value="transfer" ${STATE.inscOp === 'transfer' ? 'selected' : ''}>Transfer</option><option value="deploy" ${STATE.inscOp === 'deploy' ? 'selected' : ''}>Deploy</option></select></div>
          <div><label class="muted" style="font-size:12px;">Ticker</label><input id="inscTickField" class="text-input mono" style="margin-top:4px;" maxlength="5" value="${esc(STATE.inscTick)}"></div>
          <div><label class="muted" style="font-size:12px;">${t('单张数量', 'Amount')}</label><input id="inscAmtField" class="text-input num" style="margin-top:4px;" value="${esc(STATE.inscAmt)}"></div>
        </div>
        ${STATE.inscOp === 'mint' ? `<div style="background:var(--bg-elevated);padding:11px 14px;border-radius:10px;border:1px solid var(--border);margin-bottom:12px;"><div style="display:flex;justify-content:space-between;margin-bottom:5px;"><strong>${t('批量连打张数', 'Batch Repeat Count')}</strong><span class="badge badge-blue">${STATE.inscRepeat}</span></div><input id="inscRepeatSlider" type="range" min="1" max="50" value="${STATE.inscRepeat}" style="width:100%;accent-color:var(--accent-light);"></div>` : ''}
        ${pf ? `<div class="toast ${pf.ok ? 'success' : 'error'}" style="display:flex;align-items:center;gap:8px;">${ico(pf.ok ? 'check' : 'shield', 16)}<span>${esc(t(pf.verdict_zh, pf.verdict_en || pf.verdict_zh))}</span></div>` : ''}`;
    } else if (STATE.inscribeTab === 'domain') {
      const domRows = STATE.batchDomainRes
        ? (STATE.batchDomainRes.names || []).map((n) => `<div style="display:flex;justify-content:space-between;padding:7px 10px;border-bottom:1px solid var(--border);"><strong class="mono">${esc(n.name || n.input)}</strong>${n.status === 'available' ? `<span class="badge badge-live">${t('可抢注', 'Available')}</span>` : `<span class="badge badge-red">${t('已被注册 · 自动剔除', 'Taken · Excluded')}</span>`}</div>`).join('')
        : '';
      leftStudio = `<div class="section-head"><h2 class="section-title">${t('.ltc / .lite 域名多行查重抢注', 'Batch .ltc Domain Availability & Mint')}</h2></div><textarea id="batchDomainArea" class="textarea-input">${esc(STATE.batchDomainText)}</textarea><div style="margin-top:10px;"><button class="btn-primary" data-action="check-batch-domains" type="button">${t('全网实时查重过滤', 'Check Live Availability')}</button></div>${domRows ? `<div style="margin-top:12px;background:var(--bg-elevated);border-radius:10px;border:1px solid var(--border);">${domRows}</div>` : ''}`;
    } else if (STATE.inscribeTab === 'text') {
      leftStudio = `<div class="section-head"><h2 class="section-title">${t('纯文本 / 数字靓号铭刻', 'Plain Text Inscription')}</h2><label style="font-size:12px;cursor:pointer;"><input id="plainBatchChk" type="checkbox" ${STATE.plainBatchLines ? 'checked' : ''}> ${t('按行拆分为多张', 'Split lines into batch')}</label></div><textarea id="plainTextArea" class="textarea-input">${esc(STATE.plainTextVal)}</textarea>`;
    } else if (STATE.inscribeTab === 'file') {
      leftStudio = `<div class="section-head"><h2 class="section-title">${t('图片 / 单文件本地铭刻 (≤380 KB)', 'Image & File Inscriber (Local Read)')}</h2></div><div style="border:1px dashed var(--border-strong);border-radius:12px;padding:24px;text-align:center;background:var(--bg-elevated);"><input id="singleFilePicker" type="file">${STATE.pickedFileInfo ? `<div style="margin-top:10px;" class="badge badge-live">${esc(STATE.pickedFileInfo.name)} · ${fmtBytes(STATE.pickedFileInfo.size)}</div>` : ''}</div>`;
    } else {
      const q = STATE.permaQuote;
      leftStudio = `
        <div class="section-head"><h2 class="section-title">${t('大文件永久档案馆 (自动切片 + 冗余纠错)', 'PermaVault Large-File On-Chain Archiver')}</h2><span class="badge badge-amber">~$0.11 / MB</span></div>
        <div style="border:1px dashed var(--border-strong);border-radius:12px;padding:16px;background:var(--bg-elevated);margin-bottom:14px;">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <input id="permaFilePicker" type="file">
            <button class="pill-btn" data-action="quote-sample-size" data-bytes="10485760" data-label="10MB Archive" type="button">${t('试算 10MB 族谱', 'Quote 10MB')}</button>
            <button class="pill-btn" data-action="quote-sample-size" data-bytes="104857600" data-label="100MB Album" type="button">${t('试算 100MB 相册', 'Quote 100MB')}</button>
          </div>
          ${q ? `<div class="grid-3" style="margin-top:12px;margin-bottom:0;"><div class="kpi-card"><div class="kpi-head"><span>${t('分片 + 备份片', 'Data + Parity')}</span></div><div class="kpi-val num" style="font-size:17px;">${q.data_chunks} + ${q.parity_chunks}</div><div class="kpi-sub">${q.inscriptions} ${t('张铭文', 'inscriptions')}</div></div><div class="kpi-card"><div class="kpi-head"><span>${t('网络总费', 'Network Fee')}</span></div><div class="kpi-val mono" style="font-size:17px;">${q.network_fee_ltc} LTC</div><div class="kpi-sub">≈ $${q.network_fee_usd}</div></div><div class="kpi-card"><div class="kpi-head"><span>${t('预计耗时', 'Est. Time')}</span></div><div class="kpi-val num" style="font-size:17px;">~${q.est_minutes} min</div></div></div>` : ''}
        </div>
        <div class="input-row"><input id="restoreManifestInput" class="text-input mono" placeholder="${t('输入链上清单铭文 ID (...i0) 一键还原文件', 'Enter manifest inscription ID (...i0) to restore')}"><button class="btn-secondary" data-action="inspect-manifest" type="button">${t('还原文件', 'Restore')}</button></div>`;
    }

    const ordersHtml = (STATE.inscribeOrders || []).map((o) => `<tr><td class="mono">${esc(o.order_id)}</td><td><strong>${esc(o.summary)}</strong></td><td class="mono">${shortAddr(o.recipient, 8, 6)}</td><td class="mono">${esc(o.total_ltc)} LTC</td><td><button class="btn-secondary btn-sm" data-action="dl-order-yaml" data-oid="${esc(o.order_id)}" type="button">${ico('download', 12)} YAML</button></td></tr>`).join('');

    $('#view-inscribe').innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div class="subtabs">
          <button class="subtab ${STATE.inscribeTab === 'ltc20' ? 'active' : ''}" data-action="insc-tab" data-tab="ltc20" type="button">LTC-20</button>
          <button class="subtab ${STATE.inscribeTab === 'domain' ? 'active' : ''}" data-action="insc-tab" data-tab="domain" type="button">${t('.ltc 域名', '.ltc Domains')}</button>
          <button class="subtab ${STATE.inscribeTab === 'text' ? 'active' : ''}" data-action="insc-tab" data-tab="text" type="button">${t('纯文本', 'Text')}</button>
          <button class="subtab ${STATE.inscribeTab === 'file' ? 'active' : ''}" data-action="insc-tab" data-tab="file" type="button">${t('图片 / 文件', 'Files')}</button>
          <button class="subtab ${STATE.inscribeTab === 'permavault' ? 'active' : ''}" data-action="insc-tab" data-tab="permavault" type="button">${t('永久档案馆', 'PermaVault')}</button>
        </div>
      </div>
      <div class="split-inscribe" style="margin-bottom:16px;">
        <div class="card">${leftStudio}</div>
        <div class="card">
          <div class="section-head"><h2 class="section-title">${t('刻录费用结算', 'Inscription Checkout')}</h2><span class="badge badge-blue">${est.rate} lit/vB</span></div>
          <div style="margin-bottom:10px;"><label class="muted" style="font-size:12px;">${t('接收地址 (ltc1...)', 'Recipient Address')}</label><input id="inscRecipientInput" class="text-input mono" style="margin-top:4px;" placeholder="ltc1q..." value="${esc(STATE.recipientAddr)}"></div>
          <div class="fee-grid">${[['economy', t('经济', 'Eco'), '1'], ['standard', t('标准', 'Std'), '1'], ['fast', t('极速', 'Fast'), '2']].map(([k, lbl, r]) => `<div class="fee-card ${STATE.feeTier === k ? 'active' : ''}" data-action="fee-tier" data-tier="${k}"><strong>${lbl}</strong><div class="dim mono" style="font-size:11px;">${r} lit/vB</div></div>`).join('')}</div>
          <div style="background:var(--bg-elevated);border-radius:10px;padding:12px;margin-bottom:14px;font-size:12.5px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">${t('项目', 'Summary')}</span><strong>${esc(est.summaryLabel)}</strong></div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">${t('铭文押金 (留你钱包)', 'Postage (Kept)')}</span><span class="mono">${est.postageLtc} LTC</span></div>
            <div style="display:flex;justify-content:space-between;padding-top:8px;border-top:1px solid var(--border);font-size:14px;"><strong>${t('预计总计', 'Total')}</strong><strong class="mono">${est.totalLtc} LTC (≈ $${est.totalUsd})</strong></div>
          </div>
          <button class="btn-primary btn-lg" style="width:100%;" data-action="direct-wallet-inscribe" type="button" ${STATE.inscribeTab === 'ltc20' && pf && !pf.ok ? 'disabled' : ''}>
            ${ico('pen', 14)} ${t('唤起钱包直接铭刻上链 (免命令行)', 'Inscribe Directly via Wallet')}
          </button>
          <details class="pro-drawer">
            <summary>${t('高级选项：仅生成命令行批量工单 (.yaml 下载)', 'Advanced: Generate ord CLI Batch YAML Only')}</summary>
            <button class="btn-secondary btn-sm" style="width:100%;" data-action="create-real-inscribe-order" type="button" ${STATE.inscribeTab === 'ltc20' && pf && !pf.ok ? 'disabled' : ''}>
              ${ico('download', 13)} ${t('生成并下载 .yaml 批量工单', 'Save & Download .yaml Batch File')}
            </button>
          </details>
        </div>
      </div>
      <div class="card"><div class="section-head"><h2 class="section-title">${t('我的铭刻订单记录', 'Inscription Order History')}</h2></div>${ordersHtml ? `<div class="table-wrap"><table><thead><tr><th>ID</th><th>${t('内容', 'Order')}</th><th>${t('接收地址', 'Recipient')}</th><th>LTC</th><th></th></tr></thead><tbody>${ordersHtml}</tbody></table></div>` : `<div class="muted">${t('暂无历史记录', 'No orders yet')}</div>`}</div>`;

    wireInscribeInputs();
  }

  function wireInscribeInputs() {
    const opEl = $('#inscOpField');
    if (opEl) opEl.addEventListener('change', () => { STATE.inscOp = opEl.value; refreshPreflight(); });
    const tickEl = $('#inscTickField');
    if (tickEl) tickEl.addEventListener('change', () => { STATE.inscTick = tickEl.value.trim().toLowerCase(); refreshPreflight(); });
    const amtEl = $('#inscAmtField');
    if (amtEl) amtEl.addEventListener('change', () => { STATE.inscAmt = amtEl.value.trim(); refreshPreflight(); });
    const repEl = $('#inscRepeatSlider');
    if (repEl) repEl.addEventListener('change', () => { STATE.inscRepeat = Number(repEl.value); refreshPreflight(); });
    const domArea = $('#batchDomainArea');
    if (domArea) domArea.addEventListener('input', () => { STATE.batchDomainText = domArea.value; });
    const txtArea = $('#plainTextArea');
    if (txtArea) txtArea.addEventListener('input', () => { STATE.plainTextVal = txtArea.value; });
    const batchChk = $('#plainBatchChk');
    if (batchChk) batchChk.addEventListener('change', () => { STATE.plainBatchLines = batchChk.checked; renderInscribe(); });
    const f1 = $('#singleFilePicker');
    if (f1) f1.addEventListener('change', () => { const f = f1.files && f1.files[0]; if (f) { STATE.pickedFileInfo = { name: f.name, size: f.size }; renderInscribe(); } });
    const f2 = $('#permaFilePicker');
    if (f2) f2.addEventListener('change', async () => { const f = f2.files && f2.files[0]; if (f) { STATE.pickedFileInfo = { name: f.name, size: f.size }; STATE.permaQuote = await apiGet(`/v1/permaweb/quote?bytes=${f.size}`); renderInscribe(); } });
    const recInput = $('#inscRecipientInput');
    if (recInput) recInput.addEventListener('input', () => { STATE.recipientAddr = recInput.value.trim(); });
  }

  // =========================================================================
  // 6. LitVM Layer-2 & InSwap
  // =========================================================================
  async function loadInswap() {
    const root = $('#view-inswap');
    if (!STATE.litvmData) root.innerHTML = skeletonHtml();
    try {
      const [lv, sq] = await Promise.all([
        apiGet('/v1/live/litvm'),
        apiGet(`/v1/live/inswap-quote?pool=${encodeURIComponent(STATE.swapPool)}&side=${STATE.swapSide}&amount=${encodeURIComponent(STATE.swapAmount)}&vip=${STATE.swapVip ? 1 : 0}`),
      ]);
      STATE.litvmData = lv;
      STATE.swapQuote = sq;
      renderInswap();
    } catch (err) {
      root.innerHTML = `<div class="card">${esc(err.message)}</div>`;
    }
  }

  async function refreshSwapQuote() {
    try {
      STATE.swapQuote = await apiGet(`/v1/live/inswap-quote?pool=${encodeURIComponent(STATE.swapPool)}&side=${STATE.swapSide}&amount=${encodeURIComponent(STATE.swapAmount || '1')}&vip=${STATE.swapVip ? 1 : 0}`);
      renderInswap();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function renderInswap() {
    const d = STATE.litvmData;
    if (!d) return;
    const lv = d.litvm;
    const sq = STATE.swapQuote;
    const pools = d.inswap_pools || [];
    const curPool = pools.find((p) => p.pool_id === STATE.swapPool) || pools[0];

    const poolRows = pools.map((p) => `<tr class="clickable-row" data-action="pick-swap-pool" data-pool="${esc(p.pool_id)}" style="${p.pool_id === curPool.pool_id ? 'background:var(--accent-soft);' : ''}"><td><div style="display:flex;align-items:center;gap:8px;">${tokenDisc(p.ticker, p.color, 26)}<strong>${esc(p.pair)}</strong></div></td><td class="num">$${fmtNum(p.tvl_usd)}</td><td class="up num" style="font-weight:800;">${p.apr_pct}% APR</td></tr>`).join('');

    const doneCount = d.quests.filter((q) => STATE.completedQuests[q.id]).length;
    const questPct = Math.round((doneCount / d.quests.length) * 100);
    const questsHtml = d.quests.map((q) => {
      const isDone = !!STATE.completedQuests[q.id];
      return `<div class="quest-item ${isDone ? 'done' : ''}" data-action="toggle-quest" data-quest="${esc(q.id)}"><span class="quest-check">${isDone ? '✓' : ''}</span><div style="flex:1;"><div style="display:flex;justify-content:space-between;"><strong>${esc(t(q.title_zh, q.title_en))}</strong><span class="badge ${isDone ? 'badge-live' : 'badge-amber'}">+${q.points}</span></div><div class="muted" style="font-size:12px;margin-top:2px;">${esc(t(q.desc_zh, q.desc_en))}</div></div></div>`;
    }).join('');

    const strat = d.yield_strategies.find((s) => s.id === STATE.selectedStrategy) || d.yield_strategies[0];
    const amt = Number(STATE.yieldLtcAmount || 100);
    const estLtcYear = (amt * strat.apr_pct) / 100;

    $('#view-inswap').innerHTML = `
      <div class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-kicker"><span class="badge badge-live"><span class="live-dot"></span>LitVM Zeeve RPC (#${fmtNum(lv.block_number)})</span><span class="badge badge-blue">Chain ID ${lv.chain_id}</span><span class="badge badge-amber">${t('测试网预览 · 合约待主网审计', 'Testnet Preview · Pre-Mainnet Audit')}</span></div>
            <h1 class="hero-title silver-title">${t('LitVM 二层秒换资金池 & 链上打卡中心', 'LitVM Layer-2 InSwap & Ecosystem Quests')}</h1>
            <div class="muted" style="font-size:13px;">${t('解决一层铭文整张卡难卖痛点，随时零碎秒买秒卖；支持直接向 LitVM 测试网发送真实链上打卡交易。', 'Instant fractional AMM liquidity for LTC-20 tokens plus verifiable on-chain LitVM check-ins.')}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-silver" data-action="send-litvm-checkin" type="button">${ico('bolt', 14)} ${t('发送二层链上打卡', 'On-Chain Check-In')}</button>
            <button class="btn-primary" data-action="add-litvm-chain" type="button">${t('添加 LitVM 网络', 'Add LitVM Network')}</button>
            <a class="btn-secondary" href="${esc(lv.faucet_url)}" target="_blank" rel="noopener">${t('官方领水 ↗', 'Faucet ↗')}</a>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="section-head">
            <h2 class="section-title">${ico('swap', 16)} InSwap (${esc(curPool.pair)})</h2>
            <div class="subtabs">
              <button class="subtab ${STATE.swapSide === 'BUY' ? 'active' : ''}" data-action="swap-side" data-side="BUY" type="button">${t('买入', 'Buy')} ${esc(curPool.token_symbol)}</button>
              <button class="subtab ${STATE.swapSide === 'SELL' ? 'active' : ''}" data-action="swap-side" data-side="SELL" type="button">${t('卖出', 'Sell')}</button>
            </div>
          </div>
          <div class="swap-box"><div class="muted" style="font-size:12px;">${t('你支付', 'You Pay')} (${sq ? esc(sq.in_symbol) : ''})</div><div style="display:flex;gap:8px;margin-top:6px;"><input id="swapAmountInput" class="text-input mono num" style="font-size:18px;font-weight:700;" value="${esc(STATE.swapAmount)}"><button class="btn-secondary" data-action="refresh-swap" type="button">${t('刷新报价', 'Quote')}</button></div></div>
          <div class="swap-box"><div class="muted" style="font-size:12px;">${t('预计到手', 'You Receive')} (${sq ? esc(sq.out_symbol) : ''})</div><div class="up mono num" style="font-size:24px;font-weight:800;margin-top:4px;">${sq ? fmtNum(sq.amount_out, sq.out_symbol === 'zkLTC' ? 5 : 2) : '--'} ${sq ? esc(sq.out_symbol) : ''}</div><div class="dim" style="font-size:11.5px;">≈ $${sq ? fmtNum(sq.usd_value, 2) : '--'} · VIP Fee ${sq ? sq.fee_pct : 0.15}%</div></div>
          <button class="btn-primary btn-lg" style="width:100%;" data-action="exec-inswap" type="button">${t('执行即时兑换', 'Swap Now')}</button>
        </div>

        <div class="card">
          <div class="section-head"><h2 class="section-title">${t('二层 AMM 流动性池', 'AMM Liquidity Pools')}</h2><span class="badge badge-amber">${t('测试网模拟报价', 'Testnet Sim Quotes')}</span></div>
          <div class="table-wrap"><table><thead><tr><th>${t('交易对', 'Pool')}</th><th>TVL</th><th>APR</th></tr></thead><tbody>${poolRows}</tbody></table></div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card"><div class="section-head"><h2 class="section-title">${t('防女巫高权重交互清单', 'High-Weight Airdrop Checklist')}</h2><span class="badge badge-live">${doneCount}/${d.quests.length}</span></div><div class="progress-track" style="margin:4px 0 12px;"><div class="progress-fill" style="width:${questPct}%;"></div></div><div class="quest-list">${questsHtml}</div></div>
        <div class="card">
          <div class="section-head"><h2 class="section-title">${t('闲置 LTC 生息测算', 'LTC Yield Calculator')}</h2><span class="badge badge-blue">Base cbLTC: ${fmtNum(d.cbltc.supply, 0)}</span></div>
          <div class="input-row" style="margin-bottom:10px;"><input id="yieldAmtInput" class="text-input num" type="number" value="${amt}"><button class="pill-btn" data-action="yield-amt" data-amt="100" type="button">100 LTC</button><button class="pill-btn" data-action="yield-amt" data-amt="1000" type="button">1,000 LTC</button></div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">${d.yield_strategies.map((s) => `<div data-action="yield-strat" data-strat="${esc(s.id)}" style="padding:10px 12px;border-radius:10px;cursor:pointer;background:${s.id === strat.id ? 'var(--accent-soft)' : 'var(--bg-elevated)'};border:1px solid ${s.id === strat.id ? 'var(--border-strong)' : 'var(--border)'};"><div style="display:flex;justify-content:space-between;"><strong>${esc(t(s.name_zh, s.name_en))}</strong><span class="up num" style="font-weight:800;">${s.apr_pct}% APR</span></div></div>`).join('')}</div>
          <div style="background:var(--bg-elevated);padding:13px 15px;border-radius:10px;border:1px solid var(--border-strong);display:flex;justify-content:space-between;align-items:center;"><strong class="up num" style="font-size:21px;">+${fmtNum(estLtcYear, 2)} LTC / ${t('年', 'yr')}</strong><strong class="num">≈ $${fmtNum(estLtcYear * d.price_usd, 0)}</strong></div>
        </div>
      </div>`;

    const sInp = $('#swapAmountInput');
    if (sInp) sInp.addEventListener('change', () => { STATE.swapAmount = sInp.value.trim(); refreshSwapQuote(); });
    const yInp = $('#yieldAmtInput');
    if (yInp) yInp.addEventListener('change', () => { STATE.yieldLtcAmount = Math.max(1, Number(yInp.value || 100)); renderInswap(); });
  }

  async function sendLitvmOnchainCheckin() {
    const lv = (STATE.litvmData && STATE.litvmData.litvm) || (STATE.pulse && STATE.pulse.litvm);
    const evmProv = (window.litepolis && window.litepolis.ethereum) || window.ethereum;
    if (!evmProv) {
      openModal(
        t('LitVM 二层真实链上打卡', 'LitVM On-Chain Check-In'),
        `<p>${t('在装有 Litepolis Wallet、MetaMask 或 OKX 钱包的浏览器中点击即可直接向 Chain ID 4441 发送真实链上打卡交易。', 'Click with Litepolis Wallet, MetaMask or OKX Wallet to sign a live check-in transaction on Chain ID 4441.')}</p>
         <div class="code-box">RPC: ${esc(lv.rpc_url)}\nChain ID: ${lv.chain_id} (${lv.symbol})</div>`
      );
      return;
    }
    try {
      let accounts = await evmProv.request({ method: 'eth_accounts' }).catch(() => []);
      if (!accounts || !accounts.length) {
        if (window.LitepolisWalletUI && !window.LitepolisWalletUI.isUnlocked()) {
          window.LitepolisWalletUI.openDrawer();
          showToast(t('请先在右上角 Litepolis 钱包中创建或解锁双链账户，再点打卡签名！', 'Create or unlock your Litepolis Wallet first, then click Check-In!'), 'info');
          return;
        }
        accounts = await evmProv.request({ method: 'eth_requestAccounts' });
      }
      const from = accounts[0];
      if (!evmProv.isLitepolis) {
        try {
          await evmProv.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: lv.chain_id_hex }] });
        } catch {
          await evmProv.request({ method: 'wallet_addEthereumChain', params: [{ chainId: lv.chain_id_hex, chainName: lv.network_name, nativeCurrency: { name: lv.symbol, symbol: lv.symbol, decimals: 18 }, rpcUrls: [lv.rpc_url], blockExplorerUrls: [lv.explorer_url] }] });
        }
      }
      const memo = `Litepolis:Apex:CheckIn:${Date.now()}`;
      const hexMemo = '0x' + Array.from(new TextEncoder().encode(memo)).map((b) => b.toString(16).padStart(2, '0')).join('');
      const txHash = await evmProv.request({ method: 'eth_sendTransaction', params: [{ from, to: from, value: '0x0', data: hexMemo }] });
      STATE.lastCheckinTx = txHash;
      localStorage.setItem('litepolis_checkin_tx', txHash);
      STATE.completedQuests['q_checkin'] = true;
      localStorage.setItem('litepolis_quests_v9', JSON.stringify(STATE.completedQuests));
      renderInswap();
      showToast(`${t('二层打卡签名完成', 'LitVM Check-In Signed')} · TX: ${shortAddr(txHash, 10, 8)}`, 'success');
    } catch (err) {
      showToast(err.message || String(err), 'error');
    }
  }

  // =========================================================================
  // 7. Wallet Shield · LiteID (.ltc) · Open API & Contracts
  // =========================================================================
  async function loadWalletHub() {
    if (STATE.walletSubTab === 'liteid' && !STATE.profiles.length) {
      try { STATE.profiles = (await apiGet('/v1/live/profiles')).profiles || []; } catch {}
    }
    if (STATE.walletSubTab === 'partner' && !STATE.partnerPortal) {
      try { STATE.partnerPortal = await apiGet('/v1/live/partner-portal'); } catch {}
    }
    renderWalletView();
  }

  function renderWalletView() {
    let subHtml = '';
    if (STATE.walletSubTab === 'utxo') subHtml = renderWalletUtxoTab();
    else if (STATE.walletSubTab === 'liteid') subHtml = renderLiteIdTab();
    else subHtml = renderPartnerPortalTab();

    $('#view-wallet').innerHTML = `
      <div class="hero-card" style="padding:18px 20px;margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;">
              <span class="badge badge-live">${ico('shield', 12)} ${t('官方自研双链插件钱包', 'Official Dual-Chain Wallet Extension')}</span>
              <span class="badge badge-amber">${t('专享 5 折手续费', '50% VIP Fee')}</span>
            </div>
            <strong style="font-size:18px;display:block;" class="silver-title">${t('Litepolis Wallet · 主网 ltc1q + LitVM 二层 0x 二合一防误烧钱包', 'Litepolis Wallet · Native Litecoin L1 + LitVM L2 Anti-Burn Extension')}</strong>
            <div class="muted" style="font-size:12.5px;margin-top:3px;">${t('一套 12 词助记词同时掌控双链资产 · 底层焊死铭文防误烧锁 · 支持直输 .ltc 域名转账 · 本地 AES-256-GCM 离线存私钥', 'One 12-word seed for ltc1q & 0x · Hardware-grade Ordinals Anti-Burn · Direct .ltc sends · 100% local AES-256-GCM vault')}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-primary" data-action="open-ext-drawer" type="button">${ico('wallet', 14)} ${t('在线打开自家插件钱包', 'Launch Litepolis Wallet')}</button>
            <a class="btn-silver" href="/v1/live/wallet-extension.zip" download="litepolis-wallet-extension-v1.zip">${ico('download', 14)} ${t('下载 Chrome 插件包 (.zip)', 'Download Chrome .ZIP')}</a>
            <button class="btn-secondary" data-action="install-pwa-app" type="button">${ico('spark', 14)} ${t('添加到手机 / 桌面 App', 'Install Mobile / Desktop App')}</button>
          </div>
        </div>
      </div>
      <div class="card" style="margin-bottom:16px;">
        <div class="subtabs">
          <button class="subtab ${STATE.walletSubTab === 'utxo' ? 'active' : ''}" data-action="w-subtab" data-sub="utxo" type="button">${ico('shield', 13)} ${t('资产防误烧 & 提取闲置币', 'Wallet Shield & Reclaim')}</button>
          <button class="subtab ${STATE.walletSubTab === 'liteid' ? 'active' : ''}" data-action="w-subtab" data-sub="liteid" type="button">${ico('idcard', 13)} ${t('LiteID (.ltc) 收款名片', 'LiteID (.ltc) Pay Card')}</button>
          <button class="subtab ${STATE.walletSubTab === 'partner' ? 'active' : ''}" data-action="w-subtab" data-sub="partner" type="button">${ico('code', 13)} ${t('开放 API & 智能合约', 'Open API & Contracts')}</button>
        </div>
      </div>
      ${subHtml}`;

    const wf = $('#walletScanForm');
    if (wf) wf.addEventListener('submit', (e) => { e.preventDefault(); runWalletScan($('#walletScanInput').value); });

    const pfForm = $('#saveLiteIdForm');
    if (pfForm) {
      pfForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const res = await apiPost('/v1/action/save-profile', {
            handle: $('#idHandleField').value.trim(),
            display_name: $('#idTitleField').value.trim(),
            avatar_emoji: 'Ł',
            ltc_address: $('#idLtcField').value.trim(),
            evm_address: $('#idEvmField').value.trim(),
            bio: $('#idBioField').value.trim(),
          });
          STATE.profiles = (await apiGet('/v1/live/profiles')).profiles || [];
          STATE.selectedProfileHandle = res.profile.handle;
          showToast(t(`已发布 ${res.profile.handle} 收款名片！`, `Published ${res.profile.handle} profile!`), 'success');
          renderWalletView();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    }
  }

  function renderWalletUtxoTab() {
    return `
      <div class="card" style="margin-bottom:16px;">
        <div class="section-head">
          <div><h2 class="section-title">${ico('shield', 16)} ${t('全链钱包体检 & 防误烧零钱提取', 'Multi-Chain Portfolio & Anti-Burn UTXO Shield')}</h2><div class="muted" style="font-size:12px;">${t('输入任意地址或 .ltc 域名（支持逗号隔开多地址合并查账），自动保护你的真铭文与有效老域名。', 'Paste any address or .ltc name (comma-separated multi-wallet bundle supported).')}</div></div>
          <span class="badge badge-live">${t('100% 实时链上', '100% Live Mainnet')}</span>
        </div>
        <form id="walletScanForm" class="input-row">
          <input id="walletScanInput" class="text-input mono" placeholder="${t('输入 ltc1... / 0x... / 888.ltc（多个地址用逗号分隔）', 'Paste ltc1..., 0x..., or 888.ltc')}" value="${esc(STATE.walletQuery)}">
          <button class="btn-primary" type="submit">${t('立即体检', 'Audit Live')}</button>
        </form>
        <div class="pill-row">
          <button class="pill-btn" data-action="scan-addr" data-addr="888.ltc" type="button">${t('试查 888.ltc (94 笔真铭文防误烧加锁)', 'Sample: 888.ltc (94 Protected Assets)')}</button>
          <button class="pill-btn" data-action="scan-addr" data-addr="ltc1qeuekx88205tdm2fv9yn5znmn67j3d0l8dvrqzq" type="button">${t('试查纯净 LTC 地址 (一键提取合并)', 'Sample: Clean LTC Wallet')}</button>
        </div>
      </div>
      <div id="walletResultBox">${renderWalletResultHtml()}</div>`;
  }

  async function runWalletScan(q) {
    const cleaned = (q || '').trim();
    if (!cleaned) return;
    STATE.walletQuery = cleaned;
    STATE.walletSubTab = 'utxo';
    if (STATE.route !== 'wallet') switchRoute('wallet');
    else renderWalletView();
    const box = $('#walletResultBox');
    if (box) box.innerHTML = skeletonHtml();
    try {
      STATE.walletResult = await apiGet(`/v1/live/wallet?q=${encodeURIComponent(cleaned)}`);
      if ($('#walletResultBox')) $('#walletResultBox').innerHTML = renderWalletResultHtml();
    } catch (err) {
      STATE.walletResult = null;
      if ($('#walletResultBox')) $('#walletResultBox').innerHTML = `<div class="toast error">${esc(err.message)}</div>`;
    }
  }

  function renderWalletResultHtml() {
    const r = STATE.walletResult;
    if (!r) return `<div class="card muted" style="text-align:center;padding:28px;">${t('输入地址或点击上方示例按钮开始链上体检', 'Enter an address or click a sample pill above')}</div>`;
    if (r.kind === 'domain_unregistered') return `<div class="card"><h3>${esc(r.query)} · ${t('尚未注册', 'Available to Register')}</h3></div>`;
    if (r.kind === 'multi_bundle') {
      return `<div class="card"><div class="section-head"><strong>${t(`多钱包合并总账 (${r.count} 个地址)`, `Multi-Wallet Bundle (${r.count} Accounts)`)}</strong><strong class="num" style="font-size:20px;">${fmtNum(r.total_ltc_equiv, 4)} LTC ($${fmtNum(r.total_usd, 2)})</strong></div></div>`;
    }
    if (r.kind === 'evm_l2') {
      return `<div class="card"><div class="mono" style="margin-bottom:10px;">${esc(r.address)}</div><div class="grid-3" style="margin-bottom:0;"><div class="kpi-card"><div class="kpi-head"><span>LitVM zkLTC</span></div><div class="kpi-val num">${fmtNum(r.litvm.zkltc_balance, 4)}</div></div><div class="kpi-card"><div class="kpi-head"><span>Base cbLTC</span></div><div class="kpi-val num">${fmtNum(r.base.cbltc_balance, 4)}</div></div><div class="kpi-card"><div class="kpi-head"><span>VIP</span></div><div class="kpi-val">${esc(r.vip.points_multiplier)}</div></div></div></div>`;
    }

    const b = r.balance;
    const ug = r.utxo_guard || { items: [] };
    const ord = r.ordinals;
    const dom = ord.domains || { active: [], duplicate: [] };
    const chips = (dom.active || []).map((n) => `<span class="domain-chip"><span class="up">${ico('check', 12)}</span><strong>${esc(n.name)}</strong></span>`).join('');
    const utxoRows = (ug.items || []).map((u) => `<tr><td class="mono" style="font-size:11.5px;">${shortAddr(u.outpoint, 12, 8)}</td><td class="mono num"><strong>${fmtNum(u.value_ltc, 6)} LTC</strong></td><td><span class="badge ${u.category === 'safe' ? 'badge-live' : u.category === 'reclaimable' ? 'badge-amber' : 'badge-blue'}">${u.category === 'safe' ? t('可安全花费', 'Safe Spendable') : u.category === 'reclaimable' ? t('可提取废卡', 'Reclaimable') : t('已加锁保护真资产', 'Locked Asset')}</span></td></tr>`).join('');

    return `
      <div class="card">
        <div class="section-head">
          <div>
            <span class="badge badge-amber">${ico('award', 12)} VIP ${esc(r.vip.fee_discount)} OFF · ${esc(r.vip.points_multiplier)}</span>
            <div class="mono" style="margin-top:6px;word-break:break-all;">${esc(r.address)}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-ghost btn-sm" data-action="share-poster" data-mode="wallet" type="button">${ico('share', 13)} ${t('生成体检战绩海报', 'Share Report Card')}</button>
            <button class="btn-primary btn-sm" data-action="build-real-utxo-psbt" data-addr="${esc(r.address)}" type="button">${t('提取闲置真币', 'Reclaim Idle LTC')}</button>
          </div>
        </div>
        <div class="grid-4" style="margin-bottom:12px;">
          <div class="kpi-card"><div class="kpi-head"><span>${t('总余额', 'Total Balance')}</span></div><div class="kpi-val num">${fmtNum(b.confirmed_ltc, 5)} LTC</div><div class="kpi-sub">≈ $${fmtNum(b.usd_value, 2)}</div></div>
          <div class="kpi-card"><div class="kpi-head"><span class="up">${t('可放心花费', 'Safe to Spend')}</span></div><div class="kpi-val num up">${fmtNum(ug.safe_spendable_ltc, 5)} LTC</div></div>
          <div class="kpi-card"><div class="kpi-head"><span style="color:#93c5fd;">${t('保护中铭文押金', 'Protected Assets')}</span></div><div class="kpi-val num">${fmtNum(ug.protected_postage_ltc, 5)} LTC</div><div class="kpi-sub">${fmtNum(ord.inscriptions_total)} ${t('张真铭文', 'inscriptions')}</div></div>
          <div class="kpi-card"><div class="kpi-head"><span style="color:#fcd34d;">${t('可提回废卡钱', 'Reclaimable Dust')}</span></div><div class="kpi-val num">${fmtNum(ug.reclaimable_dust_ltc, 5)} LTC</div></div>
        </div>
        ${chips ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">${chips}</div>` : ''}
        <details class="pro-drawer"><summary>${t(`查看全部 ${ug.total_utxos} 笔链上 UTXO 防误烧明细`, `View All ${ug.total_utxos} On-Chain UTXO Protection Records`)}</summary><div class="table-wrap"><table><thead><tr><th>Outpoint</th><th>LTC</th><th>${t('保护状态', 'Shield Status')}</th></tr></thead><tbody>${utxoRows}</tbody></table></div></details>
      </div>`;
  }

  function renderLiteIdTab() {
    const list = STATE.profiles || [];
    const cur = list.find((p) => p.handle === STATE.selectedProfileHandle) || list[0];
    return `
      <div class="grid-2">
        <div class="card">
          <div class="section-head"><h2 class="section-title">${ico('idcard', 16)} ${t('LiteID (.ltc) 永久收款名片', 'LiteID (.ltc) Permanent Payment Card')}</h2></div>
          ${cur ? `
            <div class="liteid-card" style="margin-bottom:12px;">
              <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;">
                ${buildVisualMatrixSvg(cur.payment_uri, 104)}
                <div style="flex:1;min-width:190px;">
                  <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;"><strong style="font-size:21px;" class="silver-title">${esc(cur.handle)}</strong><span class="badge badge-live">Verified</span></div>
                  <div style="font-weight:600;margin-bottom:4px;">${esc(trBackend(cur.display_name))}</div>
                  <div class="muted" style="font-size:12px;">${esc(trBackend(cur.bio))}</div>
                </div>
              </div>
              <div class="code-box" style="font-size:11px;">${esc(cur.payment_uri)}</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="btn-primary btn-sm" data-action="copy-text" data-txt="${esc(cur.payment_uri)}" type="button">${ico('copy', 12)} ${t('复制收款链接', 'Copy Pay Link')}</button>
                <button class="btn-secondary btn-sm" data-action="inscribe-liteid-json" data-json="${esc(cur.onchain_json)}" type="button">${t('刻录上链永久绑定', 'Inscribe On-Chain')}</button>
              </div>
            </div>` : ''}
          <div class="pill-row">${list.map((p) => `<button class="pill-btn ${cur && cur.handle === p.handle ? 'active' : ''}" data-action="pick-liteid" data-handle="${esc(p.handle)}" type="button">${esc(p.handle)}</button>`).join('')}</div>
        </div>

        <div class="card">
          <div class="section-head"><h2 class="section-title">${t('创建我的 .ltc 专属收款主页', 'Publish Your .ltc Payment Profile')}</h2></div>
          <form id="saveLiteIdForm">
            <div style="margin-bottom:10px;"><label class="muted" style="font-size:12px;">.ltc / .lite Handle</label><input id="idHandleField" class="text-input mono" style="margin-top:4px;" value="vip2027.ltc" required></div>
            <div style="margin-bottom:10px;"><label class="muted" style="font-size:12px;">${t('显示名称', 'Display Name')}</label><input id="idTitleField" class="text-input" style="margin-top:4px;" value="Litecoin 2027 Partner" required></div>
            <div style="margin-bottom:10px;"><label class="muted" style="font-size:12px;">${t('收款莱特币地址', 'Payout LTC Address')}</label><input id="idLtcField" class="text-input mono" style="margin-top:4px;" value="ltc1qeuekx88205tdm2fv9yn5znmn67j3d0l8dvrqzq" required></div>
            <div style="margin-bottom:10px;"><label class="muted" style="font-size:12px;">LitVM 0x Address (${t('选填', 'Optional')})</label><input id="idEvmField" class="text-input mono" style="margin-top:4px;" placeholder="0x..."></div>
            <div style="margin-bottom:12px;"><label class="muted" style="font-size:12px;">${t('简介', 'Bio')}</label><textarea id="idBioField" class="textarea-input" style="min-height:66px;">Global instant Litecoin settlement profile.</textarea></div>
            <button class="btn-primary btn-lg" style="width:100%;" type="submit">${t('立即发布收款名片', 'Publish .ltc Card')}</button>
          </form>
        </div>
      </div>`;
  }

  function renderPartnerPortalTab() {
    const p = STATE.partnerPortal;
    if (!p) return skeletonHtml();
    const curContract = p.contracts[STATE.selectedContractIdx] || p.contracts[0];
    const apiRows = (p.open_apis || []).map((a) => `<tr><td><span class="badge ${a.method === 'POST' ? 'badge-amber' : 'badge-live'}">${esc(a.method)}</span></td><td class="mono" style="font-size:12px;">${esc(a.path)}</td><td>${a.method === 'GET' ? `<button class="btn-secondary btn-sm" data-action="test-open-api" data-path="${esc(a.path)}" type="button">${t('实测 ▶', 'Run ▶')}</button>` : 'JSON'}</td></tr>`).join('');

    return `
      <div class="grid-2">
        <div class="card">
          <div class="section-head"><h2 class="section-title">${ico('code', 16)} ${t('开放 REST API 在线调试台', 'Open REST API Playground')}</h2></div>
          <div class="table-wrap" style="margin-bottom:12px;"><table><thead><tr><th>Method</th><th>Endpoint</th><th></th></tr></thead><tbody>${apiRows}</tbody></table></div>
          <div class="code-box" id="apiPlayResultBox">${esc(STATE.apiPlayOutput || t('点击上方任意「实测 ▶」按钮直接查看真实链上 JSON 响应...', 'Click "Run ▶" on any endpoint above to inspect live JSON output...'))}</div>
        </div>
        <div class="card">
          <div class="section-head"><h2 class="section-title">${t('无托管智能合约 & 全节点部署脚本', 'Non-Custodial Solidity & Full-Node Kit')}</h2><button class="btn-amber btn-sm" data-action="dl-vps-script" type="button">${ico('download', 12)} ${t('全节点装机脚本', 'VPS Setup Script')}</button></div>
          <div class="subtabs" style="margin-bottom:10px;">${p.contracts.map((c, idx) => `<button class="subtab ${idx === STATE.selectedContractIdx ? 'active' : ''}" data-action="pick-contract" data-idx="${idx}" type="button">${esc(c.filename)}</button>`).join('')}</div>
          <div class="code-box" style="max-height:320px;">${esc(curContract.source)}</div>
        </div>
      </div>`;
  }

  // Wallet Modal
  function openWalletModal() {
    const lwReady = !!(window.LitepolisWalletUI && window.LitepolisWalletUI.isUnlocked());
    openModal(
      t('连接莱特币或二层钱包', 'Connect Litecoin or Layer-2 Wallet'),
      `<button class="wallet-option" data-action="connect-provider" data-prov="litepolis" type="button" style="border-color:rgba(56,189,248,0.55);background:linear-gradient(135deg,rgba(37,99,235,0.22),rgba(12,19,34,0.95));">
         <div>
           <div style="display:flex;align-items:center;gap:6px;">
             <strong>Litepolis Wallet</strong>
             <span class="badge badge-amber">${t('官方推荐 · 5折手续费', 'Official · 50% Off')}</span>
           </div>
           <div class="dim" style="font-size:11.5px;margin-top:2px;">${t('莱特主网 ltc1q + LitVM 二层 0x 双链防误烧插件钱包', 'Native Dual-Chain L1 (ltc1q) + LitVM L2 (0x) Anti-Burn Wallet')}</div>
         </div>
         <span class="badge badge-live">${lwReady ? t('已解锁 · 一键连', 'Unlocked') : t('立即开启', 'Open')}</span>
       </button>
       <button class="wallet-option" data-action="connect-provider" data-prov="litescribe" type="button"><div><strong>Litescribe Wallet</strong><div class="dim" style="font-size:11.5px;">Litecoin Ordinals, LTC-20, PSBT &amp; MWEB</div></div><span class="badge ${window.litescribe ? 'badge-live' : ''}">${window.litescribe ? t('已就绪', 'Ready') : t('未安装', 'Not Found')}</span></button>
       <button class="wallet-option" data-action="connect-provider" data-prov="unisat" type="button"><div><strong>UniSat Compatible</strong><div class="dim" style="font-size:11.5px;">Ordinals &amp; BIP-174 Atomic Swap</div></div><span class="badge ${window.unisat ? 'badge-live' : ''}">${window.unisat ? t('已就绪', 'Ready') : t('未安装', 'Not Found')}</span></button>
       <button class="wallet-option" data-action="connect-provider" data-prov="okx" type="button"><div><strong>OKX Web3 Wallet</strong><div class="dim" style="font-size:11.5px;">Litecoin L1 + LitVM Layer-2</div></div><span class="badge ${window.okxwallet ? 'badge-live' : ''}">${window.okxwallet ? t('已就绪', 'Ready') : t('未安装', 'Not Found')}</span></button>
       <button class="wallet-option" data-action="connect-provider" data-prov="evm" type="button"><div><strong>MetaMask</strong><div class="dim" style="font-size:11.5px;">LitVM L2 (Chain 4441) &amp; Base cbLTC</div></div><span class="badge ${window.ethereum ? 'badge-live' : ''}">${window.ethereum ? t('已就绪', 'Ready') : t('未安装', 'Not Found')}</span></button>
       <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding:8px 10px;border-radius:10px;background:var(--bg-elevated);border:1px solid var(--border);font-size:12px;">
         <span class="muted">${t('想把自家钱包固定在 Chrome 右上角？', 'Pin Litepolis Wallet to Chrome toolbar?')}</span>
         <a href="/v1/live/wallet-extension.zip" download="litepolis-wallet-extension-v1.zip" style="color:var(--accent-light);font-weight:700;text-decoration:none;">${ico('download', 12)} ${t('下载插件 (.zip)', 'Download .ZIP')}</a>
       </div>
       <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border);">
         <strong style="display:block;margin-bottom:6px;">${t('免插件 · 绑定公开地址或 .ltc 域名体验：', 'Quick Read-Only Address / .ltc Bind:')}</strong>
         <div class="input-row"><input id="manualBindAddrInput" class="text-input mono" value="888.ltc"><button class="btn-primary" data-action="bind-readonly-addr" type="button">${t('立即绑定', 'Bind')}</button></div>
       </div>`
    );
  }

  async function connectProvider(prov) {
    try {
      if (prov === 'litepolis') {
        closeModal();
        if (window.LitepolisWalletUI && window.LitepolisWalletUI.isUnlocked()) {
          const dual = window.LitepolisWalletUI.getActiveDual();
          if (dual) {
            STATE.connectedWallet = { provider: 'Litepolis', address: dual.ltcAddress, evmAddress: dual.evmAddress, chain: 'LTC' };
            renderChrome();
            window.LitepolisWalletUI.openDrawer();
            showToast(t('已连接 Litepolis 自家双链钱包！5 折 VIP 特权已生效。', 'Connected Litepolis Dual-Chain Wallet! 50% VIP active.'), 'success');
            return;
          }
        }
        if (window.LitepolisWalletUI) {
          window.LitepolisWalletUI.openDrawer();
          return;
        }
        if (window.litepolis) {
          const a = await window.litepolis.requestAccounts();
          if (a && a[0]) STATE.connectedWallet = { provider: 'Litepolis', address: a[0], chain: 'LTC' };
        }
      } else if (prov === 'litescribe' && window.litescribe) {
        const a = await window.litescribe.requestAccounts();
        if (a && a[0]) STATE.connectedWallet = { provider: 'Litescribe', address: a[0], chain: 'LTC' };
      } else if (prov === 'unisat' && window.unisat) {
        const a = await window.unisat.requestAccounts();
        if (a && a[0]) STATE.connectedWallet = { provider: 'UniSat', address: a[0], chain: 'LTC' };
      } else if (prov === 'okx' && window.okxwallet) {
        if (window.okxwallet.litecoin) {
          const r = await window.okxwallet.litecoin.connect();
          STATE.connectedWallet = { provider: 'OKX', address: r.address, chain: 'LTC' };
        } else {
          const a = await window.okxwallet.request({ method: 'eth_requestAccounts' });
          STATE.connectedWallet = { provider: 'OKX', address: a[0], chain: 'EVM' };
        }
      } else if (prov === 'evm' && window.ethereum) {
        const a = await window.ethereum.request({ method: 'eth_requestAccounts' });
        if (a && a[0]) STATE.connectedWallet = { provider: 'MetaMask', address: a[0], chain: 'EVM' };
      } else {
        showToast(t('未检测到该浏览器插件，可直接用下方免插件绑定地址！', 'Extension not detected; use quick address bind below!'), 'info');
        return;
      }
      if (STATE.connectedWallet) {
        closeModal();
        renderChrome();
        runWalletScan(STATE.connectedWallet.address);
      }
    } catch (err) {
      showToast(err.message || String(err), 'error');
    }
  }

  async function addLitvmChain() {
    const lv = (STATE.litvmData && STATE.litvmData.litvm) || (STATE.pulse && STATE.pulse.litvm);
    if (!lv) return;
    const evmProv = (window.litepolis && window.litepolis.ethereum) || window.okxwallet || window.ethereum;
    if (!evmProv) {
      openModal('LitVM LiteForge RPC', `<div class="code-box">Network: ${esc(lv.network_name)}\nRPC: ${esc(lv.rpc_url)}\nChain ID: ${lv.chain_id}\nSymbol: ${esc(lv.symbol)}</div>`);
      return;
    }
    try {
      await evmProv.request({ method: 'wallet_addEthereumChain', params: [{ chainId: lv.chain_id_hex, chainName: lv.network_name, nativeCurrency: { name: lv.symbol, symbol: lv.symbol, decimals: 18 }, rpcUrls: [lv.rpc_url], blockExplorerUrls: [lv.explorer_url] }] });
      showToast(t('已添加 LitVM 网络！', 'LitVM network added!'), 'success');
    } catch (err) {
      showToast(err.message || String(err), 'error');
    }
  }

  // =========================================================================
  // Delegated Global Events
  // =========================================================================
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const act = el.dataset.action;

    if (act === 'nav') {
      if (el.dataset.route === 'ltc20') STATE.ltc20Mode = 'board';
      switchRoute(el.dataset.route);
    } else if (act === 'open-spotlight') {
      openSpotlight();
    } else if (act === 'close-spotlight') {
      closeSpotlight();
    } else if (act === 'spot-go') {
      handleUniversalSearch(el.dataset.q);
    } else if (act === 'share-poster') {
      openSharePosterModal(el.dataset.mode);
    } else if (act === 'dl-poster-png') {
      if (STATE._lastPosterUrl) {
        const a = document.createElement('a');
        a.href = STATE._lastPosterUrl;
        a.download = `litepolis-2027-${Date.now()}.png`;
        a.click();
      }
    } else if (act === 'copy-poster-tweet') {
      if (STATE._lastPosterTweet && navigator.clipboard) {
        await navigator.clipboard.writeText(STATE._lastPosterTweet);
        showToast(t('已复制推特分享文案！', 'Copied post text to clipboard!'), 'success');
      }
    } else if (act === 'nav-mining') {
      closeSpotlight();
      STATE.explorerTab = 'mining';
      switchRoute('explorer');
    } else if (act === 'nav-exp-blocks') {
      STATE.explorerTab = 'blocks';
      switchRoute('explorer');
    } else if (act === 'nav-liteid') {
      closeSpotlight();
      STATE.walletSubTab = 'liteid';
      switchRoute('wallet');
    } else if (act === 'jump-partner-api') {
      closeSpotlight();
      STATE.walletSubTab = 'partner';
      switchRoute('wallet');
    } else if (act === 'toggle-lang') {
      STATE.lang = STATE.lang === 'zh' ? 'en' : 'zh';
      localStorage.setItem('litepolis_lang_v9', STATE.lang);
      renderChrome();
      rerenderActiveView();
    } else if (act === 'close-modal') {
      closeModal();
    } else if (act === 'open-wallet-modal') {
      if (STATE.connectedWallet && STATE.connectedWallet.provider === 'Litepolis' && window.LitepolisWalletUI) {
        window.LitepolisWalletUI.openDrawer();
      } else {
        openWalletModal();
      }
    } else if (act === 'open-ext-drawer') {
      if (window.LitepolisWalletUI) window.LitepolisWalletUI.openDrawer();
    } else if (act === 'connect-provider') {
      connectProvider(el.dataset.prov);
    } else if (act === 'bind-readonly-addr') {
      const v = ($('#manualBindAddrInput') && $('#manualBindAddrInput').value.trim()) || '888.ltc';
      STATE.connectedWallet = { provider: 'Bound', address: v, chain: v.startsWith('0x') ? 'EVM' : 'LTC' };
      closeModal();
      renderChrome();
      runWalletScan(v);
    } else if (act === 'inspect-insc') {
      inspectInscriptionModal(el.dataset.id);
    } else if (act === 'inspect-block') {
      inspectBlockModal(el.dataset.height);
    } else if (act === 'inspect-tx') {
      inspectTxModal(el.dataset.txid);
    } else if (act === 'scan-addr') {
      closeModal();
      runWalletScan(el.dataset.addr);
    } else if (act === 'exp-tab') {
      STATE.explorerTab = el.dataset.tab;
      if (STATE.explorerTab === 'mining' && !STATE.miningData) refreshMiningCalc();
      else renderExplorer();
    } else if (act === 'exp-page') {
      STATE.explorerPage = Math.max(0, STATE.explorerPage + Number(el.dataset.delta));
      STATE.explorerData = null;
      loadExplorer();
    } else if (act === 'exp-refresh') {
      STATE.explorerData = null;
      loadExplorer();
    } else if (act === 'pick-rig') {
      STATE.rigGhs = Number(el.dataset.ghs);
      STATE.rigPower = Number(el.dataset.pw);
      refreshMiningCalc();
    } else if (act === 'calc-mining') {
      STATE.rigGhs = Number(($('#rigGhsInput') && $('#rigGhsInput').value) || 21);
      STATE.rigPower = Number(($('#rigPowerInput') && $('#rigPowerInput').value) || 3650);
      STATE.rigElec = Number(($('#rigElecInput') && $('#rigElecInput').value) || 0.06);
      refreshMiningCalc();
    } else if (act === 'ltc20-filter') {
      STATE.ltc20Filter = el.dataset.filter;
      loadLtc20();
    } else if (act === 'open-token') {
      e.stopPropagation();
      openTokenDetail(el.dataset.ticker);
    } else if (act === 'ltc20-back') {
      STATE.ltc20Mode = 'board';
      loadLtc20();
    } else if (act === 'chart-range') {
      STATE.chartRange = el.dataset.range;
      renderTokenDetail();
    } else if (act === 'trade-token') {
      e.stopPropagation();
      STATE.marketTab = 'ltc20';
      STATE.marketTicker = el.dataset.ticker;
      switchRoute('market');
    } else if (act === 'mint-token') {
      e.stopPropagation();
      STATE.inscribeTab = 'ltc20';
      STATE.inscTick = el.dataset.ticker;
      STATE.inscAmt = el.dataset.lim || '1000';
      STATE.inscOp = ['mweb', 'halv', 'lvms', 'slvr'].includes(el.dataset.ticker) ? 'mint' : 'transfer';
      STATE.preflight = null;
      switchRoute('inscribe');
    } else if (act === 'swap-token') {
      e.stopPropagation();
      const map = { lite: 'wlite-zkltc', ords: 'words-zkltc', chik: 'wchik-zkltc', lits: 'wlits-zkltc' };
      STATE.swapPool = map[el.dataset.ticker] || 'wlite-zkltc';
      switchRoute('inswap');
    } else if (act === 'mkt-tab') {
      STATE.marketTab = el.dataset.tab;
      renderMarket();
    } else if (act === 'mkt-view') {
      STATE.marketView = el.dataset.view;
      renderMarket();
    } else if (act === 'mkt-pick-token') {
      STATE.marketTicker = el.dataset.ticker;
      loadMarket();
    } else if (act === 'toggle-card') {
      if (e.target.closest('[data-action="cancel-user-listing"]')) return;
      const cid = el.dataset.card;
      STATE.selectedCards[cid] = !STATE.selectedCards[cid];
      STATE.sweepCount = Object.values(STATE.selectedCards).filter(Boolean).length;
      renderMarket();
    } else if (act === 'sweep-to-tier') {
      STATE.sweepCount = Number(el.dataset.count);
      syncSweepSelection();
      STATE.marketView = 'grid';
      renderMarket();
    } else if (act === 'dom-cat') {
      STATE.domainCat = el.dataset.cat;
      renderMarket();
    } else if (act === 'open-list-modal') {
      openCreateListingModal();
    } else if (act === 'cancel-user-listing') {
      e.stopPropagation();
      try {
        await apiPost('/v1/action/cancel-listing', { listing_id: el.dataset.lid });
        showToast(t('已成功撤单', 'Listing cancelled'), 'success');
        loadMarket();
      } catch (err) {
        showToast(err.message, 'error');
      }
    } else if (act === 'exec-sweep-psbt') {
      const cards = (STATE.marketDetail && STATE.marketDetail.cards) || [];
      const chosen = cards.filter((c) => STATE.selectedCards[c.card_id]).map((c) => ({ id: c.card_id, price_ltc: c.total_ltc, seller_address: c.seller, outpoint: c.outpoint || '' }));
      launchBuyPsbtModal(chosen, `${STATE.marketTicker.toUpperCase()} × ${chosen.length}`);
    } else if (act === 'buy-single-psbt') {
      launchBuyPsbtModal([{ id: el.dataset.lid || el.dataset.name, price_ltc: Number(el.dataset.ltc), seller_address: el.dataset.seller || '', outpoint: el.dataset.op || '' }], el.dataset.name);
    } else if (act === 'sign-psbt-wallet') {
      const p = STATE._lastPsbt;
      const w = window.litepolis || window.litescribe || window.unisat || (window.okxwallet && window.okxwallet.litecoin);
      if (!w || !w.signPsbt) {
        showToast(t('未检测到插件钱包，请展开下方「高级选项」下载签名文件！', 'Plugin wallet not detected; expand Advanced below to download .psbt!'), 'info');
        return;
      }
      try {
        const res = await w.signPsbt(p.psbt_base64 || p.psbt_hex);
        const signedHex = (res && typeof res === 'object') ? (res.signedRawTxHex || res.signedPsbtHex) : res;
        if ($('#modalBroadcastHex')) {
          $('#modalBroadcastHex').value = signedHex;
          const drawer = $('#modalBroadcastHex').closest('details');
          if (drawer) drawer.open = true;
        }
        showToast(t('已在钱包完成本地防误烧签名！可直接广播上链。', 'Signed locally in wallet! Ready to broadcast.'), 'success');
      } catch (err) {
        showToast(err.message || String(err), 'error');
      }
    } else if (act === 'download-psbt-file') {
      const p = STATE._lastPsbt;
      if (p) downloadFile(`litepolis-${p.unsigned_txid.slice(0, 10)}.psbt`, base64ToBytes(p.psbt_base64), 'application/octet-stream');
    } else if (act === 'copy-psbt-b64') {
      const p = STATE._lastPsbt;
      if (p && navigator.clipboard) {
        await navigator.clipboard.writeText(p.psbt_base64);
        showToast(t('已复制签名数据', 'Copied PSBT Base64'), 'success');
      }
    } else if (act === 'broadcast-modal-hex') {
      const hx = ($('#modalBroadcastHex') && $('#modalBroadcastHex').value.trim()) || '';
      try {
        const res = await apiPost('/v1/action/broadcast-tx', { tx_hex: hx });
        showToast(`TXID: ${res.txid}`, 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    } else if (act === 'verify-domain-live') {
      const nm = el.dataset.name;
      openModal(`${t('链上核验', 'Verify')} ${nm}`, skeletonHtml());
      try {
        const res = await apiGet(`/v1/live/domain?names=${encodeURIComponent(nm)}`);
        const it = (res.names || [])[0] || {};
        const reg = it.registration || {};
        openModal(
          `${nm} · ${t('链上首发证明', 'First-is-First Proof')}`,
          it.status === 'registered'
            ? `<div class="toast success">${ico('check', 14)} ${t('确认为链上首发有效域名', 'Verified First-is-First Authentic Domain')}</div><div class="table-wrap"><table><tbody><tr><td class="muted">Inscription #</td><td class="mono">#${fmtNum(reg.number)}</td></tr><tr><td class="muted">Block</td><td class="mono">#${fmtNum(reg.height)}</td></tr><tr><td class="muted">Owner</td><td class="mono">${esc(reg.owner)}</td></tr></tbody></table></div>`
            : `<div class="toast">${t('尚未注册，可抢注', 'Available to register')}</div>`
        );
      } catch (err) {
        openModal('Error', `<div class="toast error">${esc(err.message)}</div>`);
      }
    } else if (act === 'insc-tab') {
      STATE.inscribeTab = el.dataset.tab;
      if (STATE.inscribeTab === 'ltc20' && !STATE.preflight) refreshPreflight();
      else renderInscribe();
    } else if (act === 'pick-mint-tick') {
      STATE.inscTick = el.dataset.tick;
      STATE.inscAmt = el.dataset.lim;
      STATE.inscOp = 'mint';
      refreshPreflight();
    } else if (act === 'check-batch-domains') {
      try {
        STATE.batchDomainRes = await apiGet(`/v1/live/domain?names=${encodeURIComponent(STATE.batchDomainText)}`);
        renderInscribe();
      } catch (err) {
        showToast(err.message, 'error');
      }
    } else if (act === 'quote-sample-size') {
      try {
        STATE.pickedFileInfo = { name: el.dataset.label, size: Number(el.dataset.bytes) };
        STATE.permaQuote = await apiGet(`/v1/permaweb/quote?bytes=${el.dataset.bytes}`);
        renderInscribe();
      } catch (err) {
        showToast(err.message, 'error');
      }
    } else if (act === 'inspect-manifest') {
      const mid = ($('#restoreManifestInput') && $('#restoreManifestInput').value.trim()) || '';
      if (!mid) return;
      try {
        const res = await apiGet(`/v1/permaweb/inspect?id=${encodeURIComponent(mid)}`);
        openModal('PermaVault Manifest', `<div class="code-box">${esc(JSON.stringify(res, null, 2))}</div>`);
      } catch (err) {
        showToast(err.message, 'error');
      }
    } else if (act === 'fee-tier') {
      STATE.feeTier = el.dataset.tier;
      renderInscribe();
    } else if (act === 'direct-wallet-inscribe') {
      const est = estimateOrderCheckout();
      if (!window.litepolis || !window.litepolis.inscribe) {
        if (window.LitepolisWalletUI) window.LitepolisWalletUI.openDrawer();
        showToast(t('请先打开并解锁 Litepolis 自家钱包即可一键直接铭刻！', 'Open & unlock Litepolis Wallet to inscribe directly!'), 'info');
        return;
      }
      try {
        const inscRes = await window.litepolis.inscribe({
          contentType: 'text/plain;charset=utf-8',
          payloadText: (est.itemsPayload && est.itemsPayload[0]) || est.summaryLabel,
          summary: est.summaryLabel,
          feeRate: est.rate,
          recipient: STATE.recipientAddr,
        });
        STATE._lastDirectInsc = inscRes;
        const saved = await apiPost('/v1/action/create-inscribe-order', {
          mode: STATE.inscribeTab,
          summary: `${est.summaryLabel} [${inscRes.inscriptionId.slice(0, 10)}...i0]`,
          recipient: inscRes.recipientAddress || STATE.recipientAddr,
          fee_rate: est.rate,
          total_ltc: est.totalLtc,
          items: est.itemsPayload,
        });
        STATE.inscribeOrders = (await apiGet('/v1/live/inscribe-orders')).orders || [];
        renderInscribe();
        openModal(
          t('钱包双笔直刻签名完成 (Commit + Reveal)', 'Direct Wallet Inscription Signed'),
          `<div class="toast success" style="margin-bottom:12px;">
             ${ico('check', 14)} ${inscRes.isFunded
               ? t('实盘 Commit + Reveal 双笔交易已在本地离线签名就绪！', 'Live Funded Commit + Reveal TXs signed locally!')
               : t('沙盘 Commit + Reveal 双笔交易已在本地离线签名就绪（充值真 LTC 后点击广播即可直上主网）！', 'Commit + Reveal TapScript TXs signed locally (fund wallet to broadcast live on mainnet)!')}
           </div>
           <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:12px;padding:13px;margin-bottom:13px;font-size:12.5px;">
             <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">${t('新铭文 ID', 'Inscription ID')}</span><strong class="mono">${shortAddr(inscRes.inscriptionId, 12, 8)}</strong></div>
             <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">${t('Taproot 承诺地址', 'Taproot Commit')}</span><span class="mono">${shortAddr(inscRes.commitAddress, 10, 8)}</span></div>
             <div style="display:flex;justify-content:space-between;"><span class="muted">${t('到账铭文仓', 'Recipient Vault')}</span><span class="mono">${shortAddr(inscRes.recipientAddress, 10, 8)}</span></div>
           </div>
           <button class="btn-primary btn-lg" style="width:100%;" data-action="broadcast-commit-reveal" type="button">
             ${ico('bolt', 14)} ${t('一键顺序广播 Commit + Reveal 上主网', 'Broadcast Commit + Reveal to Mainnet')}
           </button>
           <div id="inscBroadcastFeedback" class="muted" style="font-size:11.5px;margin-top:8px;"></div>
           <details class="pro-drawer">
             <summary>${t('查看 Commit / Reveal 原始签名交易 Hex 与备份工单', 'View Raw Commit / Reveal Signed Hex & YAML')}</summary>
             <div class="muted" style="font-size:11px;margin-bottom:3px;">Commit TX (${esc(inscRes.commitTxid)}):</div>
             <div class="code-box" style="max-height:70px;margin-bottom:8px;">${esc(inscRes.commitRawTxHex)}</div>
             <div class="muted" style="font-size:11px;margin-bottom:3px;">Reveal TX (${esc(inscRes.revealTxid)}):</div>
             <div class="code-box" style="max-height:70px;margin-bottom:8px;">${esc(inscRes.revealRawTxHex)}</div>
             <button class="btn-secondary btn-sm" data-action="dl-order-yaml" data-oid="${esc(saved.order.order_id)}" type="button">${ico('download', 12)} ${t('下载 .yaml 备份', 'Download .yaml')}</button>
           </details>`
        );
      } catch (err) {
        showToast(err.message || String(err), 'error');
      }
    } else if (act === 'broadcast-commit-reveal') {
      const ir = STATE._lastDirectInsc;
      if (!ir) return;
      const fb = $('#inscBroadcastFeedback');
      if (fb) fb.textContent = t('正在向莱特币主网节点提交 Commit 交易...', 'Relaying Commit TX to Litecoin Mainnet...');
      try {
        const cRes = await apiPost('/v1/action/broadcast-tx', { tx_hex: ir.commitRawTxHex });
        const rRes = await apiPost('/v1/action/broadcast-tx', { tx_hex: ir.revealRawTxHex });
        if (fb) fb.textContent = `Commit TX: ${cRes.txid} | Reveal TX: ${rRes.txid}`;
        showToast(t('Commit + Reveal 已成功广播上主网！', 'Commit + Reveal broadcast accepted!'), 'success');
      } catch (err) {
        if (fb) fb.textContent = err.message;
      }
    } else if (act === 'create-real-inscribe-order') {
      const est = estimateOrderCheckout();
      try {
        const res = await apiPost('/v1/action/create-inscribe-order', { mode: STATE.inscribeTab, summary: est.summaryLabel, recipient: STATE.recipientAddr, fee_rate: est.rate, total_ltc: est.totalLtc, items: est.itemsPayload });
        const o = res.order;
        STATE.inscribeOrders = (await apiGet('/v1/live/inscribe-orders')).orders || [];
        renderInscribe();
        downloadFile(`${o.order_id}.yaml`, o.batch_yaml, 'text/yaml;charset=utf-8');
        showToast(t(`刻录订单 ${o.order_id} 已生成并下载！`, `Order ${o.order_id} saved & downloaded!`), 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    } else if (act === 'dl-order-yaml') {
      const o = (STATE.inscribeOrders || []).find((x) => x.order_id === el.dataset.oid);
      if (o) downloadFile(`${o.order_id}.yaml`, o.batch_yaml, 'text/yaml;charset=utf-8');
    } else if (act === 'add-litvm-chain') {
      addLitvmChain();
    } else if (act === 'send-litvm-checkin') {
      sendLitvmOnchainCheckin();
    } else if (act === 'swap-side') {
      STATE.swapSide = el.dataset.side;
      refreshSwapQuote();
    } else if (act === 'pick-swap-pool') {
      STATE.swapPool = el.dataset.pool;
      refreshSwapQuote();
    } else if (act === 'refresh-swap') {
      refreshSwapQuote();
    } else if (act === 'exec-inswap') {
      const sq = STATE.swapQuote;
      if (!sq) return;
      const evmProv = (window.litepolis && window.litepolis.ethereum) || window.ethereum;
      if (!evmProv || !window.LitepolisCrypto) {
        openModal('LitVM InSwap', `<p>${sq.amount_in} ${esc(sq.in_symbol)} → <strong>${fmtNum(sq.amount_out, 2)} ${esc(sq.out_symbol)}</strong></p><div class="code-box">Contract: LTC20LitVMPool.sol (Chain ID 4441)</div>`);
        return;
      }
      try {
        let accounts = await evmProv.request({ method: 'eth_accounts' }).catch(() => []);
        if (!accounts || !accounts.length) {
          if (window.LitepolisWalletUI && !window.LitepolisWalletUI.isUnlocked()) {
            window.LitepolisWalletUI.openDrawer();
            showToast(t('请先解锁或创建 Litepolis 钱包以签名二层兑换合约！', 'Unlock or create Litepolis Wallet to sign AMM swap!'), 'info');
            return;
          }
          accounts = await evmProv.request({ method: 'eth_requestAccounts' });
        }
        const fromEvm = accounts[0] || '0x000000000000000000000000000000000000dEaD';
        const amtInWei = BigInt(Math.max(1, Math.round(Number(sq.amount_in || 1) * (STATE.swapSide === 'BUY' ? 1e18 : 1))));
        const minOut = BigInt(Math.max(1, Math.floor(Number(sq.amount_out || 1) * 0.99)));
        const abi = window.LitepolisCrypto.encodeInswapCalldata({
          poolId: STATE.swapPool,
          side: STATE.swapSide,
          amountInWei: amtInWei,
          minOutUnits: minOut,
          recipientEvm: fromEvm,
        });
        const txRes = await evmProv.request({
          method: 'eth_sendTransaction',
          params: [{
            from: fromEvm,
            to: '0x4441000000000000000000000000000000002027',
            value: '0x' + abi.valueWei.toString(16),
            data: abi.dataHex,
            returnFull: true,
          }],
        });
        const txHash = typeof txRes === 'object' ? txRes.txHash : txRes;
        const rawTx = typeof txRes === 'object' ? txRes.rawTransaction : '';
        STATE._lastLitvmRawTx = rawTx;
        STATE.completedQuests['q_swap'] = true;
        localStorage.setItem('litepolis_quests_v9', JSON.stringify(STATE.completedQuests));
        renderInswap();
        openModal(
          t('二层 AMM 智能合约兑换已签名', 'LitVM AMM Contract Swap Signed'),
          `<div class="toast success" style="margin-bottom:12px;">${ico('check', 14)} ${esc(abi.methodSig)}</div>
           <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:12px;padding:13px;margin-bottom:12px;font-size:12.5px;">
             <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">${t('兑换明细', 'Swap')}</span><strong>${sq.amount_in} ${esc(sq.in_symbol)} → ${fmtNum(sq.amount_out, 2)} ${esc(sq.out_symbol)}</strong></div>
             <div style="display:flex;justify-content:space-between;"><span class="muted">TX Hash</span><span class="mono">${shortAddr(txHash, 10, 8)}</span></div>
           </div>
           ${rawTx ? `<button class="btn-primary btn-lg" style="width:100%;" data-action="broadcast-litvm-modal" type="button">${ico('bolt', 14)} ${t('向 LitVM Zeeve 节点实时广播', 'Broadcast to LitVM Zeeve RPC')}</button><div id="litvmModalFeedback" class="muted" style="font-size:11.5px;margin-top:8px;"></div><details class="pro-drawer"><summary>${t('查看 ABI Calldata 与已签名 RLP 原始交易', 'View ABI Calldata & Signed RLP Raw TX')}</summary><div class="code-box" style="max-height:90px;">Calldata: ${esc(abi.dataHex)}\n\nRawTX: ${esc(rawTx)}</div></details>` : ''}`
        );
      } catch (err) {
        showToast(err.message || String(err), 'error');
      }
    } else if (act === 'broadcast-litvm-modal') {
      const fb = $('#litvmModalFeedback');
      if (fb) fb.textContent = t('正在提交至 LitVM Zeeve RPC (Chain 4441)...', 'Relaying to LitVM Zeeve RPC...');
      try {
        const r = await apiPost('/v1/action/broadcast-litvm-tx', { tx_hex: STATE._lastLitvmRawTx });
        if (fb) fb.textContent = `RPC TXID: ${r.txid}`;
        showToast(`LitVM TX: ${shortAddr(r.txid, 10, 8)}`, 'success');
      } catch (err) {
        if (fb) fb.textContent = err.message;
      }
    } else if (act === 'install-pwa-app') {
      if (STATE._deferredPwaPrompt) {
        STATE._deferredPwaPrompt.prompt();
        STATE._deferredPwaPrompt = null;
        return;
      }
      openModal(
        t('一键安装到手机或电脑桌面 (独立全屏 App)', 'Install Standalone Mobile & Desktop App'),
        `<div class="toast success" style="margin-bottom:12px;">${ico('check', 14)} ${t('本站已内置原生级 PWA 桌面与手机独立应用引擎', 'Standalone Fullscreen PWA App Ready')}</div>
         <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:12px;padding:14px;font-size:13px;line-height:1.65;">
           <p style="margin:0 0 8px;"><strong>${t('苹果 iPhone / iPad (Safari)：', 'iPhone / iPad (Safari):')}</strong><br>${t('点击浏览器底部「分享」按钮 → 选择「添加到主屏幕」，桌面即刻生成蓝色 Ł 独立全屏钱包 App。', 'Tap Share -> "Add to Home Screen" to install the fullscreen Litepolis App.')}</p>
           <p style="margin:0 0 8px;"><strong>${t('安卓手机 (Chrome / 系统浏览器)：', 'Android (Chrome):')}</strong><br>${t('点击右上角菜单 → 选择「安装应用 / 添加到主屏幕」。', 'Tap browser menu -> "Install App / Add to Home Screen".')}</p>
           <p style="margin:0;"><strong>${t('电脑端 (Chrome / Edge)：', 'Desktop (Chrome / Edge):')}</strong><br>${t('点击地址栏右侧的「安装 Litepolis」小电脑图标即可作为独立桌面客户端运行。', 'Click the Install icon on the right side of the URL bar.')}</p>
         </div>`
      );
    } else if (act === 'toggle-quest') {
      const qid = el.dataset.quest;
      STATE.completedQuests[qid] = !STATE.completedQuests[qid];
      localStorage.setItem('litepolis_quests_v9', JSON.stringify(STATE.completedQuests));
      renderInswap();
    } else if (act === 'yield-amt') {
      STATE.yieldLtcAmount = Number(el.dataset.amt);
      renderInswap();
    } else if (act === 'yield-strat') {
      STATE.selectedStrategy = el.dataset.strat;
      renderInswap();
    } else if (act === 'w-subtab') {
      STATE.walletSubTab = el.dataset.sub;
      loadWalletHub();
    } else if (act === 'build-real-utxo-psbt') {
      openModal(t('正在检查安全锁并准备提取...', 'Checking Asset Locks...'), skeletonHtml());
      try {
        const res = await apiPost('/v1/action/build-utxo-psbt', { address: el.dataset.addr, feerate_lit_vb: 1 });
        STATE._lastPsbt = res;
        openModal(
          t('闲置莱特币提取就绪', 'Idle LTC Reclaim Ready'),
          `<div class="toast success" style="margin-bottom:12px;">${t(`已安全合并 ${res.inputs_merged} 笔闲置零钱（自动锁死保护了 ${res.protected_locked} 笔真铭文），净提取 ${res.net_reclaimed_ltc} LTC 回你原地址。`, `Merged ${res.inputs_merged} idle UTXOs (${res.protected_locked} inscription assets locked safe) -> ${res.net_reclaimed_ltc} LTC.`)}</div>
           <button class="btn-primary btn-lg" style="width:100%;" data-action="sign-psbt-wallet" type="button">${t('唤起钱包确认提取', 'Confirm in Wallet')}</button>
           <details class="pro-drawer"><summary>${t('下载桌面钱包签名文件 (.psbt)', 'Download .psbt File')}</summary><div class="code-box" style="max-height:95px;margin-bottom:8px;">${esc(res.psbt_base64)}</div><button class="btn-secondary btn-sm" data-action="download-psbt-file" type="button">${t('下载 .psbt', 'Download .psbt')}</button></details>`
        );
      } catch (err) {
        openModal(t('防误烧安全保护生效', 'Asset Protection Shield Active'), `<div class="toast success">${esc(err.message)}</div>`);
      }
    } else if (act === 'pick-liteid') {
      STATE.selectedProfileHandle = el.dataset.handle;
      renderWalletView();
    } else if (act === 'copy-text') {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(el.dataset.txt);
        showToast(t('已复制', 'Copied'), 'success');
      }
    } else if (act === 'inscribe-liteid-json') {
      STATE.inscribeTab = 'text';
      STATE.plainTextVal = el.dataset.json;
      STATE.plainBatchLines = false;
      switchRoute('inscribe');
    } else if (act === 'open-trust-modal') {
      openModal(
        t('Litepolis 安全与数据透明说明', 'Litepolis Security & Data Transparency'),
        `<div class="toast success" style="margin-bottom:12px;">${t('100% 免托管红线：本站不托管任何资产，也绝不向服务器上传你的私钥或助记词。所有签名均在你自己的浏览器本地完成。', '100% Non-Custodial Guarantee: Litepolis never custodies funds and never transmits private keys or seed phrases to any server. All signing runs locally in your browser.')}</div>
         <div class="table-wrap"><table class="kv-table"><tbody>
           <tr><td class="muted">${t('实时真链数据', 'Live Mainnet Data')}</td><td>${t('LTC 现货行情、主网实时出块、2027 减半倒计时、2,685 万+ 铭文、689+ 符文、Scrypt 算力、钱包 UTXO 防误烧体检、.ltc 首发域名查重。', 'LTC spot price, live mainnet blocks, 2027 halving countdown, 26.85M+ inscriptions, 689+ runes, Scrypt hashrate, UTXO anti-burn scanner, and .ltc domain verification.')}</td></tr>
           <tr><td class="muted">${t('演示与测试网标注', 'Demo & Testnet Scope')}</td><td>${t('交易市场中带「参考示例」标签的挂单用于体验 PSBT 免托管扫货流程（用户自行上架的为真实 UTXO 验资挂单）；LitVM 二层当前运行于测试网 Chain 4441，智能合约上线主网前将完成独立安全审计。', 'Orderbook items badged "Sample Demo" demonstrate the PSBT sweep flow (user-submitted listings are UTXO-verified). LitVM L2 currently runs on Testnet Chain 4441 pending mainnet deployment & audit.')}</td></tr>
           <tr><td class="muted">${t('免责声明', 'Disclaimer')}</td><td>${t('本站仅提供开源链上数据查询、挖矿测算与非托管工具，不构成任何投资或买卖建议。加密资产波动大，请独立判断并妥善保管助记词。', 'Open-source on-chain analytics, mining calculators, and non-custodial tools only. Not financial advice. Always verify transactions and back up your recovery phrase safely.')}</td></tr>
         </tbody></table></div>`
      );
    } else if (act === 'test-open-api') {
      const pth = el.dataset.path;
      STATE.apiPlayPath = pth;
      const box = $('#apiPlayResultBox');
      if (box) box.textContent = `GET ${pth} ...`;
      try {
        const res = await apiGet(pth);
        const origin = (window.location && window.location.origin && window.location.origin.startsWith('http')) ? window.location.origin : 'https://litepolis.com';
        STATE.apiPlayOutput = `# curl -sS "${origin}${pth}"\n` + JSON.stringify(res, null, 2).slice(0, 2200);
        if ($('#apiPlayResultBox')) $('#apiPlayResultBox').textContent = STATE.apiPlayOutput;
      } catch (err) {
        if ($('#apiPlayResultBox')) $('#apiPlayResultBox').textContent = `Error: ${err.message}`;
      }
    } else if (act === 'pick-contract') {
      STATE.selectedContractIdx = Number(el.dataset.idx);
      renderWalletView();
    } else if (act === 'dl-vps-script') {
      const s = STATE.partnerPortal && STATE.partnerPortal.vps_script;
      if (s) downloadFile('setup-litepolis-fullnode-vps.sh', s, 'text/x-shellscript');
    }
  });

  $('#spotlightForm').addEventListener('submit', (e) => {
    e.preventDefault();
    handleUniversalSearch($('#spotlightInput').value);
  });

  $('#spotlightBackdrop').addEventListener('click', (e) => {
    if (e.target.id === 'spotlightBackdrop') closeSpotlight();
  });

  $('#modalBackdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modalBackdrop') closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      openSpotlight();
    }
    if (e.key === 'Escape') {
      closeSpotlight();
      closeModal();
    }
  });

  window.addEventListener('litepolis:accountChanged', (ev) => {
    const pub = ev.detail;
    if (pub && pub.ltcAddress) {
      STATE.connectedWallet = {
        provider: 'Litepolis',
        address: pub.ltcAddress,
        evmAddress: pub.evmAddress,
        chain: 'LTC',
      };
      renderChrome();
    } else if (STATE.connectedWallet && STATE.connectedWallet.provider === 'Litepolis') {
      STATE.connectedWallet = null;
      renderChrome();
    }
  });

  window.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault();
    STATE._deferredPwaPrompt = ev;
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  // Live 1-second ticking halving countdown (Days · Hrs · Min · Sec)
  setInterval(() => {
    const h = STATE.pulse && STATE.pulse.halving;
    if (!h || !h.estimated_timestamp) return;
    const rem = Math.max(0, Math.floor(h.estimated_timestamp - Date.now() / 1000));
    const dEl = $('#hvDays');
    if (!dEl) return;
    const days = Math.floor(rem / 86400);
    const hrs = Math.floor((rem % 86400) / 3600);
    const mins = Math.floor((rem % 3600) / 60);
    const secs = rem % 60;
    dEl.textContent = fmtNum(days);
    const hEl = $('#hvHours'); if (hEl) hEl.textContent = String(hrs).padStart(2, '0');
    const mEl = $('#hvMins'); if (mEl) mEl.textContent = String(mins).padStart(2, '0');
    const sEl = $('#hvSecs'); if (sEl) sEl.textContent = String(secs).padStart(2, '0');
  }, 1000);

  renderChrome();
  loadOverview();
})();
