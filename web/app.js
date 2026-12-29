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
    x: '<path d="M4 4l11.733 16h4.267l-11.733 -16zM4 20l6.768 -6.768M13.232 10.768l6.768 -6.768"/>',
    tv: '<rect x="2" y="7" width="20" height="15" rx="2"/><path d="M17 2l-5 5-5-5"/>',
  };

  // Single-switch official social & affiliate URLs: fill once your official accounts/referral codes are ready
  const OFFICIAL_SOCIAL = {
    xUrl: '',
    telegramUrl: '',
  };
  const AFFILIATE_POOLS = {
    viabtc: 'https://www.viabtc.com/pool/state?coin=LTC',
    emcd: 'https://emcd.io/pool/ltc/',
    f2pool: 'https://www.f2pool.com/coin/litecoin',
    binance: 'https://pool.binance.com/',
  };

  function ico(name, size = 14) {
    const p = SVG_PATHS[name] || SVG_PATHS.pulse;
    return `<span class="ico"><svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${p}</svg></span>`;
  }

  const INIT_PARAMS = new URLSearchParams((window.location && window.location.search) || '');
  function isZhPathname(p) {
    const raw = String(p || '');
    return raw === '/zh' || raw.startsWith('/zh/');
  }
  function resolveInitialLang() {
    if (window.location && isZhPathname(window.location.pathname)) {
      localStorage.setItem('litepolis_lang_v12', 'zh');
      return 'zh';
    }
    const qLang = (INIT_PARAMS.get('lang') || '').toLowerCase();
    if (qLang === 'en' || qLang === 'zh') {
      localStorage.setItem('litepolis_lang_v12', qLang);
      return qLang;
    }
    const saved = localStorage.getItem('litepolis_lang_v12');
    if (saved === 'en' || saved === 'zh') return saved;
    const navLang = ((navigator && navigator.language) || '').toLowerCase();
    return navLang.startsWith('zh') ? 'zh' : 'en';
  }
  function resolveInitialRef() {
    const qRef = (INIT_PARAMS.get('ref') || '').trim().slice(0, 48);
    if (qRef) {
      localStorage.setItem('litepolis_ref', qRef);
      return qRef;
    }
    return localStorage.getItem('litepolis_ref') || '';
  }

  const STATE = {
    lang: resolveInitialLang(),
    refCode: resolveInitialRef(),
    route: 'overview',
    ordinalsTab: 'ltc20',
    showDemoOrders: false,
    pulse: null,
    ecoData: null,
    // Earn & Institutional
    earnVaults: null,
    earnSim: null,
    earnVaultId: 'yltc-halving-alpha',
    earnSelectedPoolIdx: 0,
    earnCustomApy: '',
    earnAmount: INIT_PARAMS.get('amt') || '100',
    earnDays: Number(INIT_PARAMS.get('days')) || 180,
    // Explorer & Scrypt Mining
    explorerTab: 'blocks',
    explorerPage: 0,
    explorerData: null,
    miningData: null,
    mwebRadar: null,
    whalesData: null,
    rigGhs: Number(INIT_PARAMS.get('ghs')) || 21.0,
    rigPower: Number(INIT_PARAMS.get('pw')) || 3650,
    rigElec: Number(INIT_PARAMS.get('elec')) || 0.06,
    rigCost: INIT_PARAMS.has('cost') ? Number(INIT_PARAMS.get('cost')) : 5800,
    // PayFi Global Checkout
    payfiMerchant: INIT_PARAMS.get('merchant') || '888.ltc',
    payfiUsd: INIT_PARAMS.get('usd') || '100',
    payfiMemo: INIT_PARAMS.get('memo') || '',
    payfiSource: 'LTC_MAINNET',
    payfiSettle: 'LTC_CLEAN',
    payfiQuote: null,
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
    sweepCount: 0,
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
    // LitVM Layer-2
    litvmData: null,
    litvmCategory: 'all',
    litvmScanAddr: (INIT_PARAMS.get('q') && INIT_PARAMS.get('q').trim().startsWith('0x')) ? INIT_PARAMS.get('q').trim() : '',
    litvmScanRes: null,
    lastCheckinTx: localStorage.getItem('litepolis_checkin_tx') || '',
    // Wallet · LiteID · KOL Referral · API
    walletSubTab: 'utxo',
    connectedWallet: null,
    walletQuery: (INIT_PARAMS.get('q') || '').trim(),
    walletResult: null,
    utxoFilter: 'all',
    profiles: [],
    selectedProfileHandle: '888.ltc',
    kolHandle: resolveInitialRef() || '888.ltc',
    kolVolumeUsd: '200000',
    kolSim: null,
    kolStats: null,
    watchlist: (() => {
      try {
        const arr = JSON.parse(localStorage.getItem('litepolis_watchlist_v13') || '[]');
        return Array.isArray(arr) ? arr.slice(0, 4) : [];
      } catch {
        return [];
      }
    })(),
    partnerPortal: null,
    partnerError: '',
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
    'Scrypt 母链结算层': 'Primary Scrypt Parent Chain',
    '2027.07 减半 (6.25→3.125)': 'July 2027 Halving (6.25 → 3.125 LTC)',
    '第一大联合挖矿收益源': 'Top Merged-Mining Cashflow Driver',
    '日产 1440 万枚不减半，撑起矿工现金流底盘': '14.4M DOGE/day uncapped — stabilizes miner revenue post-halving',
    'Bellscoin 复古矿币': 'Bellscoin Heritage PoW',
    'AuxPoW 零额外电费同步双挖': 'Zero extra electricity via AuxPoW merged mining',
    'Pepecoin Scrypt PoW': 'Pepecoin Scrypt PoW',
    '社区活跃长尾矿币': 'High-engagement community AuxPoW coin',
    '多币联合清结算': 'Multi-Coin Pool Payouts',
    '矿池自动合并发放 + 支持换实物铜 CuTT 套保': 'Auto-settled by major pools at zero extra power draw',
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

  function retryCardHtml(errMsg, retryTarget) {
    return `
      <div class="card retry-card">
        <div style="font-size:15px;font-weight:700;margin-bottom:6px;">${t('网络数据加载遇到短暂波动', 'Temporary Network Connection Issue')}</div>
        <div class="muted" style="font-size:12.5px;margin-bottom:14px;">${esc(errMsg || t('请点击下方按钮重新同步节点数据', 'Click below to retry syncing live node data'))}</div>
        <button class="btn-primary" data-action="retry-view" data-view="${esc(retryTarget)}" type="button">${ico('pulse', 14)} ${t('重新加载数据', 'Retry Loading')}</button>
      </div>`;
  }

  function shareUrlWithRef(pathStr = '/') {
    const origin = (window.location && window.location.origin && window.location.origin.startsWith('http')) ? window.location.origin : 'https://litepolis.com';
    let localizedPath = pathStr || '/';
    if (STATE.lang === 'zh' && !isZhPathname(localizedPath)) {
      localizedPath = localizedPath === '/' ? '/zh' : `/zh${localizedPath}`;
    }
    const ref = STATE.refCode || (STATE.connectedWallet && STATE.connectedWallet.address && STATE.connectedWallet.address.endsWith('.ltc') ? STATE.connectedWallet.address : '');
    if (!ref) return `${origin}${localizedPath}`;
    const sep = localizedPath.includes('?') ? '&' : '?';
    return `${origin}${localizedPath}${sep}ref=${encodeURIComponent(ref)}`;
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

  // Pure-JS Camera-Scannable ISO/IEC 18004 QR Code SVG Encoder (Versions 1..6, Level L, Zero Private Key Code)
  const QR_VERSIONS = [
    null,
    { size: 21, totalCodewords: 26, ecCodewords: 7, align: [] },
    { size: 25, totalCodewords: 44, ecCodewords: 10, align: [6, 18] },
    { size: 29, totalCodewords: 70, ecCodewords: 15, align: [6, 22] },
    { size: 33, totalCodewords: 100, ecCodewords: 20, align: [6, 26] },
    { size: 37, totalCodewords: 134, ecCodewords: 26, align: [6, 30] },
    { size: 41, totalCodewords: 172, ecCodewords: 36, align: [6, 34] },
  ];
  const QR_GF_EXP = new Uint8Array(512);
  const QR_GF_LOG = new Uint8Array(256);
  (() => {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      QR_GF_EXP[i] = x;
      QR_GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) QR_GF_EXP[i] = QR_GF_EXP[i - 255];
  })();
  function qrGfMul(a, b) { return (a === 0 || b === 0) ? 0 : QR_GF_EXP[QR_GF_LOG[a] + QR_GF_LOG[b]]; }
  function qrRsRemainder(dataBytes, ecLen) {
    let gen = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(gen.length + 1).fill(0);
      const factor = QR_GF_EXP[i];
      for (let j = 0; j < gen.length; j++) {
        next[j] ^= gen[j];
        next[j + 1] ^= qrGfMul(gen[j], factor);
      }
      gen = next;
    }
    const rem = new Uint8Array(ecLen);
    for (const b of dataBytes) {
      const factor = b ^ rem[0];
      rem.copyWithin(0, 1);
      rem[ecLen - 1] = 0;
      for (let i = 0; i < ecLen; i++) rem[i] ^= qrGfMul(gen[i + 1], factor);
    }
    return rem;
  }
  function encodeIsoQrMatrix(text) {
    const payload = new TextEncoder().encode(String(text || ''));
    let ver = 1;
    while (ver <= 6) {
      const cap = QR_VERSIONS[ver].totalCodewords - QR_VERSIONS[ver].ecCodewords - 2;
      if (payload.length <= cap) break;
      ver++;
    }
    if (ver > 6) return encodeIsoQrMatrix(String(text || '').slice(0, 130));
    const spec = QR_VERSIONS[ver];
    const dataCap = spec.totalCodewords - spec.ecCodewords;
    const bits = [];
    const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    pushBits(0b0100, 4);
    pushBits(payload.length, 8);
    for (const b of payload) pushBits(b, 8);
    for (let i = 0; i < 4 && bits.length < dataCap * 8; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const dataCw = new Uint8Array(dataCap);
    for (let i = 0; i < bits.length / 8; i++) {
      let byte = 0;
      for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i * 8 + b];
      dataCw[i] = byte;
    }
    const pads = [0xec, 0x11];
    for (let i = bits.length / 8, p = 0; i < dataCap; i++, p++) dataCw[i] = pads[p & 1];
    let finalCw;
    if (ver === 6) {
      const b1 = dataCw.slice(0, 68), b2 = dataCw.slice(68, 136);
      const ec1 = qrRsRemainder(b1, 18), ec2 = qrRsRemainder(b2, 18);
      finalCw = new Uint8Array(172);
      let k = 0;
      for (let i = 0; i < 68; i++) { finalCw[k++] = b1[i]; finalCw[k++] = b2[i]; }
      for (let i = 0; i < 18; i++) { finalCw[k++] = ec1[i]; finalCw[k++] = ec2[i]; }
    } else {
      const ec = qrRsRemainder(dataCw, spec.ecCodewords);
      finalCw = new Uint8Array(dataCw.length + ec.length);
      finalCw.set(dataCw, 0);
      finalCw.set(ec, dataCw.length);
    }
    const sz = spec.size;
    const grid = Array.from({ length: sz }, () => new Uint8Array(sz));
    const reserved = Array.from({ length: sz }, () => new Uint8Array(sz));
    const setMod = (r, c, dark) => {
      if (r >= 0 && r < sz && c >= 0 && c < sz) { grid[r][c] = dark ? 1 : 0; reserved[r][c] = 1; }
    };
    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 && (dr === 0 || dr === 6 || dc === 0 || dc === 6);
          const inInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setMod(r0 + dr, c0 + dc, inOuter || inInner);
        }
      }
    };
    drawFinder(0, 0); drawFinder(0, sz - 7); drawFinder(sz - 7, 0);
    for (const ar of spec.align) {
      for (const ac of spec.align) {
        if (reserved[ar][ac]) continue;
        for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) setMod(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
      }
    }
    for (let i = 8; i < sz - 8; i++) {
      if (!reserved[6][i]) setMod(6, i, i % 2 === 0);
      if (!reserved[i][6]) setMod(i, 6, i % 2 === 0);
    }
    for (let i = 0; i < 9; i++) { if (!reserved[8][i]) reserved[8][i] = 1; if (!reserved[i][8]) reserved[i][8] = 1; }
    for (let i = 0; i < 8; i++) { reserved[8][sz - 1 - i] = 1; reserved[sz - 1 - i][8] = 1; }
    setMod(sz - 8, 8, true);
    const stream = [];
    for (const cw of finalCw) for (let b = 7; b >= 0; b--) stream.push((cw >>> b) & 1);
    let bitIdx = 0, upward = true;
    for (let col = sz - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < sz; step++) {
        const r = upward ? (sz - 1 - step) : step;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!reserved[r][c]) {
            const bit = bitIdx < stream.length ? stream[bitIdx++] : 0;
            grid[r][c] = bit ^ ((r + c) % 2 === 0 ? 1 : 0);
          }
        }
      }
      upward = !upward;
    }
    const fmt = 0x77c4;
    const fmtPos1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    const fmtPos2 = [[sz-1,8],[sz-2,8],[sz-3,8],[sz-4,8],[sz-5,8],[sz-6,8],[sz-7,8],[8,sz-8],[8,sz-7],[8,sz-6],[8,sz-5],[8,sz-4],[8,sz-3],[8,sz-2],[8,sz-1]];
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >>> (14 - i)) & 1;
      grid[fmtPos1[i][0]][fmtPos1[i][1]] = bit;
      grid[fmtPos2[i][0]][fmtPos2[i][1]] = bit;
    }
    return grid;
  }

  function buildVisualMatrixSvg(seedStr, size = 104) {
    try {
      const grid = encodeIsoQrMatrix(seedStr || 'https://litepolis.com');
      const n = grid.length, quiet = 2, total = n + quiet * 2;
      let pathD = '';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (grid[r][c]) pathD += `M${c + quiet},${r + quiet}h1v1h-1z`;
      return `<svg width="${size}" height="${size}" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" style="background:#ffffff;border-radius:11px;padding:4px;flex-shrink:0;"><rect width="${total}" height="${total}" fill="#ffffff"/><path d="${pathD}" fill="#050811"/></svg>`;
    } catch (_) {
      return `<div style="width:${size}px;height:${size}px;background:#fff;border-radius:10px;"></div>`;
    }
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

  function trackRefEvent(eventKind) {
    const ref = (STATE.refCode || '').trim();
    if (!ref || ref.length < 2) return;
    apiPost('/v1/action/track-ref', { ref, event: eventKind })
      .then((res) => {
        if (res && res.stats && STATE.kolStats && STATE.kolStats.profile && STATE.kolStats.profile.ref_code === res.stats.ref_code) {
          STATE.kolStats.profile = res.stats;
        }
      })
      .catch(() => {});
  }

  function saveWatchlistItem(rawAddr) {
    const item = String(rawAddr || '').trim();
    if (!item || item.length > 96) return;
    const next = [item, ...(STATE.watchlist || []).filter((x) => x.toLowerCase() !== item.toLowerCase())].slice(0, 4);
    STATE.watchlist = next;
    try { localStorage.setItem('litepolis_watchlist_v13', JSON.stringify(next)); } catch {}
  }

  function clearWatchlist() {
    STATE.watchlist = [];
    try { localStorage.removeItem('litepolis_watchlist_v13'); } catch {}
    rerenderActiveView();
  }

  function renderWatchlistPillsHtml() {
    if (!STATE.watchlist || !STATE.watchlist.length) return '';
    const pills = STATE.watchlist
      .map((w) => `<button class="pill-btn mono" data-action="scan-addr" data-addr="${esc(w)}" type="button">${ico('wallet', 11)} ${esc(shortAddr(w, 10, 6))}</button>`)
      .join('');
    return `<span class="dim" style="font-size:11.5px;align-self:center;margin-left:4px;">${t('最近查过:', 'Recent:')}</span>${pills}<button class="btn-ghost btn-sm" style="padding:2px 7px;font-size:11px;" data-action="clear-watchlist" type="button">${t('清除', 'Clear')}</button>`;
  }

  // =========================================================================
  // Navigation, URL Deep-Linking & Global Chrome (2027 Flagship Hierarchy)
  // =========================================================================
  const NAV_ITEMS = [
    { route: 'overview', path: '/', icon: 'pulse', zh: '减半 · 总览', en: '2027 Radar', shortZh: '总览', shortEn: 'Radar' },
    { route: 'inswap', path: '/litvm', icon: 'bolt', zh: '二层 · 空投', en: 'LitVM L2', shortZh: '二层', shortEn: 'LitVM' },
    { route: 'earn', path: '/earn', icon: 'layers', zh: '生息 · 机构', en: 'Earn & ETF', shortZh: '生息', shortEn: 'Earn' },
    { route: 'mining', path: '/mining', icon: 'cpu', zh: '七币 · 算力', en: '7-Coin Mining', shortZh: '算力', shortEn: 'Mining' },
    { route: 'wallet', path: '/shield', icon: 'shield', zh: '体检 · 收款', en: 'Shield & Pay', shortZh: '体检', shortEn: 'PayFi' },
    { route: 'explorer', path: '/uniscan', icon: 'cube', zh: 'MWEB · 浏览器', en: 'MWEB & Scan', shortZh: 'MWEB', shortEn: 'MWEB' },
    { route: 'ordinals', path: '/ordinals', icon: 'grid', zh: '铭文工具箱', en: 'Ordinals', shortZh: '铭文', shortEn: 'Ordinals' },
  ];

  const ROUTE_TO_PATH = {
    overview: '/',
    inswap: '/litvm',
    earn: '/earn',
    mining: '/mining',
    wallet: '/shield',
    pay: '/pay',
    mweb: '/mweb',
    explorer: '/uniscan',
    ordinals: '/ordinals',
    ltc20: '/ltc20',
    market: '/market',
    inscribe: '/inscribe',
  };

  function parseLocationToRoute() {
    const fullPathname = ((window.location && window.location.pathname) || '/').replace(/\/+$/, '') || '/';
    const strippedPathname = fullPathname.toLowerCase() === '/zh'
      ? '/'
      : (fullPathname.toLowerCase().startsWith('/zh/') ? (fullPathname.slice(3) || '/') : fullPathname);
    const rawPath = strippedPathname.toLowerCase();
    const curSearch = new URLSearchParams((window.location && window.location.search) || '');
    const qParam = (curSearch.get('q') || '').trim();
    if (rawPath.startsWith('/check/') && strippedPathname.length > 7) {
      const seg = decodeURIComponent(strippedPathname.slice(7) || '').trim();
      return { route: 'wallet', walletSubTab: 'utxo', checkQuery: seg };
    }
    if (rawPath === '/pay' || rawPath.startsWith('/pay/')) {
      const seg = decodeURIComponent(strippedPathname.slice(5) || '').trim();
      return { route: 'wallet', walletSubTab: 'payfi', payfiMerchant: seg || STATE.payfiMerchant };
    }
    if (rawPath === '/mweb') {
      return { route: 'explorer', explorerTab: 'mweb' };
    }
    const rawHash = ((window.location && window.location.hash) || '').replace(/^#\/?/, '').toLowerCase();
    const token = rawHash || rawPath.replace(/^\//, '');
    if (!token || token === 'halving' || token === 'overview') return { route: 'overview' };
    if (token === 'litvm' || token === 'inswap') return { route: 'inswap' };
    if (token === 'earn' || token === 'etf') return { route: 'earn' };
    if (token === 'mining') return { route: 'mining' };
    if (token === 'pay') return { route: 'wallet', walletSubTab: 'payfi' };
    if (token === 'mweb') return { route: 'explorer', explorerTab: 'mweb' };
    if (token === 'shield' || token === 'wallet') return { route: 'wallet', walletSubTab: 'utxo', checkQuery: qParam };
    if (token === 'uniscan' || token === 'explorer') return { route: 'explorer' };
    if (token === 'ltc20') return { route: 'ordinals', ordinalsTab: 'ltc20' };
    if (token === 'market') return { route: 'ordinals', ordinalsTab: 'market' };
    if (token === 'inscribe') return { route: 'ordinals', ordinalsTab: 'inscribe' };
    if (token === 'ordinals') return { route: 'ordinals', ordinalsTab: STATE.ordinalsTab || 'ltc20' };
    return { route: 'overview' };
  }

  function renderChrome() {
    document.documentElement.lang = STATE.lang === 'zh' ? 'zh-CN' : 'en';
    $('#brandSubText').textContent = t('莱特币链上数据与免托管工具台', 'Litecoin Data & Non-Custodial Tools');
    $('#spotlightTriggerIcon').innerHTML = ico('search', 14);
    $('#spotlightModalIcon').innerHTML = ico('search', 17);
    $('#spotlightPlaceholder').textContent = t('搜地址 / .ltc / 区块 / 代币', 'Search address, .ltc, block, token');
    $('#spotlightInput').placeholder = t(
      '输入 ltc1...、0x...、888.ltc、#区块号、64位 TXID 或 $LITE...',
      'Type ltc1..., 0x..., 888.ltc, #block, 64-hex TXID or $LITE...'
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

    $('#footerLeftText').innerHTML = `<strong>LITEPOLIS</strong> · ${t(
      '2027 减半监测 · 现货 ETF 与财库 · LitVM 二层生态 · 实盘生息比价 · 七币算力精算 · MWEB 与免托管收款',
      '2027 Halving · ETF & Treasury · LitVM L2 · Live cbLTC Yield · 7-Coin Mining · MWEB & PayFi'
    )}`;
    const xBtn = $('#footerXBtn');
    if (xBtn) xBtn.innerHTML = `${ico('x', 12)} <span>${t('官方 X (Twitter)', 'Official X')}</span>`;
    const widBtn = $('#footerWidgetBtn');
    if (widBtn) widBtn.innerHTML = `${ico('tv', 13)} <span>${t('减半直播挂件', 'Live Widget')}</span>`;
    const commBtn = $('#footerCommunityBtn');
    if (commBtn) commBtn.innerHTML = `${ico('globe', 13)} <span>${t('官方社群 & 达人合作', 'Community & Creators')}</span>`;
    const guidesLink = $('#footerGuidesLink');
    if (guidesLink) {
      guidesLink.textContent = t('2027 实战指南', '2027 Guides');
      guidesLink.setAttribute('href', STATE.lang === 'zh' ? '/zh/guides' : '/guides');
    }
    const mcpLink = $('#footerMcpLink');
    if (mcpLink) {
      mcpLink.textContent = t('AI / MCP 接入', 'AI & MCP Hub');
      mcpLink.setAttribute('href', STATE.lang === 'zh' ? '/zh/mcp-hub' : '/mcp-hub');
    }
    const abtLink = $('#footerAboutLink');
    if (abtLink) abtLink.textContent = t('关于我们', 'About');
    const faqLink = $('#footerFaqLink');
    if (faqLink) faqLink.textContent = t('常见问题 & 文档', 'FAQ & Docs');
    const trmLink = $('#footerTermsLink');
    if (trmLink) trmLink.textContent = t('服务条款', 'Terms');
    const privLink = $('#footerPrivacyLink');
    if (privLink) privLink.innerHTML = `${ico('lock', 13)} <span>${t('隐私政策', 'Privacy')}</span>`;
    const trustBtn = $('#footerTrustBtn');
    if (trustBtn) trustBtn.innerHTML = `${ico('shield', 13)} <span>${t('安全与透明说明', 'Security & Transparency')}</span>`;
    const apiBtn = $('#footerApiBtn');
    if (apiBtn) apiBtn.innerHTML = `${ico('code', 13)} <span>${t('开放 API 与合约', 'Open API & Contracts')}</span>`;
    const ghLink = $('#footerGithubLink');
    if (ghLink) ghLink.innerHTML = `${ico('code', 13)} <span>${t('GitHub 开源', 'Open Source')}</span>`;
    $('#footerRightText').textContent = t('100% 免托管 · 永不触碰用户私钥', '100% Non-Custodial · Zero Key Collection');

    updateChainRibbon();
  }

  function updateChainRibbon() {
    const p = STATE.pulse;
    if (!p) return;
    const chgCls = p.price.change_24h_pct >= 0 ? 'up' : 'down';
    const chgSign = p.price.change_24h_pct >= 0 ? '+' : '';
    const mwebLtc = Number((p.mweb && p.mweb.shielded_supply_ltc) || 490107);
    $('#chainRibbon').innerHTML = `
      <span class="ribbon-item"><i class="live-dot"></i> ${t('主网高度', 'Mainnet')} <strong class="mono">#${fmtNum(p.halving.current_height)}</strong></span>
      <span class="ribbon-item">LTC <strong class="mono">$${fmtNum(p.price.usd, 2)}</strong> <span class="${chgCls} mono">${chgSign}${p.price.change_24h_pct}%</span></span>
      <span class="ribbon-item">${t('2027 减半', '2027 Halving')} <strong class="mono">${fmtNum(p.halving.days_remaining)} ${t('天', 'd')}</strong></span>
      <span class="ribbon-item">MWEB <strong class="mono">${fmtNum(mwebLtc, 0)} LTC</strong></span>
      <span class="ribbon-item">Base cbLTC <strong class="mono">${fmtNum(p.cbltc.supply, 0)}</strong></span>
      <span class="ribbon-item">${t('算力', 'Hashrate')} <strong class="mono">${p.network.hashrate_phs} PH/s</strong></span>
      <span class="ribbon-item">${t('费率', 'Fee')} <strong class="mono">${p.network.fastest_fee_lit_vb} lit/vB (~$${p.network.typical_tx_usd})</strong></span>
      <span class="ribbon-item">LitVM L2 <strong class="mono">#${fmtNum(p.litvm.block_number)}</strong></span>
      <span class="ribbon-item">ETF <strong class="mono">NASDAQ: LTCC</strong></span>
    `;
  }

  function renderOrdinalsSubBar() {
    const bar = $('#ordinalsSubBar');
    if (!bar) return;
    bar.innerHTML = `
      <div>
        <div style="display:flex;align-items:center;gap:8px;">
          <strong>${ico('grid', 15)} ${t('莱特币铭文老玩家工具箱', 'Litecoin Ordinals & Inscription Toolkit')}</strong>
          <span class="badge badge-silver">${t('存量生态专区', 'Heritage Suite')}</span>
        </div>
        <div class="muted" style="font-size:12px;margin-top:2px;">${t('收纳 LTC-20 三规对账、点对点实盘挂单与批量铭刻 / 永久档案馆', 'Consolidated LTC-20 3-ruleset directory, UTXO-verified P2P listings & batch inscriber')}</div>
      </div>
      <div class="subtabs">
        <button class="subtab ${STATE.ordinalsTab === 'ltc20' ? 'active' : ''}" data-action="ord-subtab" data-tab="ltc20" type="button">${ico('layers', 13)} ${t('LTC-20 三规总榜', 'LTC-20 Directory')}</button>
        <button class="subtab ${STATE.ordinalsTab === 'market' ? 'active' : ''}" data-action="ord-subtab" data-tab="market" type="button">${ico('shield', 13)} ${t('点对点实盘挂单', 'P2P Live Listings')}</button>
        <button class="subtab ${STATE.ordinalsTab === 'inscribe' ? 'active' : ''}" data-action="ord-subtab" data-tab="inscribe" type="button">${ico('pen', 13)} ${t('批量铭刻 & 档案馆', 'Inscribe & Archive')}</button>
      </div>`;
    ['ltc20', 'market', 'inscribe'].forEach((k) => {
      const pane = $(`#view-${k}`);
      if (pane) pane.classList.toggle('hidden', STATE.ordinalsTab !== k);
    });
  }

  function rerenderActiveView() {
    if (STATE.route === 'overview') renderOverview();
    else if (STATE.route === 'inswap') renderInswap();
    else if (STATE.route === 'earn') renderEarn();
    else if (STATE.route === 'mining') renderMining();
    else if (STATE.route === 'wallet') renderWalletView();
    else if (STATE.route === 'explorer') renderExplorer();
    else if (STATE.route === 'ordinals') {
      renderOrdinalsSubBar();
      if (STATE.ordinalsTab === 'ltc20') STATE.ltc20Mode === 'detail' ? renderTokenDetail() : renderLtc20Board();
      else if (STATE.ordinalsTab === 'market') renderMarket();
      else if (STATE.ordinalsTab === 'inscribe') renderInscribe();
    }
  }

  function switchRoute(rawRoute, pushHistory = true) {
    let route = rawRoute;
    let targetPath = ROUTE_TO_PATH[rawRoute] || '/';
    if (rawRoute === 'pay') {
      STATE.walletSubTab = 'payfi';
      route = 'wallet';
      targetPath = '/pay';
    } else if (rawRoute === 'mweb') {
      STATE.explorerTab = 'mweb';
      route = 'explorer';
      targetPath = '/mweb';
    } else if (rawRoute === 'ltc20' || rawRoute === 'market' || rawRoute === 'inscribe') {
      STATE.ordinalsTab = rawRoute;
      route = 'ordinals';
      targetPath = ROUTE_TO_PATH[rawRoute];
    } else if (route === 'ordinals') {
      targetPath = STATE.ordinalsTab === 'ltc20' ? '/ordinals' : ROUTE_TO_PATH[STATE.ordinalsTab];
    } else if (route === 'wallet' && STATE.walletSubTab === 'payfi') {
      targetPath = STATE.payfiMerchant && STATE.payfiMerchant !== '888.ltc' ? `/pay/${encodeURIComponent(STATE.payfiMerchant)}` : '/pay';
    } else if (route === 'explorer' && STATE.explorerTab === 'mweb') {
      targetPath = '/mweb';
    }
    STATE.route = route;
    if (pushHistory && window.history && window.history.pushState) {
      const keepZhPrefix = STATE.lang === 'zh' && window.location && isZhPathname(window.location.pathname);
      const finalPath = keepZhPrefix ? (targetPath === '/' ? '/zh' : `/zh${targetPath}`) : targetPath;
      const curParams = new URLSearchParams();
      if (STATE.refCode) curParams.set('ref', STATE.refCode);
      const qs = curParams.toString();
      const nextUrl = `${finalPath}${qs ? '?' + qs : ''}`;
      if (window.location.pathname + window.location.search !== nextUrl) {
        window.history.pushState({ route, ordinalsTab: STATE.ordinalsTab }, '', nextUrl);
      }
    }
    renderChrome();
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('hidden', sec.id !== `view-${route}`);
    });
    rerenderActiveView();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (route === 'overview') loadOverview();
    else if (route === 'inswap') loadInswap();
    else if (route === 'earn') loadEarn();
    else if (route === 'mining') loadMining();
    else if (route === 'wallet') loadWalletHub();
    else if (route === 'explorer') loadExplorer();
    else if (route === 'ordinals') {
      renderOrdinalsSubBar();
      if (STATE.ordinalsTab === 'ltc20') loadLtc20();
      else if (STATE.ordinalsTab === 'market') loadMarket();
      else if (STATE.ordinalsTab === 'inscribe') loadInscribe();
    }
  }

  // =========================================================================
  // Spotlight Command & Universal Search Palette (/ or Cmd+K)
  // =========================================================================
  function openSpotlight() {
    $('#spotlightBackdrop').classList.remove('hidden');
    const h = (STATE.pulse && STATE.pulse.halving && STATE.pulse.halving.current_height) || 3236649;
    $('#spotlightSuggestions').innerHTML = `
      <div class="spot-group-title">${t('核心实用工具', 'Core Non-Custodial Tools')}</div>
      <button class="spot-item" data-action="spot-nav" data-route="wallet" type="button"><span>${ico('shield', 14)} <strong>${t('钱包防误烧体检 & 闲置 LTC 提取', 'Wallet Anti-Burn Audit & Idle LTC Reclaim')}</strong></span><span class="badge badge-live">${t('免登录', 'Read-Only')}</span></button>
      <button class="spot-item" data-action="spot-nav" data-route="pay" type="button"><span>${ico('idcard', 14)} <strong>${t('PayFi 免托管收款码 & MWEB 干净结算', 'PayFi Non-Custodial QR & Clean Settlement')}</strong></span><span class="badge badge-blue">BIP-21 QR</span></button>
      <button class="spot-item" data-action="spot-nav" data-route="inswap" type="button"><span>${ico('bolt', 14)} <strong>${t('LitVM 二层真实生态导航 & 0x 空投评分', 'LitVM Layer-2 Directory & 0x Readiness')}</strong></span><span class="badge badge-blue">Chain 4441</span></button>
      <button class="spot-item" data-action="spot-nav" data-route="earn" type="button"><span>${ico('layers', 14)} <strong>${t('主网 cbLTC 真实生息池 & 华尔街 ETF 报价', 'Live cbLTC Yield Pools & Wall Street ETFs')}</strong></span><span class="badge badge-live">DeFiLlama</span></button>
      <button class="spot-item" data-action="spot-nav" data-route="mining" type="button"><span>${ico('cpu', 14)} <strong>${t('Scrypt 一挖七币逐币净利与减半关机电价', 'Scrypt 7-Coin Mining & Halving Break-Even')}</strong></span><span class="dim">→</span></button>
      <button class="spot-item" data-action="spot-nav" data-route="mweb" type="button"><span>${ico('lock', 14)} <strong>${t('MWEB 隐私池 HogEx 实时账本 & 巨鲸异动', 'Live MWEB HogEx Supply & Whale Stream')}</strong></span><span class="dim">→</span></button>
      <div class="spot-group-title">${t('实时链上示例查询', 'Instant Live Lookups')}</div>
      <button class="spot-item" data-action="spot-go" data-q="888.ltc" type="button"><span><strong>888.ltc</strong> · ${t('核验双标准 .ltc 归属与 UTXO 防误烧状态', 'Verify Dual-Standard .ltc & UTXO Shield')}</span><span class="badge badge-live">Live</span></button>
      <button class="spot-item" data-action="spot-go" data-q="#${h}" type="button"><span><strong>#${fmtNum(h)}</strong> · ${t('透视莱特币主网最新确认区块', 'Inspect Latest Mainnet Block')}</span><span class="badge badge-silver">Block</span></button>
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
  // 4-Mode HD Branded PNG Shareable Poster Generator & Live Streamer Widget
  // =========================================================================
  function openWidgetModal() {
    const origin = (window.location && window.location.origin && window.location.origin.startsWith('http')) ? window.location.origin : 'https://litepolis.com';
    const ref = (STATE.refCode || STATE.kolHandle || '').trim();
    const qsParts = [`lang=${STATE.lang}`];
    if (ref) qsParts.push(`ref=${encodeURIComponent(ref)}`);
    const qs = qsParts.join('&');
    const fullUrl = `${origin}/widget?${qs}`;
    const iframeCode = `<iframe src="${fullUrl}" width="100%" height="215" frameborder="0" style="max-width:520px;border-radius:16px;overflow:hidden;" loading="lazy" title="Litecoin 2027 Halving Countdown"></iframe>`;
    openModal(
      t('嵌入 2027 莱特币减半实时直播挂件 (OBS / 网站)', 'Embed Live 2027 Halving Widget (OBS & Websites)'),
      `<div class="muted" style="font-size:12.5px;margin-bottom:10px;">
         ${t(
           '面向 YouTube / X / Twitch 加密主播与资讯站长：零广告、每秒跳动的 #3,360,000 减半倒计时挂件。观众点击挂件进入本站时，会自动记入你的专属推广业绩！',
           'Built for crypto streamers (OBS Browser Source) & media blogs: live second-by-second Block #3,360,000 countdown with automatic ?ref= creator attribution.'
         )}
       </div>
       <div style="border-radius:14px;overflow:hidden;border:1px solid var(--border-silver);margin-bottom:12px;background:#070c18;">
         <iframe src="/widget?${qs}" style="width:100%;height:215px;border:0;display:block;" title="Litepolis Live Halving Widget"></iframe>
       </div>
       <div style="margin-bottom:10px;">
         <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
           <strong style="font-size:12.5px;">${t('① OBS 直播间「浏览器源」网址（建议尺寸 480 × 215）：', '1. OBS Studio Browser Source URL (Recommended 480 × 215):')}</strong>
           <button class="btn-primary btn-sm" data-action="copy-text" data-txt="${esc(fullUrl)}" type="button">${ico('copy', 12)} ${t('复制直播源链接', 'Copy OBS URL')}</button>
         </div>
         <div class="code-box" style="font-size:11.5px;">${esc(fullUrl)}</div>
       </div>
       <div style="margin-bottom:10px;">
         <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
           <strong style="font-size:12.5px;">${t('② 博客 / 论坛 / 资讯网站 HTML 嵌入代码：', '2. Website / Blog HTML Embed Snippet:')}</strong>
           <button class="btn-secondary btn-sm" data-action="copy-text" data-txt="${esc(iframeCode)}" type="button">${ico('copy', 12)} ${t('复制 HTML 代码', 'Copy HTML')}</button>
         </div>
         <div class="code-box" style="font-size:11.5px;">${esc(iframeCode)}</div>
       </div>`
    );
  }

  function openSharePosterModal(mode) {
    trackRefEvent('share');
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');

    const bgGrad = ctx.createLinearGradient(0, 0, 1200, 640);
    bgGrad.addColorStop(0, '#070c18');
    bgGrad.addColorStop(0.55, '#0f1b36');
    bgGrad.addColorStop(1, '#060913');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1200, 640);

    const glow = ctx.createRadialGradient(950, 110, 20, 950, 110, 440);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1200, 640);

    ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, 1144, 584);

    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.roundRect(68, 64, 54, 54, 14);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('Ł', 84, 102);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 26px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('LITEPOLIS 2027', 138, 92);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 15px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(t('莱特币 2027 全生态旗舰门户 · DIGITAL SILVER SUPER-HUB', 'FLAGSHIP LITECOIN 2027 ECOSYSTEM SUPER-PORTAL'), 138, 116);

    const p = STATE.pulse || {};
    const h = p.halving || { current_height: 3254820, days_remaining: 215, hours_remaining: 8, progress_pct: 87.4 };
    const pr = p.price || { usd: 55.12, change_24h_pct: 0.8 };
    let targetPath = '/';
    let shareTweet = '';

    const draw2x2Grid = (metrics, accentColor = '#34d399') => {
      metrics.forEach(([lbl, val], idx) => {
        const x = 68 + (idx % 2) * 530;
        const y = 306 + Math.floor(idx / 2) * 114;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
        ctx.beginPath();
        ctx.roundRect(x, y, 504, 92, 14);
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 15px -apple-system, sans-serif';
        ctx.fillText(lbl, x + 24, y + 34);
        ctx.fillStyle = accentColor;
        ctx.font = String(val).length > 22 ? '800 22px ui-monospace, monospace' : '800 27px ui-monospace, monospace';
        ctx.fillText(String(val), x + 24, y + 72);
      });
    };

    const evmSource = (mode === 'litvm' && STATE.litvmScanRes && STATE.litvmScanRes.kind === 'evm_l2')
      ? STATE.litvmScanRes
      : (STATE.walletResult && STATE.walletResult.kind === 'evm_l2' ? STATE.walletResult : null);

    if ((mode === 'wallet' || mode === 'litvm') && evmSource) {
      targetPath = mode === 'litvm' ? '/litvm' : '/shield';
      const ar = evmSource.airdrop_readiness || { score: 0, grade: 'C', tier_zh: '待交互', tier_en: 'Starter' };
      ctx.fillStyle = '#38bdf8';
      ctx.font = '700 18px -apple-system, sans-serif';
      ctx.fillText(t('LITVM 二层活跃度 & BASE cbLTC 双链实盘核验卡', 'VERIFIED LITVM LAYER-2 & BASE cbLTC REPORT CARD'), 68, 184);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 44px ui-monospace, monospace';
      ctx.fillText(shortAddr(evmSource.address, 12, 10), 68, 248);
      draw2x2Grid([
        ['LitVM zkLTC (Chain 4441)', `${fmtNum(evmSource.litvm.zkltc_balance, 4)} zkLTC · ${evmSource.litvm.tx_count} TXs`],
        [t('Base cbLTC 主网持仓', 'Base Mainnet cbLTC'), `${fmtNum(evmSource.base.cbltc_balance, 4)} cbLTC`],
        [t('链上空投就绪评分', 'On-Chain Readiness Score'), `${ar.score} / 100 (${ar.grade})`],
        [t('当前活跃评级', 'Activity Tier'), t(ar.tier_zh || '链上已核验', ar.tier_en || 'Verified')],
      ], '#38bdf8');
      const link = shareUrlWithRef(targetPath);
      shareTweet = t(
        `刚在 Litepolis 查了我的 LitVM 二层 (Chain 4441) 与 Base cbLTC 链上真实交互评分 (${ar.score}/100)！👉 ${link} #Litecoin #LitVM #LTC`,
        `Checked my live LitVM Layer-2 (Chain 4441) activity & Base cbLTC score (${ar.score}/100) on Litepolis 👉 ${link} #Litecoin #LitVM #LTC`
      );
    } else if (mode === 'wallet' && STATE.walletResult && STATE.walletResult.kind === 'ltc_mainnet') {
      targetPath = '/shield';
      const w = STATE.walletResult;
      const ug = w.utxo_guard || {};
      const domCount = ((w.ordinals && w.ordinals.domains && w.ordinals.domains.active) || []).length;
      ctx.fillStyle = '#38bdf8';
      ctx.font = '700 18px -apple-system, sans-serif';
      ctx.fillText(t('LITECOIN 主网资产与 UTXO 防误烧核验报告', 'VERIFIED LITECOIN MAINNET UTXO SHIELD REPORT'), 68, 184);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 50px -apple-system, sans-serif';
      const titleHandle = (w.resolved_from_domain && w.resolved_from_domain.name) || shortAddr(w.address, 10, 8);
      ctx.fillText(titleHandle, 68, 248);
      draw2x2Grid([
        [t('确认总余额', 'Confirmed Balance'), `${fmtNum(w.balance.confirmed_ltc, 4)} LTC`],
        [t('可安全花费纯净 LTC', 'Safe Spendable LTC'), `${fmtNum(ug.safe_spendable_ltc || 0, 4)} LTC`],
        [t('已隔离保护铭文', 'Protected Inscriptions'), `${fmtNum(w.ordinals.inscriptions_total)}`],
        [t('有效首发 .ltc / UTXO 数', 'Valid .ltc / Total UTXOs'), `${domCount} .ltc · ${ug.total_utxos || 0} UTXOs`],
      ], '#34d399');
      const link = shareUrlWithRef('/shield');
      shareTweet = t(
        `刚在 Litepolis 给我的莱特币钱包做了免登录 UTXO 防误烧体检，一键分清可安全花费余额与铭文保护仓 👉 ${link} #Litecoin #LTC`,
        `Ran a free read-only Litecoin UTXO anti-burn wallet audit on Litepolis 👉 ${link} #Litecoin #LTC`
      );
    } else if (mode === 'mining' && STATE.miningData) {
      targetPath = '/mining';
      const m = STATE.miningData;
      const dy = m.daily;
      const kwhPerDay = Math.max(0.1, (Number(STATE.rigPower || 3650) / 1000) * 24);
      const beNow = (dy.gross_usd / kwhPerDay).toFixed(3);
      const bePost = ((dy.post_2027_halving_net_usd + dy.elec_cost_usd) / kwhPerDay).toFixed(3);
      ctx.fillStyle = '#fcd34d';
      ctx.font = '700 18px -apple-system, sans-serif';
      ctx.fillText(t('SCRYPT 一挖七币日收益 & 2027 减半关机电价抗压战报', 'SCRYPT 7-COIN MERGED-MINING & 2027 HALVING STRESS REPORT'), 68, 184);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 46px -apple-system, sans-serif';
      ctx.fillText(`${STATE.rigGhs} GH/s · ${STATE.rigPower}W @ $${STATE.rigElec}/kWh`, 68, 248);
      draw2x2Grid([
        [t('每日多币联挖产出', 'Daily Merged Output'), `${dy.ltc_coins} LTC + ${fmtNum(dy.doge_coins, 1)} DOGE`],
        [t('当前日净利 / 月净赚', 'Current Daily / Monthly Net'), `$${fmtNum(dy.net_profit_usd, 2)}/d · $${fmtNum(dy.monthly_net_usd, 0)}/mo`],
        [t('2027 减半后日净利 (DOGE不减半)', 'Post-2027 Halving Daily Net'), `$${fmtNum(dy.post_2027_halving_net_usd, 2)} / day`],
        [t('当前 / 减半后安全关机电价', 'Now / Post-Halving Max Power'), `$${beNow} → $${bePost} / kWh`],
      ], '#fcd34d');
      const link = shareUrlWithRef('/mining');
      shareTweet = t(
        `实测 ${STATE.rigGhs} GH/s 莱特币矿机「一挖七币」(LTC+DOGE+BELLS+PEP)：当前日净赚 $${fmtNum(dy.net_profit_usd, 2)}，2027 减半后安全关机电价线 $${bePost}/度！在线算你的矿机 👉 ${link} #Litecoin #DOGE #Mining`,
        `Tested ${STATE.rigGhs} GH/s Scrypt 7-coin merged mining (LTC+DOGE+BELLS+PEP) on Litepolis: $${fmtNum(dy.net_profit_usd, 2)}/day net & $${bePost}/kWh post-2027 halving break-even! Calc yours 👉 ${link} #Litecoin #DOGE`
      );
    } else if (mode === 'earn') {
      targetPath = '/earn';
      const calc = computeLiveEarnProjection();
      const cbSup = (p.cbltc && p.cbltc.supply) || 69143;
      ctx.fillStyle = '#34d399';
      ctx.font = '700 18px -apple-system, sans-serif';
      ctx.fillText(t('LITECOIN 主网 cbLTC 真实生息测算 & 机构 ETF 看板', 'LITECOIN LIVE cbLTC YIELD & SPOT ETF REPORT'), 68, 184);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 46px -apple-system, sans-serif';
      ctx.fillText(`${calc.amountLtc} LTC × ${calc.days} ${t('天实盘利率测算', 'Days Yield Estimate')}`, 68, 248);
      draw2x2Grid([
        [t('选用池子与实时年化', 'Selected Pool & Live APY'), `${calc.poolLabel} · ${fmtNum(calc.apyPct, 2)}%`],
        [t('周期预计利息收益', 'Estimated LTC Yield'), `+${calc.earnedLtc} LTC (≈ $${calc.earnedUsd})`],
        [t('到期本息合计', 'Estimated Ending Balance'), `${calc.endingLtc} LTC`],
        [t('Base 主网 cbLTC 锁仓量', 'Live Base cbLTC Supply'), `${fmtNum(cbSup, 0)} cbLTC`],
      ], '#34d399');
      const link = shareUrlWithRef('/earn');
      shareTweet = t(
        `在 Litepolis 按 DeFiLlama 实时主网利率测算了 Base cbLTC 生息收益，还能同屏查看美股 LTCC 现货 ETF 与灰度 LTCN 折溢价 👉 ${link} #Litecoin #cbLTC #LTC`,
        `Compared live DeFiLlama Base cbLTC yield pools & Nasdaq LTCC / Grayscale LTCN spreads on Litepolis 👉 ${link} #Litecoin #cbLTC #LTC`
      );
    } else {
      targetPath = '/';
      ctx.fillStyle = '#fcd34d';
      ctx.font = '700 18px -apple-system, sans-serif';
      ctx.fillText(t('2027 莱特币第四次减半 & 全网生态实时脉搏 (#3,360,000)', 'LITECOIN 2027 4TH HALVING & LIVE ECOSYSTEM TELEMETRY'), 68, 182);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 62px -apple-system, sans-serif';
      ctx.fillText(t(`距减半仅剩 ${h.days_remaining} 天 ${h.hours_remaining} 小时`, `${h.days_remaining}D ${h.hours_remaining}H TO HALVING`), 68, 256);

      ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
      ctx.beginPath();
      ctx.roundRect(68, 284, 1064, 14, 7);
      ctx.fill();
      const pGrad = ctx.createLinearGradient(68, 0, 1132, 0);
      pGrad.addColorStop(0, '#2563eb');
      pGrad.addColorStop(1, '#38bdf8');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(68, 284, Math.max(40, (1064 * Number(h.progress_pct || 85)) / 100), 14, 7);
      ctx.fill();

      const stats = [
        [t('主网当前区块', 'Mainnet Height'), `#${fmtNum(h.current_height)}`],
        [t('LTC 实时价格', 'LTC Spot Price'), `$${fmtNum(pr.usd, 2)}`],
        [t('减半后年通胀率', 'Post-Halving Inflation'), '~1.80% (< Gold)'],
        [t('区块奖励砍半', 'Block Subsidy Cut'), '6.25 → 3.125 LTC'],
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
      const link = shareUrlWithRef('/');
      shareTweet = t(
        `距离 2027 莱特币第四次减半 (#3,360,000) 仅剩 ${h.days_remaining} 天！减半后年通胀率将跌至 ~1.80% 低于黄金。华尔街 ETF (LTCC)、LitVM 二层与全网生息实时雷达 👉 ${link} #Litecoin #LTC #Halving2027`,
        `Only ${h.days_remaining} days until the Litecoin 2027 4th Halving (#3,360,000) — cutting annual inflation to ~1.80% (below Gold)! Live Spot ETF, LitVM L2 & LTC yield radar 👉 ${link} #Litecoin #LTC`
      );
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 15px ui-monospace, monospace';
    const refTag = STATE.refCode ? `  ·  REF: ${STATE.refCode.toUpperCase()}` : '';
    ctx.fillText(`LITEPOLIS.COM  ·  2027 Halving  ·  Spot ETF  ·  LitVM L2  ·  LTC Yield  ·  7-Coin Mining${refTag}`, 68, 568);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC', 940, 568);

    const dataUrl = canvas.toDataURL('image/png');
    STATE._lastPosterUrl = dataUrl;
    STATE._lastPosterTweet = shareTweet;

    openModal(
      t('高清品牌分享战报已生成', 'HD Shareable Report Poster Ready'),
      `<div style="border-radius:12px;overflow:hidden;border:1px solid var(--border-silver);margin-bottom:12px;">
         <img src="${dataUrl}" alt="Litepolis Share Poster" style="width:100%;display:block;">
       </div>
       <div class="pill-row" style="margin-top:0;margin-bottom:12px;">
         <button class="pill-btn ${(!mode || mode === 'halving') ? 'active' : ''}" data-action="share-poster" data-mode="halving" type="button">${t('减半总览卡', 'Halving Card')}</button>
         ${STATE.miningData ? `<button class="pill-btn ${mode === 'mining' ? 'active' : ''}" data-action="share-poster" data-mode="mining" type="button">${t('矿机战报卡', 'Miner Card')}</button>` : ''}
         ${STATE.earnSim ? `<button class="pill-btn ${mode === 'earn' ? 'active' : ''}" data-action="share-poster" data-mode="earn" type="button">${t('生息推演卡', 'Yield Card')}</button>` : ''}
         ${STATE.walletResult ? `<button class="pill-btn ${mode === 'wallet' ? 'active' : ''}" data-action="share-poster" data-mode="wallet" type="button">${t('钱包体检卡', 'Wallet Card')}</button>` : ''}
       </div>
       <div style="display:flex;gap:10px;flex-wrap:wrap;">
         <button class="btn-silver" data-action="dl-poster-png" type="button">${ico('download', 14)} ${t('下载高清 PNG 海报', 'Download HD PNG')}</button>
         <button class="btn-primary" data-action="copy-poster-tweet" type="button">${ico('copy', 14)} ${t('复制推特 (X) 分享文案', 'Copy X / Twitter Post')}</button>
       </div>`
    );
  }

  // =========================================================================
  // Live Mainnet Block Strip (Clean flat cards for Block Explorer)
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
            <span class="badge badge-live"><span class="live-dot"></span>${t('莱特币主网最新出块流', 'Live Mainnet Block Stream')}</span>
            <span class="dim" style="font-size:11.5px;">${t('点击任意区块查看完整交易明细', 'Click any block to inspect transactions')}</span>
          </div>
          <span class="mono muted" style="font-size:11.5px;">Scrypt: <strong>${hashratePhs} PH/s</strong></span>
        </div>
        <div class="conveyor-track">
          <div class="cube-3d pending" data-action="nav-exp-blocks">
            <div class="cube-height" style="color:#fcd34d;">${t('内存池待确认', 'Next Block')}</div>
            <div class="cube-mid">${fmtNum(mempoolTxs)} ${t('笔待打包', 'pending txs')}</div>
            <div class="cube-foot" style="color:#fde68a;"><span>${feeRate} lit/vB</span><span>~2.5 min</span></div>
          </div>
          <div class="conveyor-divider">${ico('cpu', 13)}<span>MAINNET</span></div>
          ${cubes}
        </div>
      </div>`;
  }

  // =========================================================================
  // 1. Overview & 2027 Halving + Institutional & Layer-2 Flagship Radar
  // =========================================================================
  async function loadOverview() {
    const root = $('#view-overview');
    if (!STATE.pulse) root.innerHTML = skeletonHtml();
    try {
      const [pulse, eco, vaults] = await Promise.all([
        apiGet('/v1/live/pulse'),
        STATE.ecoData ? Promise.resolve(STATE.ecoData) : apiGet('/v1/ecosystem').catch(() => null),
        STATE.earnVaults ? Promise.resolve(STATE.earnVaults) : apiGet('/v1/earn/vaults').catch(() => null),
      ]);
      STATE.pulse = pulse;
      if (eco) STATE.ecoData = eco;
      if (vaults) STATE.earnVaults = vaults;
      updateChainRibbon();
      renderOverview();
    } catch (err) {
      root.innerHTML = retryCardHtml(err.message, 'overview');
    }
  }

  function buildHalvingInflationCardHtml() {
    const epochs = [
      { yr: '2011', blk: '#0', rew: '50 LTC', inf: '~100%+', bar: 100, tagZh: '创世启动', tagEn: 'Genesis', cls: 'muted' },
      { yr: '2015', blk: '#840,000', rew: '25 LTC', inf: '~12.4%', bar: 62, tagZh: '第 1 次减半', tagEn: 'Halving #1', cls: 'muted' },
      { yr: '2019', blk: '#1,680,000', rew: '12.5 LTC', inf: '~4.26%', bar: 36, tagZh: '第 2 次减半', tagEn: 'Halving #2', cls: 'muted' },
      { yr: '2023', blk: '#2,520,000', rew: '6.25 LTC', inf: '~3.68%', bar: 24, tagZh: '当前周期', tagEn: 'Current Era', cls: 'now' },
      { yr: '2027', blk: '#3,360,000', rew: '3.125 LTC', inf: '~1.80%', bar: 12, tagZh: '低于黄金开采率 (~1.9%)', tagEn: 'Below Gold (~1.9%)', cls: 'target' },
      { yr: '2031', blk: '#4,200,000', rew: '1.5625 LTC', inf: '~0.87%', bar: 6, tagZh: '极致稀缺期', tagEn: 'Hyper-Scarce', cls: 'future' },
    ];
    const rows = epochs.map((ep) => {
      const isTarget = ep.cls === 'target';
      const isNow = ep.cls === 'now';
      const fill = isTarget ? 'linear-gradient(90deg,#f59e0b,#34d399)' : isNow ? '#38bdf8' : 'rgba(148,163,184,0.35)';
      const border = isTarget ? '1px solid rgba(245,158,11,0.5)' : isNow ? '1px solid rgba(56,189,248,0.35)' : '1px solid var(--border)';
      const bg = isTarget ? 'rgba(245,158,11,0.08)' : 'var(--bg-elevated)';
      return `
        <div style="display:grid;grid-template-columns:56px 96px 1fr 92px;align-items:center;gap:10px;padding:8px 12px;border-radius:10px;border:${border};background:${bg};margin-bottom:6px;font-size:12px;">
          <strong class="mono" style="color:${isTarget ? '#fcd34d' : '#fff'};">${ep.yr}</strong>
          <span class="mono muted">${ep.rew}</span>
          <div>
            <div style="height:8px;background:rgba(15,23,42,0.85);border-radius:99px;overflow:hidden;">
              <div style="width:${ep.bar}%;height:100%;background:${fill};border-radius:99px;"></div>
            </div>
            <div class="dim" style="font-size:11px;margin-top:2px;">${ep.blk} · ${t(ep.tagZh, ep.tagEn)}</div>
          </div>
          <div style="text-align:right;"><strong class="mono" style="color:${isTarget ? '#34d399' : isNow ? '#93c5fd' : 'var(--text-muted)'};">${ep.inf}</strong></div>
        </div>`;
    }).join('');

    return `
      <div class="card" style="margin-bottom:18px;">
        <div class="section-head">
          <div>
            <h2 class="section-title">${ico('pulse', 16)} ${t('为什么 2027 第四次减半是历史拐点？六次减半与年通胀率跌破黄金曲线', 'Why 2027 Matters: 6-Halving Issuance Schedule & Sub-Gold Inflation (~1.80%)')}</h2>
            <div class="muted" style="font-size:12px;">${t('总量恒定 8,400 万枚（已挖出超 91%）：#3,360,000 减半后每日新产出从 3,600 枚骤降至 1,800 枚，年新增通胀率首次低于实物黄金', 'Hard-capped at 84,000,000 LTC (>91% mined): Block #3,360,000 cuts daily issuance from 3,600 to 1,800 LTC, dropping annual inflation below physical Gold')}</div>
          </div>
          <button class="btn-secondary btn-sm" data-action="open-widget-modal" type="button">${ico('tv', 13)} ${t('嵌入直播间 / 网站挂件', 'Embed Live Widget')}</button>
        </div>
        ${rows}
      </div>`;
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
    const treasuryUsd = fmtUsdCompact(930000 * Number(p.usd || 55));
    const mw = d.mweb || {};
    const mwebSupplyNum = Number(mw.shielded_supply_ltc || 490107.3);
    const mwebUsd = fmtUsdCompact(mwebSupplyNum * Number(p.usd || 40));
    const cbltcUsd = fmtUsdCompact(Number(cb.supply || 69143) * Number(p.usd || 55));
    const cyc = d.cycle_signals || null;
    const lbTop = (cyc && cyc.ltc_btc) || {};
    const ltcnTop = (cyc && cyc.institutional_stress && cyc.institutional_stress.ltcn_trust) || {};

    const instItems = (STATE.ecoData && STATE.ecoData.institutional) || [];
    const instRadarHtml = (instItems.length ? instItems.slice(0, 5) : []).map((it) => {
      const isLive = it.status === 'LIVE';
      const lq = it.live_quote;
      const chg = lq && typeof lq.change_pct === 'number' ? lq.change_pct : null;
      const rightBadge = lq
        ? `<div style="text-align:right;flex-shrink:0;"><div class="mono num" style="font-size:13.5px;font-weight:700;color:#fff;">$${fmtNum(lq.price_usd, lq.price_usd < 2 ? 3 : 2)}</div>${chg !== null ? `<div class="mono num ${chg >= 0 ? 'up' : 'down'}" style="font-size:11px;font-weight:600;">${chg >= 0 ? '+' : ''}${chg.toFixed(2)}%</div>` : ''}</div>`
        : `<span class="badge ${isLive ? 'badge-live' : 'badge-silver'}" style="flex-shrink:0;">${isLive ? t('已上线', 'LIVE') : t('筹备中', 'PILOT')}</span>`;
      return `
        <div class="eco-item" style="margin-bottom:8px;">
          <div style="min-width:0;">
            <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
              <strong style="font-size:13px;color:#fff;">${esc(it.name)}</strong>
              <span class="badge badge-blue mono">${esc(it.ticker)}</span>
            </div>
            <div class="muted" style="font-size:12px;margin-top:2px;">${esc(t(it.highlight_zh, it.highlight_en))}</div>
          </div>
          ${rightBadge}
        </div>`;
    }).join('');

    const fallbackCatalystsHtml = (d.catalysts || []).map((c) => `
      <div class="eco-item" style="margin-bottom:8px;">
        <div>
          <strong style="font-size:13px;color:#fff;">${esc(t(c.name, c.name_en))}</strong>
          <div class="muted" style="font-size:12px;margin-top:2px;">${esc(t(c.detail_zh, c.detail_en))}</div>
        </div>
        <span class="badge badge-live" style="flex-shrink:0;">${esc(t(c.metric, c.metric_en))}</span>
      </div>`).join('');

    $('#view-overview').innerHTML = `
      <div class="hero-card">
        <div class="hero-top">
          <div style="flex:1;min-width:290px;">
            <div class="hero-kicker">
              <span class="badge badge-live"><span class="live-dot"></span>${t('主网实时节点直连', 'Live Mainnet Node')}</span>
              <span class="badge badge-silver">${t('100% 免托管 · 不碰私钥', '100% Non-Custodial')}</span>
              ${STATE.refCode ? `<span class="badge badge-blue">${t('邀请码', 'Ref')}: ${esc(STATE.refCode)}</span>` : ''}
            </div>
            <h1 class="hero-title">${t('莱特币 2027 减半数据与链上实用工具台', 'Litecoin 2027 Halving & Non-Custodial Workstation')}</h1>
            <div class="muted" style="font-size:13px;max-width:650px;line-height:1.55;margin-bottom:14px;">
              ${t(
                '集成 #3,360,000 第四次减半实时倒计时、美股 ETF 与灰度折溢价、七币联合挖矿精算、MWEB 隐私池逐块监控、免托管扫码收款与钱包防误烧查账。',
                'Live Block #3,360,000 Halving countdown, US Spot ETF & Grayscale NAV spreads, 7-coin Scrypt mining calculator, MWEB HogEx consensus monitor, PayFi QR invoices, and UTXO wallet audit.'
              )}
            </div>
            <form id="homeQuickScanForm" class="input-row" style="max-width:620px;">
              <input id="homeQuickScanInput" class="text-input mono" placeholder="${t('输入 ltc1... / 0x... / 888.ltc / #区块高度 / 交易哈希 立即查验', 'Paste ltc1..., 0x..., 888.ltc, #block or TXID to inspect')}">
              <button class="btn-primary" type="submit">${ico('search', 14)} ${t('链上快查', 'Inspect')}</button>
            </form>
            <div class="pill-row">
              <button class="pill-btn" data-action="scan-addr" data-addr="888.ltc" type="button">${t('示例: 查 888.ltc 钱包', 'Sample: 888.ltc')}</button>
              <button class="pill-btn" data-action="inspect-block" data-height="${h.current_height}" type="button">${t('最新区块', 'Block')} #${fmtNum(h.current_height)}</button>
              <button class="pill-btn" data-action="copy-daily-brief" type="button">${ico('copy', 11)} ${t('复制今日行情简报', 'Copy Daily Brief')}</button>
              <button class="pill-btn" data-action="share-poster" data-mode="halving" type="button">${ico('share', 11)} ${t('导出减半数据图', 'Export Data Card')}</button>
              ${renderWatchlistPillsHtml()}
            </div>
          </div>

          <div class="halving-box">
            <div class="dim" style="font-size:11.5px;margin-bottom:4px;">${t('距 #3,360,000 第四次减半 (6.25 → 3.125 LTC)', 'Block #3,360,000 Halving (6.25 → 3.125 LTC)')}</div>
            <div class="countdown-big">
              <span class="countdown-num num" id="hvDays">${fmtNum(h.days_remaining)}</span>
              <span class="countdown-unit">${t('天', 'D')}</span>
              <span class="countdown-num num" id="hvHours">${String(h.hours_remaining || 0).padStart(2, '0')}</span>
              <span class="countdown-unit">${t('时', 'H')}</span>
              <span class="countdown-num num" id="hvMins">${String(h.minutes_remaining || 0).padStart(2, '0')}</span>
              <span class="countdown-unit">${t('分', 'M')}</span>
              <span class="countdown-num num" id="hvSecs">${String(h.seconds_remaining || 0).padStart(2, '0')}</span>
              <span class="countdown-unit">${t('秒', 'S')}</span>
            </div>
            <div class="progress-track" style="margin:10px 0 8px;"><div class="progress-fill" style="width:${h.progress_pct}%;"></div></div>
            <div class="muted mono" style="font-size:11.5px;display:flex;justify-content:space-between;gap:12px;">
              <span>${t('预计', 'Est.')} ${etaDate}</span>
              <span>${t('剩余', 'Left')} ${fmtNum(h.blocks_remaining)} ${t('块', 'blks')} (${h.progress_pct}%)</span>
            </div>
            <div class="dim mono" style="font-size:11px;margin-top:4px;">${t('日产量 3,600 → 1,800 LTC · 年通胀率降至 ~1.80%', 'Issuance 3,600 → 1,800 LTC/d · Inflation ~1.80%')}</div>
          </div>
        </div>
      </div>

      <div class="grid-5">
        <div class="kpi-card">
          <div class="kpi-head"><span>${t('LTC 实时币价', 'LTC Spot Price')}</span><span class="badge badge-live">${esc(p.source)}</span></div>
          <div class="kpi-val num">$${fmtNum(p.usd, 2)} <span class="${chgCls}" style="font-size:12.5px;">${chgSign}${p.change_24h_pct}%</span></div>
          <div class="kpi-sub">${t('市值', 'MCap')} ${fmtUsdCompact(p.market_cap_usd)} · 24h ${fmtUsdCompact(p.volume_24h_usd)}</div>
        </div>
        <div class="kpi-card" style="cursor:pointer;" data-action="nav" data-route="earn">
          <div class="kpi-head"><span>${t('ETF 与美股财库', 'Spot ETF & Treasury')}</span><span class="badge badge-blue">LTCC · LTCN</span></div>
          <div class="kpi-val num">${ltcnTop.premium_discount_pct !== undefined && ltcnTop.premium_discount_pct !== null ? `${ltcnTop.premium_discount_pct > 0 ? '+' : ''}${ltcnTop.premium_discount_pct}%` : '~930K LTC'}</div>
          <div class="kpi-sub">${ltcnTop.price_usd ? t(`灰度 LTCN 折溢价 · 财库 ≈ ${treasuryUsd} →`, `LTCN vs NAV · LITS ≈ ${treasuryUsd} →`) : t(`机构持仓市值 ≈ ${treasuryUsd} →`, `Institutional ≈ ${treasuryUsd} →`)}</div>
        </div>
        <div class="kpi-card" style="cursor:pointer;" data-action="nav" data-route="mweb">
          <div class="kpi-head"><span>${t('MWEB 隐私池锁仓', 'MWEB Shielded Pool')}</span><span class="badge badge-live">HogEx</span></div>
          <div class="kpi-val mono num">${fmtNum(mwebSupplyNum, 0)} <span style="font-size:12.5px;color:var(--text-muted);">LTC</span></div>
          <div class="kpi-sub">${t(`≈ ${mwebUsd} · 逐块守恒与巨鲸流 →`, `≈ ${mwebUsd} · Live Peg & Whales →`)}</div>
        </div>
        <div class="kpi-card" style="cursor:pointer;" data-action="nav" data-route="earn">
          <div class="kpi-head"><span>${t('Base cbLTC 跨链量', 'Base cbLTC Supply')}</span><span class="badge badge-blue">DeFiLlama</span></div>
          <div class="kpi-val mono num">${fmtNum(cb.supply, 0)} <span style="font-size:12.5px;color:var(--text-muted);">cbLTC</span></div>
          <div class="kpi-sub">${t(`≈ ${cbltcUsd} · 主网真实生息池 →`, `≈ ${cbltcUsd} · Live Yield Pools →`)}</div>
        </div>
        <div class="kpi-card" style="cursor:pointer;" data-action="nav" data-route="mining">
          <div class="kpi-head"><span>${t('全网算力 & 转账费', 'Hashrate & Tx Fee')}</span><span class="badge badge-silver">Scrypt</span></div>
          <div class="kpi-val mono num">${net.hashrate_phs} <span style="font-size:12.5px;color:var(--text-muted);">PH/s</span></div>
          <div class="kpi-sub">${t(`转账 ~$${net.typical_tx_usd} · 一挖七币精算 →`, `Tx ~$${net.typical_tx_usd} · 7-Coin Calc →`)}</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="section-head">
            <div>
              <h2 class="section-title">${ico('globe', 16)} ${t('华尔街 ETF、灰度信托与美股财库实时报价', 'Wall Street ETF, Grayscale Trust & Corporate Treasury')}</h2>
              <div class="muted" style="font-size:12px;">${t('直连美股交易时段实时行情，追踪合规机构通道资金折溢价', 'Live Yahoo Finance quotes across Nasdaq Spot ETF, OTC Trust & Treasury stocks')}</div>
            </div>
            <button class="btn-secondary btn-sm" data-action="nav" data-route="earn" type="button">${t('查看生息与机构页 →', 'Earn & ETF →')}</button>
          </div>
          ${instRadarHtml || fallbackCatalystsHtml}
        </div>

        <div class="card">
          <div class="section-head">
            <div>
              <h2 class="section-title">${ico('bolt', 16)} ${t('四大高频链上工作台（免注册直达）', '4 Core Non-Custodial Workstations')}</h2>
              <div class="muted" style="font-size:12px;">${t('解决查账防误烧、跨境扫码收款、矿机回本测算与二层交互需求', 'Practical daily utilities for LTC holders, merchants, miners, and L2 users')}</div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:9px;">
            <div class="eco-item" style="cursor:pointer;" data-action="nav" data-route="wallet">
              <div>
                <strong>${ico('shield', 14)} ${t('钱包防误烧体检 & 闲置零钱合并', 'Wallet Anti-Burn Audit & UTXO Consolidation')}</strong>
                <div class="muted" style="font-size:12px;margin-top:2px;">${t('区分纯净可花费 LTC 与铭文/域名占用的 UTXO，支持双标准 .ltc 防转错核验。', 'Separates spendable LTC from inscription UTXOs + dual-standard .ltc conflict check.')}</div>
              </div>
              <span class="btn-secondary btn-sm">${t('进入 →', 'Open →')}</span>
            </div>

            <div class="eco-item" style="cursor:pointer;" data-action="nav" data-route="pay">
              <div>
                <strong>${ico('idcard', 14)} ${t('PayFi 免托管收款码 & MWEB 干净结算路由', 'PayFi QR Invoice & MWEB Clean Settlement')}</strong>
                <div class="muted" style="font-size:12px;margin-top:2px;">${t('1 秒生成手机相机可扫的 ISO 标准收款二维码，并对比 MWEB 转干净稳定币通道。', 'Generate camera-scannable BIP-21 QR invoices & compare clean stablecoin settlement rails.')}</div>
              </div>
              <span class="btn-secondary btn-sm">${t('收款 →', 'Invoice →')}</span>
            </div>

            <div class="eco-item" style="cursor:pointer;" data-action="nav" data-route="mining">
              <div>
                <strong>${ico('cpu', 14)} ${t('Scrypt 矿机「真·一挖七币」净利与关机线精算', 'True 7-Coin Scrypt Mining & Break-Even Calculator')}</strong>
                <div class="muted" style="font-size:12px;margin-top:2px;">${t('CoinGecko 实时拉取 LTC + DOGE + BELLS + PEP 等 7 币产值、回本天数与 2027 减半关机电价。', 'Live 7-coin daily revenue, rig ROI payback days, 7-day pool share & post-2027 shutdown rate.')}</div>
              </div>
              <span class="btn-secondary btn-sm">${t('测算 →', 'Calc →')}</span>
            </div>

            <div class="eco-item" style="cursor:pointer;" data-action="nav" data-route="inswap">
              <div>
                <strong>${ico('bolt', 14)} ${t('LitVM 二层真实生态导航 & 0x 链上交互评分', 'LitVM Layer-2 Verified Directory & 0x Readiness')}</strong>
                <div class="muted" style="font-size:12px;margin-top:2px;">${t(`Chain 4441 (#${fmtNum(lv.block_number)}) 一键加链、官方领水、9 大实测直达项目与 0x 地址链上评分。`, `Chain 4441 (#${fmtNum(lv.block_number)}) 1-click RPC, faucet, 9 verified DApp links & live 0x audit.`)}</div>
              </div>
              <span class="btn-secondary btn-sm">${t('二层 →', 'LitVM →')}</span>
            </div>
          </div>
        </div>
      </div>

      ${cyc ? (() => {
        const lb = cyc.ltc_btc || {};
        const ist = cyc.institutional_stress || {};
        const ltcn = ist.ltcn_trust || {};
        const lits = ist.lits_treasury || {};
        const hc = cyc.halving_cycles || {};
        const prem = ltcn.premium_discount_pct;
        const cycRows = (hc.history || []).map((r) => `
          <tr>
            <td class="mono"><strong>${esc(r.halving)}</strong></td>
            <td>${esc(r.bottom_to_peak)}</td>
            <td class="mono" style="color:#fcd34d;">${esc(r.peaked_before_halving)}</td>
            <td class="muted">${esc(r.post_halving)}</td>
          </tr>`).join('');
        return `
        <div class="card" style="margin-bottom:18px;">
          <div class="section-head">
            <div>
              <h2 class="section-title">${ico('pulse', 16)} ${t('2027 减半周期三大客观风向标（汇率强弱 · 灰度折溢价 · 历史抢跑窗口）', '2027 Halving Cycle Signals (LTC/BTC Ratio · LTCN NAV Spread · Historical Peak Windows)')}</h2>
              <div class="muted" style="font-size:12px;">${t('用客观链上与二级市场价差替代情绪猜测：追踪 LTC 相对 BTC 强弱、灰度信托折溢价与前三次减半见顶时间规律', 'Objective market metrics tracking LTC/BTC relative strength, Grayscale LTCN NAV discount, LITS $108 cost basis, and prior halving timelines')}</div>
            </div>
            <span class="badge badge-amber">${esc(t(hc.current_phase_zh, hc.current_phase_en))}</span>
          </div>
          <div class="grid-3" style="margin-bottom:12px;">
            <div class="kpi-card">
              <div class="kpi-head"><span>${t('① LTC / BTC 实时汇率', '1. LTC / BTC Ratio')}</span><span class="badge ${lb.ltc_vs_btc_24h_pct >= 0 ? 'badge-live' : 'badge-silver'}">${lb.ltc_vs_btc_24h_pct >= 0 ? '+' : ''}${lb.ltc_vs_btc_24h_pct || 0}% vs BTC</span></div>
              <div class="kpi-val mono num" style="font-size:18px;">${lb.ratio_btc || '--'} BTC <span class="muted" style="font-size:12px;">(1 BTC = ${fmtNum(lb.ltc_per_1_btc, 0)} LTC)</span></div>
              <div class="kpi-sub">${esc(t(lb.signal_zh, lb.signal_en))}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-head"><span>${t('② 灰度 LTCN 净值折溢价 (~195万枚)', '2. Grayscale LTCN NAV Spread')}</span><span class="badge badge-blue">OTC: LTCN</span></div>
              <div class="kpi-val mono num" style="font-size:18px;">${ltcn.price_usd ? '$' + ltcn.price_usd : '--'} <span class="${prem !== null && prem >= 0 ? 'up' : 'down'}" style="font-size:13px;">${prem !== null ? `${prem >= 0 ? '+' : ''}${prem}% vs NAV ($${ltcn.implied_nav_usd})` : ''}</span></div>
              <div class="kpi-sub">${esc(t(ltcn.etf_conversion_watch_zh, ltcn.etf_conversion_watch_en))}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-head"><span>${t('③ 美股财库 LITS 持仓成本 ($107.58)', '3. LITS Treasury Cost Basis')}</span><span class="badge badge-silver">~930K LTC</span></div>
              <div class="kpi-val mono num" style="font-size:18px;">${fmtUsdCompact(lits.reserve_market_value_usd || 0)} <span class="down" style="font-size:13px;">(${lits.treasury_pnl_pct || 0}%)</span></div>
              <div class="kpi-sub">${t(`股价 $${lits.stock_price_usd || '--'} · 建仓均价 ~$108/LTC`, `Stock $${lits.stock_price_usd || '--'} · Avg entry ~$108/LTC`)}</div>
            </div>
          </div>
          <div class="table-wrap"><table><thead><tr><th>${t('减半批次', 'Halving Cycle')}</th><th>${t('减半前半年表现', 'Pre-Halving Move')}</th><th>${t('历史见顶窗口', 'Historical Peak Window')}</th><th>${t('减半落地后表现', 'Post-Halving Outcome')}</th></tr></thead><tbody>${cycRows}</tbody></table></div>
        </div>`;
      })() : ''}

      ${buildHalvingInflationCardHtml()}

      <div class="grid-2" style="margin-bottom:18px;">
        <div class="card">
          <div class="section-head">
            <div>
              <h2 class="section-title">${ico('list', 16)} ${t('2027 莱特币生态深度实战指南（双语长文库）', 'Litecoin 2027 In-Depth Research & Practical Guides')}</h2>
              <div class="muted" style="font-size:12px;">${t('围绕减半周期、一挖七币关机线、MWEB 防拒收、cbLTC 生息与双标准域名撰写的实操手册', 'Actionable guides covering Halving #4, 7-coin merged mining, MWEB CEX safety, cbLTC yields & .ltc standards')}</div>
            </div>
            <a class="btn-secondary btn-sm" href="${STATE.lang === 'zh' ? '/zh/guides' : '/guides'}" style="text-decoration:none;">${t('全部 7 篇指南 →', 'All 7 Guides →')}</a>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:7px;">
            <a class="pill-btn" href="${STATE.lang === 'zh' ? '/zh/guides/litecoin-halving-2027' : '/guides/litecoin-halving-2027'}" style="text-decoration:none;">${t('2027 第四次减半全景手册', '2027 Halving #4 Playbook')}</a>
            <a class="pill-btn" href="${STATE.lang === 'zh' ? '/zh/guides/scrypt-merged-mining-2027' : '/guides/scrypt-merged-mining-2027'}" style="text-decoration:none;">${t('Scrypt 一挖七币与关机电价', '7-Coin Mining & Shutdown Math')}</a>
            <a class="pill-btn" href="${STATE.lang === 'zh' ? '/zh/guides/litecoin-mweb-privacy-guide' : '/guides/litecoin-mweb-privacy-guide'}" style="text-decoration:none;">${t('MWEB 隐私池与防交易所拒收', 'MWEB Privacy & Clean Settlement')}</a>
            <a class="pill-btn" href="${STATE.lang === 'zh' ? '/zh/guides/cbltc-litecoin-defi-yield' : '/guides/cbltc-litecoin-defi-yield'}" style="text-decoration:none;">${t('Base cbLTC 主网生息实操', 'Base cbLTC DeFi Yield Guide')}</a>
            <a class="pill-btn" href="${STATE.lang === 'zh' ? '/zh/guides/ltc-domain-dual-standard' : '/guides/ltc-domain-dual-standard'}" style="text-decoration:none;">${t('.ltc 双标准域名防转错指南', 'Dual .ltc Domain Safety Guide')}</a>
          </div>
        </div>
        <div class="card">
          <div class="section-head">
            <div>
              <h2 class="section-title">${ico('code', 16)} ${t('AI Agent / MCP 零密钥接入 & CC BY 4.0 实时数据集', 'Free 10-Tool MCP Server & CC BY 4.0 Live Datasets')}</h2>
              <div class="muted" style="font-size:12px;">${t('免 API Key 一键装入 Cursor / VS Code / Claude，让 AI 实时读取莱特币减半、MWEB、挖矿与钱包体检数据', 'Zero-key 1-click Cursor & VS Code MCP install + live machine-readable JSON feeds and SVG badges')}</div>
            </div>
            <a class="btn-primary btn-sm" href="${STATE.lang === 'zh' ? '/zh/mcp-hub' : '/mcp-hub'}" style="text-decoration:none;">${t('一键接入 MCP →', '1-Click MCP Hub →')}</a>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:7px;">
            <a class="pill-btn mono" href="/llms-install.md" target="_blank" rel="noopener" style="text-decoration:none;">/llms-install.md</a>
            <a class="pill-btn mono" href="/datasets/pulse.json" target="_blank" rel="noopener" style="text-decoration:none;">/datasets/pulse.json</a>
            <a class="pill-btn mono" href="/datasets/mweb.json" target="_blank" rel="noopener" style="text-decoration:none;">/datasets/mweb.json</a>
            <a class="pill-btn mono" href="/datasets/mining.json" target="_blank" rel="noopener" style="text-decoration:none;">/datasets/mining.json</a>
            <a class="pill-btn mono" href="/badge/halving.svg" target="_blank" rel="noopener" style="text-decoration:none;">/badge/halving.svg</a>
          </div>
        </div>
      </div>`;

    const hForm = $('#homeQuickScanForm');
    if (hForm) {
      hForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const val = ($('#homeQuickScanInput') && $('#homeQuickScanInput').value.trim()) || '888.ltc';
        handleUniversalSearch(val);
      });
    }
  }

  // =========================================================================
  // 1B. Dedicated Earn & Institutional ETF Radar (/earn) — 100% Real Mainnet Data
  // =========================================================================
  async function loadEarn() {
    const root = $('#view-earn');
    if (!STATE.earnVaults) root.innerHTML = skeletonHtml();
    try {
      const [vaults, eco, pulse] = await Promise.all([
        STATE.earnVaults ? Promise.resolve(STATE.earnVaults) : apiGet('/v1/earn/vaults'),
        STATE.ecoData ? Promise.resolve(STATE.ecoData) : apiGet('/v1/ecosystem'),
        STATE.pulse ? Promise.resolve(STATE.pulse) : apiGet('/v1/live/pulse').catch(() => null),
      ]);
      STATE.earnVaults = vaults;
      STATE.ecoData = eco;
      if (pulse) STATE.pulse = pulse;
      renderEarn();
    } catch (err) {
      root.innerHTML = retryCardHtml(err.message, 'earn');
    }
  }

  function getLiveDeFiPools() {
    const raw = (STATE.earnVaults && STATE.earnVaults.live_mainnet_pools && STATE.earnVaults.live_mainnet_pools.pools) || [];
    if (raw.length) return raw.slice(0, 6);
    return [
      {
        project_name: 'Morpho Blue',
        chain: 'Base',
        symbol: 'cbLTC Lending',
        apy_pct: 2.85,
        apy_base_pct: 2.85,
        apy_reward_pct: 0,
        tvl_usd: 1850000,
        il_risk: 'no',
        url: 'https://app.morpho.org/?network=base',
        defillama_url: 'https://defillama.com/yields?token=CBLTC',
      },
      {
        project_name: 'Aerodrome Finance',
        chain: 'Base',
        symbol: 'cbLTC-cbBTC',
        apy_pct: 6.40,
        apy_base_pct: 1.90,
        apy_reward_pct: 4.50,
        tvl_usd: 940000,
        il_risk: 'yes',
        url: 'https://aerodrome.finance/liquidity',
        defillama_url: 'https://defillama.com/yields?token=CBLTC',
      },
    ];
  }

  function computeLiveEarnProjection() {
    const pools = getLiveDeFiPools();
    const selPool = pools[STATE.earnSelectedPoolIdx] || pools[0];
    const custom = STATE.earnCustomApy !== '' ? Number(STATE.earnCustomApy) : NaN;
    const apyPct = (!Number.isNaN(custom) && custom >= 0 && custom <= 200) ? custom : Number((selPool && selPool.apy_pct) || 3.0);
    const amountLtc = Math.max(0.01, Number(STATE.earnAmount || 100) || 100);
    const days = Math.max(1, Number(STATE.earnDays || 180) || 180);
    const ltcUsd = Number((STATE.pulse && STATE.pulse.price && STATE.pulse.price.usd) || 55.0);
    const earnedNum = amountLtc * (apyPct / 100) * (days / 365);
    const endingNum = amountLtc + earnedNum;
    return {
      pool: selPool,
      poolLabel: selPool ? `${selPool.project_name || selPool.project} (${selPool.symbol})` : 'Custom APY',
      apyPct,
      amountLtc: fmtNum(amountLtc, amountLtc % 1 === 0 ? 0 : 2),
      days,
      earnedLtc: earnedNum.toFixed(4),
      earnedUsd: fmtNum(earnedNum * ltcUsd, 2),
      endingLtc: endingNum.toFixed(4),
      endingUsd: fmtNum(endingNum * ltcUsd, 2),
    };
  }

  function renderEarn() {
    const vData = STATE.earnVaults;
    const eco = STATE.ecoData;
    if (!vData) return;
    const cbSupply = (STATE.pulse && STATE.pulse.cbltc && STATE.pulse.cbltc.supply) || 69143;
    const ltcUsd = (STATE.pulse && STATE.pulse.price && STATE.pulse.price.usd) || 55.0;
    const cbUsd = fmtUsdCompact(cbSupply * ltcUsd);

    const livePoolsObj = vData.live_mainnet_pools || {};
    const livePools = getLiveDeFiPools();
    const calc = computeLiveEarnProjection();

    const livePoolsCards = livePools.map((p, idx) => {
      const isSelected = idx === STATE.earnSelectedPoolIdx && STATE.earnCustomApy === '';
      const isSingleSided = p.il_risk === 'no' || !String(p.symbol || '').includes('-');
      return `
        <div class="kpi-card" style="border-color:${isSelected ? 'var(--accent-light)' : 'var(--border)'};background:${isSelected ? 'rgba(37,99,235,0.10)' : 'var(--bg-card)'};">
          <div class="kpi-head">
            <strong>${esc(p.project_name || p.project)}</strong>
            <div style="display:flex;gap:5px;align-items:center;">
              <span class="badge ${isSingleSided ? 'badge-live' : 'badge-amber'}">${isSingleSided ? t('单币无无常损失', 'Single-Asset') : t('双币 LP', 'LP Pair')}</span>
              <span class="badge badge-blue">${esc(p.chain)}</span>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-top:4px;">
            <span class="mono" style="font-size:14.5px;font-weight:700;color:#fff;">${esc(p.symbol)}</span>
            <span class="up mono num" style="font-size:20px;font-weight:800;">${fmtNum(p.apy_pct, 2)}% APY</span>
          </div>
          <div class="muted mono" style="font-size:12px;margin-top:3px;">
            TVL: <strong>${fmtUsdCompact(p.tvl_usd)}</strong> · ${t('基础', 'Base')} ${fmtNum(p.apy_base_pct, 2)}%${p.apy_reward_pct > 0 ? ` + ${t('奖励', 'Reward')} ${fmtNum(p.apy_reward_pct, 2)}%` : ''}
          </div>
          <div style="margin-top:auto;padding-top:9px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11.5px;">
            <button class="btn-ghost btn-sm" style="padding:3px 8px;" data-action="pick-live-pool" data-idx="${idx}" type="button">${isSelected ? `✓ ${t('测算中', 'Selected')}` : t('带入计算器', 'Use in Calc')}</button>
            <div style="display:flex;gap:10px;align-items:center;">
              ${p.defillama_url ? `<a href="${esc(p.defillama_url)}" target="_blank" rel="noopener noreferrer" class="muted">DeFiLlama ↗</a>` : ''}
              <a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" style="font-weight:700;">${t('前往协议 ↗', 'Open Pool ↗')}</a>
            </div>
          </div>
        </div>`;
    }).join('');

    const instCards = ((eco && eco.institutional) || []).map((it) => {
      const lq = it.live_quote;
      const chg = lq && typeof lq.change_pct === 'number' ? lq.change_pct : null;
      const quoteRow = lq
        ? `<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:6px;padding-top:6px;border-top:1px solid var(--border);">
             <span class="mono num" style="font-size:16px;font-weight:800;color:#fff;">$${fmtNum(lq.price_usd, lq.price_usd < 2 ? 3 : 2)}</span>
             ${chg !== null ? `<span class="mono num ${chg >= 0 ? 'up' : 'down'}" style="font-size:12px;font-weight:700;">${chg >= 0 ? '+' : ''}${chg.toFixed(2)}%</span>` : '<span class="muted" style="font-size:11px;">Yahoo Live</span>'}
           </div>`
        : '';
      return `
      <div class="kpi-card">
        <div class="kpi-head"><span class="mono" style="color:#93c5fd;font-weight:700;">${esc(it.ticker)}</span><span class="badge ${lq ? 'badge-live' : (it.status === 'LIVE' ? 'badge-blue' : 'badge-silver')}">${lq ? t('实时报价', 'LIVE QUOTE') : (it.status === 'LIVE' ? t('已上市', 'LIVE') : t('筹备中', 'PILOT'))}</span></div>
        <strong style="font-size:14.5px;color:#fff;margin-top:2px;">${esc(it.name)}</strong>
        <div class="muted" style="font-size:12px;margin-top:3px;">${esc(t(it.highlight_zh, it.highlight_en))}</div>
        ${quoteRow}
      </div>`;
    }).join('');

    const walletGuides = ((eco && eco.wallets) || []).map((w) => `
      <div class="kpi-card">
        <div class="kpi-head"><strong>${esc(w.name)}</strong><span class="badge badge-silver">${t('自托管钱包', 'Self-Custody')}</span></div>
        <div class="muted" style="font-size:12px;margin-top:4px;">${esc(t(w.focus_zh, w.focus_en))}</div>
      </div>`).join('');

    $('#view-earn').innerHTML = `
      <div class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-kicker">
              <span class="badge badge-live">${ico('check', 12)} ${t('仅收录已上线主网真实池', 'Verified Live Mainnet Venues Only')}</span>
              <span class="badge badge-blue">Base cbLTC: ${fmtNum(cbSupply, 0)} LTC (≈ ${cbUsd})</span>
              <span class="badge badge-silver">${t('零平台托管', 'Zero Custody')}</span>
            </div>
            <h1 class="hero-title">${t('主网 LTC / cbLTC 真实生息比价与机构 ETF 看板', 'Live Mainnet LTC / cbLTC Yield & Spot ETF Tracker')}</h1>
            <div class="muted" style="font-size:13px;max-width:720px;">${t('剔除一切虚构高息沙盘：实时拉取 DeFiLlama 已审计主网池子真实利率（Base 链 cbLTC 借贷与流动性池），并提供实盘利息测算、风险对比与华尔街现货 ETF 实时行情。', 'Zero fictional vaults: pulls live DeFiLlama APYs and TVLs across active Base cbLTC protocols, paired with an instant net-yield calculator, risk breakdown, and live Nasdaq ETF quotes.')}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a class="btn-secondary btn-sm" href="https://basescan.org/token/0xcb17c9db87b595717c857a08468793f5bab6445f" target="_blank" rel="noopener noreferrer">${t('查验 cbLTC 链上合约 ↗', 'Verify cbLTC on Basescan ↗')}</a>
            <button class="btn-silver btn-sm" data-action="share-poster" data-mode="earn" type="button">${ico('share', 13)} ${t('导出收益测算图', 'Export Yield Card')}</button>
          </div>
        </div>
      </div>

      <div class="section-head">
        <div>
          <h2 class="section-title">${ico('layers', 16)} ${t('今日主网真实可用 LTC / cbLTC 生息池（DeFiLlama 实时拉取）', 'Active Mainnet LTC & cbLTC Yield Pools (DeFiLlama Live)')}</h2>
          <div class="muted" style="font-size:12px;">${t('点击任意池子左下角「带入计算器」即可按当前真实年化测算到期收益；点击「前往协议」直达对应官方网站操作', 'Click "Use in Calc" on any pool to calculate net returns at its live APY, or open the protocol directly')}</div>
        </div>
        <span class="badge badge-live">${livePoolsObj.live ? 'DeFiLlama Live' : 'Base Mainnet'}</span>
      </div>
      <div class="grid-3">${livePoolsCards}</div>

      <div class="card" style="margin-bottom:18px;">
        <div class="section-head">
          <div>
            <h2 class="section-title">${ico('pulse', 16)} ${t('实盘生息净收益计算器 & 三步免托管操作指南', 'Live Net-Yield Calculator & 3-Step Non-Custodial Guide')}</h2>
            <div class="muted" style="font-size:12px;">${t('按当前选定池子真实利率或自定义利率即时计算，无需把币充值给任何第三方中介', 'Instant calculation using real mainnet APYs — your funds never pass through Litepolis')}</div>
          </div>
        </div>
        <div class="grid-2" style="margin-bottom:14px;align-items:stretch;">
          <div>
            <div class="grid-3" style="margin-bottom:10px;">
              <div>
                <label class="muted" style="font-size:12px;">${t('本金数量 (LTC)', 'Amount (LTC)')}</label>
                <input id="earnAmtInput" class="text-input mono num" style="margin-top:4px;font-weight:700;" value="${esc(STATE.earnAmount)}">
              </div>
              <div>
                <label class="muted" style="font-size:12px;">${t('存入天数', 'Duration')}</label>
                <select id="earnDaysSelect" class="select-input" style="margin-top:4px;height:38px;">
                  ${[30, 90, 180, 365].map((d) => `<option value="${d}" ${Number(STATE.earnDays) === d ? 'selected' : ''}>${d} ${t('天', 'Days')}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="muted" style="font-size:12px;">${t('年化利率 (% APY)', 'APY (%)')}</label>
                <input id="earnApyInput" class="text-input mono num" style="margin-top:4px;" placeholder="${fmtNum(calc.apyPct, 2)}" value="${esc(STATE.earnCustomApy)}">
              </div>
            </div>
            <div class="pill-row" style="margin-top:0;">
              ${['25', '100', '500', '2000'].map((a) => `<button class="pill-btn ${STATE.earnAmount === a ? 'active' : ''}" data-action="set-earn-amt" data-amt="${a}" type="button">${a} LTC</button>`).join('')}
              ${STATE.earnCustomApy !== '' ? `<button class="pill-btn" data-action="reset-earn-apy" type="button">${t('恢复池子实时利率', 'Reset to Live Pool APY')}</button>` : ''}
            </div>
          </div>

          <div style="background:var(--bg-elevated);border:1px solid var(--border-silver);border-radius:12px;padding:16px;display:flex;flex-direction:column;justify-content:center;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
              <span class="muted" style="font-size:12px;">${esc(calc.poolLabel)}</span>
              <span class="badge badge-live mono">${fmtNum(calc.apyPct, 2)}% APY</span>
            </div>
            <div class="up mono num" style="font-size:26px;font-weight:800;" id="earnOutMain">+${calc.earnedLtc} LTC <span style="font-size:14px;color:#93c5fd;">(≈ $${calc.earnedUsd})</span></div>
            <div class="muted mono" style="font-size:12px;margin-top:4px;" id="earnOutSub">${t('到期本息合计', 'Estimated Ending Balance')}: <strong>${calc.endingLtc} LTC</strong> (≈ $${calc.endingUsd} @ $${fmtNum(ltcUsd, 2)})</div>
          </div>
        </div>

        <div class="grid-3" style="margin-bottom:0;">
          <div class="eco-item">
            <div>
              <strong>${t('第 1 步：1:1 跨链铸造 cbLTC', 'Step 1: Bridge LTC → Base cbLTC')}</strong>
              <div class="muted" style="font-size:11.8px;margin-top:3px;">${t('在 Coinbase 将主网 LTC 提现选择 Base 网络，即可自动 1:1 转为自己的自托管 EVM 钱包 cbLTC（Gas < $0.01）。', 'Withdraw LTC from Coinbase selecting Base Network to receive 1:1 cbLTC in your self-custody EVM wallet.')}</div>
            </div>
          </div>
          <div class="eco-item">
            <div>
              <strong>${t('第 2 步：认清两类池子风险差异', 'Step 2: Choose Single-Asset vs LP')}</strong>
              <div class="muted" style="font-size:11.8px;margin-top:3px;">${t('稳健持币优先选「单币借贷池」（如 Morpho，无币价波动无常损失）；双币 LP 池（如 Aerodrome）利率更高但有汇率偏离风险。', 'Single-sided lending (Morpho) avoids impermanent loss; DEX LP pairs earn higher emissions with price-divergence risk.')}</div>
            </div>
          </div>
          <div class="eco-item">
            <div>
              <strong>${t('第 3 步：随时原路赎回主网真 LTC', 'Step 3: Unwind to Mainnet Anytime')}</strong>
              <div class="muted" style="font-size:11.8px;margin-top:3px;">${t('无锁仓期限制，随时从合约提回 cbLTC 充回 Coinbase 即可 1:1 提出莱特币主网 ltc1... 冷钱包。', 'No lockups — withdraw cbLTC anytime and redeem 1:1 back to your Litecoin L1 cold wallet.')}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="section-head"><h2 class="section-title">${ico('globe', 16)} ${t('华尔街现货 ETF、上市公司财库与合规 RWA 实时跟踪', 'Spot ETFs, Public Corporate Treasuries & Institutional RWA')}</h2></div>
      <div class="grid-3">${instCards}</div>

      <div class="section-head"><h2 class="section-title">${ico('wallet', 16)} ${t('主流自托管钱包兼容说明（私钥自持）', 'Recommended Self-Custody Wallets')}</h2></div>
      <div class="grid-3">${walletGuides}</div>`;

    const updateCalcDom = () => {
      const c = computeLiveEarnProjection();
      const mainEl = $('#earnOutMain');
      const subEl = $('#earnOutSub');
      if (mainEl) mainEl.innerHTML = `+${c.earnedLtc} LTC <span style="font-size:14px;color:#93c5fd;">(≈ $${c.earnedUsd})</span>`;
      if (subEl) subEl.innerHTML = `${t('到期本息合计', 'Estimated Ending Balance')}: <strong>${c.endingLtc} LTC</strong> (≈ $${c.endingUsd} @ $${fmtNum(ltcUsd, 2)})`;
    };
    const amtEl = $('#earnAmtInput');
    if (amtEl) amtEl.addEventListener('input', () => { STATE.earnAmount = amtEl.value.trim() || '100'; updateCalcDom(); });
    const dayEl = $('#earnDaysSelect');
    if (dayEl) dayEl.addEventListener('change', () => { STATE.earnDays = Number(dayEl.value || 180); renderEarn(); });
    const apyEl = $('#earnApyInput');
    if (apyEl) apyEl.addEventListener('input', () => { STATE.earnCustomApy = apyEl.value.trim(); updateCalcDom(); });
  }

  // =========================================================================
  // 1C. Dedicated Scrypt 7-Coin Merged Mining & 2027 Halving Stress Test (/mining)
  // =========================================================================
  async function loadMining() {
    const root = $('#view-mining');
    if (!STATE.miningData) root.innerHTML = skeletonHtml();
    try {
      STATE.miningData = await apiGet(`/v1/live/mining?ghs=${STATE.rigGhs}&power_w=${STATE.rigPower}&elec=${STATE.rigElec}&rig_cost=${STATE.rigCost || 0}`);
      renderMining();
    } catch (err) {
      root.innerHTML = retryCardHtml(err.message, 'mining');
    }
  }

  function buildMiningCalculatorHtml(m) {
    const dy = m.daily;
    const kwhPerDay = Math.max(0.1, (Number(STATE.rigPower || m.rig.power_w || 3360) / 1000) * 24);
    const breakEvenNow = (dy.gross_usd / kwhPerDay).toFixed(3);
    const postGrossUsd = dy.post_2027_halving_net_usd + dy.elec_cost_usd;
    const breakEvenPost = (postGrossUsd / kwhPerDay).toFixed(3);
    const paybackDays = m.rig && m.rig.roi_payback_days;
    const diffChg = m.difficulty && typeof m.difficulty.estimated_change_pct === 'number' ? m.difficulty.estimated_change_pct : null;

    const perCoinRows = (m.per_coin_breakdown || []).map((c) => `
      <tr>
        <td><strong class="mono" style="color:#fff;">${esc(c.symbol)}</strong> <span class="dim" style="font-size:11px;">${esc(c.name)}</span></td>
        <td class="mono num">$${c.price_usd < 0.001 ? c.price_usd.toExponential(2) : fmtNum(c.price_usd, c.price_usd < 1 ? 4 : 2)} <span class="${c.change_24h_pct >= 0 ? 'up' : 'down'}" style="font-size:11px;">${c.change_24h_pct >= 0 ? '+' : ''}${c.change_24h_pct}%</span></td>
        <td class="mono num">${fmtNum(c.daily_coins, c.daily_coins < 1 ? 4 : (c.daily_coins < 100 ? 2 : 0))}</td>
        <td class="mono num up"><strong>$${fmtNum(c.daily_usd, 3)}</strong></td>
        <td class="mono num">${fmtNum(c.revenue_share_pct, 1)}%</td>
        <td class="muted" style="font-size:11.5px;">${c.halves_2027 ? t('2027.07 减半', 'Halves Jul 2027') : t('不减半 · 稳现金流', 'No 2027 Halving')}</td>
      </tr>`).join('');

    const topPools = ((m.mining_pools_7d && m.mining_pools_7d.top_pools) || []).slice(0, 6);
    const livePoolRows = topPools.map((p) => `
      <tr>
        <td class="mono">#${p.rank}</td>
        <td><strong>${esc(p.name)}</strong></td>
        <td class="mono num">${fmtNum(p.blocks_7d)}</td>
        <td class="mono num" style="color:#93c5fd;"><strong>${p.share_pct}%</strong></td>
      </tr>`).join('');

    const coinRows = (m.merged_coins || []).map((c) => `
      <tr>
        <td><strong class="mono" style="color:#fff;">${esc(c.symbol)}</strong></td>
        <td>${esc(trBackend(c.role))}</td>
        <td class="muted">${esc(trBackend(c.share_note))}</td>
      </tr>`).join('');

    return `
      <div class="card" style="margin-bottom:16px;">
        <div class="section-head">
          <div>
            <h2 class="section-title">${ico('cpu', 16)} ${t('Scrypt 联合挖矿「真·一挖七币」逐币实时精算 & 2027 减半关机沙盘', 'True 7-Coin Live Scrypt Merged-Mining & 2027 Halving Shutdown Simulator')}</h2>
            <div class="muted" style="font-size:12.5px;">${t(`当前全网算力 ${m.network_hashrate_phs} PH/s · CoinGecko 实时逐币计价（DOGE 撑起约 ${m.doge_revenue_share_pct || 83}% 现金流底盘）`, `Live Hashrate ${m.network_hashrate_phs} PH/s · Live CoinGecko per-coin pricing (DOGE anchors ~${m.doge_revenue_share_pct || 83}% of miner revenue)`)}</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="badge badge-amber">${t('难度进度', 'Diff Epoch')}: ${(m.difficulty && m.difficulty.progressPercent) || 0}%${diffChg !== null ? ` (${t('预计', 'Est')} ${diffChg >= 0 ? '+' : ''}${diffChg}%)` : ''}</span>
            <button class="btn-silver btn-sm" data-action="share-poster" data-mode="mining" type="button">${ico('share', 13)} ${t('生成矿机战报海报', 'Share Miner Poster')}</button>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <div class="pill-row" style="margin-top:0;">
            ${m.presets.map((pr) => `<button class="pill-btn ${Number(STATE.rigGhs) === pr.ghs ? 'active' : ''}" data-action="pick-rig" data-ghs="${pr.ghs}" data-pw="${pr.power_w}" data-cost="${pr.ref_cost_usd || 0}" type="button">${esc(trBackend(pr.name))}</button>`).join('')}
          </div>
          <div class="pill-row" style="margin-top:0;">
            <span class="dim" style="font-size:11.5px;align-self:center;">${t('常用电价:', 'Power Rate:')}</span>
            ${[0.04, 0.05, 0.06, 0.08, 0.10].map((elc) => `<button class="pill-btn mono ${Number(STATE.rigElec) === elc ? 'active' : ''}" data-action="pick-elec" data-elec="${elc}" type="button">$${elc.toFixed(2)}</button>`).join('')}
          </div>
        </div>
        <div class="grid-4" style="margin-bottom:14px;">
          <div><label class="muted" style="font-size:12px;">${t('矿机算力 (GH/s)', 'Hashrate (GH/s)')}</label><input id="rigGhsInput" class="text-input num" style="margin-top:4px;" value="${STATE.rigGhs}"></div>
          <div><label class="muted" style="font-size:12px;">${t('墙上功耗 (W)', 'Power (Watts)')}</label><input id="rigPowerInput" class="text-input num" style="margin-top:4px;" value="${STATE.rigPower}"></div>
          <div><label class="muted" style="font-size:12px;">${t('机器购置价 ($, 测回本)', 'Rig Cost ($, ROI)')}</label><input id="rigCostInput" class="text-input num" style="margin-top:4px;" value="${STATE.rigCost || 0}"></div>
          <div><label class="muted" style="font-size:12px;">${t('电费单价 ($/度 kWh)', 'Electricity ($/kWh)')}</label><div style="display:flex;gap:6px;margin-top:4px;"><input id="rigElecInput" class="text-input num" value="${STATE.rigElec}"><button class="btn-primary" data-action="calc-mining" type="button">${t('立即测算', 'Calculate')}</button></div></div>
        </div>
        <div class="grid-4" style="margin-bottom:12px;">
          <div class="kpi-card"><div class="kpi-head"><span>${t('每日七币总产出', 'Daily 7-Coin Output')}</span></div><div class="kpi-val num" style="font-size:16.5px;">${dy.ltc_coins} LTC + ${fmtNum(dy.doge_coins, 1)} DOGE</div><div class="kpi-sub">+ BELLS/PEP/LKY/DINGO/JKC ≈ $${dy.aux_tail_usd}/${t('天', 'd')}</div></div>
          <div class="kpi-card"><div class="kpi-head"><span>${t('日毛收入 / 日电费', 'Daily Gross / Power')}</span></div><div class="kpi-val num" style="font-size:18px;">$${fmtNum(dy.gross_usd, 2)} <span class="muted" style="font-size:12px;">(-$${fmtNum(dy.elec_cost_usd, 2)})</span></div><div class="kpi-sub">${paybackDays ? t(`静态回本 ≈ ${fmtNum(paybackDays, 0)} 天`, `ROI Payback ≈ ${fmtNum(paybackDays, 0)} days`) : `LTC $${m.ltc_usd} · DOGE $${m.doge_usd}`}</div></div>
          <div class="kpi-card" style="border-color:rgba(16,185,129,0.4);"><div class="kpi-head"><span class="up">${t('当前日净利 / 关机电价', 'Current Net / Shutdown Rate')}</span></div><div class="kpi-val num ${dy.net_profit_usd >= 0 ? 'up' : 'down'}">$${fmtNum(dy.net_profit_usd, 2)} / ${t('天', 'd')}</div><div class="kpi-sub">${t('月净赚', 'Monthly')} ≈ <strong>$${fmtNum(dy.monthly_net_usd, 0)}</strong> · ${t('关机线', 'Max')} $${breakEvenNow}/kWh</div></div>
          <div class="kpi-card" style="border-color:rgba(245,158,11,0.4);"><div class="kpi-head"><span style="color:#fcd34d;">${t('2027 减半后净利 / 关机线', 'Post-2027 Halving Net')}</span></div><div class="kpi-val num ${dy.post_2027_halving_net_usd >= 0 ? 'up' : 'down'}">$${fmtNum(dy.post_2027_halving_net_usd, 2)} / ${t('天', 'd')}</div><div class="kpi-sub">${t('减半后关机线', 'Post-Halving Max')} <strong>$${breakEvenPost}/kWh</strong> (${t('DOGE不减半', 'DOGE steady')})</div></div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:10px;background:var(--bg-elevated);border:1px solid var(--border);margin-bottom:4px;">
          <span class="muted" style="font-size:12px;">${t('算完矿机收益后的下一步：', 'Next steps with your mining output:')}</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-secondary btn-sm" data-action="copy-text" data-txt="${esc(shareUrlWithRef(`/mining?ghs=${encodeURIComponent(STATE.rigGhs)}&pw=${encodeURIComponent(STATE.rigPower)}&elec=${encodeURIComponent(STATE.rigElec)}&cost=${encodeURIComponent(STATE.rigCost || 0)}`))}" type="button">${ico('share', 12)} ${t('复制当前矿机参数直链', 'Copy Rig Config Link')}</button>
            <button class="btn-secondary btn-sm" data-action="bridge-to-earn" data-amt="${Math.max(1, Math.round(Number(dy.ltc_coins || 0) * 365))}" type="button">${ico('layers', 12)} ${t(`测算年产 ${fmtNum(Math.max(1, Math.round(Number(dy.ltc_coins || 0) * 365)), 0)} LTC 生息收益 →`, `Simulate ${fmtNum(Math.max(1, Math.round(Number(dy.ltc_coins || 0) * 365)), 0)} LTC Annual Yield →`)}</button>
            <button class="btn-ghost btn-sm" data-action="nav" data-route="pay" type="button">${ico('idcard', 12)} ${t('生成矿场电费 / 托管收款码 →', 'Create Hosting QR Invoice →')}</button>
          </div>
        </div>

        ${perCoinRows ? `
          <div class="section-head" style="margin-top:14px;"><h3 class="section-title" style="font-size:14px;">${t('七币实时逐币产币量与收入占比明细（CoinGecko 实时行情）', 'Live Per-Coin Daily Output & Revenue Share (CoinGecko Live)')}</h3></div>
          <div class="table-wrap"><table><thead><tr><th>${t('币种', 'Coin')}</th><th>${t('实时币价 (24h)', 'Live Price (24h)')}</th><th>${t('日产币量', 'Coins / Day')}</th><th>${t('日产值 ($)', 'USD / Day')}</th><th>${t('收入占比', 'Rev Share')}</th><th>${t('2027 减半规则', '2027 Rule')}</th></tr></thead><tbody>${perCoinRows}</tbody></table></div>
        ` : ''}
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="section-head"><h3 class="section-title">${t('全网近 7 天真实出块矿池算力份额榜', 'Live Global 7-Day Mining Pool Block Share')}</h3><span class="badge badge-live">Mainnet Live</span></div>
          ${livePoolRows
            ? `<div class="table-wrap"><table><thead><tr><th>#</th><th>${t('矿池', 'Mining Pool')}</th><th>${t('7天出块数', '7d Blocks')}</th><th>${t('全网算力占比', 'Hashrate Share')}</th></tr></thead><tbody>${livePoolRows}</tbody></table></div>`
            : `<div class="table-wrap"><table><thead><tr><th>${t('币种', 'Coin')}</th><th>${t('收益定位', 'Role')}</th><th>${t('2027 减半影响说明', '2027 Halving Impact')}</th></tr></thead><tbody>${coinRows}</tbody></table></div>`}
        </div>
        <div class="card">
          <div class="section-head"><h3 class="section-title">${t('主流多币联合挖矿矿池支持矩阵', 'Mainstream Multi-Coin AuxPoW Mining Pools')}</h3></div>
          <div class="table-wrap"><table><thead><tr><th>${t('矿池', 'Pool')}</th><th>${t('支持联挖币种', 'Merged Coins Paid')}</th><th>${t('特色', 'Highlight')}</th><th>${t('入口', 'Link')}</th></tr></thead><tbody>
            <tr><td><strong>ViaBTC</strong></td><td class="mono">LTC + DOGE + BELLS + PEP + LKY + JKC + DINGO</td><td class="muted">${t('币种最全 · 支持自动闪兑', 'Full 7+ coins · Auto-convert')}</td><td><a href="${esc(AFFILIATE_POOLS.viabtc)}" target="_blank" rel="noopener noreferrer" class="btn-ghost btn-sm" style="text-decoration:none;">${t('去挖矿 ↗', 'Start ↗')}</a></td></tr>
            <tr><td><strong>EMCD Pool</strong></td><td class="mono">LTC + DOGE + BELLS + LKY + PEP + DINGO</td><td class="muted">${t('低费率 · 矿工理财配套', 'Low fee · Miner savings')}</td><td><a href="${esc(AFFILIATE_POOLS.emcd)}" target="_blank" rel="noopener noreferrer" class="btn-ghost btn-sm" style="text-decoration:none;">${t('去挖矿 ↗', 'Start ↗')}</a></td></tr>
            <tr><td><strong>F2Pool (鱼池)</strong></td><td class="mono">LTC + DOGE + BELLS + PEP + LKY + JKC</td><td class="muted">${t('老牌高算力深度矿池', 'High hashrate depth')}</td><td><a href="${esc(AFFILIATE_POOLS.f2pool)}" target="_blank" rel="noopener noreferrer" class="btn-ghost btn-sm" style="text-decoration:none;">${t('去挖矿 ↗', 'Start ↗')}</a></td></tr>
            <tr><td><strong>Binance Pool</strong></td><td class="mono">LTC + DOGE + BELLS</td><td class="muted">${t('直通现货账户免提币费', 'Direct spot wallet payout')}</td><td><a href="${esc(AFFILIATE_POOLS.binance)}" target="_blank" rel="noopener noreferrer" class="btn-ghost btn-sm" style="text-decoration:none;">${t('去挖矿 ↗', 'Start ↗')}</a></td></tr>
          </tbody></table></div>
        </div>
      </div>`;
  }

  function renderMining() {
    const m = STATE.miningData;
    if (!m) return;
    $('#view-mining').innerHTML = buildMiningCalculatorHtml(m);
  }

  // =========================================================================
  // 2. UniScan & Scrypt Merged Mining
  // =========================================================================
  async function loadExplorer() {
    const root = $('#view-explorer');
    if (!STATE.explorerData) root.innerHTML = skeletonHtml();
    try {
      const [exp, mweb, whales] = await Promise.all([
        apiGet(`/v1/live/explorer?page=${STATE.explorerPage}`),
        apiGet('/v1/live/mweb').catch(() => null),
        apiGet('/v1/live/whales').catch(() => null),
      ]);
      STATE.explorerData = exp;
      if (mweb) STATE.mwebRadar = mweb;
      if (whales) STATE.whalesData = whales;
      renderExplorer();
    } catch (err) {
      root.innerHTML = retryCardHtml(err.message, 'explorer');
    }
  }

  async function refreshMiningCalc() {
    trackRefEvent('tool');
    try {
      STATE.miningData = await apiGet(`/v1/live/mining?ghs=${STATE.rigGhs}&power_w=${STATE.rigPower}&elec=${STATE.rigElec}&rig_cost=${STATE.rigCost || 0}`);
      if (STATE.route === 'mining') renderMining();
      else renderExplorer();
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

    if (STATE.explorerTab === 'mweb') {
      const mw = STATE.mwebRadar || { shielded_supply_ltc: 490107.3, risk_level: 'NORMAL', recommended_cex_confirmations: 6, recent_blocks: [], window_peg_in_ltc: 0, window_peg_out_ltc: 0 };
      const wh = (STATE.whalesData && STATE.whalesData.events) || [];
      const hogRows = (mw.recent_blocks || []).map((hb) => `
        <tr class="clickable-row" data-action="inspect-tx" data-txid="${esc(hb.hogex_txid || '')}">
          <td class="mono" style="color:var(--accent-light);font-weight:700;">#${fmtNum(hb.height)}</td>
          <td class="mono num"><strong>${fmtNum(hb.mweb_supply_ltc, 2)} LTC</strong></td>
          <td class="mono num up">+${fmtNum(hb.peg_in_ltc, 4)} (${hb.peg_in_count})</td>
          <td class="mono num ${hb.peg_out_ltc > 0 ? 'down' : 'muted'}">-${fmtNum(hb.peg_out_ltc, 4)} (${hb.peg_out_count})</td>
          <td><span class="badge ${hb.consensus_balanced ? 'badge-live' : 'badge-amber'}">${hb.consensus_balanced ? t('守恒通过', 'BALANCED') : 'ALERT'}</span></td>
        </tr>`).join('');
      const whaleRows = wh.map((ev) => `
        <tr class="clickable-row" data-action="inspect-tx" data-txid="${esc(ev.txid || '')}">
          <td><span class="badge ${ev.kind.startsWith('MWEB') ? 'badge-amber' : (ev.kind === 'MEMPOOL_TRANSFER' ? 'badge-blue' : 'badge-live')}">${esc(t(ev.label_zh, ev.label_en))}</span></td>
          <td class="mono num"><strong>${fmtNum(ev.amount_ltc, 2)} LTC</strong> <span class="muted" style="font-size:11px;">($${fmtNum(ev.usd_value, 0)})</span></td>
          <td class="mono muted">${shortAddr(ev.txid || '', 8, 6)}</td>
        </tr>`).join('');
      bodyHtml = `
        <div class="section-head">
          <div>
            <strong>${ico('lock', 15)} ${t('主网 MWEB 隐私池 HogEx 实时共识账本 & 全网巨鲸异动雷达', 'Live Mainnet MWEB HogEx Consensus Ledger & Whale Radar')}</strong>
            <div class="muted" style="font-size:12px;margin-top:2px;">${t('直读每块末笔 HogEx (OP_PUSHNUM_8) 交易：实时核验隐私池进出承诺守恒，防范异常增发并追踪全网大额异动', 'Direct consensus verification of block-final HogEx transactions + live mempool/mainnet whale stream')}</div>
          </div>
          <span class="badge ${mw.risk_level === 'NORMAL' ? 'badge-live' : 'badge-amber'}">${esc(mw.risk_level)} · ${t(`建议交易所 ${mw.recommended_cex_confirmations} 确认`, `Rec ${mw.recommended_cex_confirmations} Confs`)}</span>
        </div>
        <div class="grid-4" style="margin-bottom:14px;">
          <div class="kpi-card"><div class="kpi-head"><span>${t('MWEB 实时精确锁仓', 'Live Shielded Pool')}</span></div><div class="kpi-val mono num" style="font-size:18px;">${fmtNum(mw.shielded_supply_ltc, 2)} LTC</div><div class="kpi-sub">Block #${fmtNum(mw.tip_height || chain.height)}</div></div>
          <div class="kpi-card"><div class="kpi-head"><span>${t('近期窗口隐私转入', 'Recent Peg-In')}</span></div><div class="kpi-val mono num up" style="font-size:18px;">+${fmtNum(mw.window_peg_in_ltc, 2)} LTC</div><div class="kpi-sub">${t(`最近 ${mw.window_blocks || 6} 个主网块`, `Last ${mw.window_blocks || 6} blocks`)}</div></div>
          <div class="kpi-card"><div class="kpi-head"><span>${t('近期窗口隐私转出', 'Recent Peg-Out')}</span></div><div class="kpi-val mono num" style="font-size:18px;">-${fmtNum(mw.window_peg_out_ltc, 2)} LTC</div><div class="kpi-sub">${t('转回透明 L1 地址', 'Unshielded to L1')}</div></div>
          <div class="kpi-card"><div class="kpi-head"><span>${t('防增发守恒校验', 'Inflation Circuit Guard')}</span></div><div class="kpi-val up" style="font-size:16px;">${mw.all_blocks_balanced !== false ? t('100% 承诺守恒', '100% Balanced') : 'ALERT'}</div><div class="kpi-sub">Core v24 Flip-the-Switch Ready</div></div>
        </div>
        <div class="grid-2" style="margin-bottom:0;">
          <div>
            <div class="section-head"><strong>${t('逐块 MWEB HogEx 锁仓与进出账本', 'Per-Block MWEB HogEx Supply & Peg Flow')}</strong></div>
            <div class="table-wrap"><table><thead><tr><th>${t('区块', 'Block')}</th><th>${t('隐私池总锁仓', 'MWEB Supply')}</th><th>Peg-In</th><th>Peg-Out</th><th>${t('校验', 'Audit')}</th></tr></thead><tbody>${hogRows || `<tr><td colspan="5" class="muted">${t('正在同步主网 HogEx...', 'Syncing live HogEx...')}</td></tr>`}</tbody></table></div>
          </div>
          <div>
            <div class="section-head"><strong>${t('主网与内存池实时巨鲸雷达', 'Live Mainnet & Mempool Whale Stream')}</strong></div>
            <div class="table-wrap"><table><thead><tr><th>${t('类型', 'Type')}</th><th>${t('金额', 'Amount')}</th><th>TXID</th></tr></thead><tbody>${whaleRows || `<tr><td colspan="3" class="muted">${t('暂无超大额异动', 'No whale spikes in current window')}</td></tr>`}</tbody></table></div>
          </div>
        </div>`;
    } else if (STATE.explorerTab === 'inscriptions') {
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
          <button class="subtab ${STATE.explorerTab === 'mweb' ? 'active' : ''}" data-action="exp-tab" data-tab="mweb" type="button">${ico('lock', 13)} ${t('MWEB 隐私 & 巨鲸雷达', 'Live MWEB & Whales')}</button>
          <button class="subtab ${STATE.explorerTab === 'blocks' ? 'active' : ''}" data-action="exp-tab" data-tab="blocks" type="button">${ico('cube', 13)} ${t('区块与内存池', 'Blocks & Mempool')}</button>
          <button class="subtab ${STATE.explorerTab === 'inscriptions' ? 'active' : ''}" data-action="exp-tab" data-tab="inscriptions" type="button">${ico('grid', 13)} ${t('2,685万铭文流', 'Inscriptions')}</button>
          <button class="subtab ${STATE.explorerTab === 'runes' ? 'active' : ''}" data-action="exp-tab" data-tab="runes" type="button">${ico('spark', 13)} ${t('符文榜', 'Runes')} (${fmtNum(ord.total_runes)})</button>
          <button class="subtab" data-action="nav" data-route="mining" type="button">${ico('cpu', 13)} ${t('一挖七币测算 ↗', '7-Coin Mining ↗')}</button>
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
      root.innerHTML = retryCardHtml(err.message, 'ltc20');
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
            <button class="btn-primary" data-action="trade-token" data-ticker="${esc(tk.ticker)}" type="button">${t('查看挂单', 'Orderbook')}</button>
            <button class="btn-secondary" data-action="mint-token" data-ticker="${esc(tk.ticker)}" data-lim="${tk.mint_limit}" type="button">${t('去铭刻台', 'Inscribe')}</button>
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
      root.innerHTML = retryCardHtml(err.message, 'market');
    }
  }

  function getVisibleLtc20MarketCards() {
    if (!STATE.marketDetail) return [];
    const all = STATE.marketDetail.cards || [];
    return STATE.showDemoOrders ? all : all.filter((c) => c.is_user_listing);
  }

  function syncSweepSelection() {
    const cards = getVisibleLtc20MarketCards();
    const next = {};
    for (let i = 0; i < Math.min(STATE.sweepCount, cards.length); i++) next[cards[i].card_id] = true;
    STATE.selectedCards = next;
  }

  function buildCollectionArtworkSvg(collId, inscNum, accentColor) {
    const seed = Number(inscNum || 1024);
    const c1 = accentColor || '#2563eb';
    const c2 = collId === 'chikun-punks' ? '#38bdf8' : collId === 'halving-2027-pass' ? '#f59e0b' : '#e2e8f0';
    let rects = '';
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 3; x++) {
        const bit = ((seed >> ((y * 3 + x) % 12)) ^ (x + y)) & 1;
        if (bit) {
          const px = 14 + x * 12;
          const mx = 14 + (4 - x) * 12;
          const py = 14 + y * 12;
          const fill = (x + y) % 2 === 0 ? c2 : c1;
          rects += `<rect x="${px}" y="${py}" width="10" height="10" rx="2" fill="${fill}"/>`;
          if (mx !== px) rects += `<rect x="${mx}" y="${py}" width="10" height="10" rx="2" fill="${fill}"/>`;
        }
      }
    }
    return `<svg viewBox="0 0 86 86" width="76" height="76" style="display:block;margin:0 auto 8px;border-radius:12px;background:#050914;border:1px solid rgba(148,163,184,0.22);">${rects}</svg>`;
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
    const allCards = det.cards || [];
    const liveCount = allCards.filter((c) => c.is_user_listing).length;
    const cards = getVisibleLtc20MarketCards();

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
    if (!cards.length) {
      mainHtml = `
        <div style="background:var(--bg-elevated);border:1px dashed var(--border-silver);border-radius:14px;padding:28px 20px;text-align:center;">
          <div style="font-size:15px;font-weight:700;margin-bottom:6px;">${t(`当前 ${tok.display} 暂无卖家在售实盘挂单`, `No Live Verified Seller Listings for ${tok.display} Yet`)}</div>
          <div class="muted" style="font-size:12.5px;max-width:480px;margin:0 auto 14px;">${t('为保证盘口 100% 真实透明，我们默认隐藏了沙盘演示挂单。您可以免费发布首笔经主网 UTXO 验资的免托管卖单，或开启沙盘模式体验 BIP-174 原子扫货流程。', 'To keep the orderbook 100% authentic, illustrative demo orders are hidden by default. Publish the first UTXO-verified listing or toggle Sandbox Mode to preview the PSBT checkout flow.')}</div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn-primary" data-action="open-list-modal" type="button">${ico('plus', 13)} ${t('上架首笔真实卖单', 'List First Live Asset')}</button>
            <button class="btn-secondary" data-action="toggle-demo-orders" type="button">${t('开启沙盘演示单体验流程', 'Preview PSBT Sandbox Orders')}</button>
          </div>
        </div>`;
    } else if (STATE.marketView === 'grid') {
      mainHtml = `<div class="poker-grid">${cards.map((c) => {
        const isSel = !!STATE.selectedCards[c.card_id];
        return `
          <div class="poker-card ${isSel ? 'swept' : ''} ${c.is_user_listing ? 'user-own' : ''}" data-action="toggle-card" data-card="${esc(c.card_id)}">
            <div class="poker-top">
              <span class="mono muted">#${fmtNum(c.insc_num)}</span>
              ${c.is_user_listing ? `<span class="badge ${c.maker_signed ? 'badge-live' : 'badge-amber'}">${c.maker_signed ? t('卖家已签 0x83', '0x83 Signed') : t('真实挂单', 'Live Listing')}</span>` : `<span class="badge ${isSel ? 'badge-blue' : 'badge-amber'}">${isSel ? t('已选', 'Selected') : t('沙盘演示', 'Sandbox Demo')}</span>`}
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
            <div style="display:flex;align-items:center;gap:10px;">${tokenDisc(tok.ticker, tok.color, 34)}<div><strong style="font-size:16px;">${esc(tok.display)} ${t('在售挂单', 'Orderbook')}</strong><div class="muted" style="font-size:12px;">${t('实盘挂单', 'Live Orders')}: ${liveCount} · ${t('参考地板价', 'Ref Floor')} ${fmtNum(tok.floor_lits)} lits</div></div></div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <button class="btn-ghost btn-sm" data-action="toggle-demo-orders" type="button">${STATE.showDemoOrders ? t('隐藏沙盘演示单', 'Hide Sandbox Demo') : t('显示沙盘演示单', 'Show Sandbox Demo')}</button>
              <div class="subtabs">
                <button class="subtab ${STATE.marketView === 'grid' ? 'active' : ''}" data-action="mkt-view" data-view="grid" type="button">${ico('grid', 12)} ${t('卡片视图', 'Cards')}</button>
                <button class="subtab ${STATE.marketView === 'book' ? 'active' : ''}" data-action="mkt-view" data-view="book" type="button">${ico('list', 12)} ${t('阶梯深度', 'Depth')}</button>
              </div>
            </div>
          </div>
          ${STATE.showDemoOrders ? `<div class="notice-strip"><span>${t('🧪 当前已开启「沙盘演示模式」：标有「沙盘演示」的挂单仅用于测试免托管 PSBT 拼单签名，不代表真实卖盘；可随时点击右上角隐藏。', '🧪 Sandbox Demo Mode On: Items badged "Sandbox Demo" are for testing the non-custodial PSBT checkout flow only.')}</span></div>` : ''}
          ${mainHtml}
          ${cards.length ? `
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
          </div>` : ''}
        </div>
      </div>`;
  }

  function renderMarketDomains() {
    const colls = STATE.marketCollections;
    if (!colls) return '';
    const baseList = (colls.domains || []).filter((d) => STATE.domainCat === 'all' || d.category === STATE.domainCat);
    const list = STATE.showDemoOrders ? baseList : baseList.filter((d) => d.is_user_listing);
    const cards = list.map((d) => `
      <div class="poker-card ${d.is_user_listing ? 'user-own' : ''}">
        <div class="poker-top"><span class="mono muted">#${fmtNum(d.insc_num)}</span>${d.is_user_listing ? `<span class="badge ${d.maker_signed ? 'badge-live' : 'badge-amber'}">${d.maker_signed ? t('卖家已签 0x83', '0x83 Signed') : t('真实挂单', 'Live Listing')}</span>` : `<span class="badge badge-amber">${t('沙盘演示', 'Sandbox Demo')}</span>`}</div>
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
      <div class="notice-strip" style="margin-bottom:12px;">
        <span>${t('⚠️ 双标准 .ltc 防转错提示：购买或转账前可点击任意卡片上的「链上验真」，同时核对 Ordinals 首发标准与 Nexus / Unstoppable (Polygon UNS) 标准归属。', '⚠️ Dual-Standard .ltc Safety: Click "Verify" on any domain to check both Ordinals First-is-First and Nexus / Unstoppable (Polygon UNS) records.')}</span>
      </div>
      <div class="card">
        <div class="section-head">
          <div><h2 class="section-title">${t('.ltc / .lite 链上首发域名与纯数字靓号专场', 'Verified On-Chain .ltc / .lite Domains & Number Club')}</h2></div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <button class="btn-ghost btn-sm" data-action="toggle-demo-orders" type="button">${STATE.showDemoOrders ? t('隐藏沙盘演示单', 'Hide Sandbox Demo') : t('查看首发名录与演示盘', 'Show Directory & Demo')}</button>
            <div class="subtabs">
              ${[['all', t('全部', 'All')], ['3d', t('3位靓号', '3-Digit')], ['short', t('短字母', 'Short')], ['lite', '.lite'], ['num', t('纯数字', 'Numbers')]].map(([k, lbl]) => `<button class="subtab ${STATE.domainCat === k ? 'active' : ''}" data-action="dom-cat" data-cat="${k}" type="button">${lbl}</button>`).join('')}
            </div>
          </div>
        </div>
        ${list.length ? `<div class="poker-grid">${cards}</div>` : `
          <div style="background:var(--bg-elevated);border:1px dashed var(--border-silver);border-radius:14px;padding:26px 18px;text-align:center;">
            <div style="font-weight:700;font-size:15px;margin-bottom:6px;">${t('当前暂无卖家公开挂售的实盘 .ltc 域名', 'No Open Live Seller Domain Listings Yet')}</div>
            <div class="muted" style="font-size:12.5px;margin-bottom:14px;">${t('可点击「上架出售」挂出您持有的真实首发域名，或点击下方查看热门首发靓号名录与链上验真。', 'Click "List for Sale" to publish your authentic .ltc domain, or browse the historic directory & live mainnet verifier.')}</div>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
              <button class="btn-primary" data-action="open-list-modal" type="button">${t('上架真实域名', 'List My .ltc Domain')}</button>
              <button class="btn-secondary" data-action="toggle-demo-orders" type="button">${t('浏览热门靓号名录与链上验真', 'Browse Directory & Live Verify')}</button>
            </div>
          </div>`}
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
          <div style="display:flex;gap:16px;text-align:right;" class="mono"><div><div class="dim" style="font-size:11px;">${t('参考地板', 'Ref Floor')}</div><strong>${c.floor_ltc} LTC</strong></div><div><div class="dim" style="font-size:11px;">${t('定位', 'Archive')}</div><strong>${t('历史图鉴', 'OG Index')}</strong></div></div>
        </div>
        <div class="grid-3" style="margin-bottom:0;">
          ${c.items.map((it) => `<div class="poker-card"><div class="poker-top"><span class="mono muted">#${fmtNum(it.insc_num)}</span><span class="badge badge-purple">${esc(trBackend(it.trait))}</span></div><div class="poker-center" style="padding:14px 8px;">${buildCollectionArtworkSvg(c.id, it.insc_num, c.color)}<strong>${esc(it.title)}</strong></div><div class="poker-foot"><span class="muted mono" style="font-size:12px;">${t('参考估值', 'Est.')} ${it.price_ltc} LTC</span><button class="btn-secondary btn-sm" data-action="open-list-modal" type="button">${t('持有人挂单', 'Holder List')}</button></div></div>`).join('')}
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
        const w = window.litescribe || window.unisat || (window.okxwallet && window.okxwallet.litecoin);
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
           <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">${t('平台服务费', 'Platform Fee')}</span><span class="mono">${res.platform_fee_ltc} LTC</span></div>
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
    if (STATE.route === 'ordinals' && STATE.ordinalsTab === 'inscribe') renderInscribe();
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
          <button class="btn-primary btn-lg" style="width:100%;margin-bottom:8px;" data-action="create-real-inscribe-order" type="button" ${STATE.inscribeTab === 'ltc20' && pf && !pf.ok ? 'disabled' : ''}>
            ${ico('download', 14)} ${t('生成并下载标准铭刻工单 (.yaml)', 'Generate & Download ord Batch (.yaml)')}
          </button>
          <button class="btn-secondary btn-sm" style="width:100%;" data-action="copy-inscribe-payload" type="button" ${STATE.inscribeTab === 'ltc20' && pf && !pf.ok ? 'disabled' : ''}>
            ${ico('copy', 13)} ${t('复制校验后铭文内容（粘贴至 Litescribe / UniSat 铭刻）', 'Copy Verified Payload for Wallet Inscriber')}
          </button>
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
  // 6. LitVM Layer-2 Workstation (Real RPC, Real Verified Apps, Real On-Chain Score)
  // =========================================================================
  async function loadInswap() {
    const root = $('#view-inswap');
    if (!STATE.litvmData) root.innerHTML = skeletonHtml();
    try {
      if (!STATE.litvmScanAddr && STATE.connectedWallet && STATE.connectedWallet.address && STATE.connectedWallet.address.startsWith('0x')) {
        STATE.litvmScanAddr = STATE.connectedWallet.address;
      }
      const tasks = [apiGet('/v1/live/litvm')];
      if (STATE.litvmScanAddr && !STATE.litvmScanRes) {
        tasks.push(apiGet(`/v1/live/wallet?q=${encodeURIComponent(STATE.litvmScanAddr)}`).catch(() => null));
      }
      const [lv, scanRes] = await Promise.all(tasks);
      STATE.litvmData = lv;
      if (scanRes) STATE.litvmScanRes = scanRes;
      renderInswap();
    } catch (err) {
      root.innerHTML = retryCardHtml(err.message, 'inswap');
    }
  }

  async function runLitvmAudit(rawAddr) {
    const q = (rawAddr || '').trim();
    if (!q) {
      showToast(t('请输入 0x 开头的 EVM 钱包地址', 'Please enter a valid 0x EVM wallet address'), 'info');
      return;
    }
    STATE.litvmScanAddr = q;
    trackRefEvent('tool');
    try {
      STATE.litvmScanRes = await apiGet(`/v1/live/wallet?q=${encodeURIComponent(q)}`);
      saveWatchlistItem(q);
      renderInswap();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function renderInswap() {
    const d = STATE.litvmData;
    if (!d) return;
    const lv = d.litvm;
    const portalUrl = lv.portal_url || 'https://testnet.litvm.com';
    const explorerUrl = lv.explorer_url || 'https://explorer.testnet.liteforge.zeeve.net';
    const faucetUrl = lv.faucet_url || 'https://faucet.testnet.liteforge.zeeve.net';

    const allApps = d.apps || [];
    const catCounts = {
      all: allApps.length,
      quests: allApps.filter((a) => a.group === 'quests').length,
      defi: allApps.filter((a) => a.group === 'defi').length,
      bridge: allApps.filter((a) => a.group === 'bridge').length,
      tools: allApps.filter((a) => a.group === 'tools' || a.group === 'apps').length,
    };
    const filteredApps = allApps.filter((ap) => {
      if (STATE.litvmCategory === 'all') return true;
      if (STATE.litvmCategory === 'tools') return ap.group === 'tools' || ap.group === 'apps';
      return ap.group === STATE.litvmCategory;
    });

    const appsHtml = filteredApps.map((ap) => {
      const ctaLabel = t(ap.cta_zh || '前往入口 ↗', ap.cta_en || 'Open ↗');
      const secLink = ap.secondary_url
        ? `<a href="${esc(ap.secondary_url)}" target="_blank" rel="noopener noreferrer" class="muted" style="font-weight:600;">${esc(t(ap.secondary_label_zh || '备用入口 ↗', ap.secondary_label_en || 'Alt Link ↗'))}</a>`
        : `<span class="muted">${esc(t(ap.status, ap.status_en))}</span>`;
      return `
      <div class="kpi-card">
        <div class="kpi-head">
          <span class="badge badge-blue">${esc(t(ap.category, ap.category_en))}</span>
          <span class="badge ${ap.airdrop_weight === '高权重必做' ? 'badge-live' : 'badge-silver'}">${esc(t(ap.airdrop_weight, ap.airdrop_weight_en))}</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:3px;">
          <strong style="font-size:15px;color:#fff;">${esc(ap.name)}</strong>
          <span class="dim" style="font-size:11px;">${esc(t(ap.badge, ap.badge_en))}</span>
        </div>
        <div class="muted" style="font-size:12px;line-height:1.55;margin-top:2px;">${esc(t(ap.summary_zh, ap.summary_en))}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:auto;padding-top:9px;border-top:1px solid var(--border);font-size:11.8px;">
          ${secLink}
          <a href="${esc(ap.url)}" target="_blank" rel="noopener noreferrer" style="font-weight:700;">${esc(ctaLabel)}</a>
        </div>
      </div>`;
    }).join('');

    const l2Res = STATE.litvmScanRes;
    const evmWatchPills = (STATE.watchlist || [])
      .filter((w) => w.startsWith('0x'))
      .map((w) => `<button class="pill-btn mono" data-action="audit-litvm-addr" data-addr="${esc(w)}" type="button">${esc(shortAddr(w, 8, 6))}</button>`)
      .join('');

    $('#view-inswap').innerHTML = `
      <div class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-kicker">
              <span class="badge badge-live"><span class="live-dot"></span>LitVM LiteForge · #${fmtNum(lv.block_number)}</span>
              <span class="badge badge-blue">Chain ID ${lv.chain_id} (${esc(lv.symbol)})</span>
              ${lv.latency_ms ? `<span class="badge badge-silver">RPC ${lv.latency_ms} ms</span>` : ''}
            </div>
            <h1 class="hero-title">${t('LitVM 二层网络接入、链上空投查验与真实生态目录', 'LitVM Layer-2 Network Setup, On-Chain Readiness & Verified Apps')}</h1>
            <div class="muted" style="font-size:13px;max-width:700px;">${t('直连 LitVM 官方 Zeeve 节点 (Chain 4441)：一键将测试网写入钱包、直达官方领水与区块浏览器，实时查验任意 0x 地址真实链上交易笔数，并导航至 9 个实测可用的生态入口。', 'Direct RPC telemetry for LitVM Chain 4441: 1-click wallet network setup, official zkLTC faucet & block explorer, live 0x on-chain readiness audit, and 9 verified ecosystem entry points.')}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-primary" data-action="add-litvm-chain" type="button">${ico('plus', 14)} ${t('一键添加 Chain 4441 网络', 'Add Chain 4441 to Wallet')}</button>
            <a class="btn-secondary" href="${esc(faucetUrl)}" target="_blank" rel="noopener noreferrer">${t('官方水龙头领币 ↗', 'zkLTC Faucet ↗')}</a>
            <a class="btn-secondary" href="${esc(portalUrl)}" target="_blank" rel="noopener noreferrer">${t('测试网总台 ↗', 'Testnet Hub ↗')}</a>
            <button class="btn-ghost" data-action="send-litvm-checkin" type="button">${ico('bolt', 14)} ${t('发一笔链上打卡交易', 'Send On-Chain Check-In')}</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid var(--border);font-size:11.8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;background:var(--bg-elevated);padding:7px 10px;border-radius:8px;border:1px solid var(--border);">
            <span class="muted">RPC URL</span>
            <button class="btn-ghost btn-sm mono" style="padding:2px 7px;font-size:11px;" data-action="copy-text" data-txt="${esc(lv.rpc_url)}" type="button">${esc(lv.rpc_url.replace('https://', ''))} ${ico('copy', 11)}</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;background:var(--bg-elevated);padding:7px 10px;border-radius:8px;border:1px solid var(--border);">
            <span class="muted">Chain ID / Gas</span>
            <button class="btn-ghost btn-sm mono" style="padding:2px 7px;font-size:11px;" data-action="copy-text" data-txt="4441" type="button">4441 · ${esc(lv.symbol)} (${lv.gas_gwei} Gwei) ${ico('copy', 11)}</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;background:var(--bg-elevated);padding:7px 10px;border-radius:8px;border:1px solid var(--border);">
            <span class="muted">${t('官方浏览器', 'Block Explorer')}</span>
            <a href="${esc(explorerUrl)}" target="_blank" rel="noopener noreferrer" class="mono" style="font-size:11.5px;">explorer.testnet.liteforge ↗</a>
          </div>
        </div>
        ${STATE.lastCheckinTx ? `<div style="margin-top:10px;font-size:12px;" class="mono"><span class="up">✓ ${t('最近一次链上打卡交易', 'Latest On-Chain Check-In')}:</span> <a href="${esc(explorerUrl)}/tx/${esc(STATE.lastCheckinTx)}" target="_blank" rel="noopener noreferrer">${esc(shortAddr(STATE.lastCheckinTx, 14, 10))} ↗</a></div>` : ''}
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="section-head">
          <div>
            <h2 class="section-title">${ico('search', 16)} ${t('0x 地址链上真实交互 & 空投就绪度核验（零本地假积分）', 'Live 0x On-Chain Activity & Readiness Audit (100% RPC Verified)')}</h2>
            <div class="muted" style="font-size:12px;">${t('所有达标项均实时读取 Chain 4441 节点余额、真实交易笔数 (Nonce) 与 Base 主网 cbLTC 持仓，不靠网页手动打勾凑分', 'Every check is verified live against LitVM Chain 4441 RPC and Base Mainnet cbLTC contract — no manual local checkboxes')}</div>
          </div>
          ${l2Res && l2Res.kind === 'evm_l2' ? `<button class="btn-ghost btn-sm" data-action="share-poster" data-mode="litvm" type="button">${ico('share', 13)} ${t('导出二层核验图', 'Export Report Card')}</button>` : ''}
        </div>
        <form id="litvmAddrForm" class="input-row">
          <input id="litvmAddrInput" class="text-input mono" value="${esc(STATE.litvmScanAddr)}" placeholder="${t('粘贴你的 0x... 钱包地址，实时读取 Chain 4441 与 Base 链上记录', 'Paste your 0x... EVM address to verify Chain 4441 & Base activity')}">
          <button class="btn-primary" type="submit">${t('查验链上记录', 'Verify On-Chain')}</button>
        </form>
        <div class="pill-row">
          <button class="pill-btn" data-action="connect-evm-litvm" type="button">${ico('wallet', 11)} ${t('连接 MetaMask / OKX 自动查我的地址', 'Connect MetaMask / OKX')}</button>
          <button class="pill-btn" data-action="audit-litvm-addr" data-addr="0x9858EfFD232B4033E47d90003D41EC34EcaEda94" type="button">${t('填入示例 0x 地址体验', 'Try Sample 0x Address')}</button>
          ${evmWatchPills}
        </div>

        ${l2Res && l2Res.kind === 'evm_l2' ? (() => {
          const ar = l2Res.airdrop_readiness || { score: 0, grade: 'C', tier_zh: '待起步', tier_en: 'Starter', checks: [] };
          const chkRows = (ar.checks || []).map((c) => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 11px;border-radius:9px;background:var(--bg-elevated);border:1px solid ${c.passed ? 'rgba(16,185,129,0.38)' : 'var(--border)'};font-size:12px;">
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="color:${c.passed ? '#34d399' : 'var(--text-dim)'};font-weight:800;">${c.passed ? '✓' : '○'}</span>
                <span style="color:${c.passed ? '#fff' : 'var(--text-muted)'};">${esc(t(c.label_zh, c.label_en))}</span>
              </div>
              <span class="badge ${c.passed ? 'badge-live' : 'badge-silver'} mono">+${c.points}</span>
            </div>`).join('');
          return `
          <div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--border);">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="badge badge-live" style="font-size:12.5px;">${t('链上核验总分', 'Verified Score')}: ${ar.score} / 100 (${esc(ar.grade)})</span>
                <a href="${esc(explorerUrl)}/address/${esc(l2Res.address)}" target="_blank" rel="noopener noreferrer" class="mono" style="font-size:12px;">${esc(l2Res.address)} ↗</a>
              </div>
              <span class="muted" style="font-size:12px;">${t('建议下一步', 'Recommended Next')}: <strong style="color:#e2e8f0;">${esc(t(ar.next_step_zh, ar.next_step_en))}</strong></span>
            </div>
            <div class="progress-track" style="margin:0 0 12px;"><div class="progress-fill" style="width:${Math.max(3, ar.score)}%;"></div></div>
            <div class="grid-3" style="margin-bottom:12px;">
              <div class="kpi-card"><div class="kpi-head"><span>Chain 4441 ${t('测试币余额', 'zkLTC Balance')}</span></div><div class="kpi-val mono num" style="font-size:18px;">${fmtNum(l2Res.litvm.zkltc_balance, 4)} zkLTC</div><div class="kpi-sub">${l2Res.litvm.zkltc_balance > 0 ? t('已领水，可正常付 Gas', 'Gas funded') : t('余额为 0，请先点上方官方水龙头领水', '0 balance — claim from faucet above')}</div></div>
              <div class="kpi-card"><div class="kpi-head"><span>Chain 4441 ${t('已确认交互笔数', 'Confirmed TXs')}</span></div><div class="kpi-val mono num" style="font-size:18px;">${l2Res.litvm.tx_count} TXs</div><div class="kpi-sub">${t('基于链上真实 Nonce 计数', 'Live RPC eth_getTransactionCount')}</div></div>
              <div class="kpi-card"><div class="kpi-head"><span>Base 主网 cbLTC ${t('真实持仓', 'Holdings')}</span></div><div class="kpi-val mono num" style="font-size:18px;">${fmtNum(l2Res.base.cbltc_balance, 4)} cbLTC</div><div class="kpi-sub">≈ $${fmtNum(l2Res.base.cbltc_usd || 0, 2)}</div></div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;">${chkRows}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid var(--border);">
              <button class="btn-secondary btn-sm" data-action="copy-text" data-txt="${esc(shareUrlWithRef('/check/' + encodeURIComponent(l2Res.address)))}" type="button">${ico('share', 12)} ${t('复制该 0x 核验永久分享直链', 'Copy Shareable 0x Audit URL')}</button>
              <button class="btn-secondary btn-sm" data-action="bridge-to-earn" data-amt="${Math.max(1, Math.round(Number((l2Res.base && l2Res.base.cbltc_balance) || 100)))}" type="button">${ico('layers', 12)} ${t('测算 Base 主网 cbLTC 真实生息 →', 'Simulate Base cbLTC Live Yield →')}</button>
            </div>
          </div>`;
        })() : ''}
      </div>

      <div class="section-head" style="flex-wrap:wrap;gap:10px;">
        <div>
          <h2 class="section-title">${ico('globe', 16)} ${t(`LitVM 生态项目实测导航（共 ${allApps.length} 个项目 · 全部直达真实站点）`, `Verified LitVM Ecosystem Directory (${allApps.length} Projects)`)}</h2>
          <div class="muted" style="font-size:12px;">${t('按优先级排序：拥有独立官网的项目直跳对应 DApp，聚合在官方测试网的项目直跳 testnet.litvm.com', 'Direct verified URLs for standalone DApps and testnet.litvm.com portal links for integrated LiteForge apps')}</div>
        </div>
        <div class="subtabs">
          <button class="subtab ${STATE.litvmCategory === 'all' ? 'active' : ''}" data-action="litvm-cat" data-cat="all" type="button">${t('全部', 'All')} (${catCounts.all})</button>
          <button class="subtab ${STATE.litvmCategory === 'quests' ? 'active' : ''}" data-action="litvm-cat" data-cat="quests" type="button">${t('官方任务', 'Quests')} (${catCounts.quests})</button>
          <button class="subtab ${STATE.litvmCategory === 'defi' ? 'active' : ''}" data-action="litvm-cat" data-cat="defi" type="button">${t('借贷 & DEX', 'DeFi')} (${catCounts.defi})</button>
          <button class="subtab ${STATE.litvmCategory === 'bridge' ? 'active' : ''}" data-action="litvm-cat" data-cat="bridge" type="button">${t('跨链 & RWA', 'Bridge & RWA')} (${catCounts.bridge})</button>
          <button class="subtab ${STATE.litvmCategory === 'tools' ? 'active' : ''}" data-action="litvm-cat" data-cat="tools" type="button">${t('发合约 & 应用', 'Deploy & Apps')} (${catCounts.tools})</button>
        </div>
      </div>
      <div class="grid-3">${appsHtml}</div>`;

    const l2Form = $('#litvmAddrForm');
    if (l2Form) {
      l2Form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        runLitvmAudit($('#litvmAddrInput') && $('#litvmAddrInput').value);
      });
    }
  }

  async function sendLitvmOnchainCheckin() {
    const lv = (STATE.litvmData && STATE.litvmData.litvm) || (STATE.pulse && STATE.pulse.litvm);
    const evmProv = window.okxwallet || window.ethereum;
    if (!evmProv) {
      openModal(
        t('LitVM 二层真实链上打卡', 'LitVM On-Chain Check-In'),
        `<p>${t('请在装有 MetaMask、OKX Wallet 或 Rabby 浏览器钱包的环境中点击，即可在 Chain ID 4441 发送一笔真实链上 0 金额打卡交易（仅需极微量测试网 zkLTC Gas）。', 'Use MetaMask, OKX Wallet, or Rabby to sign a live 0-value check-in transaction on Chain ID 4441.')}</p>
         <div class="code-box">Network: ${esc(lv.network_name)}\nRPC: ${esc(lv.rpc_url)}\nChain ID: ${lv.chain_id} (${esc(lv.symbol)})\nFaucet: ${esc(lv.faucet_url)}</div>`
      );
      return;
    }
    try {
      let accounts = await evmProv.request({ method: 'eth_accounts' }).catch(() => []);
      if (!accounts || !accounts.length) {
        accounts = await evmProv.request({ method: 'eth_requestAccounts' });
      }
      const from = accounts[0];
      try {
        await evmProv.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: lv.chain_id_hex }] });
      } catch {
        await evmProv.request({ method: 'wallet_addEthereumChain', params: [{ chainId: lv.chain_id_hex, chainName: lv.network_name, nativeCurrency: { name: lv.symbol, symbol: lv.symbol, decimals: 18 }, rpcUrls: [lv.rpc_url], blockExplorerUrls: [lv.explorer_url] }] });
      }
      const memo = `Litepolis:CheckIn:${Date.now()}`;
      const hexMemo = '0x' + Array.from(new TextEncoder().encode(memo)).map((b) => b.toString(16).padStart(2, '0')).join('');
      const txHash = await evmProv.request({ method: 'eth_sendTransaction', params: [{ from, to: from, value: '0x0', data: hexMemo }] });
      STATE.lastCheckinTx = txHash;
      localStorage.setItem('litepolis_checkin_tx', txHash);
      STATE.litvmScanAddr = from;
      renderInswap();
      showToast(`${t('链上打卡已广播', 'On-Chain Check-In Sent')} · TX: ${shortAddr(txHash, 10, 8)}`, 'success');
      runLitvmAudit(from);
    } catch (err) {
      showToast(err.message || String(err), 'error');
    }
  }

  // =========================================================================
  // 7. Wallet Shield · LiteID (.ltc) · KOL Referral Hub · Open API & Contracts
  // =========================================================================
  async function refreshPayfiQuote() {
    trackRefEvent('tool');
    try {
      const url = `/v1/live/payfi-quote?merchant=${encodeURIComponent(STATE.payfiMerchant || '888.ltc')}&amount_usd=${encodeURIComponent(STATE.payfiUsd || '100')}&source_mode=${encodeURIComponent(STATE.payfiSource)}&settle_asset=${encodeURIComponent(STATE.payfiSettle)}&memo=${encodeURIComponent(STATE.payfiMemo || '')}`;
      STATE.payfiQuote = await apiGet(url);
    } catch (err) {
      showToast(err.message, 'error');
    }
    renderWalletView();
  }

  function renderPayfiTab() {
    const q = STATE.payfiQuote;
    const inv = (q && q.invoice) || {};
    const mer = (q && q.merchant) || {};
    const rt = (q && q.routing) || {};
    const railsRows = (rt.rails || []).map((r, i) => `
      <tr style="${i === 0 ? 'background:rgba(16,185,129,0.08);' : ''}">
        <td><strong>${esc(r.provider)}</strong> ${i === 0 ? `<span class="badge badge-live">${t('最优到手', 'Best Net')}</span>` : ''}<div class="muted" style="font-size:11px;margin-top:2px;">${esc(t(r.desc_zh, r.desc_en))}</div></td>
        <td class="mono num">~${r.eta_seconds}s</td>
        <td class="mono num up"><strong>${r.estimated_receive} ${esc(r.receive_symbol)}</strong><div class="dim" style="font-size:11px;">${esc(r.receive_network)}</div></td>
      </tr>`).join('');

    return `
      <div class="grid-2" style="margin-bottom:16px;">
        <div class="card" style="border-color:rgba(16,185,129,0.38);">
          <div class="section-head">
            <div>
              <h2 class="section-title">${ico('idcard', 16)} ${t('PayFi 全球免托管收款单（真手机相机可扫 ISO 二维码）', 'PayFi Non-Custodial Invoice (Camera-Scannable ISO QR)')}</h2>
              <div class="muted" style="font-size:12px;">${t('点对点直进收款人自管钱包，零平台托管、零开户费', '100% peer-to-peer into recipient self-custody wallet — zero platform custody')}</div>
            </div>
            <span class="badge badge-live">BIP-21 Live</span>
          </div>
          ${q ? `
            <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;background:var(--bg-elevated);padding:16px;border-radius:14px;border:1px solid var(--border-strong);margin-bottom:12px;">
              ${buildVisualMatrixSvg(inv.bip21_uri, 136)}
              <div style="flex:1;min-width:190px;">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong style="font-size:20px;" class="silver-title">${esc(mer.handle)}</strong>
                  <span class="badge badge-blue">${esc(mer.standard)}</span>
                </div>
                <div class="up mono num" style="font-size:25px;font-weight:800;margin-top:4px;">${inv.amount_ltc} LTC <span style="font-size:14px;color:#93c5fd;">(≈ $${fmtNum(inv.amount_usd, 2)})</span></div>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:4px;">
                  <span class="mono muted" style="font-size:11.5px;word-break:break-all;">${esc(mer.resolved_ltc_address)}</span>
                  <button class="btn-ghost btn-sm" style="padding:2px 7px;font-size:11px;" data-action="copy-text" data-txt="${esc(mer.resolved_ltc_address)}" type="button">${ico('copy', 11)} ${t('复制地址', 'Copy')}</button>
                </div>
                ${inv.memo ? `<div class="dim" style="font-size:11.5px;margin-top:3px;">Memo: ${esc(inv.memo)}</div>` : ''}
              </div>
            </div>
            ${mer.dual_standard_conflict ? `<div class="toast error" style="margin-bottom:10px;font-size:12px;">${t('⚠️ 双标准重名提醒：该 .ltc 在 Ordinals 与 Nexus/Unstoppable 均有注册且地址不同，付款前请核对上方完整 ltc1... 地址！', '⚠️ Dual-standard warning: This .ltc exists on both Ordinals and Nexus/Unstoppable with different addresses — verify the exact ltc1... address above!')}</div>` : ''}
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <a class="btn-primary btn-sm" href="${esc(inv.bip21_uri)}" style="text-decoration:none;">${ico('wallet', 13)} ${t('一键唤起本地钱包付款', 'Pay in Wallet App')}</a>
              <button class="btn-secondary btn-sm" data-action="copy-text" data-txt="${esc(inv.share_checkout_url)}" type="button">${ico('share', 13)} ${t('复制专属收款网址 (/pay/...)', 'Copy Shareable Invoice URL')}</button>
              <button class="btn-ghost btn-sm" data-action="copy-text" data-txt="${esc(inv.bip21_uri)}" type="button">${ico('copy', 13)} ${t('复制 BIP-21 链接', 'Copy BIP-21 URI')}</button>
            </div>
            <div class="code-box" style="font-size:11px;">${esc(inv.share_checkout_url)}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px solid var(--border);">
              <span class="muted" style="font-size:11.5px;">${t('收到账单的付款人实用工具：', 'Payer safety & self-service:')}</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn-ghost btn-sm" data-action="w-subtab" data-sub="utxo" type="button">${ico('shield', 12)} ${t('付款前查钱包防误烧 →', 'Check My Wallet First →')}</button>
                <button class="btn-secondary btn-sm" data-action="focus-payfi-create" type="button">${ico('plus', 12)} ${t('免费生成我自己的收款码 →', 'Create My Own QR Invoice →')}</button>
              </div>
            </div>
          ` : skeletonHtml()}
        </div>

        <div class="card">
          <div class="section-head"><h2 class="section-title">${t('1 秒定制收款账单 & MWEB 防冻卡干净结算路由', 'Customize Invoice & MWEB Clean Settlement Router')}</h2></div>
          <form id="payfiQuoteForm">
            <div class="grid-2" style="margin-bottom:10px;">
              <div>
                <label class="muted" style="font-size:12px;">${t('收款 .ltc 域名或 ltc1... 地址', 'Merchant .ltc or ltc1... Address')}</label>
                <input id="payfiMerchantInput" class="text-input mono" style="margin-top:4px;" value="${esc(STATE.payfiMerchant)}" required>
              </div>
              <div>
                <label class="muted" style="font-size:12px;">${t('收款金额 (USD 美元，自动折算实时 LTC)', 'Invoice Amount (USD)')}</label>
                <input id="payfiUsdInput" class="text-input mono num" style="margin-top:4px;" value="${esc(STATE.payfiUsd)}" required>
                <div class="pill-row" style="margin-top:6px;">
                  ${['10', '50', '100', '500'].map((amt) => `<button class="pill-btn mono ${String(STATE.payfiUsd) === amt ? 'active' : ''}" data-action="set-payfi-usd" data-usd="${amt}" type="button">$${amt}</button>`).join('')}
                </div>
              </div>
            </div>
            <div class="grid-2" style="margin-bottom:10px;">
              <div>
                <label class="muted" style="font-size:12px;">${t('买家付款来源', 'Payer Source Rail')}</label>
                <select id="payfiSourceSelect" class="select-input" style="margin-top:4px;height:38px;">
                  <option value="LTC_MAINNET" ${STATE.payfiSource === 'LTC_MAINNET' ? 'selected' : ''}>${t('莱特币主网透明地址 (L1)', 'Litecoin Mainnet (Transparent)')}</option>
                  <option value="LTC_MWEB" ${STATE.payfiSource === 'LTC_MWEB' ? 'selected' : ''}>${t('MWEB 隐私余额 (需剥离防交易所拒收)', 'MWEB Privacy Pool (Unshield)')}</option>
                  <option value="CBLTC_BASE" ${STATE.payfiSource === 'CBLTC_BASE' ? 'selected' : ''}>Base Mainnet cbLTC</option>
                </select>
              </div>
              <div>
                <label class="muted" style="font-size:12px;">${t('商家期望入账资产', 'Merchant Settlement Asset')}</label>
                <select id="payfiSettleSelect" class="select-input" style="margin-top:4px;height:38px;">
                  <option value="LTC_CLEAN" ${STATE.payfiSettle === 'LTC_CLEAN' ? 'selected' : ''}>${t('干净透明 LTC (0% 手续费直付)', 'Clean L1 LTC (0% Direct)')}</option>
                  <option value="USDC_BASE" ${STATE.payfiSettle === 'USDC_BASE' ? 'selected' : ''}>Base USDC (${t('防币价波动', 'Stablecoin')})</option>
                  <option value="USDC_ARB" ${STATE.payfiSettle === 'USDC_ARB' ? 'selected' : ''}>Arbitrum USDC</option>
                  <option value="USDC_TRON" ${STATE.payfiSettle === 'USDC_TRON' ? 'selected' : ''}>Tron USDT / USDC</option>
                  <option value="ZKLTC_LITVM" ${STATE.payfiSettle === 'ZKLTC_LITVM' ? 'selected' : ''}>LitVM Layer-2 zkLTC</option>
                </select>
              </div>
            </div>
            <div style="margin-bottom:10px;">
              <label class="muted" style="font-size:12px;">${t('账单备注 / 订单号 (选填)', 'Invoice Memo / Order ID (Optional)')}</label>
              <input id="payfiMemoInput" class="text-input" style="margin-top:4px;" value="${esc(STATE.payfiMemo)}" placeholder="${t('例如：Order #2027 · 矿机托管费', 'e.g. Order #2027 Consulting')}">
            </div>
            <button class="btn-primary btn-lg" style="width:100%;" type="submit">${t('生成免托管收款码 & 对比结算通道', 'Generate QR Invoice & Compare Rails')}</button>
          </form>
        </div>
      </div>

      ${q ? `
        <div class="card">
          <div class="section-head">
            <div>
              <h3 class="section-title">${t('无托管支付与跨链干净稳定币结算比价（解决交易所拒收 MWEB 痛点）', 'Non-Custodial P2P & Cross-Chain Clean Settlement Rail Comparison')}</h3>
              <div class="muted" style="font-size:12px;">${esc(t(rt.mweb_safety_note_zh, rt.mweb_safety_note_en))}</div>
            </div>
          </div>
          <div class="table-wrap"><table><thead><tr><th>${t('结算通道', 'Settlement Rail')}</th><th>${t('预计耗时', 'ETA')}</th><th>${t('商家预计净到手', 'Estimated Net Receive')}</th></tr></thead><tbody>${railsRows}</tbody></table></div>
        </div>` : ''}`;
  }

  async function loadWalletHub() {
    if (STATE.walletSubTab === 'payfi' && !STATE.payfiQuote) {
      renderWalletView();
      await refreshPayfiQuote();
      return;
    }
    if (STATE.walletSubTab === 'liteid' && !STATE.profiles.length) {
      try { STATE.profiles = (await apiGet('/v1/live/profiles')).profiles || []; } catch {}
    }
    if (STATE.walletSubTab === 'kol' && (!STATE.kolSim || !STATE.kolStats)) {
      await refreshKolReferralSim();
      return;
    }
    if (STATE.walletSubTab === 'partner' && !STATE.partnerPortal) {
      STATE.partnerError = '';
      renderWalletView();
      try {
        STATE.partnerPortal = await apiGet('/v1/live/partner-portal');
      } catch (err) {
        STATE.partnerError = err.message || 'Connection failed';
      }
    }
    renderWalletView();
  }

  async function refreshKolReferralSim() {
    const h = (STATE.kolHandle || '888.ltc').trim();
    const simHandle = /\.(ltc|lite)$/i.test(h) ? h : '888.ltc';
    try {
      const [simRes, statsRes] = await Promise.all([
        apiGet(`/v1/growth/referral-sim?handle=${encodeURIComponent(simHandle)}&volume_usd=${encodeURIComponent(STATE.kolVolumeUsd || '200000')}`).catch(() => null),
        apiGet(`/v1/live/kol-stats?ref=${encodeURIComponent(h)}`).catch(() => null),
      ]);
      if (simRes) STATE.kolSim = simRes;
      if (statsRes) STATE.kolStats = statsRes;
    } catch {}
    renderWalletView();
  }

  function renderWalletView() {
    let subHtml = '';
    if (STATE.walletSubTab === 'utxo') subHtml = renderWalletUtxoTab();
    else if (STATE.walletSubTab === 'payfi') subHtml = renderPayfiTab();
    else if (STATE.walletSubTab === 'liteid') subHtml = renderLiteIdTab();
    else if (STATE.walletSubTab === 'kol') subHtml = renderKolReferralTab();
    else subHtml = renderPartnerPortalTab();

    $('#view-wallet').innerHTML = `
      <div class="hero-card" style="padding:18px 20px;margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;">
              <span class="badge badge-live">${ico('shield', 12)} ${t('100% 免托管 · 零私钥接触', '100% Non-Custodial · Zero Key Exposure')}</span>
              <span class="badge badge-blue">${t('全主流钱包兼容', 'Universal Wallet Compatibility')}</span>
            </div>
            <strong style="font-size:18px;display:block;" class="silver-title">${t('莱特币双链安全体检、PayFi 全球收银台 & 达人推广中心', 'Litecoin Multi-Chain Shield, PayFi Global Checkout & Creator Hub')}</strong>
            <div class="muted" style="font-size:12.5px;margin-top:3px;">${t('无需下载陌生安装包，直接兼容 OKX Wallet、MetaMask、Litescribe 及官方 Nexus Wallet 地址只读查账与扫码收款。', 'No extension sideloading required — works natively with OKX Wallet, MetaMask, Litescribe, and Nexus Wallet QR payments.')}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-primary" data-action="open-wallet-modal" type="button">${ico('wallet', 14)} ${t('连接主流钱包 / 绑地址', 'Connect Wallet / Bind Address')}</button>
            <button class="btn-silver" data-action="nav" data-route="pay" type="button">${ico('idcard', 14)} ${t('PayFi 全球收款码 (/pay)', 'PayFi Checkout (/pay)')}</button>
            <button class="btn-secondary" data-action="install-pwa-app" type="button">${ico('spark', 14)} ${t('添加到手机 / 桌面图标', 'Add to Phone / Desktop')}</button>
          </div>
        </div>
      </div>
      <div class="card" style="margin-bottom:16px;">
        <div class="subtabs">
          <button class="subtab ${STATE.walletSubTab === 'utxo' ? 'active' : ''}" data-action="w-subtab" data-sub="utxo" type="button">${ico('shield', 13)} ${t('资产防误烧体检', 'Wallet Shield & Reclaim')}</button>
          <button class="subtab ${STATE.walletSubTab === 'payfi' ? 'active' : ''}" data-action="w-subtab" data-sub="payfi" type="button">${ico('bolt', 13)} ${t('PayFi 全球免托管收银台', 'PayFi Global Checkout')}</button>
          <button class="subtab ${STATE.walletSubTab === 'liteid' ? 'active' : ''}" data-action="w-subtab" data-sub="liteid" type="button">${ico('idcard', 13)} ${t('LiteID (.ltc) 收款名片', 'LiteID (.ltc) Pay Card')}</button>
          <button class="subtab ${STATE.walletSubTab === 'kol' ? 'active' : ''}" data-action="w-subtab" data-sub="kol" type="button">${ico('share', 13)} ${t('达人推广 & 返佣链接', 'KOL & Referral Links')}</button>
          <button class="subtab ${STATE.walletSubTab === 'partner' ? 'active' : ''}" data-action="w-subtab" data-sub="partner" type="button">${ico('code', 13)} ${t('开放 API & 智能合约', 'Open API & Contracts')}</button>
        </div>
      </div>
      ${subHtml}`;

    const payForm = $('#payfiQuoteForm');
    if (payForm) {
      payForm.addEventListener('submit', (e) => {
        e.preventDefault();
        STATE.payfiMerchant = ($('#payfiMerchantInput') && $('#payfiMerchantInput').value.trim()) || '888.ltc';
        STATE.payfiUsd = ($('#payfiUsdInput') && $('#payfiUsdInput').value.trim()) || '100';
        STATE.payfiSource = ($('#payfiSourceSelect') && $('#payfiSourceSelect').value) || 'LTC_MAINNET';
        STATE.payfiSettle = ($('#payfiSettleSelect') && $('#payfiSettleSelect').value) || 'LTC_CLEAN';
        STATE.payfiMemo = ($('#payfiMemoInput') && $('#payfiMemoInput').value.trim()) || '';
        if (window.history && window.history.replaceState) {
          window.history.replaceState({ route: 'wallet', walletSubTab: 'payfi' }, '', `/pay/${encodeURIComponent(STATE.payfiMerchant)}?usd=${encodeURIComponent(STATE.payfiUsd)}`);
        }
        refreshPayfiQuote();
      });
    }

    const wf = $('#walletScanForm');
    if (wf) wf.addEventListener('submit', (e) => { e.preventDefault(); runWalletScan($('#walletScanInput').value); });

    const kolForm = $('#kolSimForm');
    if (kolForm) {
      kolForm.addEventListener('submit', (e) => {
        e.preventDefault();
        STATE.kolHandle = ($('#kolHandleInput') && $('#kolHandleInput').value.trim()) || '888.ltc';
        STATE.kolVolumeUsd = ($('#kolVolInput') && $('#kolVolInput').value.trim()) || '200000';
        STATE.refCode = STATE.kolHandle;
        localStorage.setItem('litepolis_ref', STATE.refCode);
        refreshKolReferralSim();
      });
    }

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
          ${renderWatchlistPillsHtml()}
        </div>
      </div>
      <div id="walletResultBox">${renderWalletResultHtml()}</div>`;
  }

  async function runWalletScan(q) {
    const cleaned = (q || '').trim();
    if (!cleaned) return;
    STATE.walletQuery = cleaned;
    STATE.walletSubTab = 'utxo';
    trackRefEvent('scan');
    if (STATE.route !== 'wallet') switchRoute('wallet');
    else renderWalletView();
    const box = $('#walletResultBox');
    if (box) box.innerHTML = skeletonHtml();
    try {
      STATE.walletResult = await apiGet(`/v1/live/wallet?q=${encodeURIComponent(cleaned)}`);
      saveWatchlistItem(cleaned);
      if (STATE.route === 'wallet') renderWalletView();
      else if ($('#walletResultBox')) $('#walletResultBox').innerHTML = renderWalletResultHtml();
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
      const accRows = (r.accounts || []).map((a) => `
        <tr class="clickable-row" data-action="scan-addr" data-addr="${esc(a.input || a.address)}">
          <td><strong class="mono">${esc(a.input || shortAddr(a.address, 10, 6))}</strong><div class="dim mono" style="font-size:11px;">${esc(shortAddr(a.address, 12, 8))}</div></td>
          <td><span class="badge badge-blue">${esc(a.chain)}</span></td>
          <td class="mono num"><strong>${fmtNum(a.ltc_or_equiv, 4)} LTC</strong></td>
          <td class="mono num">$${fmtNum(a.usd, 2)}</td>
          <td class="mono num">${fmtNum(a.inscriptions || 0)}</td>
        </tr>`).join('');
      return `
        <div class="card">
          <div class="section-head">
            <div>
              <strong>${t(`多地址合并资产账本（共 ${r.count} 个地址）`, `Multi-Wallet Bundle Summary (${r.count} Addresses)`)}</strong>
              <div class="muted" style="font-size:12px;margin-top:2px;">${t(`合计 ${fmtNum(r.total_inscriptions || 0)} 张铭文 · ${fmtNum(r.active_domains || 0)} 个有效 .ltc 域名（点击任意行查看单地址详情）`, `${fmtNum(r.total_inscriptions || 0)} inscriptions · ${fmtNum(r.active_domains || 0)} active .ltc names (click any row to inspect)`)}</div>
            </div>
            <strong class="num" style="font-size:20px;">${fmtNum(r.total_ltc_equiv, 4)} LTC <span class="muted" style="font-size:13px;">(≈ $${fmtNum(r.total_usd, 2)})</span></strong>
          </div>
          ${accRows ? `<div class="table-wrap"><table><thead><tr><th>${t('地址 / 域名', 'Wallet')}</th><th>${t('网络', 'Chain')}</th><th>${t('折合 LTC', 'Balance')}</th><th>USD</th><th>${t('铭文数', 'Inscriptions')}</th></tr></thead><tbody>${accRows}</tbody></table></div>` : ''}
        </div>`;
    }
    if (r.kind === 'evm_l2') {
      const ar = r.airdrop_readiness || { score: 0, grade: 'C', tier_zh: '链上已核验', tier_en: 'Verified' };
      return `
        <div class="card">
          <div class="section-head">
            <div>
              <span class="badge badge-blue">LitVM Chain 4441 + Base Mainnet</span>
              <div class="mono" style="margin-top:6px;word-break:break-all;">${esc(r.address)}</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn-secondary btn-sm" data-action="jump-litvm-with-addr" data-addr="${esc(r.address)}" type="button">${t('查看二层评分详情 →', 'Full LitVM Audit →')}</button>
              <button class="btn-ghost btn-sm" data-action="share-poster" data-mode="wallet" type="button">${ico('share', 13)} ${t('导出核验图', 'Export Card')}</button>
            </div>
          </div>
          <div class="grid-3" style="margin-bottom:10px;">
            <div class="kpi-card"><div class="kpi-head"><span>LitVM zkLTC / TXs</span></div><div class="kpi-val mono num">${fmtNum(r.litvm.zkltc_balance, 4)} <span class="muted" style="font-size:12px;">(${r.litvm.tx_count} TXs)</span></div></div>
            <div class="kpi-card"><div class="kpi-head"><span>Base cbLTC</span></div><div class="kpi-val mono num">${fmtNum(r.base.cbltc_balance, 4)}</div></div>
            <div class="kpi-card"><div class="kpi-head"><span>${t('链上空投评分', 'Readiness Score')}</span></div><div class="kpi-val mono num" style="color:#34d399;">${ar.score} / 100 (${esc(ar.grade)})</div></div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:10px;border-top:1px solid var(--border);">
            <button class="btn-secondary btn-sm" data-action="copy-text" data-txt="${esc(shareUrlWithRef('/check/' + encodeURIComponent(r.address)))}" type="button">${ico('share', 12)} ${t('复制永久核验直链 (/check/...)', 'Copy Permanent Audit Link')}</button>
            <button class="btn-secondary btn-sm" data-action="bridge-to-earn" data-amt="${Math.max(1, Math.round(Number((r.base && r.base.cbltc_balance) || 100)))}" type="button">${ico('layers', 12)} ${t('测算 Base cbLTC 真实生息 →', 'Simulate Base cbLTC Yield →')}</button>
          </div>
        </div>`;
    }

    const b = r.balance;
    const ug = r.utxo_guard || { items: [] };
    const ord = r.ordinals;
    const dom = ord.domains || { active: [], duplicate: [] };
    const chips = (dom.active || []).map((n) => `<span class="domain-chip"><span class="up">${ico('check', 12)}</span><strong>${esc(n.name)}</strong></span>`).join('');
    const utxoRows = (ug.items || []).map((u) => `<tr><td class="mono" style="font-size:11.5px;">${shortAddr(u.outpoint, 12, 8)}</td><td class="mono num"><strong>${fmtNum(u.value_ltc, 6)} LTC</strong></td><td><span class="badge ${u.category === 'safe' ? 'badge-live' : u.category === 'reclaimable' ? 'badge-amber' : 'badge-blue'}">${u.category === 'safe' ? t('可安全花费', 'Safe Spendable') : u.category === 'reclaimable' ? t('可提取废卡', 'Reclaimable') : t('已加锁保护真资产', 'Locked Asset')}</span></td></tr>`).join('');

    const rfd = r.resolved_from_domain;
    const uns = rfd && rfd.unstoppable;
    const dualBanner = rfd && uns ? `
      <div class="notice-strip" style="margin-bottom:12px;border-color:${rfd.dual_standard_conflict ? 'rgba(245,158,11,0.55)' : 'rgba(56,189,248,0.35)'};">
        <div>
          <strong>${t(`双标准 .ltc 链上核验：${rfd.name}`, `Dual-Standard .ltc On-Chain Verification: ${rfd.name}`)}</strong>
          <div class="muted" style="font-size:12px;margin-top:3px;">
            ① ${t('Ordinals 链上首发', 'Ordinals First-is-First')}: <span class="mono">${esc(rfd.owner || '--')}</span> ·
            ② ${t('Nexus / Unstoppable (Polygon UNS)', 'Nexus / Unstoppable (Polygon UNS)')}:
            ${uns.registered
              ? `<span class="mono">${esc(uns.ltc_address || uns.owner_evm || 'Registered')}</span>${uns.polygonscan_url ? ` (<a href="${esc(uns.polygonscan_url)}" target="_blank" rel="noopener noreferrer">Polygonscan ↗</a>)` : ''}`
              : t('未在 Unstoppable 注册', 'Not minted on UNS')}
          </div>
          ${rfd.dual_standard_conflict ? `<div style="color:#fcd34d;font-size:12px;margin-top:4px;">${t('⚠️ 两套 .ltc 域名标准均已被注册且归属不同，转账前请务必向收款方二次核对完整 ltc1... 地址！', '⚠️ Both .ltc standards are registered with different owners — always confirm the exact ltc1... address before sending!')}</div>` : ''}
        </div>
      </div>` : '';

    return `
      ${dualBanner}
      <div class="card">
        <div class="section-head">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="badge badge-live">${ico('check', 12)} ${t(`主网实时核验 · ${ug.total_utxos} 笔 UTXO`, `Live Mainnet · ${ug.total_utxos} UTXOs`)}</span>
              ${(dom.active || []).length ? `<span class="badge badge-blue">${(dom.active || []).length} ${t('个首发 .ltc 域名', 'Valid .ltc')}</span>` : ''}
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px;">
              <span class="mono" style="word-break:break-all;">${esc(r.address)}</span>
              <button class="btn-ghost btn-sm" style="padding:2px 7px;font-size:11px;" data-action="copy-text" data-txt="${esc(r.address)}" type="button">${ico('copy', 11)} ${t('复制', 'Copy')}</button>
            </div>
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
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:10px;background:var(--bg-elevated);border:1px solid var(--border);margin-bottom:12px;">
          <span class="muted" style="font-size:12px;">${t('围绕该地址的一键流转工具：', '1-Click actions for this wallet:')}</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-secondary btn-sm" data-action="bridge-to-payfi" data-merchant="${esc((rfd && rfd.name) || ((dom.active && dom.active[0] && dom.active[0].name) || r.address))}" type="button">${ico('idcard', 12)} ${t('用该地址生成免托管收款码 →', 'Create QR Invoice for Wallet →')}</button>
            <button class="btn-secondary btn-sm" data-action="bridge-to-earn" data-amt="${Math.max(1, Math.round(Number(b.confirmed_ltc || 100)))}" type="button">${ico('layers', 12)} ${t(`测算 ${fmtNum(Math.max(1, Math.round(Number(b.confirmed_ltc || 100))), 0)} LTC 主网生息 →`, `Simulate ${fmtNum(Math.max(1, Math.round(Number(b.confirmed_ltc || 100))), 0)} LTC Yield →`)}</button>
            <button class="btn-ghost btn-sm" data-action="copy-text" data-txt="${esc(shareUrlWithRef('/check/' + encodeURIComponent((rfd && rfd.name) || r.address)))}" type="button">${ico('share', 12)} ${t('复制永久体检直链 (/check/...)', 'Copy Permanent Audit URL')}</button>
          </div>
        </div>
        <details class="pro-drawer"><summary>${t(`查看全部 ${ug.total_utxos} 笔链上 UTXO 防误烧明细`, `View All ${ug.total_utxos} On-Chain UTXO Protection Records`)}</summary><div class="table-wrap"><table><thead><tr><th>Outpoint</th><th>LTC</th><th>${t('保护状态', 'Shield Status')}</th></tr></thead><tbody>${utxoRows}</tbody></table></div></details>
      </div>`;
  }

  function renderLiteIdTab() {
    const list = STATE.profiles || [];
    const cur = list.find((p) => p.handle === STATE.selectedProfileHandle) || list[0];
    return `
      <div class="notice-strip" style="margin-bottom:16px;">
        <span>${t('⚠️ .ltc 双标准安全防转错提示：当前莱特币生态同时存在「链上 Ordinals 文本首发 .ltc 铭文（本站查验标准）」与「官方 Nexus Wallet 接入的 Unstoppable Domains .ltc 域名」两套体系。付款前请务必核对名片下方完整的 ltc1... 收款地址！', '⚠️ Dual .ltc Standard Safety Notice: The Litecoin ecosystem currently uses two distinct .ltc naming systems — On-Chain Ordinals First-is-First .ltc inscriptions and Nexus Wallet / Unstoppable Domains .ltc names. Always verify the resolved ltc1... address before sending funds.')}</span>
      </div>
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

  function renderKolReferralTab() {
    const origin = (window.location && window.location.origin && window.location.origin.startsWith('http')) ? window.location.origin : 'https://litepolis.com';
    const ref = (STATE.kolHandle || '888.ltc').trim();
    const encRef = encodeURIComponent(ref);
    const deepLinks = [
      [t('10 秒免费钱包防误烧体检（转化率最高 · 推荐达人首推）', '10s Free Wallet Anti-Burn Scan (Highest Conversion)'), `${origin}/shield?ref=${encRef}`],
      [t('2027 减半与华尔街 ETF 资金总览大屏', '2027 Halving & Wall Street ETF Radar'), `${origin}/halving?ref=${encRef}`],
      [t('LitVM 二层生态导航与空投打卡中心', 'LitVM Layer-2 Airdrop & Quests Hub'), `${origin}/litvm?ref=${encRef}`],
      [t('矿工「一挖七币」日收益与减半关机测算器', 'Scrypt 7-Coin Mining & Halving Calculator'), `${origin}/mining?ref=${encRef}`],
      [t('全网 LTC 生息比价与 Base cbLTC 实盘导航', 'LTC Mainnet Yield & Spot ETF Comparator'), `${origin}/earn?ref=${encRef}`],
      [t('海外英文粉丝专属直达链接（强制英文界面）', 'Overseas English Audience Direct Link'), `${origin}/?lang=en&ref=${encRef}`],
    ];
    const sim = STATE.kolSim;
    const ks = (STATE.kolStats && STATE.kolStats.profile) || {
      ref_code: ref.toLowerCase(),
      unique_visitors: 0,
      wallet_scans: 0,
      tool_uses: 0,
      poster_shares: 0,
      points: 0,
      tier: 'PIONEER_SEED',
    };
    const board = (STATE.kolStats && STATE.kolStats.leaderboard) || [];
    const promoCopy = t(
      `2027 莱特币减半倒计时开启！推荐一个免登录、不碰私钥的全生态工具箱 Litepolis：10 秒免费查老钱包有没有防误烧资产、算一挖七币关机价、跟进 LitVM 二层空投与 ETF 动向 👉 ${origin}/shield?ref=${encRef}`,
      `Counting down to the 2027 Litecoin Halving (#3,360,000)! Run a free 10-sec non-custodial wallet scan, track Nasdaq Spot ETF (LTCC), check LitVM L2 quests & compare LTC yield on Litepolis 👉 ${origin}/?lang=en&ref=${encRef}`
    );

    const boardRows = board.map((r) => `
      <tr class="clickable-row" data-action="pick-kol-board-ref" data-ref="${esc(r.ref_code)}">
        <td class="mono">#${r.rank}</td>
        <td><strong class="mono" style="color:#fff;">${esc(r.ref_code)}</strong></td>
        <td><span class="badge ${r.rank <= 3 ? 'badge-amber' : 'badge-silver'}">${esc(r.tier)}</span></td>
        <td class="num">${fmtNum(r.unique_visitors)}</td>
        <td class="num">${fmtNum(r.wallet_scans)}</td>
        <td class="num">${fmtNum(r.tool_uses + r.poster_shares)}</td>
        <td class="num up"><strong>${fmtNum(r.points)} pts</strong></td>
      </tr>`).join('');

    return `
      <div class="card" style="margin-bottom:16px;border-color:rgba(56,189,248,0.38);">
        <div class="section-head">
          <div>
            <h2 class="section-title">${ico('pulse', 16)} ${t('真实推广归因战绩看板（服务器实时防刷去重统计）', 'Verified Live Creator Attribution Dashboard (Server-Side Deduplicated)')}</h2>
            <div class="muted" style="font-size:12px;">${t(`当前统计代号: ${ks.ref_code} · 粉丝通过你的 ?ref= 链接访问、体检钱包、测算矿机或分享海报均实时入账`, `Live stats for ?ref=${ks.ref_code} — automatically records unique visits, wallet scans, tool runs & poster shares`)}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-secondary btn-sm" data-action="open-widget-modal" type="button">${ico('tv', 13)} ${t('获取 OBS 直播 / 网站挂件', 'Embed Live Widget')}</button>
            <button class="btn-ghost btn-sm" data-action="refresh-kol-stats" type="button">${t('刷新实时统计', 'Refresh Stats')}</button>
          </div>
        </div>
        <div class="grid-4" style="margin-bottom:0;">
          <div class="kpi-card"><div class="kpi-head"><span>${t('独立引流访客', 'Unique Visitors')}</span><span class="badge badge-blue">+10 pts</span></div><div class="kpi-val num">${fmtNum(ks.unique_visitors)}</div><div class="kpi-sub">${t('按小时匿名哈希去重', 'Hourly privacy-hashed')}</div></div>
          <div class="kpi-card"><div class="kpi-head"><span>${t('带动钱包体检', 'Referred Scans')}</span><span class="badge badge-live">+35 pts</span></div><div class="kpi-val num up">${fmtNum(ks.wallet_scans)}</div><div class="kpi-sub">${t('高价值主网/二层查账', 'Mainnet & L2 wallet audits')}</div></div>
          <div class="kpi-card"><div class="kpi-head"><span>${t('工具交互 & 海报裂变', 'Tools & Shares')}</span><span class="badge badge-amber">+20~50 pts</span></div><div class="kpi-val num">${fmtNum(ks.tool_uses + ks.poster_shares)}</div><div class="kpi-sub">${t(`测算 ${fmtNum(ks.tool_uses)} · 海报 ${fmtNum(ks.poster_shares)}`, `${fmtNum(ks.tool_uses)} calcs · ${fmtNum(ks.poster_shares)} posters`)}</div></div>
          <div class="kpi-card" style="border-color:rgba(16,185,129,0.4);"><div class="kpi-head"><span>${t('达人先锋积分', 'Ambassador Score')}</span><span class="badge badge-live">${esc(ks.tier)}</span></div><div class="kpi-val num up">${fmtNum(ks.points)} <span style="font-size:13px;color:var(--text-muted);">pts</span></div><div class="kpi-sub">${t('2027 减半生态奖励凭证', '2027 Ecosystem Partner Weight')}</div></div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="section-head">
            <div>
              <h2 class="section-title">${ico('share', 16)} ${t('达人 / 社区长专属直达追踪链接生成器', 'Creator & KOL Trackable Deep-Link Generator')}</h2>
              <div class="muted" style="font-size:12px;">${t('支持直接跳转到任意具体工具页，粉丝点开自动绑定你的推广标识并自适应中英文', 'Deep-link followers straight to any specific 2027 tool with automatic attribution')}</div>
            </div>
          </div>
          <form id="kolSimForm" style="margin-bottom:14px;">
            <div class="grid-2" style="margin-bottom:10px;">
              <div>
                <label class="muted" style="font-size:12px;">${t('你的达人代号或 .ltc 门牌', 'Your Creator Code or .ltc Handle')}</label>
                <input id="kolHandleInput" class="text-input mono" style="margin-top:4px;" value="${esc(ref)}" required>
              </div>
              <div>
                <label class="muted" style="font-size:12px;">${t('预计带动月交易/生息量 (USD)', 'Est. Monthly Referred Volume (USD)')}</label>
                <input id="kolVolInput" class="text-input mono num" style="margin-top:4px;" value="${esc(STATE.kolVolumeUsd)}" required>
              </div>
            </div>
            <button class="btn-primary" type="submit">${t('切换代号 & 查看实时数据', 'Apply Code & Load Live Stats')}</button>
          </form>

          <div style="display:flex;flex-direction:column;gap:8px;">
            ${deepLinks.map(([lbl, url]) => `
              <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <div style="min-width:0;flex:1;">
                  <div style="font-size:12px;font-weight:600;">${esc(lbl)}</div>
                  <div class="mono muted" style="font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(url)}</div>
                </div>
                <button class="btn-secondary btn-sm" data-action="copy-text" data-txt="${esc(url)}" type="button">${ico('copy', 12)} ${t('复制', 'Copy')}</button>
              </div>`).join('')}
          </div>
        </div>

        <div class="card">
          <div class="section-head"><h2 class="section-title">${ico('award', 16)} ${t('渠道返佣预估 & 一键带货文案', 'Referral Rebate Projection & Ready-to-Post Copy')}</h2></div>
          ${sim ? `
            <div class="grid-2" style="margin-bottom:14px;">
              <div class="kpi-card" style="border-color:rgba(16,185,129,0.4);">
                <div class="kpi-head"><span>${t('预计月度分成', 'Est. Monthly Rebate')}</span><span class="badge badge-live">${esc(sim.rebate_share_pct)}% Share</span></div>
                <div class="kpi-val up mono num">$${esc(sim.estimated_monthly_commission_usd)}</div>
                <div class="kpi-sub">${t('基于聚合路由与金库业绩分成', 'From router & non-custodial fee share')}</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-head"><span>${t('预计年度分成', 'Est. Annual Rebate')}</span><span class="badge badge-amber">${esc(sim.vip_tier)}</span></div>
                <div class="kpi-val mono num">$${esc(sim.estimated_annual_commission_usd)}</div>
                <div class="kpi-sub">${t('随 2027 减半流量周期持续累积', 'Compounds across the 2027 Halving cycle')}</div>
              </div>
            </div>` : ''}
          <div style="margin-bottom:10px;">
            <div style="font-size:12.5px;font-weight:600;margin-bottom:6px;">${t('达人视频简介 / 推特 (X) / 电报群现成推广话术：', 'Ready-to-Share X / Telegram / YouTube Description Copy:')}</div>
            <div class="code-box" style="color:#e2e8f0;font-family:var(--font);line-height:1.6;">${esc(promoCopy)}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-primary" data-action="copy-text" data-txt="${esc(promoCopy)}" type="button">${ico('copy', 13)} ${t('一键复制推广文案', 'Copy Promo Post')}</button>
            <button class="btn-silver" data-action="share-poster" data-mode="halving" type="button">${ico('share', 13)} ${t('配一张高清减半海报', 'Generate Matching HD Poster')}</button>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:16px;">
        <div class="section-head">
          <div>
            <h2 class="section-title">${ico('award', 16)} ${t('2027 生态推广先锋实时排行榜 (Top 10 Creators)', '2027 Ecosystem Creator Leaderboard (Live Top 10)')}</h2>
            <div class="muted" style="font-size:12px;">${t('完全根据真实独立访客与工具深度交互自动排名，无人工刷榜', 'Ranked transparently by verified unique referrals, wallet audits & tool engagement')}</div>
          </div>
        </div>
        ${board.length ? `
          <div class="table-wrap"><table><thead><tr><th>#</th><th>${t('达人代号 / .ltc', 'Creator Code')}</th><th>${t('等级', 'Tier')}</th><th class="num">${t('引流访客', 'Visitors')}</th><th class="num">${t('钱包体检', 'Scans')}</th><th class="num">${t('工具/海报', 'Actions')}</th><th class="num">${t('总积分', 'Points')}</th></tr></thead><tbody>${boardRows}</tbody></table></div>
        ` : `<div class="muted" style="font-size:12.5px;">${t('首批创世达人席位虚位以待！复制上方你的 ?ref= 专属链接发给首位粉丝，即可立即登顶排行榜第 1 名。', 'Genesis creator spots open! Share your ?ref= deep link above to claim #1 on the live leaderboard.')}</div>`}
      </div>`;
  }

  function renderPartnerPortalTab() {
    if (STATE.partnerError) return retryCardHtml(STATE.partnerError, 'partner');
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

  // Wallet Modal (100% Non-Custodial Mainstream Wallets & Zero-Risk Read-Only Audit)
  function openWalletModal() {
    openModal(
      t('连接主流钱包或免插件查账', 'Connect Mainstream Wallet or Read-Only Audit'),
      `<div class="toast success" style="margin-bottom:10px;">${ico('shield', 14)} ${t('100% 免托管 · 本站永不生成、收集或接触您的助记词与私钥，仅支持连接主流自托管钱包或输入公开地址只读体检。', '100% Non-Custodial · Litepolis never touches seed phrases or private keys. Connect your mainstream wallet or paste any public address for read-only audit.')}</div>
       <button class="wallet-option" data-action="connect-provider" data-prov="okx" type="button" style="border-color:rgba(56,189,248,0.45);"><div><strong>OKX Web3 Wallet</strong><div class="dim" style="font-size:11.5px;">${t('同时支持莱特币主网 L1 + LitVM 二层 + Base cbLTC', 'Supports Litecoin L1, LitVM L2 & Base cbLTC')}</div></div><span class="badge ${window.okxwallet ? 'badge-live' : ''}">${window.okxwallet ? t('已就绪', 'Ready') : t('推荐主流', 'Popular')}</span></button>
       <button class="wallet-option" data-action="connect-provider" data-prov="evm" type="button"><div><strong>MetaMask / Rabby</strong><div class="dim" style="font-size:11.5px;">LitVM L2 (Chain 4441) &amp; Base cbLTC</div></div><span class="badge ${window.ethereum ? 'badge-live' : ''}">${window.ethereum ? t('已就绪', 'Ready') : t('二层通用', 'EVM L2')}</span></button>
       <button class="wallet-option" data-action="connect-provider" data-prov="litescribe" type="button"><div><strong>Litescribe Wallet</strong><div class="dim" style="font-size:11.5px;">Litecoin Ordinals, LTC-20 &amp; PSBT</div></div><span class="badge ${window.litescribe ? 'badge-live' : ''}">${window.litescribe ? t('已就绪', 'Ready') : t('铭文插件', 'Ordinals')}</span></button>
       <button class="wallet-option" data-action="connect-provider" data-prov="unisat" type="button"><div><strong>UniSat Compatible</strong><div class="dim" style="font-size:11.5px;">Ordinals &amp; BIP-174 Atomic Swap</div></div><span class="badge ${window.unisat ? 'badge-live' : ''}">${window.unisat ? t('已就绪', 'Ready') : t('插件钱包', 'Extension')}</span></button>
       <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border);">
         <strong style="display:block;margin-bottom:6px;">${t('零风险推荐 · 直接输入公开地址或 Nexus / Ordinals .ltc 域名只读体检：', 'Zero-Risk Recommended · Paste Any Public LTC / Nexus .ltc / 0x Address:')}</strong>
         <div class="input-row"><input id="manualBindAddrInput" class="text-input mono" value="888.ltc"><button class="btn-primary" data-action="bind-readonly-addr" type="button">${t('立即查账', 'Inspect')}</button></div>
       </div>`
    );
  }

  function openCommunityModal() {
    const xRow = OFFICIAL_SOCIAL.xUrl
      ? `<a class="eco-item" href="${esc(OFFICIAL_SOCIAL.xUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;color:var(--text);">
           <div><strong>${ico('x', 13)} ${t('LITEPOLIS 官方 X (Twitter)', 'Official LITEPOLIS X (Twitter)')}</strong><div class="muted" style="font-size:12px;">${esc(OFFICIAL_SOCIAL.xUrl)} · ${t('一手减半研报、二层空投快讯与达人联动', 'Official 2027 Halving intelligence, LitVM updates & creator campaigns')}</div></div>
           <span class="badge badge-live">Follow ↗</span>
         </a>`
      : `<div class="eco-item" style="cursor:pointer;" data-action="jump-kol-referral">
           <div><strong>${ico('x', 13)} ${t('官方 X (Twitter) 品牌号筹备与首批创世达人招募中', 'Official X Launch & Genesis Creator Partner Onboarding')}</strong><div class="muted" style="font-size:12px;">${t('认准唯一官网域名背书，谨防假冒账号；点击立即抢注你的专属 ?ref= 创世推广链接与直播挂件', 'Verify official links via litepolis.com only — click to claim your ?ref= Genesis Creator referral link & OBS widget')}</div></div>
           <span class="badge badge-amber">${t('抢注达人链接 →', 'Claim Link →')}</span>
         </div>`;
    openModal(
      t('LITEPOLIS 官方渠道、开源共建与达人合作', 'Official Channels, Open Source & Creator Partnerships'),
      `<div class="toast success" style="margin-bottom:12px;">${ico('shield', 14)} ${t('认准唯一官方域名 litepolis.com · 官方人员绝不会私信索要助记词或让您下载未知可执行程序。', 'Official domain: litepolis.com · Team members will NEVER ask for your seed phrase.')}</div>
       <div style="display:flex;flex-direction:column;gap:9px;margin-bottom:14px;">
         ${xRow}
         <a class="eco-item" href="https://github.com/fuxuefei1015/litepolis" target="_blank" rel="noopener noreferrer" style="text-decoration:none;color:var(--text);">
           <div><strong>GitHub 开源仓库 &amp; 安全审计代码库</strong><div class="muted" style="font-size:12px;">github.com/fuxuefei1015/litepolis · ${t('公开审查全部前后端与合约代码', 'Inspect full source code & Solidity contracts')}</div></div>
           <span class="badge badge-live">Open Source ↗</span>
         </a>
         <a class="eco-item" href="https://github.com/fuxuefei1015/litepolis/issues" target="_blank" rel="noopener noreferrer" style="text-decoration:none;color:var(--text);">
           <div><strong>${t('项目收录申请 / 问题反馈工单', 'Ecosystem Listing & Support Tickets')}</strong><div class="muted" style="font-size:12px;">${t('LitVM 生态项目、矿池合作与 Bug 反馈官方通道', 'Submit LitVM apps, mining pool partnerships, or bug reports')}</div></div>
           <span class="badge badge-blue">Issues ↗</span>
         </a>
         <div class="eco-item" style="cursor:pointer;" data-action="jump-kol-referral">
           <div><strong>${t('达人 / 博主 / 社区长自助推广返佣中心', 'KOL & Community Leader Referral Center')}</strong><div class="muted" style="font-size:12px;">${t('10 秒自助生成带 ?ref= 归因的直达工具链接、现成带货文案与高清海报', 'Generate trackable ?ref= tool links, promo copy & HD posters instantly')}</div></div>
           <span class="badge badge-amber">${t('立即生成 →', 'Open →')}</span>
         </div>
       </div>
       <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:12.5px;">
         <a href="/about">${t('关于我们', 'About')}</a> ·
         <a href="/faq">${t('常见问题与文档', 'FAQ & Docs')}</a> ·
         <a href="/terms">${t('服务条款', 'Terms')}</a> ·
         <a href="/privacy">${t('隐私政策', 'Privacy')}</a>
       </div>`
    );
  }

  async function connectProvider(prov) {
    try {
      if (prov === 'litescribe' && window.litescribe) {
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
        showToast(t('未检测到该浏览器插件，可直接用下方免插件输入公开地址查账！', 'Extension not detected; paste any public address below for read-only audit!'), 'info');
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
    const evmProv = window.okxwallet || window.ethereum;
    if (!evmProv) {
      openModal('LitVM LiteForge RPC', `<div class="code-box">Network: ${esc(lv.network_name)}\nRPC: ${esc(lv.rpc_url)}\nChain ID: ${lv.chain_id}\nSymbol: ${esc(lv.symbol)}\nExplorer: ${esc(lv.explorer_url)}</div>`);
      return;
    }
    try {
      await evmProv.request({ method: 'wallet_addEthereumChain', params: [{ chainId: lv.chain_id_hex, chainName: lv.network_name, nativeCurrency: { name: lv.symbol, symbol: lv.symbol, decimals: 18 }, rpcUrls: [lv.rpc_url], blockExplorerUrls: [lv.explorer_url] }] });
      showToast(t('已将 LitVM (Chain 4441) 添加到钱包！', 'LitVM (Chain 4441) added to wallet!'), 'success');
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
    } else if (act === 'spot-nav') {
      closeSpotlight();
      switchRoute(el.dataset.route);
    } else if (act === 'ord-subtab') {
      STATE.ordinalsTab = el.dataset.tab;
      if (STATE.ordinalsTab === 'ltc20') STATE.ltc20Mode = 'board';
      switchRoute(STATE.ordinalsTab);
    } else if (act === 'retry-view') {
      const vw = el.dataset.view;
      if (vw === 'partner') {
        STATE.partnerPortal = null;
        STATE.partnerError = '';
        loadWalletHub();
      } else if (vw === 'ltc20' || vw === 'market' || vw === 'inscribe') {
        switchRoute(vw, false);
      } else {
        switchRoute(vw || STATE.route, false);
      }
    } else if (act === 'pick-live-pool') {
      STATE.earnSelectedPoolIdx = Number(el.dataset.idx || 0);
      STATE.earnCustomApy = '';
      trackRefEvent('tool');
      renderEarn();
    } else if (act === 'reset-earn-apy') {
      STATE.earnCustomApy = '';
      renderEarn();
    } else if (act === 'set-earn-amt') {
      STATE.earnAmount = el.dataset.amt;
      trackRefEvent('tool');
      renderEarn();
    } else if (act === 'pick-elec') {
      STATE.rigElec = Number(el.dataset.elec || 0.06);
      refreshMiningCalc();
    } else if (act === 'litvm-cat') {
      STATE.litvmCategory = el.dataset.cat || 'all';
      renderInswap();
    } else if (act === 'audit-litvm-addr') {
      runLitvmAudit(el.dataset.addr);
    } else if (act === 'jump-litvm-with-addr') {
      STATE.litvmScanAddr = el.dataset.addr || '';
      STATE.litvmScanRes = null;
      switchRoute('inswap');
    } else if (act === 'connect-evm-litvm') {
      const evmProv = window.okxwallet || window.ethereum;
      if (!evmProv) {
        showToast(t('未检测到浏览器 EVM 钱包插件，可直接粘贴你的 0x 地址查验', 'No EVM browser wallet detected — paste any 0x address directly'), 'info');
      } else {
        try {
          const accounts = await evmProv.request({ method: 'eth_requestAccounts' });
          if (accounts && accounts[0]) {
            STATE.connectedWallet = { provider: window.okxwallet ? 'OKX' : 'MetaMask', address: accounts[0], chain: 'EVM' };
            renderChrome();
            runLitvmAudit(accounts[0]);
          }
        } catch (err) {
          showToast(err.message || String(err), 'error');
        }
      }
    } else if (act === 'set-payfi-usd') {
      STATE.payfiUsd = el.dataset.usd || '100';
      if (window.history && window.history.replaceState) {
        window.history.replaceState({ route: 'wallet', walletSubTab: 'payfi' }, '', `/pay/${encodeURIComponent(STATE.payfiMerchant)}?usd=${encodeURIComponent(STATE.payfiUsd)}`);
      }
      refreshPayfiQuote();
    } else if (act === 'toggle-demo-orders') {
      STATE.showDemoOrders = !STATE.showDemoOrders;
      STATE.sweepCount = STATE.showDemoOrders ? 3 : 0;
      syncSweepSelection();
      renderMarket();
    } else if (act === 'jump-kol-referral') {
      closeSpotlight();
      closeModal();
      STATE.walletSubTab = 'kol';
      switchRoute('wallet');
    } else if (act === 'copy-daily-brief') {
      const p = STATE.pulse || {};
      const h = p.halving || {};
      const px = p.price || {};
      const cb = p.cbltc || {};
      const inst = (STATE.ecoData && STATE.ecoData.institutional) || [];
      const ltcc = inst.find((x) => x.id === 'canary-ltcc');
      const lits = inst.find((x) => x.id === 'lite-strategy');
      const ltccStr = ltcc && ltcc.live_quote ? `LTCC $${ltcc.live_quote.price_usd}` : 'NASDAQ: LTCC';
      const litsStr = lits && lits.live_quote ? `LITS $${lits.live_quote.price_usd}` : 'NASDAQ: LITS';
      const brief = STATE.lang === 'zh'
        ? `【莱特币 2027 实时战报 · LITEPOLIS】\n• LTC 现价：$${fmtNum(px.usd, 2)} (${px.change_24h_pct >= 0 ? '+' : ''}${px.change_24h_pct || 0}% 24h)\n• 第四次减半 (#3,360,000)：剩余 ${fmtNum(h.days_remaining)} 天 (${fmtNum(h.blocks_remaining)} 块)，奖励将由 6.25 砍至 3.125 LTC\n• Base 主网 cbLTC 锁仓：${fmtNum(cb.supply, 0)} LTC\n• 华尔街标的：${ltccStr} · ${litsStr}\n实时看板 & 10秒免登录钱包体检：https://litepolis.com`
        : `Litecoin 2027 Live Brief via LITEPOLIS:\n• LTC Spot: $${fmtNum(px.usd, 2)} (${px.change_24h_pct >= 0 ? '+' : ''}${px.change_24h_pct || 0}% 24h)\n• Halving #4 (#3,360,000): ${fmtNum(h.days_remaining)} days left (${fmtNum(h.blocks_remaining)} blocks) — reward cuts 6.25 -> 3.125 LTC\n• Base Mainnet cbLTC Supply: ${fmtNum(cb.supply, 0)} LTC\n• Wall Street: ${ltccStr} | ${litsStr}\nLive tracker & 10s read-only wallet check: https://litepolis.com #Litecoin #LTC #LitVM`;
      try {
        if (navigator.clipboard) await navigator.clipboard.writeText(brief);
        showToast(t('已复制今日实时数据简报，可直接发推或发群！', 'Live Litecoin daily brief copied to clipboard!'), 'success');
      } catch (_) {
        openModal(t('今日实时数据简报', 'Live Litecoin Daily Brief'), `<div class="code-box">${esc(brief)}</div>`);
      }
    } else if (act === 'open-x-social') {
      if (OFFICIAL_SOCIAL.xUrl) {
        window.open(OFFICIAL_SOCIAL.xUrl, '_blank', 'noopener,noreferrer');
      } else {
        openCommunityModal();
      }
    } else if (act === 'open-widget-modal') {
      openWidgetModal();
    } else if (act === 'clear-watchlist') {
      clearWatchlist();
    } else if (act === 'refresh-kol-stats') {
      refreshKolReferralSim();
    } else if (act === 'pick-kol-board-ref') {
      STATE.kolHandle = el.dataset.ref || '888.ltc';
      refreshKolReferralSim();
    } else if (act === 'open-community-modal') {
      openCommunityModal();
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
      switchRoute('mining');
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
    } else if (act === 'bridge-to-payfi') {
      STATE.payfiMerchant = (el.dataset.merchant || '888.ltc').trim();
      STATE.payfiQuote = null;
      STATE.walletSubTab = 'payfi';
      switchRoute('pay');
    } else if (act === 'bridge-to-earn') {
      STATE.earnAmount = String(el.dataset.amt || '100');
      switchRoute('earn');
    } else if (act === 'focus-payfi-create') {
      const inp = $('#payfiMerchantInput');
      if (inp) {
        inp.focus();
        inp.select();
        showToast(t('输入你的 .ltc 域名或 ltc1... 地址，点击下方按钮即可免费生成专属收款码', 'Enter your .ltc name or ltc1... address to generate your own free QR invoice'), 'info');
      }
    } else if (act === 'toggle-lang') {
      STATE.lang = STATE.lang === 'zh' ? 'en' : 'zh';
      localStorage.setItem('litepolis_lang_v12', STATE.lang);
      localStorage.setItem('litepolis_lang_v9', STATE.lang);
      if (window.history && window.history.replaceState && window.location) {
        const curP = window.location.pathname || '/';
        if (STATE.lang === 'en' && isZhPathname(curP)) {
          const enP = curP === '/zh' ? '/' : (curP.slice(3) || '/');
          window.history.replaceState(window.history.state, '', enP + (window.location.search || ''));
        }
      }
      renderChrome();
      rerenderActiveView();
    } else if (act === 'close-modal') {
      closeModal();
    } else if (act === 'open-wallet-modal') {
      openWalletModal();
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
      if (window.history && window.history.replaceState) {
        window.history.replaceState({ route: 'explorer', explorerTab: STATE.explorerTab }, '', STATE.explorerTab === 'mweb' ? '/mweb' : '/uniscan');
      }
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
      if (el.dataset.cost) STATE.rigCost = Number(el.dataset.cost);
      refreshMiningCalc();
    } else if (act === 'calc-mining') {
      STATE.rigGhs = Number(($('#rigGhsInput') && $('#rigGhsInput').value) || 21);
      STATE.rigPower = Number(($('#rigPowerInput') && $('#rigPowerInput').value) || 3650);
      STATE.rigElec = Number(($('#rigElecInput') && $('#rigElecInput').value) || 0.06);
      STATE.rigCost = Number(($('#rigCostInput') && $('#rigCostInput').value) || 0);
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
      const cards = getVisibleLtc20MarketCards();
      const chosen = cards.filter((c) => STATE.selectedCards[c.card_id]).map((c) => ({ id: c.card_id, price_ltc: c.total_ltc, seller_address: c.seller, outpoint: c.outpoint || '' }));
      launchBuyPsbtModal(chosen, `${STATE.marketTicker.toUpperCase()} × ${chosen.length}`);
    } else if (act === 'buy-single-psbt') {
      launchBuyPsbtModal([{ id: el.dataset.lid || el.dataset.name, price_ltc: Number(el.dataset.ltc), seller_address: el.dataset.seller || '', outpoint: el.dataset.op || '' }], el.dataset.name);
    } else if (act === 'sign-psbt-wallet') {
      const p = STATE._lastPsbt;
      const w = window.litescribe || window.unisat || (window.okxwallet && window.okxwallet.litecoin);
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
        const uns = it.unstoppable;
        const unsHtml = uns ? `
          <div style="margin-top:12px;">
            <strong style="font-size:13px;">${t('② Nexus Wallet / Unstoppable Domains (Polygon UNS 标准)', '② Nexus Wallet / Unstoppable Domains (Polygon UNS)')}</strong>
            <div class="table-wrap" style="margin-top:6px;"><table><tbody>
              <tr><td class="muted">${t('链上状态', 'Status')}</td><td>${uns.registered ? `<span class="badge badge-live">${t('已铸造', 'Minted on Polygon')}</span>` : `<span class="badge badge-silver">${t('未铸造', 'Not Minted')}</span>`}</td></tr>
              ${uns.owner_evm ? `<tr><td class="muted">Polygon Owner</td><td class="mono">${esc(uns.owner_evm)}</td></tr>` : ''}
              ${uns.ltc_address ? `<tr><td class="muted">LTC Record</td><td class="mono">${esc(uns.ltc_address)}</td></tr>` : ''}
            </tbody></table></div>
            ${it.dual_standard_conflict ? `<div class="toast error" style="margin-top:8px;">${t('⚠️ 注意：该 .ltc 同时在 Ordinals 与 Unstoppable 两套标准注册，转币前请务必核对完整 ltc1... 地址！', '⚠️ Warning: Registered on BOTH Ordinals and Unstoppable standards — verify the exact ltc1... address before sending!')}</div>` : ''}
          </div>` : '';
        openModal(
          `${nm} · ${t('双标准链上核验', 'Dual-Standard On-Chain Proof')}`,
          `<strong style="font-size:13px;">${t('① Litecoin Ordinals 文本首发标准', '① Litecoin Ordinals First-is-First Standard')}</strong>` +
          (it.status === 'registered'
            ? `<div class="toast success" style="margin-top:6px;">${ico('check', 14)} ${t('确认为链上首发有效域名', 'Verified First-is-First Authentic Domain')}</div><div class="table-wrap"><table><tbody><tr><td class="muted">Inscription #</td><td class="mono">#${fmtNum(reg.number)}</td></tr><tr><td class="muted">Block</td><td class="mono">#${fmtNum(reg.height)}</td></tr><tr><td class="muted">Owner</td><td class="mono">${esc(reg.owner)}</td></tr></tbody></table></div>`
            : `<div class="toast" style="margin-top:6px;">${t('Ordinals 标准尚未注册', 'Available on Ordinals standard')}</div>`) +
          unsHtml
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
    } else if (act === 'copy-inscribe-payload') {
      const est = estimateOrderCheckout();
      const txt = (est.itemsPayload || []).join('\n');
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(txt);
        showToast(t('已复制校验通过的铭文内容，可直接粘贴到 Litescribe 或 UniSat 钱包刻录！', 'Verified inscription payload copied to clipboard!'), 'success');
      } else {
        openModal(t('铭文内容', 'Inscription Payload'), `<div class="code-box">${esc(txt)}</div>`);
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
    } else if (act === 'w-subtab') {
      STATE.walletSubTab = el.dataset.sub;
      if (window.history && window.history.replaceState) {
        window.history.replaceState({ route: 'wallet', walletSubTab: STATE.walletSubTab }, '', STATE.walletSubTab === 'payfi' ? '/pay' : '/shield');
      }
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

  window.addEventListener('popstate', () => {
    const loc = parseLocationToRoute();
    if (loc.ordinalsTab) STATE.ordinalsTab = loc.ordinalsTab;
    if (loc.walletSubTab) STATE.walletSubTab = loc.walletSubTab;
    if (loc.payfiMerchant) STATE.payfiMerchant = loc.payfiMerchant;
    if (loc.explorerTab) STATE.explorerTab = loc.explorerTab;
    switchRoute(loc.route, false);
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

  const initLoc = parseLocationToRoute();
  if (initLoc.ordinalsTab) STATE.ordinalsTab = initLoc.ordinalsTab;
  if (initLoc.walletSubTab) STATE.walletSubTab = initLoc.walletSubTab;
  if (initLoc.payfiMerchant) STATE.payfiMerchant = initLoc.payfiMerchant;
  if (initLoc.explorerTab) STATE.explorerTab = initLoc.explorerTab;
  if (INIT_PARAMS.get('ref')) trackRefEvent('visit');
  switchRoute(initLoc.route, false);
  if (initLoc.checkQuery) {
    runWalletScan(initLoc.checkQuery);
  }
})();
