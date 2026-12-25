(() => {
  'use strict';

  const STATE = {
    lang: 'zh',
    route: 'overview',
    pulse: null,
    // Explorer & Scrypt Mining
    explorerTab: 'inscriptions', // inscriptions | runes | blocks | mining
    explorerPage: 0,
    explorerData: null,
    miningData: null,
    rigGhs: 21.0,
    rigPower: 3650,
    rigElec: 0.06,
    // LTC-20
    ltc20Mode: 'board', // board | detail
    ltc20Filter: 'all',
    ltc20Search: '',
    ltc20Board: null,
    activeTicker: 'lite',
    tokenDetail: null,
    chartRange: '7d',
    // Marketplace
    marketTab: 'ltc20', // ltc20 | domains | collections
    marketView: 'grid', // grid | book
    marketTicker: 'lite',
    marketDetail: null,
    selectedCards: {},
    sweepCount: 3,
    domainCat: 'all',
    marketCollections: null,
    // Inscribe 5-in-1 + Orders
    inscribeTab: 'ltc20', // ltc20 | domain | text | file | permavault
    inscOp: 'mint',
    inscTick: 'mweb',
    inscAmt: '1000',
    inscRepeat: 5,
    preflight: null,
    batchDomainText: '888.ltc\nlite2027.ltc\nchikun99.ltc',
    batchDomainRes: null,
    plainTextVal: 'Arise Chikun · Litecoin Digital Silver 2027',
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
    completedQuests: JSON.parse(localStorage.getItem('litepolis_quests_v8') || '{}'),
    lastCheckinTx: localStorage.getItem('litepolis_checkin_tx') || '',
    // Wallet · LiteID · Partner Ecosystem
    walletSubTab: 'utxo', // utxo | liteid | partner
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

  const I18N = {
    zh: {
      brandSub: '莱特币全生态旗舰伙伴门户',
      navOverview: '总览 · 减半',
      navExplorer: 'UniScan · 算力',
      navLtc20: 'LTC-20',
      navMarket: '交易市场',
      navInscribe: '铭刻 · 档案馆',
      navInswap: '二层 · LitVM',
      navWallet: '钱包 · LiteID · 生态',
      connectBtn: '连接钱包',
      footerDesc: '莱特币全链浏览器 · LTC-20 公立验钞 · BIP-174 免托管原子集市 · Scrypt 联合挖矿 · LitVM 二层闪兑 · LiteID 收款门牌',
      footerSafe: '100% 免托管 · 零私钥接触 · 15 年零宕机数字白银底座',
    },
    en: {
      brandSub: 'Flagship Litecoin Ecosystem Hub',
      navOverview: 'Overview · Halving',
      navExplorer: 'UniScan · Mining',
      navLtc20: 'LTC-20',
      navMarket: 'Marketplace',
      navInscribe: 'Inscribe · Vault',
      navInswap: 'LitVM · InSwap',
      navWallet: 'Wallet · LiteID · API',
      connectBtn: 'Connect Wallet',
      footerDesc: 'UniScan Explorer · LTC-20 Open Consensus · BIP-174 Atomic Market · Scrypt AuxPoW · LitVM L2 · LiteID PayFi',
      footerSafe: '100% Non-Custodial · Zero Key Access · 15+ Years 100% Uptime Digital Silver',
    },
  };

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  function fmtNum(n, digits = 0) {
    if (n === null || n === undefined || Number.isNaN(Number(n))) return '--';
    return Number(n).toLocaleString('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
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
    if (diff < 60) return STATE.lang === 'zh' ? `${diff} 秒前` : `${diff}s ago`;
    if (diff < 3600) return STATE.lang === 'zh' ? `${Math.floor(diff / 60)} 分钟前` : `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return STATE.lang === 'zh' ? `${Math.floor(diff / 3600)} 小时前` : `${Math.floor(diff / 3600)}h ago`;
    return STATE.lang === 'zh' ? `${Math.floor(diff / 86400)} 天前` : `${Math.floor(diff / 86400)}d ago`;
  }

  function showToast(msg, kind = 'info') {
    const el = $('#toastBanner');
    el.textContent = msg;
    el.className = `toast ${kind}`;
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.add('hidden'), 5500);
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

  // Deterministic client-side visual QR-style matrix SVG (100% CSP safe, zero external network calls)
  function buildVisualMatrixSvg(seedStr, size = 104) {
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const cells = 13;
    const step = size / cells;
    let rects = '';
    const isFinder = (r, c) =>
      (r < 3 && c < 3) || (r < 3 && c >= cells - 3) || (r >= cells - 3 && c < 3);
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        h ^= (r * 31 + c * 17) & 255;
        h = Math.imul(h, 16777619);
        const on = isFinder(r, c) || ((h >>> 3) & 1) === 1;
        if (on) {
          const fill = isFinder(r, c) ? '#38bdf8' : '#e2e8f0';
          rects += `<rect x="${(c * step + 1).toFixed(1)}" y="${(r * step + 1).toFixed(1)}" width="${(step - 1.6).toFixed(1)}" height="${(step - 1.6).toFixed(1)}" rx="1.4" fill="${fill}"/>`;
        }
      }
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="background:#050811;padding:6px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);flex-shrink:0;">${rects}</svg>`;
  }

  async function apiGet(path) {
    const r = await fetch(path);
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || `请求失败 (${r.status})`);
    return data;
  }

  async function apiPost(path, bodyObj) {
    const r = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyObj || {}),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || `操作失败 (${r.status})`);
    return data;
  }

  function applyStaticI18n() {
    const dict = I18N[STATE.lang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
    $('#langToggleBtn').textContent = STATE.lang === 'zh' ? 'EN' : '中文';
    updateWalletButton();
    updateChainRibbon();
  }

  function updateChainRibbon() {
    const p = STATE.pulse;
    if (!p) return;
    const zh = STATE.lang === 'zh';
    const chgCls = p.price.change_24h_pct >= 0 ? 'up' : 'down';
    const chgSign = p.price.change_24h_pct >= 0 ? '+' : '';
    $('#chainRibbon').innerHTML = `
      <span class="ribbon-item"><i class="live-dot"></i> ${zh ? '主网高度' : 'Mainnet'} <strong class="mono">#${fmtNum(p.halving.current_height)}</strong></span>
      <span class="ribbon-item">LTC <strong class="mono">$${fmtNum(p.price.usd, 2)}</strong> <span class="${chgCls} mono">${chgSign}${p.price.change_24h_pct}%</span></span>
      <span class="ribbon-item">${zh ? '全网铭文' : 'Inscriptions'} <strong class="mono">${fmtNum(p.ord_status.total_inscriptions)}</strong></span>
      <span class="ribbon-item">${zh ? '符文' : 'Runes'} <strong class="mono">${fmtNum(p.ord_status.total_runes)}</strong></span>
      <span class="ribbon-item">${zh ? 'Scrypt 算力' : 'Hashrate'} <strong class="mono">${p.network.hashrate_phs} PH/s</strong></span>
      <span class="ribbon-item">${zh ? '费率' : 'Fee'} <strong class="mono">${p.network.fastest_fee_lit_vb} lit/vB (~$${p.network.typical_tx_usd})</strong></span>
      <span class="ribbon-item">LitVM L2 <strong class="mono">#${fmtNum(p.litvm.block_number)}</strong></span>
      <span class="ribbon-item">Base cbLTC <strong class="mono">${fmtNum(p.cbltc.supply, 0)}</strong></span>
      <span class="ribbon-item">${zh ? '2027 减半' : 'Halving'} <strong class="mono">${fmtNum(p.halving.days_remaining)} ${zh ? '天' : 'd'}</strong></span>
    `;
  }

  function updateWalletButton() {
    const btn = $('#connectWalletBtn');
    if (STATE.connectedWallet) {
      btn.textContent = `🟢 ${shortAddr(STATE.connectedWallet.address, 6, 4)}`;
    } else {
      btn.textContent = I18N[STATE.lang].connectBtn;
    }
  }

  // Mempool.space-style Live 3D Block Conveyor Belt
  function buildBlockConveyorHtml(blocks, mempoolTxs, feeRate, hashratePhs) {
    const zh = STATE.lang === 'zh';
    const cubes = (blocks || [])
      .slice(0, 6)
      .map(
        (b) => `
        <div class="cube-3d" data-action="inspect-block" data-height="${b.height}" title="点击透视该区块内全部交易">
          <div class="cube-height">#${fmtNum(b.height)}</div>
          <div class="cube-mid">${fmtNum(b.tx_count)} ${zh ? '笔交易' : 'txs'} · ${(Number(b.size || 0) / 1024).toFixed(0)} KB</div>
          <div class="cube-foot"><span>~${feeRate} lit/vB</span><span>${timeAgo(b.timestamp)}</span></div>
        </div>`
      )
      .join('');

    return `
      <div class="block-conveyor-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="badge badge-live"><span class="live-dot"></span>${zh ? '莱特币主网 3D 实时出块传送带' : 'Live Mainnet 3D Block Conveyor'}</span>
            <span class="dim" style="font-size:11.5px;">${zh ? '每 2.5 分钟出块 · 点击任意 3D 区块立方体直接站内透视' : '2.5m Block Target · Click any 3D block to inspect'}</span>
          </div>
          <span class="mono muted" style="font-size:11.5px;">Scrypt AuxPoW: <strong>${hashratePhs} PH/s</strong> (LTC + DOGE + 6 矿币联挖)</span>
        </div>
        <div class="conveyor-track">
          <div class="cube-3d pending" data-action="nav-exp-blocks" title="查看内存池实时广播交易">
            <div class="cube-height" style="color:#fcd34d;">⏳ ${zh ? '待打包块' : 'Next Block'}</div>
            <div class="cube-mid">${fmtNum(mempoolTxs)} ${zh ? '笔排队中' : 'pending txs'}</div>
            <div class="cube-foot" style="color:#fde68a;"><span>${feeRate} lit/vB</span><span>~2.5 min</span></div>
          </div>
          <div class="conveyor-divider"><span>⛏️</span><span>出块线</span></div>
          ${cubes}
        </div>
      </div>`;
  }

  function switchRoute(route) {
    STATE.route = route;
    document.querySelectorAll('.nav-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.route === route);
    });
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('hidden', sec.id !== `view-${route}`);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (route === 'overview') loadOverview();
    if (route === 'explorer') loadExplorer();
    if (route === 'ltc20') loadLtc20();
    if (route === 'market') loadMarket();
    if (route === 'inscribe') loadInscribe();
    if (route === 'inswap') loadInswap();
    if (route === 'wallet') loadWalletHub();
  }

  function handleUniversalSearch(rawQuery) {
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
  // 1. 总览 · 2027 减半
  // =========================================================================
  async function loadOverview() {
    const root = $('#view-overview');
    if (!STATE.pulse) {
      root.innerHTML = `<div class="loading-box">正在连接莱特币主网、2,685 万铭文库、Scrypt 算力网与 LitVM 二层节点...</div>`;
    }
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
      root.innerHTML = `<div class="card">加载首页失败：${esc(err.message)}</div>`;
    }
  }

  function renderOverview() {
    const d = STATE.pulse;
    if (!d) return;
    const zh = STATE.lang === 'zh';
    const h = d.halving;
    const p = d.price;
    const net = d.network;
    const lv = d.litvm;
    const cb = d.cbltc;
    const ord = d.ord_status;
    const chgCls = p.change_24h_pct >= 0 ? 'up' : 'down';
    const chgSign = p.change_24h_pct >= 0 ? '+' : '';
    const etaDate = new Date(h.estimated_timestamp * 1000).toISOString().slice(0, 10);

    const topTokens = ((STATE.ltc20Board && STATE.ltc20Board.tokens) || []).slice(0, 6);
    const tokenRows = topTokens
      .map((t) => {
        const cCls = t.change_24h_pct >= 0 ? 'up' : 'down';
        const cSign = t.change_24h_pct >= 0 ? '+' : '';
        return `
          <tr class="clickable-row" data-action="open-token" data-ticker="${esc(t.ticker)}">
            <td>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="token-avatar" style="width:26px;height:26px;font-size:11px;background:${esc(t.color)};">${esc(t.avatar)}</span>
                <strong>${esc(t.display)}</strong>
                ${t.is_minting ? `<span class="badge badge-amber">${zh ? '可抢打' : 'Minting'}</span>` : ''}
              </div>
            </td>
            <td class="mono">${fmtNum(t.floor_lits)} lits<div class="dim" style="font-size:11px;">$${t.unit_usd}</div></td>
            <td class="${cCls} num" style="font-weight:700;">${cSign}${t.change_24h_pct}%</td>
            <td class="num"><span class="mini-bar ${t.is_minting ? 'minting' : ''}"><span style="width:${t.minted_pct}%;"></span></span>${t.minted_pct}%</td>
            <td class="num">${fmtNum(t.holders)}</td>
          </tr>`;
      })
      .join('');

    const recentInsc = ((STATE.explorerData && STATE.explorerData.inscriptions && STATE.explorerData.inscriptions.items) || []).slice(0, 4);
    const inscMiniCards = recentInsc
      .map(
        (it) => `
        <div class="insc-card" data-action="inspect-insc" data-id="${esc(it.id)}">
          <div class="insc-stage" style="height:108px;">
            <span class="badge badge-blue" style="position:absolute;top:6px;right:6px;font-size:9.5px;padding:1px 6px;background:rgba(15,23,42,0.9);">${esc(it.kind_badge)}</span>
            ${
              it.is_image
                ? `<img src="${esc(it.media_url)}" alt="inscription" loading="lazy">`
                : `<pre style="padding-top:14px;">${esc(it.text_preview || `[链上数据分片]\n${fmtBytes(it.content_length)}`)}</pre>`
            }
          </div>
          <div class="insc-meta">
            <strong class="mono" style="font-size:11.5px;">#${fmtNum(it.number)}</strong>
            <div class="dim mono" style="font-size:10.5px;">#${fmtNum(it.height)} · ${fmtBytes(it.content_length)}</div>
          </div>
        </div>`
      )
      .join('');

    const catalystsHtml = (d.catalysts || [])
      .map(
        (c) => `
        <div class="kpi-card">
          <div class="kpi-head">
            <strong style="color:var(--text);font-size:13px;">${esc(zh ? c.name : c.name_en)}</strong>
            <span class="badge badge-blue">${esc(zh ? c.metric : c.metric_en)}</span>
          </div>
          <div class="muted" style="font-size:12px;margin-top:4px;">${esc(zh ? c.detail_zh : c.detail_en)}</div>
        </div>`
      )
      .join('');

    $('#view-overview').innerHTML = `
      ${buildBlockConveyorHtml(net.latest_blocks, net.mempool_txs, net.fastest_fee_lit_vb, net.hashrate_phs)}

      <div class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-kicker">
              <span class="badge badge-silver">🥈 DIGITAL SILVER · 15 年 100% 零宕机</span>
              <span class="badge badge-amber">${zh ? '2027 第四次减半倒计时' : '2027 4th Halving Countdown'}</span>
              <span class="badge badge-blue">LitVM L2 · MWEB · LTC-20 · LiteID</span>
            </div>
            <h1 class="hero-title silver-title">${zh ? 'LITEPOLIS · 莱特币全生态超级伙伴门户' : 'LITEPOLIS · Flagship Litecoin Ecosystem Super-Hub'}</h1>
            <div class="muted" style="font-size:13px;max-width:740px;">
              ${
                zh
                  ? '集齐 <strong>UniScan 2,685 万铭文与 Scrypt 联合挖矿总台</strong>、<strong>LTC-20 公立三规账本</strong>、<strong>真实 BIP-174 免托管原子交易市场</strong>、<strong>5合1防踩坑铭刻与永久档案馆</strong>、<strong>LitVM 二层秒换池</strong> 以及 <strong>LiteID (.ltc) 全球收款门牌</strong>。'
                  : 'Unifying UniScan 26.8M+ Inscriptions & Scrypt AuxPoW Mining, Open-Consensus LTC-20, BIP-174 Non-Custodial Atomic Marketplace, 5-in-1 Inscriber, LitVM L2 InSwap, and LiteID (.ltc) PayFi.'
              }
            </div>
          </div>
          <div style="text-align:right;">
            <div class="dim" style="font-size:11.5px;margin-bottom:2px;">${zh ? '距 #3,360,000 减半（6.25 → 3.125 LTC）' : 'Countdown to Block #3,360,000'}</div>
            <div class="countdown-big" style="justify-content:flex-end;">
              <span class="countdown-num num">${fmtNum(h.days_remaining)}</span>
              <span class="countdown-unit">${zh ? '天' : 'Days'}</span>
              <span class="countdown-num num">${h.hours_remaining}</span>
              <span class="countdown-unit">${zh ? '小时' : 'Hrs'}</span>
            </div>
            <div class="muted mono" style="font-size:11.5px;">${zh ? '预计' : 'Est.'} ${etaDate} · ${zh ? '剩余' : 'Left'} ${fmtNum(h.blocks_remaining)} ${zh ? '区块' : 'blks'}</div>
          </div>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${h.progress_pct}%;"></div></div>
        <div class="hero-meta-row mono">
          <span>${zh ? '当前主网高度' : 'Current Height'}: #${fmtNum(h.current_height)}</span>
          <span>${zh ? '减半周期进度' : 'Halving Cycle'}: ${h.progress_pct}%</span>
          <span>${zh ? '每日新产减半: 3,600 → 1,800 LTC/天' : 'Daily Issuance Cut: 3,600 → 1,800 LTC'}</span>
        </div>
      </div>

      <div class="grid-5">
        <div class="kpi-card">
          <div class="kpi-head"><span>${zh ? 'LTC 实时价格' : 'LTC Spot'}</span><span class="badge badge-live">${esc(p.source)}</span></div>
          <div class="kpi-val num">$${fmtNum(p.usd, 2)} <span class="${chgCls}" style="font-size:12.5px;">${chgSign}${p.change_24h_pct}%</span></div>
          <div class="kpi-sub">${zh ? '市值' : 'MCap'} ${fmtUsdCompact(p.market_cap_usd)} · 24h ${fmtUsdCompact(p.volume_24h_usd)}</div>
        </div>

        <div class="kpi-card" style="cursor:pointer;" data-action="nav" data-route="explorer">
          <div class="kpi-head"><span>${zh ? '全网铭文 & 符文' : 'Ordinals & Runes'}</span><span class="badge badge-live">UniScan</span></div>
          <div class="kpi-val num">${fmtNum(ord.total_inscriptions)}</div>
          <div class="kpi-sub">${zh ? `符文 ${fmtNum(ord.total_runes)} 个 · 看实时瀑布墙 →` : `${fmtNum(ord.total_runes)} Runes · Open Waterfall →`}</div>
        </div>

        <div class="kpi-card" style="cursor:pointer;" data-action="nav" data-route="inswap">
          <div class="kpi-head"><span>LitVM L2 (Chain 4441)</span><span class="badge badge-live">Zeeve RPC</span></div>
          <div class="kpi-val mono">#${fmtNum(lv.block_number)}</div>
          <div class="kpi-sub">${zh ? '二层秒换池 + 真实链上打卡 →' : 'InSwap AMM & On-Chain Check-in →'}</div>
        </div>

        <div class="kpi-card" style="cursor:pointer;" data-action="nav-mining">
          <div class="kpi-head"><span>${zh ? 'Scrypt 联合挖矿' : 'Scrypt AuxPoW'}</span><span class="badge badge-amber">LTC+DOGE</span></div>
          <div class="kpi-val num">${net.hashrate_phs} <span style="font-size:13px;color:var(--text-muted);">PH/s</span></div>
          <div class="kpi-sub">${zh ? '一挖七币矿机收益与减半测算 →' : 'Merged-Mining Profit Calculator →'}</div>
        </div>

        <div class="kpi-card" style="cursor:pointer;" data-action="nav-liteid">
          <div class="kpi-head"><span>LiteID &amp; MWEB</span><span class="badge badge-silver">54万+ LTC</span></div>
          <div class="kpi-val" style="font-size:18px;">.ltc 全球收款</div>
          <div class="kpi-sub">${zh ? '生成你的永久 .ltc 收款名片 →' : 'Create .ltc Web3 Pay Card →'}</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="section-head">
            <h2 class="section-title">🪙 ${zh ? 'LTC-20 热门铭文排行榜' : 'Top LTC-20 Tokens'}</h2>
            <div style="display:flex;gap:6px;">
              <button class="btn-primary btn-sm" data-action="nav" data-route="market" type="button">${zh ? '去原子集市扫货 →' : 'Marketplace →'}</button>
              <button class="btn-ghost btn-sm" data-action="nav" data-route="ltc20" type="button">${zh ? '全部 10 币种' : 'View All'}</button>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>${zh ? '代币' : 'Token'}</th><th>${zh ? '地板单价' : 'Floor'}</th><th>24h</th><th>${zh ? '进度' : 'Minted'}</th><th>${zh ? '持有人' : 'Holders'}</th></tr></thead>
              <tbody>${tokenRows}</tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="section-head">
            <h2 class="section-title">🔥 ${zh ? '主网刚刚刻出的真实铭文' : 'Live Mainnet Inscriptions'}</h2>
            <button class="btn-secondary btn-sm" data-action="nav" data-route="explorer" type="button">${zh ? '打开完整瀑布墙 →' : 'Full Feed →'}</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px;">
            ${inscMiniCards}
          </div>
          <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:11px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <strong>🛡️ ${zh ? '老玩家钱包防误烧 + 废铭文提回真 LTC' : 'UTXO Anti-Burn & Dust LTC Reclaim'}</strong>
              <div class="muted" style="font-size:12px;">${zh ? '直连主网识别每笔 UTXO，生成真实 BIP-174 免托管签名包' : 'Live mainnet UTXO classification & real BIP-174 PSBT builder'}</div>
            </div>
            <button class="btn-amber btn-sm" data-action="nav" data-route="wallet" type="button">${zh ? '立即体检钱包 →' : 'Scan Wallet →'}</button>
          </div>
        </div>
      </div>

      <div class="section-head"><h2 class="section-title">🏛️ ${zh ? '莱特币机构合规、ETF 与全球支付基本面' : 'Institutional, ETF & Global Payment Pillars'}</h2></div>
      <div class="grid-4">${catalystsHtml}</div>
    `;
  }

  // =========================================================================
  // 2. UniScan · 算力（2685万铭文流 · 符文 · 区块内存池 · Scrypt 一挖七币联合挖矿）
  // =========================================================================
  async function loadExplorer() {
    const root = $('#view-explorer');
    if (!STATE.explorerData) {
      root.innerHTML = `<div class="loading-box">正在同步莱特币主网铭文瀑布流、689 符文榜与 Scrypt 联合挖矿算力...</div>`;
    }
    try {
      const tasks = [apiGet(`/v1/live/explorer?page=${STATE.explorerPage}`)];
      if (STATE.explorerTab === 'mining' || !STATE.miningData) {
        tasks.push(apiGet(`/v1/live/mining?ghs=${STATE.rigGhs}&power_w=${STATE.rigPower}&elec=${STATE.rigElec}`));
      }
      const [exp, minData] = await Promise.all(tasks);
      STATE.explorerData = exp;
      if (minData) STATE.miningData = minData;
      renderExplorer();
    } catch (err) {
      root.innerHTML = `<div class="card">加载 UniScan 失败：${esc(err.message)}</div>`;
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
              <span class="badge ${it.kind_badge === 'LTC-20' ? 'badge-amber' : it.kind_badge === '.ltc 域名' ? 'badge-live' : 'badge-blue'}" style="position:absolute;top:7px;right:7px;background:rgba(15,23,42,0.9);">${esc(it.kind_badge)}</span>
              ${
                it.is_image
                  ? `<img src="${esc(it.media_url)}" alt="inscription #${it.number}" loading="lazy">`
                  : `<pre style="padding-top:16px;">${esc(it.text_preview || `[${it.content_type}]\n大小: ${fmtBytes(it.content_length)}\n点击查看完整链上档案`)}</pre>`
              }
            </div>
            <div class="insc-meta">
              <strong class="mono">#${fmtNum(it.number)}</strong>
              <div class="muted mono" style="font-size:11px;">区块 #${fmtNum(it.height)} · ${fmtBytes(it.content_length)}</div>
              <div class="dim mono" style="font-size:11px;">持有人: ${shortAddr(it.address, 7, 5)}</div>
            </div>
          </div>`
        )
        .join('');
      bodyHtml = `
        <div class="section-head">
          <div><strong>🔥 全网最新铭文实时瀑布墙</strong><span class="muted" style="margin-left:8px;font-size:12px;">第 ${STATE.explorerPage + 1} 页 · 点卡片查链上原文与持有人</span></div>
          <div style="display:flex;gap:8px;">
            <button class="btn-secondary btn-sm" data-action="exp-page" data-delta="-1" ${STATE.explorerPage <= 0 ? 'disabled' : ''} type="button">← 上一页</button>
            <button class="btn-secondary btn-sm" data-action="exp-page" data-delta="1" type="button">下一页 →</button>
          </div>
        </div>
        <div class="insc-waterfall">${cards}</div>`;
    } else if (STATE.explorerTab === 'runes') {
      const runeRows = (d.runes.entries || [])
        .map(
          (r) => `
          <tr>
            <td class="mono">#${fmtNum(r.number)}</td>
            <td><div style="display:flex;align-items:center;gap:8px;"><span class="token-avatar" style="width:26px;height:26px;font-size:12px;background:#7c3aed;">${esc(r.symbol)}</span><strong class="mono">${esc(r.spaced_rune)}</strong></div></td>
            <td class="mono"><button class="btn-ghost btn-sm" data-action="inspect-block" data-height="${r.block}" type="button">#${fmtNum(r.block)}</button></td>
            <td class="num">${fmtNum(r.mints)}</td>
            <td class="mono muted">${fmtNum(r.premine)}</td>
            <td class="num">${r.divisibility}</td>
            <td>${r.etching ? `<button class="btn-ghost btn-sm mono" data-action="inspect-tx" data-txid="${esc(r.etching)}" type="button">${shortAddr(r.etching, 6, 6)} 🔍</button>` : '--'}</td>
          </tr>`
        )
        .join('');
      bodyHtml = `
        <div class="section-head"><strong>ᚱ 莱特币主网真实符文总榜（共 ${fmtNum(ord.total_runes)} 个）</strong><span class="badge badge-live">实时主网索引</span></div>
        <div class="table-wrap"><table><thead><tr><th>编号</th><th>符文名</th><th>刻蚀区块</th><th>铸造次数</th><th>预挖量</th><th>精度</th><th>刻蚀交易</th></tr></thead><tbody>${runeRows}</tbody></table></div>`;
    } else if (STATE.explorerTab === 'blocks') {
      const blkRows = (chain.latest_blocks || [])
        .map(
          (b) => `
          <tr class="clickable-row" data-action="inspect-block" data-height="${b.height}">
            <td class="mono" style="color:var(--accent-light);font-weight:700;">#${fmtNum(b.height)}</td>
            <td class="mono muted">${shortAddr(b.id, 8, 8)}</td>
            <td>${timeAgo(b.timestamp)}</td>
            <td class="num">${fmtNum(b.tx_count)} 笔</td>
            <td class="num">${(Number(b.size || 0) / 1024).toFixed(1)} KB</td>
          </tr>`
        )
        .join('');
      const memRows = (d.mempool_recent || [])
        .map(
          (t) => `
          <tr class="clickable-row" data-action="inspect-tx" data-txid="${esc(t.txid)}">
            <td class="mono" style="color:var(--accent-light);">${shortAddr(t.txid, 10, 8)}</td>
            <td class="num">${fmtNum(t.value_ltc, 4)} LTC</td>
            <td class="num muted">${t.feerate} lit/vB</td>
            <td class="num dim">${t.vsize} vB</td>
          </tr>`
        )
        .join('');
      bodyHtml = `
        <div class="grid-2" style="margin-bottom:0;">
          <div><div class="section-head"><strong>🧱 最新确认区块（点击透视）</strong></div><div class="table-wrap"><table><thead><tr><th>高度</th><th>哈希</th><th>时间</th><th>交易</th><th>体积</th></tr></thead><tbody>${blkRows}</tbody></table></div></div>
          <div><div class="section-head"><strong>⚡ 内存池实时广播（点击透视输入输出）</strong></div><div class="table-wrap"><table><thead><tr><th>TXID</th><th>金额</th><th>费率</th><th>体积</th></tr></thead><tbody>${memRows}</tbody></table></div></div>
        </div>`;
    } else {
      const m = STATE.miningData;
      if (m) {
        const dy = m.daily;
        bodyHtml = `
          <div class="section-head">
            <div>
              <h2 class="section-title">⛏️ Scrypt 联合挖矿「一挖七币」收益与 2027 减半压力沙盘</h2>
              <div class="muted" style="font-size:12px;">莱特币是整个 Scrypt PoW 算力生态的母链（当前全网 ${m.network_hashrate_phs} PH/s），一份电费同时产出 LTC + DOGE + BELLS + PEP 等 7+ 币种！</div>
            </div>
            <span class="badge badge-amber">难度调整进度: ${m.difficulty.progressPercent || 0}% (${m.difficulty.difficultyChange >= 0 ? '+' : ''}${m.difficulty.difficultyChange || 0}%)</span>
          </div>

          <div class="pill-row" style="margin-top:0;margin-bottom:12px;">
            <span class="dim" style="font-size:12px;align-self:center;">选择主流矿机预设：</span>
            ${m.presets
              .map(
                (pr) => `
                <button class="pill-btn ${Number(STATE.rigGhs) === pr.ghs ? 'active' : ''}"
                        data-action="pick-rig" data-ghs="${pr.ghs}" data-pw="${pr.power_w}" type="button">
                  ${esc(pr.name)}
                </button>`
              )
              .join('')}
          </div>

          <div class="grid-3" style="margin-bottom:14px;">
            <div><label class="muted" style="font-size:12px;">你的算力 (GH/s)</label><input id="rigGhsInput" class="text-input num" style="margin-top:4px;" value="${STATE.rigGhs}"></div>
            <div><label class="muted" style="font-size:12px;">功耗 (瓦 W)</label><input id="rigPowerInput" class="text-input num" style="margin-top:4px;" value="${STATE.rigPower}"></div>
            <div><label class="muted" style="font-size:12px;">电价 ($/度 kWh)</label><div style="display:flex;gap:6px;margin-top:4px;"><input id="rigElecInput" class="text-input num" value="${STATE.rigElec}"><button class="btn-primary" data-action="calc-mining" type="button">重新测算</button></div></div>
          </div>

          <div class="grid-4">
            <div class="kpi-card">
              <div class="kpi-head"><span>日产 LTC + DOGE</span></div>
              <div class="kpi-val num" style="font-size:17px;">${dy.ltc_coins} LTC + ${fmtNum(dy.doge_coins, 1)} DOGE</div>
              <div class="kpi-sub">LTC $${dy.ltc_usd} + DOGE $${dy.doge_usd} + 副币 $${dy.aux_tail_usd}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-head"><span>每日毛收益 / 电费</span></div>
              <div class="kpi-val num" style="font-size:18px;">$${fmtNum(dy.gross_usd, 2)} <span class="muted" style="font-size:12px;">(-$${fmtNum(dy.elec_cost_usd, 2)})</span></div>
              <div class="kpi-sub">DOGE 价格 $${m.doge_usd} · LTC $${m.ltc_usd}</div>
            </div>
            <div class="kpi-card" style="border-color:rgba(16,185,129,0.4);">
              <div class="kpi-head"><span class="up">当前每日净赚 / 月净利</span></div>
              <div class="kpi-val num ${dy.net_profit_usd >= 0 ? 'up' : 'down'}">$${fmtNum(dy.net_profit_usd, 2)} / 天</div>
              <div class="kpi-sub">折合每月净利 ≈ <strong>$${fmtNum(dy.monthly_net_usd, 0)}</strong></div>
            </div>
            <div class="kpi-card" style="border-color:rgba(245,158,11,0.4);">
              <div class="kpi-head"><span style="color:#fcd34d;">2027 减半后日净利测算</span></div>
              <div class="kpi-val num ${dy.post_2027_halving_net_usd >= 0 ? 'up' : 'down'}">$${fmtNum(dy.post_2027_halving_net_usd, 2)} / 天</div>
              <div class="kpi-sub">因 DOGE 占比高且不减半，矿工抗冲击极强！</div>
            </div>
          </div>

          <div class="grid-2" style="margin-bottom:0;">
            <div style="background:var(--bg-elevated);padding:14px;border-radius:12px;border:1px solid var(--border);">
              <strong>🔗 Scrypt 联合挖矿币种构成</strong>
              ${m.merged_coins.map((c) => `<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid rgba(148,163,184,0.08);font-size:12px;"><strong>${esc(c.symbol)} · ${esc(c.role)}</strong><span class="muted">${esc(c.share_note)}</span></div>`).join('')}
            </div>
            <div style="background:var(--bg-elevated);padding:14px;border-radius:12px;border:1px solid var(--border);">
              <strong>🛡️ MWEB 隐私层与官方支付基建状态</strong>
              <div style="padding:7px 0;border-bottom:1px solid rgba(148,163,184,0.08);font-size:12px;">隐私池当前锁仓：<strong class="up">${esc(m.mweb_and_payments.shielded_ltc)}</strong></div>
              <div style="padding:7px 0;border-bottom:1px solid rgba(148,163,184,0.08);font-size:12px;">核心节点版本：<strong>${esc(m.mweb_and_payments.core_release)}</strong></div>
              <div style="padding:7px 0;border-bottom:1px solid rgba(148,163,184,0.08);font-size:12px;">基金会旗舰钱包：<strong>${esc(m.mweb_and_payments.official_wallet)}</strong></div>
              <div style="padding:7px 0;font-size:12px;">全球消费地位：<strong>${esc(m.mweb_and_payments.global_pay_rank)}</strong></div>
            </div>
          </div>`;
      }
    }

    $('#view-explorer').innerHTML = `
      ${buildBlockConveyorHtml(chain.latest_blocks, chain.mempool.count, (chain.fees && chain.fees.fastestFee) || 1, chain.hashrate_phs)}

      <div class="card" style="margin-bottom:16px;">
        <form id="uniscanSearchForm" class="input-row">
          <input id="uniscanInput" class="text-input mono" type="text"
                 placeholder="站内全能透视：输入任意区块高度 (如 3235615)、64位 TXID、铭文ID (...i0)、888.ltc 或 ltc1... 地址">
          <button class="btn-primary" type="submit">立即透视</button>
        </form>
        <div class="pill-row">
          <button class="pill-btn" data-action="inspect-block" data-height="${chain.height}" type="button">透视最新区块 #${fmtNum(chain.height)}</button>
          <button class="pill-btn" data-action="inspect-insc" data-id="f5a5e941684dc3a37d55b481a2e8be6e4c73cbfa94437f675742b55567e35b89i0" type="button">透视 888.ltc 创世铭文 (#536,731)</button>
          <button class="pill-btn" data-action="inspect-tx" data-txid="50cca5224523bde48634a3bce8e83a2b28d1df19c4c3c0717321aa2589757693" type="button">透视真实主网交易</button>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
        <div class="subtabs">
          <button class="subtab ${STATE.explorerTab === 'inscriptions' ? 'active' : ''}" data-action="exp-tab" data-tab="inscriptions" type="button">🔥 2,685万铭文瀑布墙</button>
          <button class="subtab ${STATE.explorerTab === 'runes' ? 'active' : ''}" data-action="exp-tab" data-tab="runes" type="button">ᚱ 莱特符文榜 (${fmtNum(ord.total_runes)})</button>
          <button class="subtab ${STATE.explorerTab === 'blocks' ? 'active' : ''}" data-action="exp-tab" data-tab="blocks" type="button">🧱 区块与内存池</button>
          <button class="subtab ${STATE.explorerTab === 'mining' ? 'active' : ''}" data-action="exp-tab" data-tab="mining" type="button">⛏️ Scrypt 联合挖矿 &amp; MWEB</button>
        </div>
        <button class="btn-ghost btn-sm" data-action="exp-refresh" type="button">↻ 同步最新链上状态</button>
      </div>

      <div class="card">${bodyHtml}</div>
    `;

    $('#uniscanSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      handleUniversalSearch($('#uniscanInput').value);
    });
  }

  // Modal Inspectors
  async function inspectInscriptionModal(inscId) {
    openModal('正在读取链上铭文档案...', `<div class="loading-box">正在从主网 Ordinals 节点拉取铭文原文...</div>`);
    try {
      const it = await apiGet(`/v1/live/inscription?id=${encodeURIComponent(inscId)}`);
      openModal(
        `铭文档案 #${fmtNum(it.number)} · ${it.kind_badge}`,
        `<div style="margin-bottom:12px;">
          ${
            it.is_image
              ? `<div style="background:#04070e;padding:16px;border-radius:10px;text-align:center;"><img src="${esc(it.media_url)}" style="max-width:100%;max-height:240px;image-rendering:pixelated;" alt="inscription"></div>`
              : `<div class="code-box">${esc(it.full_text || it.text_preview || `[二进制数据 · ${it.content_type}]`)}</div>`
          }
        </div>
        <div class="table-wrap"><table><tbody>
          <tr><td class="muted">铭文编号</td><td class="mono"><strong>#${fmtNum(it.number)}</strong></td></tr>
          <tr><td class="muted">铭文 ID</td><td class="mono" style="word-break:break-all;">${esc(it.id)}</td></tr>
          <tr><td class="muted">当前持有人</td><td class="mono">${esc(it.address || '--')} ${it.address ? `<button class="btn-secondary btn-sm" data-action="scan-addr" data-addr="${esc(it.address)}" type="button">体检该钱包 →</button>` : ''}</td></tr>
          <tr><td class="muted">刻录区块</td><td class="mono"><button class="btn-ghost btn-sm" data-action="inspect-block" data-height="${it.height}" type="button">#${fmtNum(it.height)}</button></td></tr>
          <tr><td class="muted">类型 / 大小</td><td class="mono">${esc(it.content_type)} · ${fmtBytes(it.content_length)}</td></tr>
          <tr><td class="muted">内含垫底聪</td><td class="mono">${fmtNum(it.value_lits || 10000)} lits</td></tr>
        </tbody></table></div>`
      );
    } catch (err) {
      openModal('铭文查询失败', `<div class="toast error">${esc(err.message)}</div>`);
    }
  }

  async function inspectBlockModal(q) {
    openModal(`正在透视主网区块 #${q}...`, `<div class="loading-box">正在拉取区块头与块内真实交易...</div>`);
    try {
      const b = await apiGet(`/v1/live/block?q=${encodeURIComponent(q)}`);
      const txRows = (b.transactions || [])
        .map(
          (t) => `
          <tr class="clickable-row" data-action="inspect-tx" data-txid="${esc(t.txid)}">
            <td class="mono" style="color:var(--accent-light);">${shortAddr(t.txid, 10, 8)} ${t.is_coinbase ? '<span class="badge badge-amber">矿工奖励</span>' : ''}</td>
            <td class="num">${t.vin_count} 入 / ${t.vout_count} 出</td>
            <td class="num">${fmtNum(t.total_out_ltc, 4)} LTC</td>
            <td class="num muted">${fmtNum(t.fee_lits)} lits</td>
          </tr>`
        )
        .join('');
      openModal(
        `莱特币主网区块 #${fmtNum(b.height)}`,
        `<div class="table-wrap" style="margin-bottom:12px;"><table><tbody>
          <tr><td class="muted">区块哈希</td><td class="mono" style="word-break:break-all;">${esc(b.id)}</td></tr>
          <tr><td class="muted">时间</td><td>${new Date(b.timestamp * 1000).toLocaleString()} (${timeAgo(b.timestamp)})</td></tr>
          <tr><td class="muted">交易数 / 体积</td><td class="num"><strong>${fmtNum(b.tx_count)} 笔</strong> · ${(Number(b.size || 0) / 1024).toFixed(1)} KB</td></tr>
        </tbody></table></div>
        <strong style="display:block;margin-bottom:6px;">块内真实交易（点击继续透视输入输出）：</strong>
        <div class="table-wrap"><table><thead><tr><th>TXID</th><th>结构</th><th>金额</th><th>矿工费</th></tr></thead><tbody>${txRows}</tbody></table></div>`
      );
    } catch (err) {
      openModal('区块查询失败', `<div class="toast error">${esc(err.message)}</div>`);
    }
  }

  async function inspectTxModal(txid) {
    openModal('正在透视主网交易...', `<div class="loading-box">正在解析交易输入与收款输出...</div>`);
    try {
      const t = await apiGet(`/v1/live/tx?txid=${encodeURIComponent(txid)}`);
      const insHtml = (t.inputs || [])
        .map(
          (i) => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(148,163,184,0.08);font-size:11.5px;">
            <span class="mono">${i.is_coinbase ? `<span class="badge badge-amber">${esc(i.address)}</span>` : `<button class="btn-ghost btn-sm mono" data-action="scan-addr" data-addr="${esc(i.address)}" type="button">${shortAddr(i.address, 9, 5)}</button>`}</span>
            <span class="mono">${i.is_coinbase ? '--' : `${fmtNum(i.value_ltc, 5)} LTC`}</span>
          </div>`
        )
        .join('');
      const outsHtml = (t.outputs || [])
        .map(
          (o) => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(148,163,184,0.08);font-size:11.5px;">
            <span class="mono">#${o.n} ${/^(ltc1|[LM3])/.test(o.address) ? `<button class="btn-ghost btn-sm mono" data-action="scan-addr" data-addr="${esc(o.address)}" type="button">${shortAddr(o.address, 9, 5)}</button>` : esc(o.address)}</span>
            <strong class="mono">${fmtNum(o.value_ltc, 5)} LTC</strong>
          </div>`
        )
        .join('');
      openModal(
        `交易透视 · ${t.confirmed ? `已确认 (#${fmtNum(t.block_height)})` : '内存池排队中'}`,
        `<div class="code-box" style="margin-bottom:10px;">TXID: ${esc(t.txid)}</div>
         <div class="grid-3" style="margin-bottom:10px;">
           <div class="kpi-card"><div class="kpi-head"><span>输出总额</span></div><div class="kpi-val num" style="font-size:15px;">${fmtNum(t.total_out_ltc, 5)} LTC</div></div>
           <div class="kpi-card"><div class="kpi-head"><span>手续费</span></div><div class="kpi-val num" style="font-size:15px;">${fmtNum(t.fee_lits)} lits</div><div class="kpi-sub">${t.feerate_lit_vb} lit/vB</div></div>
           <div class="kpi-card"><div class="kpi-head"><span>虚拟体积</span></div><div class="kpi-val num" style="font-size:15px;">${fmtNum(t.vsize)} vB</div></div>
         </div>
         <div class="grid-2" style="margin-bottom:0;"><div><strong>输入 (${t.inputs.length})</strong>${insHtml}</div><div><strong>输出 (${t.outputs.length})</strong>${outsHtml}</div></div>`
      );
    } catch (err) {
      openModal('交易查询失败', `<div class="toast error">${esc(err.message)}</div>`);
    }
  }

  // =========================================================================
  // 3. LTC-20 深度中心
  // =========================================================================
  async function loadLtc20() {
    if (STATE.ltc20Mode === 'detail') {
      await openTokenDetail(STATE.activeTicker, false);
      return;
    }
    const root = $('#view-ltc20');
    if (!STATE.ltc20Board) root.innerHTML = `<div class="loading-box">正在加载 LTC-20 全币种公立对账表...</div>`;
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
      .map((t) => {
        const cCls = t.change_24h_pct >= 0 ? 'up' : 'down';
        const cSign = t.change_24h_pct >= 0 ? '+' : '';
        return `
          <tr class="clickable-row" data-action="open-token" data-ticker="${esc(t.ticker)}">
            <td class="mono muted">#${t.rank}</td>
            <td>
              <div style="display:flex;align-items:center;gap:10px;">
                <span class="token-avatar" style="background:${esc(t.color)};">${esc(t.avatar)}</span>
                <div>
                  <div style="display:flex;align-items:center;gap:6px;">
                    <strong style="font-size:14px;">${esc(t.display)}</strong>
                    ${t.is_minting ? `<span class="badge badge-amber">铸造中</span>` : `<span class="badge badge-blue">全流通</span>`}
                  </div>
                  <div class="dim" style="font-size:11.5px;">${esc(t.name_zh)}</div>
                </div>
              </div>
            </td>
            <td class="mono"><strong>${fmtNum(t.floor_lits)} lits</strong><div class="dim" style="font-size:11px;">$${t.unit_usd}</div></td>
            <td class="${cCls} num" style="font-weight:700;">${cSign}${t.change_24h_pct}%</td>
            <td class="num">${fmtNum(t.vol_24h_ltc, 1)} LTC</td>
            <td class="num">${fmtUsdCompact(t.mcap_usd)}</td>
            <td class="num"><span class="mini-bar ${t.is_minting ? 'minting' : ''}"><span style="width:${t.minted_pct}%;"></span></span><strong>${t.minted_pct}%</strong></td>
            <td class="num">${fmtNum(t.holders)}</td>
            <td>
              <div style="display:flex;gap:6px;">
                <button class="btn-primary btn-sm" data-action="trade-token" data-ticker="${esc(t.ticker)}" type="button">去扫货</button>
                ${t.is_minting ? `<button class="btn-amber btn-sm" data-action="mint-token" data-ticker="${esc(t.ticker)}" data-lim="${t.mint_limit}" type="button">去抢打</button>` : ''}
              </div>
            </td>
          </tr>`;
      })
      .join('');

    $('#view-ltc20').innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div class="section-head">
          <div>
            <h1 class="section-title" style="font-size:19px;">🪙 LTC-20 公立三规对账与深度行情中心</h1>
            <div class="muted" style="font-size:12.5px;">同时校验 Ordinals 首发规则、Litescribe 账本与 UniSat BRC-20 v0.9 标准；点击任意行看多周期走势图、大户榜与流转记录。</div>
          </div>
          <span class="badge badge-live">✓ 三套开源规则一致性核验</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div class="subtabs">
            <button class="subtab ${STATE.ltc20Filter === 'all' ? 'active' : ''}" data-action="ltc20-filter" data-filter="all" type="button">全部代币 (${d.total_tokens})</button>
            <button class="subtab ${STATE.ltc20Filter === 'minting' ? 'active' : ''}" data-action="ltc20-filter" data-filter="minting" type="button">🟢 铸造中 · 可免费抢打 (${d.minting_count})</button>
            <button class="subtab ${STATE.ltc20Filter === 'completed' ? 'active' : ''}" data-action="ltc20-filter" data-filter="completed" type="button">🔵 已打完 · 全流通 (${d.completed_count})</button>
          </div>
          <form id="ltc20SearchForm" style="display:flex;gap:6px;">
            <input id="ltc20SearchInput" class="text-input" style="width:190px;" placeholder="搜代号 (lite, mweb)..." value="${esc(STATE.ltc20Search)}">
            <button class="btn-secondary" type="submit">搜索</button>
          </form>
        </div>
      </div>
      <div class="card"><div class="table-wrap"><table><thead><tr><th>#</th><th>代币</th><th>地板价</th><th>24h</th><th>24h 量</th><th>市值</th><th>铸造进度</th><th>持有人</th><th>操作</th></tr></thead><tbody>${rowsHtml}</tbody></table></div></div>`;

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
    $('#view-ltc20').innerHTML = `<div class="loading-box">正在加载 $${esc(ticker.toUpperCase())} 深度走势与大户账本...</div>`;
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
    const coords = pts.map((v, i) => {
      const x = pad + (i / (pts.length - 1)) * (w - pad * 2);
      const y = h - pad - ((v - minV) / (maxV - minV || 1)) * (h - pad * 2);
      return [x.toFixed(1), y.toFixed(1)];
    });
    const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c[0]},${c[1]}`).join(' ');
    const areaPath = `${linePath} L${coords[coords.length - 1][0]},${h - pad} L${coords[0][0]},${h - pad} Z`;
    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:165px;display:block;"><defs><linearGradient id="cGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.4"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></linearGradient></defs><path d="${areaPath}" fill="url(#cGrad)"/><path d="${linePath}" fill="none" stroke="#38bdf8" stroke-width="2.5"/>${coords.map((c) => `<circle cx="${c[0]}" cy="${c[1]}" r="3" fill="#e2e8f0"/>`).join('')}</svg>`;
  }

  function renderTokenDetail() {
    const d = STATE.tokenDetail;
    if (!d) return;
    const t = d.token;
    const series = (d.charts && d.charts[STATE.chartRange]) || t.series_lits;
    const holdersHtml = (d.holders || [])
      .map(
        (h) => `<tr><td class="mono">#${h.rank}</td><td class="mono"><button class="btn-ghost btn-sm mono" data-action="scan-addr" data-addr="${esc(h.address)}" type="button">${shortAddr(h.address, 8, 6)}</button> ${h.domain ? `<span class="badge badge-amber">${esc(h.domain)}</span>` : ''}</td><td class="num"><strong>${fmtNum(h.balance)}</strong></td><td class="num">${h.pct}%</td><td class="num muted">$${fmtNum(h.usd_value, 0)}</td></tr>`
      )
      .join('');
    const actHtml = (d.activity || [])
      .map(
        (a) => `<tr><td><span class="badge ${a.op === 'SALE' ? 'badge-live' : 'badge-blue'}">${esc(a.op)}</span></td><td class="num"><strong>${fmtNum(a.amount)}</strong></td><td class="mono">${a.price_lits ? `${fmtNum(a.price_lits)} lits` : '--'}</td><td class="mono muted">${shortAddr(a.from, 6, 4)} → ${shortAddr(a.to, 6, 4)}</td><td class="dim">${esc(a.time_ago)}</td></tr>`
      )
      .join('');

    $('#view-ltc20').innerHTML = `
      <div style="margin-bottom:12px;"><button class="btn-ghost btn-sm" data-action="ltc20-back" type="button">← 返回 LTC-20 总榜</button></div>
      <div class="hero-card">
        <div class="hero-top">
          <div style="display:flex;align-items:center;gap:14px;">
            <span class="token-avatar" style="width:50px;height:50px;font-size:20px;background:${esc(t.color)};">${esc(t.avatar)}</span>
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <h1 class="hero-title" style="margin:0;">${esc(t.display)}</h1>
                <span class="badge badge-live">✓ 三套开源规则对账一致</span>
                <span class="badge badge-silver">${t.minted_pct}% 已铸造</span>
              </div>
              <div class="muted" style="font-size:13px;margin-top:3px;">${esc(t.name_zh)} · ${esc(t.vip_perk_zh)}</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-primary" data-action="trade-token" data-ticker="${esc(t.ticker)}" type="button">⚡ 去原子集市扫货</button>
            <button class="btn-secondary" data-action="mint-token" data-ticker="${esc(t.ticker)}" data-lim="${t.mint_limit}" type="button">✍️ 去铭刻台</button>
            <button class="btn-amber" data-action="swap-token" data-ticker="${esc(t.ticker)}" type="button">🔄 去二层秒换</button>
          </div>
        </div>
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="section-head"><h2 class="section-title">📈 价格走势 (lits)</h2><div class="subtabs">${['24h', '7d', '30d'].map((r) => `<button class="subtab ${STATE.chartRange === r ? 'active' : ''}" data-action="chart-range" data-range="${r}" type="button">${r.toUpperCase()}</button>`).join('')}</div></div>
          ${buildSvgAreaChart(series)}
        </div>
        <div class="card">
          <div class="section-head"><h2 class="section-title">📋 链上部署参数与对账证明</h2></div>
          <div class="table-wrap"><table><tbody>
            <tr><td class="muted">部署铭文 ID</td><td class="mono">${shortAddr(t.deploy_id, 14, 10)}</td></tr>
            <tr><td class="muted">总供应上限 / 单张限额</td><td class="mono">${fmtNum(t.max_supply)} / ${fmtNum(t.mint_limit)}</td></tr>
            <tr><td class="muted">持币地址 / 流转总笔数</td><td class="mono">${fmtNum(t.holders)} 人 / ${fmtNum(t.txs)} 笔</td></tr>
            <tr><td class="muted">对账规则集</td><td>${d.consensus_audit.rulesets.map((r) => `<span class="badge badge-blue" style="margin-right:4px;">${esc(r)}</span>`).join('')}</td></tr>
          </tbody></table></div>
        </div>
      </div>
      <div class="grid-2">
        <div class="card"><div class="section-head"><h2 class="section-title">🏆 Top 持仓大户榜</h2></div><div class="table-wrap"><table><thead><tr><th>#</th><th>地址</th><th>数量</th><th>占比</th><th>估值</th></tr></thead><tbody>${holdersHtml}</tbody></table></div></div>
        <div class="card"><div class="section-head"><h2 class="section-title">⚡ 最新成交与流转</h2></div><div class="table-wrap"><table><thead><tr><th>动作</th><th>数量</th><th>单价</th><th>方向</th><th>时间</th></tr></thead><tbody>${actHtml}</tbody></table></div></div>
      </div>`;
  }

  // =========================================================================
  // 4. 交易市场（真 SQLite 挂单入库/撤单 + 真 BIP-174 原子交换 PSBT 下载/签名/广播！）
  // =========================================================================
  async function loadMarket() {
    const root = $('#view-market');
    if (!STATE.marketDetail) root.innerHTML = `<div class="loading-box">正在同步持久化原子交换订单簿...</div>`;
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
            <button class="subtab ${STATE.marketTab === 'ltc20' ? 'active' : ''}" data-action="mkt-tab" data-tab="ltc20" type="button">🪙 LTC-20 代币专场</button>
            <button class="subtab ${STATE.marketTab === 'domains' ? 'active' : ''}" data-action="mkt-tab" data-tab="domains" type="button">🏷️ .ltc / .lite 域名与靓号</button>
            <button class="subtab ${STATE.marketTab === 'collections' ? 'active' : ''}" data-action="mkt-tab" data-tab="collections" type="button">🖼️ 精选早期铭文合集</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-live">✓ 真 BIP-174 PSBT 原子构造 · 持久化挂单库</span>
            <button class="btn-amber" data-action="open-list-modal" type="button">➕ 免托管上架我的资产</button>
          </div>
        </div>
      </div>
      ${bodyHtml}
    `;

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
      .map((t) => {
        const active = t.ticker === tok.ticker;
        const cCls = t.change_24h_pct >= 0 ? 'up' : 'down';
        return `
          <div data-action="mkt-pick-token" data-ticker="${esc(t.ticker)}"
               style="display:flex;justify-content:space-between;align-items:center;padding:9px 10px;border-radius:9px;cursor:pointer;margin-bottom:4px;background:${active ? 'var(--accent-soft)' : 'transparent'};border:1px solid ${active ? 'var(--border-strong)' : 'transparent'};">
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="token-avatar" style="width:25px;height:25px;font-size:11px;background:${esc(t.color)};">${esc(t.avatar)}</span>
              <strong>${esc(t.display)}</strong>
            </div>
            <div style="text-align:right;"><div class="mono" style="font-size:12px;">${fmtNum(t.floor_lits)} lits</div><div class="${cCls} num" style="font-size:11px;">${t.change_24h_pct >= 0 ? '+' : ''}${t.change_24h_pct}%</div></div>
          </div>`;
      })
      .join('');

    const chosen = cards.filter((c) => STATE.selectedCards[c.card_id]);
    const totalAmt = chosen.reduce((s, c) => s + c.amount, 0);
    const totalLtc = chosen.reduce((s, c) => s + c.total_ltc, 0);
    const totalUsd = chosen.reduce((s, c) => s + c.total_usd, 0);
    const avgLits = totalAmt > 0 ? Math.round((totalLtc * 1e8) / totalAmt) : 0;

    let mainHtml = '';
    if (STATE.marketView === 'grid') {
      mainHtml = `
        <div class="poker-grid">
          ${cards
            .map((c) => {
              const isSel = !!STATE.selectedCards[c.card_id];
              return `
                <div class="poker-card ${isSel ? 'swept' : ''} ${c.is_user_listing ? 'user-own' : ''}" data-action="toggle-card" data-card="${esc(c.card_id)}">
                  <div class="poker-top">
                    <span class="mono muted">#${fmtNum(c.insc_num)}</span>
                    ${
                      c.is_user_listing
                        ? `<span class="badge badge-amber">★ 我的挂单</span>`
                        : `<span class="badge ${isSel ? 'badge-blue' : 'badge-live'}">${isSel ? '✓ 已选' : '真铭文'}</span>`
                    }
                  </div>
                  <div class="poker-center">
                    <div class="poker-amt num">${fmtNum(c.amount)}</div>
                    <div style="font-size:11px;color:var(--text-muted);">${esc(tok.display)}</div>
                    <div class="poker-unit mono">${fmtNum(c.unit_lits)} lits / 枚</div>
                  </div>
                  <div>
                    <div class="poker-foot">
                      <strong class="num" style="font-size:15px;">${c.total_ltc} LTC</strong>
                      <span class="dim num" style="font-size:11px;">$${fmtNum(c.total_usd, 2)}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
                      <span class="dim mono" style="font-size:10px;">${shortAddr(c.seller, 6, 4)}</span>
                      ${
                        c.is_user_listing
                          ? `<button class="btn-ghost btn-sm" data-action="cancel-user-listing" data-lid="${esc(c.listing_id)}" type="button">撤单</button>`
                          : ''
                      }
                    </div>
                  </div>
                </div>`;
            })
            .join('')}
        </div>`;
    } else {
      let cum = 0;
      mainHtml = `
        <div class="table-wrap"><table><thead><tr><th>单价 (lits)</th><th>深度</th><th>张数</th><th>总数量</th><th>总 LTC</th><th>操作</th></tr></thead><tbody>
          ${(det.price_tiers || [])
            .map((tr) => {
              cum += tr.cards_count;
              return `<tr><td class="mono up"><strong>${fmtNum(tr.unit_lits)} lits</strong></td><td><span class="depth-bar" style="width:${Math.max(12, tr.depth_pct * 1.1)}px;"></span></td><td class="num">${tr.cards_count} 张</td><td class="num"><strong>${fmtNum(tr.total_amount)} ${esc(tok.display)}</strong></td><td class="mono">${tr.total_ltc} LTC</td><td><button class="btn-secondary btn-sm" data-action="sweep-to-tier" data-count="${cum}" type="button">扫到此档 (${cum}张)</button></td></tr>`;
            })
            .join('')}
        </tbody></table></div>`;
    }

    return `
      <div class="split-terminal">
        <div class="card"><div class="section-head" style="margin-bottom:8px;"><strong>切换代币</strong></div>${sideList}</div>
        <div class="card">
          <div class="section-head">
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="token-avatar" style="background:${esc(tok.color)};">${esc(tok.avatar)}</span>
              <div><strong style="font-size:16px;">${esc(tok.display)} 免托管原子挂单簿</strong><div class="muted" style="font-size:12px;">地板 ${fmtNum(tok.floor_lits)} lits · 支持一键生成真实 BIP-174 原子交换 PSBT</div></div>
            </div>
            <div class="subtabs">
              <button class="subtab ${STATE.marketView === 'grid' ? 'active' : ''}" data-action="mkt-view" data-view="grid" type="button">🃏 扑克牌网格 (Litescribe)</button>
              <button class="subtab ${STATE.marketView === 'book' ? 'active' : ''}" data-action="mkt-view" data-view="book" type="button">📊 阶梯深度簿 (Chikun)</button>
            </div>
          </div>
          ${mainHtml}
          <div class="sweep-bar">
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
              <strong>🧹 扫底价滑条：</strong>
              <input id="sweepSlider" class="range-slider" type="range" min="0" max="${cards.length}" value="${chosen.length}">
              <span class="badge badge-blue">已圈选 ${chosen.length} 张</span>
            </div>
            <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
              <div style="text-align:right;">
                <div style="font-weight:700;">共 ${fmtNum(totalAmt)} ${esc(tok.display)} · 均价 ${fmtNum(avgLits)} lits</div>
                <div class="muted mono" style="font-size:12px;">合计 ${fmtNum(totalLtc, 4)} LTC (≈ $${fmtNum(totalUsd, 2)})</div>
              </div>
              <button class="btn-primary btn-lg" data-action="exec-sweep-psbt" type="button" ${chosen.length === 0 ? 'disabled' : ''}>
                ⚡ 生成 BIP-174 原子购买签名包 (${chosen.length})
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
    const cards = list
      .map(
        (d) => `
        <div class="poker-card ${d.is_user_listing ? 'user-own' : ''}">
          <div class="poker-top">
            <span class="mono muted">#${fmtNum(d.insc_num)}</span>
            ${d.is_user_listing ? `<span class="badge badge-amber">★ 我的新挂单</span>` : `<span class="badge badge-live">✓ 首发真域名</span>`}
          </div>
          <div class="poker-center">
            <div class="poker-amt" style="color:#fcd34d;">${esc(d.name)}</div>
            <div class="muted" style="font-size:11px;margin-top:4px;">${esc(d.tag_zh)}</div>
          </div>
          <div>
            <div class="poker-foot" style="margin-bottom:8px;">
              <strong class="num" style="font-size:15px;">${d.price_ltc} LTC</strong>
              <span class="dim num" style="font-size:11px;">≈ $${fmtNum(d.price_usd, 0)}</span>
            </div>
            <div style="display:flex;gap:5px;">
              <button class="btn-primary btn-sm" style="flex:1;" data-action="buy-single-psbt" data-name="${esc(d.name)}" data-ltc="${d.price_ltc}" data-seller="${esc(d.seller || '')}" data-op="${esc(d.outpoint || '')}" type="button">原子购买</button>
              <button class="btn-secondary btn-sm" data-action="verify-domain-live" data-name="${esc(d.name)}" type="button">验真</button>
              ${d.is_user_listing ? `<button class="btn-ghost btn-sm" data-action="cancel-user-listing" data-lid="${esc(d.listing_id)}" type="button">撤单</button>` : ''}
            </div>
          </div>
        </div>`
      )
      .join('');
    return `
      <div class="card">
        <div class="section-head">
          <div><h2 class="section-title">🏷️ .ltc / .lite 首发域名与纯数字靓号集市</h2><div class="muted" style="font-size:12px;">支持实时链上首发核验、免托管真实上架与一键构造 BIP-174 原子交割 PSBT。</div></div>
          <div class="subtabs">
            ${[['all', '全部'], ['3d', '3位靓号'], ['short', '短字母'], ['lite', '.lite 专场'], ['num', '纯数字']].map(([k, lbl]) => `<button class="subtab ${STATE.domainCat === k ? 'active' : ''}" data-action="dom-cat" data-cat="${k}" type="button">${lbl}</button>`).join('')}
          </div>
        </div>
        <div class="poker-grid">${cards}</div>
      </div>`;
  }

  function renderMarketCollections() {
    const colls = (STATE.marketCollections && STATE.marketCollections.collections) || [];
    return colls
      .map(
        (c) => `
        <div class="card" style="margin-bottom:16px;">
          <div class="section-head">
            <div style="display:flex;align-items:center;gap:12px;">
              <span class="token-avatar" style="width:42px;height:42px;font-size:20px;background:${esc(c.color)};">${esc(c.icon)}</span>
              <div><strong style="font-size:16px;">${esc(c.name)}</strong> <span class="badge badge-amber">${esc(c.badge)}</span><div class="muted" style="font-size:12px;">${esc(c.desc_zh)}</div></div>
            </div>
            <div style="display:flex;gap:16px;text-align:right;" class="mono">
              <div><div class="dim" style="font-size:11px;">地板价</div><strong>${c.floor_ltc} LTC</strong></div>
              <div><div class="dim" style="font-size:11px;">24h 成交</div><strong>${c.vol_24h_ltc} LTC</strong></div>
            </div>
          </div>
          <div class="grid-3" style="margin-bottom:0;">
            ${c.items
              .map(
                (it) => `
                <div class="poker-card">
                  <div class="poker-top"><span class="mono muted">#${fmtNum(it.insc_num)}</span><span class="badge badge-purple">${esc(it.trait)}</span></div>
                  <div class="poker-center" style="padding:16px 8px;"><div style="font-size:28px;">${esc(c.icon)}</div><strong>${esc(it.title)}</strong></div>
                  <div class="poker-foot"><strong class="num">${it.price_ltc} LTC</strong><button class="btn-primary btn-sm" data-action="buy-single-psbt" data-name="${esc(it.title)}" data-ltc="${it.price_ltc}" type="button">原子购买</button></div>
                </div>`
              )
              .join('')}
          </div>
        </div>`
      )
      .join('');
  }

  // Real Listing Creation Modal + Real PSBT Checkout Modal
  function openCreateListingModal() {
    const defSeller = (STATE.connectedWallet && STATE.connectedWallet.chain === 'LTC' && STATE.connectedWallet.address.startsWith('ltc1'))
      ? STATE.connectedWallet.address
      : 'ltc1q6d043sjl6njrumr5x5urlnxa8yhx3kdsshgkce';
    openModal(
      '➕ 免托管上架我的 LTC-20 铭文或 .ltc 老域名（真实入库）',
      `<div class="muted" style="margin-bottom:10px;">上架全程不转移资产控制权：系统实时查验链上归属并为你生成标准 BIP-174 卖家签名包，发布后立即显示在交易市场中（随时可撤单）：</div>
       <form id="createListingForm">
         <div class="grid-2" style="margin-bottom:10px;">
           <div>
             <label class="muted" style="font-size:12px;">资产类别</label>
             <select id="lstCatField" class="select-input" style="margin-top:4px;">
               <option value="ltc20" ${STATE.marketTab === 'ltc20' ? 'selected' : ''}>LTC-20 代币铭文卡</option>
               <option value="domain" ${STATE.marketTab === 'domains' ? 'selected' : ''}>.ltc / .lite 域名门牌</option>
             </select>
           </div>
           <div>
             <label class="muted" style="font-size:12px;">代币代号 或 域名名称</label>
             <input id="lstNameField" class="text-input mono" style="margin-top:4px;" value="${STATE.marketTab === 'domains' ? '999.ltc' : esc(STATE.marketTicker)}" required>
           </div>
         </div>
         <div class="grid-2" style="margin-bottom:10px;">
           <div>
             <label class="muted" style="font-size:12px;">卡片内含代币数量 (域名填 1)</label>
             <input id="lstAmtField" class="text-input num" style="margin-top:4px;" value="${STATE.marketTab === 'domains' ? '1' : '2000'}" required>
           </div>
           <div>
             <label class="muted" style="font-size:12px;">出售总标价 (LTC)</label>
             <input id="lstPriceField" class="text-input num" style="margin-top:4px;" value="${STATE.marketTab === 'domains' ? '6.6' : '0.21'}" required>
           </div>
         </div>
         <div style="margin-bottom:10px;">
           <label class="muted" style="font-size:12px;">卖家收款莱特币地址 (ltc1... / L... / M...)</label>
           <input id="lstSellerField" class="text-input mono" style="margin-top:4px;" value="${esc(defSeller)}" required>
         </div>
         <div style="margin-bottom:12px;">
           <label class="muted" style="font-size:12px;">铭文所在真实 UTXO (txid:vout，选填，填写真实 UTXO 自动做链上验资)</label>
           <input id="lstOutpointField" class="text-input mono" style="margin-top:4px;" placeholder="选填，例如 f5a5e9...35b89:0">
         </div>
         <button class="btn-primary btn-lg" style="width:100%;" type="submit">🚀 生成卖家 PSBT 并立即发布上架</button>
       </form>`
    );
    $('#createListingForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await apiPost('/v1/action/create-listing', {
          category: $('#lstCatField').value,
          asset_name: $('#lstNameField').value.trim(),
          amount: $('#lstAmtField').value,
          price_ltc: $('#lstPriceField').value,
          seller_address: $('#lstSellerField').value.trim(),
          outpoint: $('#lstOutpointField').value.trim(),
        });
        STATE.marketTab = res.listing.category === 'domain' ? 'domains' : 'ltc20';
        if (STATE.marketTab === 'ltc20') STATE.marketTicker = res.listing.asset_name;
        closeModal();
        showToast(`上架成功！挂单 ${res.listing.listing_id} 已写入数据库并展示在市场顶部。`, 'success');
        loadMarket();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  async function launchBuyPsbtModal(items, summaryTitle) {
    openModal('正在构造 BIP-174 原子交换签名包...', `<div class="loading-box">正在实时扫描买家纯净 UTXO、隔离保护铭文并编码 BIP-174 PSBT...</div>`);
    const buyerAddr = (STATE.connectedWallet && STATE.connectedWallet.chain === 'LTC' && STATE.connectedWallet.address.startsWith('ltc1'))
      ? STATE.connectedWallet.address
      : 'ltc1qeuekx88205tdm2fv9yn5znmn67j3d0l8dvrqzq';
    try {
      const res = await apiPost('/v1/action/build-buy-psbt', {
        buyer_address: buyerAddr,
        feerate_lit_vb: 1,
        vip: true,
        items,
      });
      STATE._lastPsbt = res;
      openModal(
        `⚡ BIP-174 免托管原子购买就绪 · ${summaryTitle}`,
        `<div class="toast ${res.funding_mode === 'LIVE_MAINNET_FUNDED' ? 'success' : ''}" style="margin-bottom:10px;">
           ${
             res.funding_mode === 'LIVE_MAINNET_FUNDED'
               ? `✅ 已自动匹配买家地址主网真实纯净 UTXO（可用纯净余额 ${res.live_clean_balance_ltc} LTC，绝不触碰任何铭文）！`
               : `ℹ️ 已生成标准 BIP-174 原子交换未签名包（买家需准备至少 ${res.total_required_ltc} LTC 纯净余额完成最终签名）。`
           }
         </div>
         <div class="grid-3" style="margin-bottom:10px;">
           <div class="kpi-card"><div class="kpi-head"><span>商品总价</span></div><div class="kpi-val mono" style="font-size:15px;">${res.total_ask_ltc} LTC</div></div>
           <div class="kpi-card"><div class="kpi-head"><span>VIP 撮合费 (0.25%)</span></div><div class="kpi-val mono" style="font-size:15px;">${res.platform_fee_ltc} LTC</div></div>
           <div class="kpi-card"><div class="kpi-head"><span>主网矿工费</span></div><div class="kpi-val mono" style="font-size:15px;">${res.miner_fee_ltc} LTC</div><div class="kpi-sub">${res.estimated_vsize} vB</div></div>
         </div>
         <div class="muted" style="font-size:11.5px;margin-bottom:4px;">标准 BIP-174 PSBT (Base64) · 未签名 TXID: <span class="mono">${shortAddr(res.unsigned_txid, 12, 10)}</span></div>
         <div class="code-box" style="max-height:110px;margin-bottom:12px;">${esc(res.psbt_base64)}</div>
         <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
           <button class="btn-primary" data-action="sign-psbt-wallet" type="button">🟠 唤起插件钱包签名 (signPsbt)</button>
           <button class="btn-secondary" data-action="download-psbt-file" type="button">💾 下载 .psbt 进 Electrum-LTC 签名</button>
           <button class="btn-ghost" data-action="copy-psbt-b64" type="button">📋 复制 Base64</button>
         </div>
         <div style="border-top:1px solid var(--border);padding-top:10px;">
           <label class="muted" style="font-size:11.5px;">已在钱包完成签名？粘贴已签名原始交易 Hex 直接广播上莱特币主网：</label>
           <div class="input-row" style="margin-top:6px;">
             <input id="modalBroadcastHex" class="text-input mono" placeholder="粘贴 02000000... 已签名交易 Hex">
             <button class="btn-green" data-action="broadcast-modal-hex" type="button">📡 广播上主网</button>
           </div>
         </div>`
      );
    } catch (err) {
      openModal('构造 PSBT 失败', `<div class="toast error">${esc(err.message)}</div>`);
    }
  }

  // =========================================================================
  // 5. 铭刻 · 永久档案馆（真 ord-batch.yaml 导出 + 持久化订单记录）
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
      STATE.preflight = await apiGet(
        `/v1/live/ltc20-preflight?op=${encodeURIComponent(STATE.inscOp)}&tick=${encodeURIComponent(STATE.inscTick)}&amt=${encodeURIComponent(STATE.inscAmt)}&repeat=${STATE.inscRepeat}`
      );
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
      summaryLabel = `LTC-20 ${STATE.inscOp.toUpperCase()} $${STATE.inscTick.toUpperCase()} × ${itemCount} 张`;
      const pStr = (STATE.preflight && STATE.preflight.payload) || JSON.stringify({ p: 'ltc-20', op: STATE.inscOp, tick: STATE.inscTick, amt: STATE.inscAmt });
      itemsPayload = Array(itemCount).fill(pStr);
    } else if (STATE.inscribeTab === 'domain') {
      const availList = STATE.batchDomainRes
        ? (STATE.batchDomainRes.names || []).filter((n) => n.status === 'available').map((n) => n.name)
        : STATE.batchDomainText.split(/\n+/).map((s) => s.trim()).filter(Boolean);
      itemsPayload = availList.length ? availList : ['my2027.ltc'];
      itemCount = itemsPayload.length;
      totalBytes = 12 * itemCount;
      summaryLabel = `.ltc 域名批量抢注 × ${itemCount} 个`;
    } else if (STATE.inscribeTab === 'text') {
      itemsPayload = STATE.plainBatchLines
        ? STATE.plainTextVal.split(/\n+/).map((s) => s.trim()).filter(Boolean)
        : [STATE.plainTextVal];
      if (!itemsPayload.length) itemsPayload = ['Litecoin'];
      itemCount = itemsPayload.length;
      totalBytes = Math.max(10, new Blob([STATE.plainTextVal]).size);
      summaryLabel = `纯文本铭刻 × ${itemCount} 张`;
    } else if (STATE.inscribeTab === 'file') {
      itemCount = 1;
      totalBytes = (STATE.pickedFileInfo && STATE.pickedFileInfo.size) || 20480;
      summaryLabel = STATE.pickedFileInfo ? `单文件: ${STATE.pickedFileInfo.name}` : '单文件铭刻预估 (20 KB)';
      itemsPayload = [summaryLabel];
    } else {
      const q = STATE.permaQuote;
      itemCount = q ? Number(q.inscriptions || 1) : 31;
      totalBytes = q ? Number(q.content_bytes || q.stored_bytes || 10485760) : 10485760;
      summaryLabel = `永久档案馆切片含纠错备份 × ${itemCount} 片`;
      itemsPayload = [`lvault-manifest:${summaryLabel}`];
    }

    const vbytes = itemCount * 260 + Math.ceil(totalBytes / 4);
    const minerLits = Math.ceil(vbytes * rate);
    const postageLits = itemCount * 10000;
    const svcLits = Math.ceil(minerLits * 0.05);
    const totalLtc = (minerLits + postageLits + svcLits) / 1e8;
    return {
      rate,
      itemCount,
      totalBytes,
      summaryLabel,
      itemsPayload,
      minerLtc: (minerLits / 1e8).toFixed(6),
      postageLtc: (postageLits / 1e8).toFixed(6),
      totalLtc: totalLtc.toFixed(6),
      totalUsd: (totalLtc * ltcUsd).toFixed(3),
    };
  }

  function renderInscribe() {
    const pf = STATE.preflight;
    const est = estimateOrderCheckout();
    let leftStudio = '';

    if (STATE.inscribeTab === 'ltc20') {
      leftStudio = `
        <div class="section-head"><h2 class="section-title">🪙 LTC-20 批量铭刻（1~50张连打 + 防废单秒拦截）</h2><span class="badge badge-live">Pre-Flight 防踩坑</span></div>
        <div class="pill-row" style="margin-top:0;margin-bottom:12px;">
          <button class="pill-btn ${STATE.inscTick === 'mweb' ? 'active' : ''}" data-action="pick-mint-tick" data-tick="mweb" data-lim="1000" type="button">🟢 MWEB (余35.8% 可抢打)</button>
          <button class="pill-btn ${STATE.inscTick === 'halv' ? 'active' : ''}" data-action="pick-mint-tick" data-tick="halv" data-lim="500" type="button">🟢 HALV (余58.2% 可抢打)</button>
          <button class="pill-btn ${STATE.inscTick === 'lvms' ? 'active' : ''}" data-action="pick-mint-tick" data-tick="lvms" data-lim="1000" type="button">🟢 LVMS (余71.5% 可抢打)</button>
          <button class="pill-btn ${STATE.inscTick === 'lite' ? 'active' : ''}" data-action="pick-mint-tick" data-tick="lite" data-lim="4000" type="button">🔴 LITE (测已打完防废单拦截)</button>
        </div>
        <div class="grid-3" style="margin-bottom:12px;">
          <div><label class="muted" style="font-size:12px;">操作</label><select id="inscOpField" class="select-input" style="margin-top:4px;"><option value="mint" ${STATE.inscOp === 'mint' ? 'selected' : ''}>铸造抢打 (Mint)</option><option value="transfer" ${STATE.inscOp === 'transfer' ? 'selected' : ''}>打包转账 (Transfer)</option><option value="deploy" ${STATE.inscOp === 'deploy' ? 'selected' : ''}>部署新币 (Deploy)</option></select></div>
          <div><label class="muted" style="font-size:12px;">代币代号</label><input id="inscTickField" class="text-input mono" style="margin-top:4px;" maxlength="5" value="${esc(STATE.inscTick)}"></div>
          <div><label class="muted" style="font-size:12px;">单张数量</label><input id="inscAmtField" class="text-input num" style="margin-top:4px;" value="${esc(STATE.inscAmt)}"></div>
        </div>
        ${STATE.inscOp === 'mint' ? `<div style="background:var(--bg-elevated);padding:11px 14px;border-radius:10px;border:1px solid var(--border);margin-bottom:12px;"><div style="display:flex;justify-content:space-between;margin-bottom:5px;"><strong>批量连打张数 (Repeat Mint)</strong><span class="badge badge-blue">${STATE.inscRepeat} 张</span></div><input id="inscRepeatSlider" type="range" min="1" max="50" value="${STATE.inscRepeat}" style="width:100%;accent-color:var(--accent-light);"></div>` : ''}
        ${pf ? `<div class="toast ${pf.ok ? 'success' : 'error'}" style="margin-bottom:10px;">${esc(pf.verdict_zh)}</div>${pf.payload ? `<div class="code-box">${esc(pf.payload)}</div>` : ''}` : ''}`;
    } else if (STATE.inscribeTab === 'domain') {
      const domRows = STATE.batchDomainRes
        ? (STATE.batchDomainRes.names || []).map((n) => `<div style="display:flex;justify-content:space-between;padding:7px 10px;border-bottom:1px solid var(--border);"><strong class="mono">${esc(n.name || n.input)}</strong>${n.status === 'available' ? `<span class="badge badge-live">🟢 未注册 · 已加入抢注单</span>` : `<span class="badge badge-red">🔴 已被注册 (#${fmtNum(n.registration && n.registration.height)}) · 自动剔除</span>`}</div>`).join('')
        : '';
      leftStudio = `
        <div class="section-head"><h2 class="section-title">🏷️ .ltc / .lite 域名多行批量查重抢注</h2><span class="badge badge-live">链上实时剔除重名</span></div>
        <textarea id="batchDomainArea" class="textarea-input">${esc(STATE.batchDomainText)}</textarea>
        <div style="margin-top:10px;"><button class="btn-primary" data-action="check-batch-domains" type="button">⚡ 全网实时查重并过滤废单</button></div>
        ${domRows ? `<div style="margin-top:12px;background:var(--bg-elevated);border-radius:10px;border:1px solid var(--border);">${domRows}</div>` : ''}`;
    } else if (STATE.inscribeTab === 'text') {
      leftStudio = `
        <div class="section-head"><h2 class="section-title">📝 纯文本 / 数字靓号永久铭刻</h2><label style="font-size:12px;cursor:pointer;"><input id="plainBatchChk" type="checkbox" ${STATE.plainBatchLines ? 'checked' : ''}> 按行拆分为多张独立铭文</label></div>
        <textarea id="plainTextArea" class="textarea-input">${esc(STATE.plainTextVal)}</textarea>`;
    } else if (STATE.inscribeTab === 'file') {
      leftStudio = `
        <div class="section-head"><h2 class="section-title">🖼️ 图片 / 单文件本地直读估价（≤380 KB）</h2><span class="badge badge-blue">零上传隐私保护</span></div>
        <div style="border:1px dashed var(--border-strong);border-radius:12px;padding:22px;text-align:center;background:var(--bg-elevated);">
          <input id="singleFilePicker" type="file" style="margin-bottom:8px;">
          <div class="muted" style="font-size:12px;">支持 PNG / WEBP / GIF / SVG / HTML / JSON；大文件请切到「大文件永久档案馆」。</div>
          ${STATE.pickedFileInfo ? `<div style="margin-top:10px;" class="badge badge-live">已选: ${esc(STATE.pickedFileInfo.name)} · ${fmtBytes(STATE.pickedFileInfo.size)}</div>` : ''}
        </div>`;
    } else {
      const q = STATE.permaQuote;
      leftStudio = `
        <div class="section-head"><h2 class="section-title">🏛️ PermaVault 大文件永久档案馆（自动分片 + XOR 纠错备份）</h2><span class="badge badge-amber">每 MB 仅 ~$0.11</span></div>
        <div style="border:1px dashed var(--border-strong);border-radius:12px;padding:16px;background:var(--bg-elevated);margin-bottom:14px;">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <input id="permaFilePicker" type="file">
            <button class="pill-btn" data-action="quote-sample-size" data-bytes="10485760" data-label="10MB 电子族谱样本" type="button">试算 10MB 族谱报价</button>
            <button class="pill-btn" data-action="quote-sample-size" data-bytes="104857600" data-label="100MB 家庭相册样本" type="button">试算 100MB 相册报价</button>
          </div>
          ${q ? `<div class="grid-3" style="margin-top:12px;margin-bottom:0;">
            <div class="kpi-card"><div class="kpi-head"><span>数据片 + 纠错备份片</span></div><div class="kpi-val num" style="font-size:17px;">${q.data_chunks} + ${q.parity_chunks} 片</div><div class="kpi-sub">含清单共 ${q.inscriptions} 张铭文</div></div>
            <div class="kpi-card"><div class="kpi-head"><span>矿工网络总费</span></div><div class="kpi-val mono" style="font-size:17px;">${q.network_fee_ltc} LTC</div><div class="kpi-sub">≈ $${q.network_fee_usd}</div></div>
            <div class="kpi-card"><div class="kpi-head"><span>预计上链耗时</span></div><div class="kpi-val num" style="font-size:17px;">~${q.est_minutes} 分钟</div></div>
          </div>` : ''}
        </div>
        <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:12px;padding:14px;">
          <strong>🔄 从链上清单铭文 ID 一键还原下载原文件：</strong>
          <div class="input-row" style="margin-top:8px;"><input id="restoreManifestInput" class="text-input mono" placeholder="输入 64位清单铭文 ID (...i0)"><button class="btn-secondary" data-action="inspect-manifest" type="button">校验并还原</button></div>
        </div>`;
    }

    const ordersHtml = (STATE.inscribeOrders || [])
      .map(
        (o) => `<tr><td class="mono">${esc(o.order_id)}</td><td><strong>${esc(o.summary)}</strong></td><td class="mono">${shortAddr(o.recipient, 8, 6)}</td><td class="mono">${esc(o.total_ltc)} LTC</td><td><button class="btn-secondary btn-sm" data-action="dl-order-yaml" data-oid="${esc(o.order_id)}" type="button">💾 下载 ord-batch.yaml</button></td></tr>`
      )
      .join('');

    $('#view-inscribe').innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div class="subtabs">
          <button class="subtab ${STATE.inscribeTab === 'ltc20' ? 'active' : ''}" data-action="insc-tab" data-tab="ltc20" type="button">🪙 LTC-20 批量铭刻</button>
          <button class="subtab ${STATE.inscribeTab === 'domain' ? 'active' : ''}" data-action="insc-tab" data-tab="domain" type="button">🏷️ .ltc 域名批量抢注</button>
          <button class="subtab ${STATE.inscribeTab === 'text' ? 'active' : ''}" data-action="insc-tab" data-tab="text" type="button">📝 纯文本 / 靓号</button>
          <button class="subtab ${STATE.inscribeTab === 'file' ? 'active' : ''}" data-action="insc-tab" data-tab="file" type="button">🖼️ 图片 / 单文件</button>
          <button class="subtab ${STATE.inscribeTab === 'permavault' ? 'active' : ''}" data-action="insc-tab" data-tab="permavault" type="button">🏛️ 大文件永久档案馆</button>
        </div>
      </div>

      <div class="split-inscribe" style="margin-bottom:16px;">
        <div class="card">${leftStudio}</div>
        <div class="card">
          <div class="section-head"><h2 class="section-title">🧾 铭刻结算与批处理生成</h2><span class="badge badge-blue">${est.rate} lit/vB</span></div>
          <div style="margin-bottom:10px;">
            <label class="muted" style="font-size:12px;">接收铭文的莱特币地址 (ltc1...)</label>
            <input id="inscRecipientInput" class="text-input mono" style="margin-top:4px;" placeholder="ltc1q... (留空使用默认演示接收地址)" value="${esc(STATE.recipientAddr)}">
          </div>
          <div class="fee-grid">
            ${[['economy', '经济 1'], ['standard', '标准 1'], ['fast', '极速 2']].map(([k, lbl]) => `<div class="fee-card ${STATE.feeTier === k ? 'active' : ''}" data-action="fee-tier" data-tier="${k}"><strong>${lbl.split(' ')[0]}</strong><div class="dim mono" style="font-size:11px;">${lbl.split(' ')[1]} lit/vB</div></div>`).join('')}
          </div>
          <div style="background:var(--bg-elevated);border-radius:10px;padding:12px;margin-bottom:14px;font-size:12.5px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">刻录项目</span><strong>${esc(est.summaryLabel)}</strong></div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">铭文内含押金 (归你所有)</span><span class="mono">${est.postageLtc} LTC</span></div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">主网矿工费</span><span class="mono">${est.minerLtc} LTC</span></div>
            <div style="display:flex;justify-content:space-between;padding-top:8px;border-top:1px solid var(--border);font-size:14px;"><strong>预计总花费</strong><strong class="mono">${est.totalLtc} LTC (≈ $${est.totalUsd})</strong></div>
          </div>
          <button class="btn-primary btn-lg" style="width:100%;" data-action="create-real-inscribe-order" type="button" ${STATE.inscribeTab === 'ltc20' && pf && !pf.ok ? 'disabled' : ''}>
            🚀 生成真实批处理订单 &amp; 下载上链包
          </button>
        </div>
      </div>

      <div class="card">
        <div class="section-head"><h2 class="section-title">📦 我的铭刻批处理订单库（SQLite 实时持久保存）</h2><span class="badge badge-silver">兼容官方 ord --chain litecoin wallet batch</span></div>
        ${ordersHtml ? `<div class="table-wrap"><table><thead><tr><th>订单号</th><th>内容摘要</th><th>接收地址</th><th>预估总费</th><th>导出执行文件</th></tr></thead><tbody>${ordersHtml}</tbody></table></div>` : `<div class="muted">暂无历史订单，点击右上方按钮即可生成你的第一笔标准批处理铭刻包。</div>`}
      </div>`;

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
  // 6. 二层 · LitVM（InSwap 秒换池 + 真实 LitVM 链上交易打卡 + 生息）
  // =========================================================================
  async function loadInswap() {
    const root = $('#view-inswap');
    if (!STATE.litvmData) root.innerHTML = `<div class="loading-box">正在连接 LitVM LiteForge (Chain 4441) 与 InSwap 流动性池...</div>`;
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

    const poolRows = pools
      .map(
        (p) => `<tr class="clickable-row" data-action="pick-swap-pool" data-pool="${esc(p.pool_id)}" style="${p.pool_id === curPool.pool_id ? 'background:var(--accent-soft);' : ''}"><td><div style="display:flex;align-items:center;gap:8px;"><span class="token-avatar" style="width:28px;height:28px;font-size:12px;background:${esc(p.color)};">${esc(p.avatar)}</span><div><strong>${esc(p.pair)}</strong><div class="dim" style="font-size:11px;">1 ${esc(p.token_symbol)} = ${p.unit_zkltc} zkLTC</div></div></div></td><td class="num">$${fmtNum(p.tvl_usd)}</td><td class="num">$${fmtNum(p.vol_24h_usd)}</td><td class="up num" style="font-weight:800;">${p.apr_pct}% APR</td><td><button class="btn-secondary btn-sm" type="button">${p.pool_id === curPool.pool_id ? '已选中' : '切换'}</button></td></tr>`
      )
      .join('');

    const doneCount = d.quests.filter((q) => STATE.completedQuests[q.id]).length;
    const totalPts = d.quests.reduce((acc, q) => acc + (STATE.completedQuests[q.id] ? q.points : 0), 0);
    const questPct = Math.round((doneCount / d.quests.length) * 100);
    const questsHtml = d.quests
      .map((q) => {
        const isDone = !!STATE.completedQuests[q.id];
        return `<div class="quest-item ${isDone ? 'done' : ''}" data-action="toggle-quest" data-quest="${esc(q.id)}"><span class="quest-check">${isDone ? '✓' : ''}</span><div style="flex:1;"><div style="display:flex;justify-content:space-between;"><strong>第 ${q.step} 步：${esc(q.title_zh)}</strong><span class="badge ${isDone ? 'badge-live' : 'badge-amber'}">+${q.points} 分</span></div><div class="muted" style="font-size:12px;margin-top:2px;">${esc(q.desc_zh)}</div></div></div>`;
      })
      .join('');

    const strat = d.yield_strategies.find((s) => s.id === STATE.selectedStrategy) || d.yield_strategies[0];
    const amt = Number(STATE.yieldLtcAmount || 100);
    const estLtcYear = (amt * strat.apr_pct) / 100;

    $('#view-inswap').innerHTML = `
      <div class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-kicker">
              <span class="badge badge-live"><span class="live-dot"></span>LitVM Zeeve 节点实时在线 (#${fmtNum(lv.block_number)})</span>
              <span class="badge badge-blue">Chain ID: ${lv.chain_id} (${lv.symbol})</span>
              <span class="badge badge-amber">真实链上交互支持</span>
            </div>
            <h1 class="hero-title silver-title">🔄 LitVM 二层闪兑 (InSwap) &amp; 链上生态打卡总台</h1>
            <div class="muted" style="font-size:13px;">不仅能测算二层秒买秒卖与生息，点击右侧 <strong>「⚡ 发送真实二层链上打卡交易」</strong> 还能直接在 LitVM 测试网留下一笔带 <code>.ltc</code> 身份铭记的真实链上交互记录！</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-amber" data-action="send-litvm-checkin" type="button">⚡ 发送真实二层链上打卡交易</button>
            <button class="btn-primary" data-action="add-litvm-chain" type="button">🦊 一键加 LitVM 到钱包</button>
            <a class="btn-secondary" href="${esc(lv.faucet_url)}" target="_blank" rel="noopener">💧 官方领水 ↗</a>
          </div>
        </div>
        ${STATE.lastCheckinTx ? `<div class="toast success" style="margin-top:12px;margin-bottom:0;">✅ 最近一笔真实 LitVM 链上打卡交易哈希：<a href="${esc(lv.explorer_url)}/tx/${esc(STATE.lastCheckinTx)}" target="_blank" rel="noopener" class="mono">${esc(STATE.lastCheckinTx)} ↗</a></div>` : ''}
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="section-head">
            <h2 class="section-title">⚡ InSwap 秒买秒卖 (${esc(curPool.pair)})</h2>
            <div class="subtabs">
              <button class="subtab ${STATE.swapSide === 'BUY' ? 'active' : ''}" data-action="swap-side" data-side="BUY" type="button">买入 ${esc(curPool.token_symbol)}</button>
              <button class="subtab ${STATE.swapSide === 'SELL' ? 'active' : ''}" data-action="swap-side" data-side="SELL" type="button">卖出换 zkLTC</button>
            </div>
          </div>
          <div class="swap-box">
            <div style="display:flex;justify-content:space-between;font-size:12px;" class="muted"><span>支付 (${sq ? esc(sq.in_symbol) : ''})</span><span>池: ${esc(curPool.pair)}</span></div>
            <div style="display:flex;gap:8px;margin-top:8px;"><input id="swapAmountInput" class="text-input mono num" style="font-size:18px;font-weight:700;" value="${esc(STATE.swapAmount)}"><button class="btn-secondary" data-action="refresh-swap" type="button">算价</button></div>
          </div>
          <div class="swap-box">
            <div class="muted" style="font-size:12px;">立即收到 (${sq ? esc(sq.out_symbol) : ''})</div>
            <div class="up mono num" style="font-size:24px;font-weight:800;margin-top:4px;">${sq ? fmtNum(sq.amount_out, sq.out_symbol === 'zkLTC' ? 5 : 2) : '--'} ${sq ? esc(sq.out_symbol) : ''}</div>
            <div class="dim" style="font-size:11.5px;">≈ $${sq ? fmtNum(sq.usd_value, 2) : '--'} · 价格影响 ${sq ? sq.price_impact_pct : 0}% · VIP 费率 ${sq ? sq.fee_pct : 0.15}%</div>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn-primary btn-lg" style="flex:1;" data-action="exec-inswap" type="button">🔄 执行二层闪兑</button>
            <button class="btn-secondary btn-lg" data-action="jump-partner-api" type="button">📜 查看合约源码</button>
          </div>
        </div>

        <div class="card">
          <div class="section-head"><h2 class="section-title">💧 二层铭文 AMM 流动性做市池</h2><span class="badge badge-live">x * y = k 无托管合约</span></div>
          <div class="muted" style="font-size:12px;margin-bottom:10px;">${esc(curPool.bridge_note_zh)}</div>
          <div class="table-wrap"><table><thead><tr><th>交易对</th><th>TVL</th><th>24h 量</th><th>年化</th><th></th></tr></thead><tbody>${poolRows}</tbody></table></div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card"><div class="section-head"><h2 class="section-title">🎯 防女巫高权重空投打卡清单</h2><span class="badge badge-live">${doneCount}/${d.quests.length} · ${totalPts} 分</span></div><div class="progress-track" style="margin:4px 0 12px;"><div class="progress-fill" style="width:${questPct}%;"></div></div><div class="quest-list">${questsHtml}</div></div>
        <div class="card">
          <div class="section-head"><h2 class="section-title">💰 闲置 LTC 生息收益沙盘</h2><span class="badge badge-blue">Base cbLTC: ${fmtNum(d.cbltc.supply, 0)}</span></div>
          <div class="input-row" style="margin-bottom:10px;"><input id="yieldAmtInput" class="text-input num" type="number" value="${amt}"><button class="pill-btn" data-action="yield-amt" data-amt="100" type="button">100 LTC</button><button class="pill-btn" data-action="yield-amt" data-amt="1000" type="button">1,000 LTC</button></div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
            ${d.yield_strategies.map((s) => `<div data-action="yield-strat" data-strat="${esc(s.id)}" style="padding:10px 12px;border-radius:10px;cursor:pointer;background:${s.id === strat.id ? 'var(--accent-soft)' : 'var(--bg-elevated)'};border:1px solid ${s.id === strat.id ? 'var(--border-strong)' : 'var(--border)'};"><div style="display:flex;justify-content:space-between;"><strong>${esc(s.name_zh)}</strong><span class="up num" style="font-weight:800;">${s.apr_pct}% APR</span></div><div class="muted" style="font-size:11.5px;">${esc(s.note_zh)}</div></div>`).join('')}
          </div>
          <div style="background:var(--bg-elevated);padding:12px 15px;border-radius:10px;border:1px solid var(--border-strong);display:flex;justify-content:space-between;align-items:center;">
            <div><div class="muted" style="font-size:11.5px;">预计年化净收益</div><strong class="up num" style="font-size:21px;">+${fmtNum(estLtcYear, 2)} LTC / 年</strong></div>
            <strong class="num" style="font-size:17px;">≈ $${fmtNum(estLtcYear * d.price_usd, 0)}</strong>
          </div>
        </div>
      </div>`;

    const sInp = $('#swapAmountInput');
    if (sInp) sInp.addEventListener('change', () => { STATE.swapAmount = sInp.value.trim(); refreshSwapQuote(); });
    const yInp = $('#yieldAmtInput');
    if (yInp) yInp.addEventListener('change', () => { STATE.yieldLtcAmount = Math.max(1, Number(yInp.value || 100)); renderInswap(); });
  }

  // Real LitVM On-Chain Check-In Transaction (Chain ID 4441)
  async function sendLitvmOnchainCheckin() {
    const lv = (STATE.litvmData && STATE.litvmData.litvm) || (STATE.pulse && STATE.pulse.litvm);
    if (!window.ethereum) {
      openModal(
        '⚡ 发送真实 LitVM 二层链上打卡交易 (Chain ID 4441)',
        `<p>在装有 <strong>MetaMask（小狐狸）</strong> 或 <strong>欧易 OKX 钱包</strong> 的浏览器中点击此按钮，会真实向 <strong>LitVM LiteForge (Chain ID 4441)</strong> 广播一笔带 <code>Litepolis:PartnerCheckIn:888.ltc</code> 数据铭记的链上交互交易！</p>
         <p class="muted">我们也已写好配套的无托管打卡智能合约 <code>LitepolisPartnerRegistry.sol</code>，可在「开放生态 · 合约源码」页一键查看或通过 Hardhat 部署：</p>
         <div class="code-box">DEPLOYER_PRIVATE_KEY=0x... npx hardhat run scripts/deploy_litvm.js --network litvm_liteforge</div>`
      );
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const from = accounts[0];
      try {
        await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: lv.chain_id_hex }] });
      } catch {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: lv.chain_id_hex,
            chainName: lv.network_name,
            nativeCurrency: { name: lv.symbol, symbol: lv.symbol, decimals: 18 },
            rpcUrls: [lv.rpc_url],
            blockExplorerUrls: [lv.explorer_url],
          }],
        });
      }
      const memo = `Litepolis:V8:CheckIn:${(STATE.connectedWallet && STATE.connectedWallet.address) || 'partner.ltc'}:${Date.now()}`;
      const hexMemo = '0x' + Array.from(new TextEncoder().encode(memo)).map((b) => b.toString(16).padStart(2, '0')).join('');
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [{ from, to: from, value: '0x0', data: hexMemo }],
      });
      STATE.lastCheckinTx = txHash;
      localStorage.setItem('litepolis_checkin_tx', txHash);
      STATE.completedQuests.q1_wallet = true;
      localStorage.setItem('litepolis_quests_v8', JSON.stringify(STATE.completedQuests));
      showToast(`真实链上打卡交易已广播上 LitVM！TX: ${shortAddr(txHash, 10, 8)}`, 'success');
      renderInswap();
    } catch (err) {
      showToast(`链上打卡未完成：${err.message || err}`, 'error');
    }
  }

  // =========================================================================
  // 7. 钱包 · LiteID (.ltc) 收款名片 · 基金会生态与开放 API 控制台
  // =========================================================================
  async function loadWalletHub() {
    if (STATE.walletSubTab === 'liteid' && !STATE.profiles.length) {
      try {
        const res = await apiGet('/v1/live/profiles');
        STATE.profiles = res.profiles || [];
      } catch {}
    }
    if (STATE.walletSubTab === 'partner' && !STATE.partnerPortal) {
      try {
        STATE.partnerPortal = await apiGet('/v1/live/partner-portal');
      } catch {}
    }
    renderWalletView();
  }

  function renderWalletView() {
    let subHtml = '';
    if (STATE.walletSubTab === 'utxo') subHtml = renderWalletUtxoTab();
    else if (STATE.walletSubTab === 'liteid') subHtml = renderLiteIdTab();
    else subHtml = renderPartnerPortalTab();

    $('#view-wallet').innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div class="subtabs">
            <button class="subtab ${STATE.walletSubTab === 'utxo' ? 'active' : ''}" data-action="w-subtab" data-sub="utxo" type="button">🛡️ 钱包防误烧 &amp; 真 PSBT 提现</button>
            <button class="subtab ${STATE.walletSubTab === 'liteid' ? 'active' : ''}" data-action="w-subtab" data-sub="liteid" type="button">🪪 LiteID (.ltc) 永久收款名片</button>
            <button class="subtab ${STATE.walletSubTab === 'partner' ? 'active' : ''}" data-action="w-subtab" data-sub="partner" type="button">🤝 开放 API 调试台 &amp; 合约源码</button>
          </div>
          <span class="badge badge-silver">Official Ecosystem Partner Suite</span>
        </div>
      </div>
      ${subHtml}
    `;

    const wf = $('#walletScanForm');
    if (wf) {
      wf.addEventListener('submit', (e) => {
        e.preventDefault();
        runWalletScan($('#walletScanInput').value);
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
            avatar_emoji: $('#idEmojiField').value.trim(),
            ltc_address: $('#idLtcField').value.trim(),
            evm_address: $('#idEvmField').value.trim(),
            bio: $('#idBioField').value.trim(),
          });
          const refreshed = await apiGet('/v1/live/profiles');
          STATE.profiles = refreshed.profiles || [];
          STATE.selectedProfileHandle = res.profile.handle;
          showToast(`已成功发布并保存 ${res.profile.handle} 永久收款名片！`, 'success');
          renderWalletView();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    }
    const bcForm = $('#rawBroadcastForm');
    if (bcForm) {
      bcForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const res = await apiPost('/v1/action/broadcast-tx', { tx_hex: $('#rawBroadcastInput').value.trim() });
          showToast(`交易成功广播上主网！TXID: ${res.txid}`, 'success');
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
          <div>
            <h2 class="section-title">🛡️ 多链资产总账单 &amp; 真实主网 UTXO 红绿灯防误烧管家</h2>
            <div class="muted" style="font-size:12px;">支持输入单个地址/.ltc 域名，或用逗号隔开多个地址合并查账；自动构造真实 BIP-174 零钱合并与废铭文提现 PSBT。</div>
          </div>
          <span class="badge badge-live"><span class="live-dot"></span>主网实时 UTXO</span>
        </div>
        <form id="walletScanForm" class="input-row">
          <input id="walletScanInput" class="text-input mono" placeholder="输入 ltc1... / L... / 0x... / 888.ltc（支持逗号多地址合并）" value="${esc(STATE.walletQuery)}">
          <button class="btn-primary" type="submit">深度体检</button>
        </form>
        <div class="pill-row">
          <button class="pill-btn" data-action="scan-addr" data-addr="888.ltc" type="button">实测：888.ltc 大户 (94笔受保护铭文自动加锁拦截)</button>
          <button class="pill-btn" data-action="scan-addr" data-addr="ltc1qeuekx88205tdm2fv9yn5znmn67j3d0l8dvrqzq" type="button">实测：纯净 LTC 地址 (当场生成真实 BIP-174 提现 PSBT)</button>
          <button class="pill-btn" data-action="scan-addr" data-addr="888.ltc, 0x000000000000000000000000000000000000dEaD" type="button">实测：主网 + 二层多钱包合并总账</button>
        </div>
      </div>

      <div id="walletResultBox" style="margin-bottom:16px;">${renderWalletResultHtml()}</div>

      <div class="card">
        <div class="section-head"><h3 class="section-title">📡 莱特币主网已签名交易广播台 (Raw TX Pusher)</h3><span class="badge badge-blue">直通 litecoinspace.org 主网节点</span></div>
        <form id="rawBroadcastForm" class="input-row">
          <input id="rawBroadcastInput" class="text-input mono" placeholder="粘贴你在 Electrum-LTC / Sparrow / 插件钱包签好名的原始交易 Hex (02000000...)">
          <button class="btn-green" type="submit">广播上主网</button>
        </form>
      </div>`;
  }

  async function runWalletScan(q) {
    const cleaned = (q || '').trim();
    if (!cleaned) return;
    STATE.walletQuery = cleaned;
    STATE.utxoFilter = 'all';
    STATE.walletSubTab = 'utxo';
    if (STATE.route !== 'wallet') switchRoute('wallet');
    else renderWalletView();
    const box = $('#walletResultBox');
    if (box) box.innerHTML = `<div class="card loading-box">正在实时扫描主网 UTXO、校验每张铭文与 .ltc 域名首发归属...</div>`;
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
    if (!r) return `<div class="card muted" style="text-align:center;padding:28px;">点击上方任意「实测」按钮或输入你的地址，马上体验 UTXO 级红绿灯防误烧与真实 BIP-174 签名包生成。</div>`;
    if (r.kind === 'domain_unregistered') return `<div class="card"><h3>⚪ ${esc(r.query)} 尚未被注册</h3></div>`;
    if (r.kind === 'multi_bundle') {
      const rows = (r.accounts || []).map((a) => `<tr><td><span class="badge badge-blue">${esc(a.chain)}</span></td><td class="mono">${esc(a.input)} (${shortAddr(a.address, 8, 6)})</td><td class="num"><strong>${fmtNum(a.ltc_or_equiv, 4)} LTC</strong></td><td class="num">${fmtNum(a.inscriptions)} 张</td><td class="num">$${fmtNum(a.usd, 2)}</td></tr>`).join('');
      return `<div class="card"><div class="section-head"><div><span class="badge badge-amber">👑 ${esc(r.vip.label_zh)}</span><h3 class="section-title" style="margin-top:6px;">多地址合并全家桶总账单 (${r.count} 个账户)</h3></div><strong class="num" style="font-size:20px;">${fmtNum(r.total_ltc_equiv, 4)} LTC ($${fmtNum(r.total_usd, 2)})</strong></div><div class="table-wrap"><table><thead><tr><th>网络</th><th>账户</th><th>余额</th><th>铭文</th><th>估值</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
    }
    if (r.kind === 'evm_l2') {
      return `<div class="card"><div class="section-head"><div class="mono">${esc(r.address)}</div><span class="badge badge-amber">${esc(r.vip.label_zh)}</span></div><div class="grid-3" style="margin-bottom:0;"><div class="kpi-card"><div class="kpi-head"><span>LitVM zkLTC</span></div><div class="kpi-val num">${fmtNum(r.litvm.zkltc_balance, 4)}</div><div class="kpi-sub">交易 ${r.litvm.tx_count} 笔</div></div><div class="kpi-card"><div class="kpi-head"><span>Base cbLTC</span></div><div class="kpi-val num">${fmtNum(r.base.cbltc_balance, 4)}</div><div class="kpi-sub">$${fmtNum(r.base.cbltc_usd, 2)}</div></div><div class="kpi-card"><div class="kpi-head"><span>VIP 倍数</span></div><div class="kpi-val">${esc(r.vip.points_multiplier)}</div></div></div></div>`;
    }

    const b = r.balance;
    const ug = r.utxo_guard || { items: [] };
    const ord = r.ordinals;
    const dom = ord.domains || { active: [], duplicate: [] };
    const filtered = (ug.items || []).filter((u) => STATE.utxoFilter === 'all' || u.category === STATE.utxoFilter);
    const utxoRows = filtered
      .map(
        (u) => `<tr><td class="mono" style="font-size:11.5px;">${shortAddr(u.outpoint, 12, 8)}</td><td class="mono num"><strong>${fmtNum(u.value_ltc, 6)} LTC</strong></td><td class="num muted">${fmtNum(u.confirmations)}</td><td><span class="badge ${u.category === 'safe' ? 'badge-live' : u.category === 'reclaimable' ? 'badge-amber' : 'badge-blue'}">${esc(u.label_zh)}</span></td><td>${u.first_inscription ? `<button class="btn-ghost btn-sm" data-action="inspect-insc" data-id="${esc(u.first_inscription)}" type="button">看铭文 🔍</button>` : '--'}</td></tr>`
      )
      .join('');
    const chips = [
      ...(dom.active || []).map((n) => `<span class="domain-chip"><span class="up">✅</span><strong>${esc(n.name)}</strong></span>`),
      ...(dom.duplicate || []).map((n) => `<span class="domain-chip"><span class="down">❌</span><span>${esc(n.name)} (重名)</span></span>`),
    ].join('');

    return `
      <div class="card" style="margin-bottom:14px;">
        <div class="section-head">
          <div>
            <span class="badge badge-amber">👑 ${esc(r.vip.label_zh)}</span>
            <div class="mono" style="margin-top:5px;word-break:break-all;">${esc(r.address)}</div>
          </div>
          <button class="btn-primary" data-action="build-real-utxo-psbt" data-addr="${esc(r.address)}" type="button">
            ⚡ 生成真实 BIP-174 废卡提现 / 零钱合并 PSBT
          </button>
        </div>
        <div class="grid-4" style="margin-bottom:12px;">
          <div class="kpi-card"><div class="kpi-head"><span>总确认余额</span></div><div class="kpi-val num">${fmtNum(b.confirmed_ltc, 6)} LTC</div><div class="kpi-sub">≈ $${fmtNum(b.usd_value, 2)}</div></div>
          <div class="kpi-card"><div class="kpi-head"><span class="up">🟢 可安全花纯 LTC</span></div><div class="kpi-val num up">${fmtNum(ug.safe_spendable_ltc, 6)} LTC</div><div class="kpi-sub">${ug.safe_count} 笔纯净输出</div></div>
          <div class="kpi-card"><div class="kpi-head"><span style="color:#93c5fd;">🛡️ 加锁保护铭文押金</span></div><div class="kpi-val num">${fmtNum(ug.protected_postage_ltc, 6)} LTC</div><div class="kpi-sub">守护 ${fmtNum(ord.inscriptions_total)} 张铭文</div></div>
          <div class="kpi-card"><div class="kpi-head"><span style="color:#fcd34d;">♻️ 可提回废卡垫底钱</span></div><div class="kpi-val num">${fmtNum(ug.reclaimable_dust_ltc, 6)} LTC</div><div class="kpi-sub">${ug.reclaimable_count} 笔重名废卡</div></div>
        </div>
        ${chips ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">${chips}</div>` : ''}
        <div class="table-wrap"><table><thead><tr><th>输出点 (Outpoint)</th><th>金额</th><th>确认数</th><th>防误烧状态</th><th>铭文</th></tr></thead><tbody>${utxoRows || `<tr><td colspan="5" class="muted">暂无未花费输出</td></tr>`}</tbody></table></div>
      </div>`;
  }

  function renderLiteIdTab() {
    const list = STATE.profiles || [];
    const cur = list.find((p) => p.handle === STATE.selectedProfileHandle) || list[0];
    const cardsHtml = list
      .map(
        (p) => `
        <div class="liteid-card" style="cursor:pointer;border-color:${cur && cur.handle === p.handle ? '#38bdf8' : 'var(--border)'};" data-action="pick-liteid" data-handle="${esc(p.handle)}">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="token-avatar" style="width:38px;height:38px;font-size:18px;background:linear-gradient(135deg,#2563eb,#38bdf8);">${esc(p.avatar_emoji)}</span>
              <div><strong style="font-size:15px;">${esc(p.handle)}</strong><div class="dim" style="font-size:11px;">${esc(p.display_name)}</div></div>
            </div>
            <span class="badge badge-silver">${esc(p.role_badge)}</span>
          </div>
          <div class="muted" style="font-size:12px;">${esc(p.bio)}</div>
          <div class="mono dim" style="font-size:11px;">收款: ${shortAddr(p.ltc_address, 10, 8)}</div>
        </div>`
      )
      .join('');

    return `
      <div class="grid-2">
        <div class="card">
          <div class="section-head"><h2 class="section-title">🪪 LiteID (.ltc) 永久数字名片与全球收款码预览</h2><span class="badge badge-live">兼容 Nexus &amp; Noshi 协议</span></div>
          ${
            cur
              ? `<div class="liteid-card" style="margin-bottom:12px;">
                   <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;">
                     ${buildVisualMatrixSvg(cur.payment_uri, 106)}
                     <div style="flex:1;min-width:200px;">
                       <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
                         <span style="font-size:22px;">${esc(cur.avatar_emoji)}</span>
                         <strong style="font-size:20px;" class="silver-title">${esc(cur.handle)}</strong>
                         <span class="badge badge-live">${esc(cur.role_badge)}</span>
                       </div>
                       <div style="font-weight:600;margin-bottom:4px;">${esc(cur.display_name)}</div>
                       <div class="muted" style="font-size:12px;">${esc(cur.bio)}</div>
                     </div>
                   </div>
                   <div class="code-box" style="font-size:11px;">L1 收款: ${esc(cur.ltc_address)}\n支付链接: ${esc(cur.payment_uri)}\n${cur.evm_address ? `LitVM 二层: ${esc(cur.evm_address)}` : ''}</div>
                   <div style="display:flex;gap:8px;flex-wrap:wrap;">
                     <button class="btn-primary btn-sm" data-action="copy-text" data-txt="${esc(cur.payment_uri)}" type="button">📋 复制莱特币收款链接</button>
                     <button class="btn-secondary btn-sm" data-action="inscribe-liteid-json" data-json="${esc(cur.onchain_json)}" type="button">✍️ 将该名片刻上链永久生效</button>
                   </div>
                 </div>`
              : ''
          }
          <div style="display:grid;grid-template-columns:1fr;gap:10px;">${cardsHtml}</div>
        </div>

        <div class="card">
          <div class="section-head"><h2 class="section-title">✨ 创建 / 更新我的 .ltc 专属收款门牌（真实保存）</h2><span class="badge badge-amber">也可给 AI 智能体发链上身份证</span></div>
          <form id="saveLiteIdForm">
            <div class="grid-2" style="margin-bottom:10px;">
              <div><label class="muted" style="font-size:12px;">你的 .ltc / .lite 域名</label><input id="idHandleField" class="text-input mono" style="margin-top:4px;" placeholder="例如 boss.ltc" value="chikun.ltc" required></div>
              <div><label class="muted" style="font-size:12px;">头像徽标 Emoji</label><input id="idEmojiField" class="text-input" style="margin-top:4px;" value="🐔" maxlength="4"></div>
            </div>
            <div style="margin-bottom:10px;"><label class="muted" style="font-size:12px;">主页显示名称</label><input id="idTitleField" class="text-input" style="margin-top:4px;" value="Chikun 2027 · 莱特银旗舰店" required></div>
            <div style="margin-bottom:10px;"><label class="muted" style="font-size:12px;">绑定的主网收款地址 (ltc1... / L... / M...)</label><input id="idLtcField" class="text-input mono" style="margin-top:4px;" value="ltc1qeuekx88205tdm2fv9yn5znmn67j3d0l8dvrqzq" required></div>
            <div style="margin-bottom:10px;"><label class="muted" style="font-size:12px;">绑定的 LitVM 二层地址 (0x... 选填)</label><input id="idEvmField" class="text-input mono" style="margin-top:4px;" placeholder="0x..."></div>
            <div style="margin-bottom:12px;"><label class="muted" style="font-size:12px;">个人 / 商户 / AI 机器人简介</label><textarea id="idBioField" class="textarea-input" style="min-height:70px;">接受全球莱特币即时低费支付 · 持有 .ltc 门牌永久免续费</textarea></div>
            <button class="btn-primary btn-lg" style="width:100%;" type="submit">💾 立即发布我的 .ltc 收款名片</button>
          </form>
        </div>
      </div>`;
  }

  function renderPartnerPortalTab() {
    const p = STATE.partnerPortal;
    if (!p) return `<div class="loading-box">正在加载智能合约源码库与开放 API 控制台...</div>`;
    const curContract = p.contracts[STATE.selectedContractIdx] || p.contracts[0];

    const apiRows = (p.open_apis || [])
      .map(
        (a) => `
        <tr>
          <td><span class="badge ${a.method === 'POST' ? 'badge-amber' : 'badge-live'}">${esc(a.method)}</span></td>
          <td class="mono" style="font-size:12px;">${esc(a.path)}</td>
          <td class="muted">${esc(a.desc_zh)}</td>
          <td>
            ${
              a.method === 'GET'
                ? `<button class="btn-secondary btn-sm" data-action="test-open-api" data-path="${esc(a.path)}" type="button">在线实测 ▶</button>`
                : '<span class="dim" style="font-size:11px;">POST JSON</span>'
            }
          </td>
        </tr>`
      )
      .join('');

    return `
      <div class="grid-4">
        ${(p.ecosystem_pillars || []).map((ep) => `<div class="kpi-card"><strong style="font-size:13.5px;color:#e2e8f0;">🤝 ${esc(ep.org)}</strong><div class="muted" style="font-size:12px;margin-top:4px;">${esc(ep.synergy_zh)}</div></div>`).join('')}
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="section-head">
            <h2 class="section-title">⚡ 开放 REST API 在线调试台 (Open API Playground)</h2>
            <span class="badge badge-live">供钱包、量化与生态伙伴免费调用</span>
          </div>
          <div class="table-wrap" style="margin-bottom:12px;">
            <table><thead><tr><th>方法</th><th>接口路径</th><th>功能说明</th><th>实测</th></tr></thead><tbody>${apiRows}</tbody></table>
          </div>
          <div class="muted" style="font-size:11.5px;margin-bottom:4px;">实时响应输出 (${esc(STATE.apiPlayPath)})：</div>
          <div class="code-box" id="apiPlayResultBox">${esc(STATE.apiPlayOutput || '点击上方任意「在线实测 ▶」按钮，当场拉取真实链上 JSON 返回与 curl 调用示例...')}</div>
        </div>

        <div class="card">
          <div class="section-head">
            <h2 class="section-title">📜 无托管 Solidity 智能合约源码 &amp; 全节点部署包</h2>
            <button class="btn-amber btn-sm" data-action="dl-vps-script" type="button">💾 下载海外全节点一键装机脚本</button>
          </div>
          <div class="subtabs" style="margin-bottom:10px;">
            ${p.contracts.map((c, idx) => `<button class="subtab ${idx === STATE.selectedContractIdx ? 'active' : ''}" data-action="pick-contract" data-idx="${idx}" type="button">${esc(c.filename)}</button>`).join('')}
          </div>
          <div class="muted" style="font-size:12px;margin-bottom:8px;">${esc(curContract.title_zh)}（共 ${curContract.lines} 行 Solidity ^0.8.24，零管理员挪用权限）：</div>
          <div class="code-box" style="max-height:330px;">${esc(curContract.source)}</div>
        </div>
      </div>`;
  }

  // Multi-Wallet Modal
  function openWalletModal() {
    const hasLitescribe = !!window.litescribe;
    const hasUnisat = !!window.unisat;
    const hasOkx = !!(window.okxwallet && (window.okxwallet.litecoin || window.okxwallet.request));
    const hasEvm = !!window.ethereum;
    openModal(
      '连接莱特币主网 / LitVM 二层钱包（100% 免托管）',
      `<button class="wallet-option" data-action="connect-provider" data-prov="litescribe" type="button"><div><strong>🟠 Litescribe Wallet</strong><div class="dim" style="font-size:11.5px;">莱特币原生 LTC-20 / 域名 / PSBT 签名与 MWEB 插件</div></div><span class="badge ${hasLitescribe ? 'badge-live' : ''}">${hasLitescribe ? '点击连接' : '未检测到'}</span></button>
       <button class="wallet-option" data-action="connect-provider" data-prov="unisat" type="button"><div><strong>🟡 UniSat 兼容钱包</strong><div class="dim" style="font-size:11.5px;">支持标准 Ordinals 铭刻与 BIP-174 signPsbt</div></div><span class="badge ${hasUnisat ? 'badge-live' : ''}">${hasUnisat ? '点击连接' : '未检测到'}</span></button>
       <button class="wallet-option" data-action="connect-provider" data-prov="okx" type="button"><div><strong>⚫ OKX 欧易多链钱包</strong><div class="dim" style="font-size:11.5px;">同时支持 Litecoin 主网与 LitVM 二层 EVM</div></div><span class="badge ${hasOkx ? 'badge-live' : ''}">${hasOkx ? '点击连接' : '未检测到'}</span></button>
       <button class="wallet-option" data-action="connect-provider" data-prov="evm" type="button"><div><strong>🦊 MetaMask 小狐狸钱包</strong><div class="dim" style="font-size:11.5px;">支持 LitVM 二层真实链上打卡、InSwap 与 Base cbLTC</div></div><span class="badge ${hasEvm ? 'badge-live' : ''}">${hasEvm ? '点击连接' : '未检测到'}</span></button>
       <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);">
         <strong style="display:block;margin-bottom:6px;">🔍 免装插件 · 绑定公开收款地址或 .ltc 门牌体验全功能：</strong>
         <div class="input-row"><input id="manualBindAddrInput" class="text-input mono" value="888.ltc"><button class="btn-primary" data-action="bind-readonly-addr" type="button">绑定并体检</button></div>
       </div>`
    );
  }

  async function connectProvider(prov) {
    try {
      if (prov === 'litescribe' && window.litescribe) {
        const accs = await window.litescribe.requestAccounts();
        if (accs && accs[0]) STATE.connectedWallet = { provider: 'Litescribe', address: accs[0], chain: 'LTC' };
      } else if (prov === 'unisat' && window.unisat) {
        const accs = await window.unisat.requestAccounts();
        if (accs && accs[0]) STATE.connectedWallet = { provider: 'UniSat', address: accs[0], chain: 'LTC' };
      } else if (prov === 'okx' && window.okxwallet) {
        if (window.okxwallet.litecoin) {
          const r = await window.okxwallet.litecoin.connect();
          STATE.connectedWallet = { provider: 'OKX-LTC', address: r.address, chain: 'LTC' };
        } else {
          const accs = await window.okxwallet.request({ method: 'eth_requestAccounts' });
          STATE.connectedWallet = { provider: 'OKX-EVM', address: accs[0], chain: 'EVM' };
        }
      } else if (prov === 'evm' && window.ethereum) {
        const accs = await window.ethereum.request({ method: 'eth_requestAccounts' });
        if (accs && accs[0]) STATE.connectedWallet = { provider: 'MetaMask', address: accs[0], chain: 'EVM' };
      } else {
        showToast('当前环境未装该插件，可直接用下方「免装插件绑定地址」开启全部功能！', 'info');
        return;
      }
      if (STATE.connectedWallet) {
        closeModal();
        updateWalletButton();
        runWalletScan(STATE.connectedWallet.address);
      }
    } catch (err) {
      showToast(err.message || String(err), 'error');
    }
  }

  async function addLitvmChain() {
    const lv = (STATE.litvmData && STATE.litvmData.litvm) || (STATE.pulse && STATE.pulse.litvm);
    if (!lv) return;
    if (!window.ethereum) {
      openModal('添加 LitVM LiteForge 网络参数', `<div class="code-box">网络名称: ${esc(lv.network_name)}\nRPC URL: ${esc(lv.rpc_url)}\nChain ID: ${lv.chain_id}\n符号: ${esc(lv.symbol)}\n区块浏览器: ${esc(lv.explorer_url)}</div>`);
      return;
    }
    try {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [{ chainId: lv.chain_id_hex, chainName: lv.network_name, nativeCurrency: { name: lv.symbol, symbol: lv.symbol, decimals: 18 }, rpcUrls: [lv.rpc_url], blockExplorerUrls: [lv.explorer_url] }],
      });
      showToast('已将 LitVM 二层加入你的钱包！', 'success');
    } catch (err) {
      showToast(err.message || String(err), 'error');
    }
  }

  // =========================================================================
  // Global Delegated Actions (100% CSP Safe)
  // =========================================================================
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const act = el.dataset.action;

    if (act === 'nav') {
      if (el.dataset.route === 'ltc20') STATE.ltc20Mode = 'board';
      switchRoute(el.dataset.route);
    } else if (act === 'nav-mining') {
      STATE.explorerTab = 'mining';
      switchRoute('explorer');
    } else if (act === 'nav-exp-blocks') {
      STATE.explorerTab = 'blocks';
      switchRoute('explorer');
    } else if (act === 'nav-liteid') {
      STATE.walletSubTab = 'liteid';
      switchRoute('wallet');
    } else if (act === 'jump-partner-api') {
      STATE.walletSubTab = 'partner';
      switchRoute('wallet');
    } else if (act === 'toggle-lang') {
      STATE.lang = STATE.lang === 'zh' ? 'en' : 'zh';
      applyStaticI18n();
      if (STATE.route === 'overview') renderOverview();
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
      updateWalletButton();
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
        showToast(`已成功撤下挂单 ${el.dataset.lid}`, 'success');
        loadMarket();
      } catch (err) {
        showToast(err.message, 'error');
      }
    } else if (act === 'exec-sweep-psbt') {
      const cards = (STATE.marketDetail && STATE.marketDetail.cards) || [];
      const chosen = cards.filter((c) => STATE.selectedCards[c.card_id]).map((c) => ({
        id: c.card_id,
        price_ltc: c.total_ltc,
        seller_address: c.seller,
        outpoint: c.outpoint || '',
      }));
      launchBuyPsbtModal(chosen, `${STATE.marketTicker.toUpperCase()} × ${chosen.length} 张卡`);
    } else if (act === 'buy-single-psbt') {
      launchBuyPsbtModal(
        [{ id: el.dataset.name, price_ltc: Number(el.dataset.ltc), seller_address: el.dataset.seller || '', outpoint: el.dataset.op || '' }],
        el.dataset.name
      );
    } else if (act === 'sign-psbt-wallet') {
      const p = STATE._lastPsbt;
      if (!p) return;
      const w = window.litescribe || window.unisat;
      if (!w || !w.signPsbt) {
        showToast('未检测到浏览器 Litescribe/UniSat 插件，可直接点旁边「下载 .psbt」进桌面钱包签名！', 'info');
        return;
      }
      try {
        const signedHex = await w.signPsbt(p.psbt_hex);
        if ($('#modalBroadcastHex')) $('#modalBroadcastHex').value = signedHex;
        showToast('钱包签名成功！点击下方「广播上主网」即可完成链上交割。', 'success');
      } catch (err) {
        showToast(`签名取消：${err.message || err}`, 'error');
      }
    } else if (act === 'download-psbt-file') {
      const p = STATE._lastPsbt;
      if (!p) return;
      downloadFile(`litepolis-${p.unsigned_txid.slice(0, 10)}.psbt`, base64ToBytes(p.psbt_base64), 'application/octet-stream');
      showToast('已下载标准 BIP-174 .psbt 文件！', 'success');
    } else if (act === 'copy-psbt-b64') {
      const p = STATE._lastPsbt;
      if (p && navigator.clipboard) {
        await navigator.clipboard.writeText(p.psbt_base64);
        showToast('已复制 PSBT Base64！', 'success');
      }
    } else if (act === 'broadcast-modal-hex') {
      const hx = ($('#modalBroadcastHex') && $('#modalBroadcastHex').value.trim()) || '';
      try {
        const res = await apiPost('/v1/action/broadcast-tx', { tx_hex: hx });
        showToast(`广播成功！TXID: ${res.txid}`, 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    } else if (act === 'verify-domain-live') {
      const nm = el.dataset.name;
      openModal(`正在链上核验 ${nm}...`, `<div class="loading-box">正在查询 index.noshi.cc 首发记录...</div>`);
      try {
        const res = await apiGet(`/v1/live/domain?names=${encodeURIComponent(nm)}`);
        const it = (res.names || [])[0] || {};
        const reg = it.registration || {};
        openModal(
          `链上首发核验结果：${nm}`,
          it.status === 'registered'
            ? `<div class="toast success">✅ 确认为链上首发有效头号域名！</div><div class="table-wrap"><table><tbody><tr><td class="muted">铭文号</td><td class="mono">#${fmtNum(reg.number)}</td></tr><tr><td class="muted">刻录区块</td><td class="mono">#${fmtNum(reg.height)}</td></tr><tr><td class="muted">持有人</td><td class="mono">${esc(reg.owner)}</td></tr></tbody></table></div>`
            : `<div class="toast">⚪ 该名称尚未注册，可立即抢注！</div>`
        );
      } catch (err) {
        openModal('核验失败', `<div class="toast error">${esc(err.message)}</div>`);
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
      if (!mid) { showToast('请输入清单铭文 ID', 'error'); return; }
      try {
        const res = await apiGet(`/v1/permaweb/inspect?id=${encodeURIComponent(mid)}`);
        openModal('链上永久档案清单', `<div class="code-box">${esc(JSON.stringify(res, null, 2))}</div>`);
      } catch (err) {
        showToast(err.message, 'error');
      }
    } else if (act === 'fee-tier') {
      STATE.feeTier = el.dataset.tier;
      renderInscribe();
    } else if (act === 'create-real-inscribe-order') {
      const est = estimateOrderCheckout();
      try {
        const res = await apiPost('/v1/action/create-inscribe-order', {
          mode: STATE.inscribeTab,
          summary: est.summaryLabel,
          recipient: STATE.recipientAddr,
          fee_rate: est.rate,
          total_ltc: est.totalLtc,
          items: est.itemsPayload,
        });
        const o = res.order;
        const ordersData = await apiGet('/v1/live/inscribe-orders');
        STATE.inscribeOrders = ordersData.orders || [];
        renderInscribe();
        downloadFile(`${o.order_id}.yaml`, o.batch_yaml, 'text/yaml;charset=utf-8');
        showToast(`批处理订单 ${o.order_id} 已入库并自动下载 ord-batch.yaml 上链文件！`, 'success');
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
      openModal(
        `🔄 InSwap 二层合约调用预览 (${sq ? sq.pair : ''})`,
        `<p>支付 <strong>${sq ? sq.amount_in : ''} ${sq ? esc(sq.in_symbol) : ''}</strong> → 兑换约 <strong>${sq ? fmtNum(sq.amount_out, 2) : ''} ${sq ? esc(sq.out_symbol) : ''}</strong>（VIP 费率 ${sq ? sq.fee_pct : ''}%）。</p>
         <div class="code-box">合约: LTC20LitVMPool.sol (Chain ID 4441)\n方法: ${sq && sq.side === 'BUY' ? 'swapExactZkLtcForToken' : 'swapExactTokenForZkLtc'}(amountIn, minOut=${sq ? sq.min_received : 0}, msg.sender)</div>`
      );
    } else if (act === 'toggle-quest') {
      const qid = el.dataset.quest;
      STATE.completedQuests[qid] = !STATE.completedQuests[qid];
      localStorage.setItem('litepolis_quests_v8', JSON.stringify(STATE.completedQuests));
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
      openModal('正在从主网构造真实 UTXO 合并/提现 PSBT...', `<div class="loading-box">正在核验每笔 UTXO 铭文安全锁...</div>`);
      try {
        const res = await apiPost('/v1/action/build-utxo-psbt', { address: el.dataset.addr, feerate_lit_vb: 1 });
        STATE._lastPsbt = res;
        openModal(
          `✅ 真实 BIP-174 免托管合并/提现 PSBT 已生成`,
          `<div class="toast success" style="margin-bottom:10px;">已安全合并 ${res.inputs_merged} 笔可用输出（自动锁死保护了 ${res.protected_locked} 笔含铭文输出），净提取 <strong>${res.net_reclaimed_ltc} LTC</strong> 回原地址！</div>
           <div class="code-box" style="max-height:120px;margin-bottom:12px;">${esc(res.psbt_base64)}</div>
           <div style="display:flex;gap:8px;">
             <button class="btn-primary" data-action="download-psbt-file" type="button">💾 下载标准 .psbt 文件</button>
             <button class="btn-secondary" data-action="copy-psbt-b64" type="button">📋 复制 Base64</button>
           </div>`
        );
      } catch (err) {
        openModal('🛡️ 防误烧安全拦截生效', `<div class="toast success">${esc(err.message)}</div>`);
      }
    } else if (act === 'pick-liteid') {
      STATE.selectedProfileHandle = el.dataset.handle;
      renderWalletView();
    } else if (act === 'copy-text') {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(el.dataset.txt);
        showToast('已复制到剪贴板！', 'success');
      }
    } else if (act === 'inscribe-liteid-json') {
      STATE.inscribeTab = 'text';
      STATE.plainTextVal = el.dataset.json;
      STATE.plainBatchLines = false;
      switchRoute('inscribe');
      showToast('已将你的 LiteID 链上档案配置带入铭刻台！', 'success');
    } else if (act === 'test-open-api') {
      const pth = el.dataset.path;
      STATE.apiPlayPath = pth;
      const box = $('#apiPlayResultBox');
      if (box) box.textContent = `正在请求 ${pth} ...`;
      try {
        const res = await apiGet(pth);
        STATE.apiPlayOutput = `# curl -sS "http://127.0.0.1:8780${pth}" | jq .\n` + JSON.stringify(res, null, 2).slice(0, 2200);
        if ($('#apiPlayResultBox')) $('#apiPlayResultBox').textContent = STATE.apiPlayOutput;
      } catch (err) {
        if ($('#apiPlayResultBox')) $('#apiPlayResultBox').textContent = `Error: ${err.message}`;
      }
    } else if (act === 'pick-contract') {
      STATE.selectedContractIdx = Number(el.dataset.idx);
      renderWalletView();
    } else if (act === 'dl-vps-script') {
      const s = STATE.partnerPortal && STATE.partnerPortal.vps_script;
      if (s) {
        downloadFile('setup-litepolis-fullnode-vps.sh', s, 'text/x-shellscript');
        showToast('已下载海外全节点 Ubuntu VPS 一键装机脚本！', 'success');
      }
    }
  });

  $('#globalSearchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    handleUniversalSearch($('#globalSearchInput').value);
  });

  $('#modalBackdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modalBackdrop') closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      $('#globalSearchInput').focus();
    }
    if (e.key === 'Escape') closeModal();
  });

  loadOverview();
})();
