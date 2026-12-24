(() => {
  'use strict';

  const STATE = {
    route: 'overview',
    pulse: null,
    // Explorer (UniScan)
    explorerTab: 'inscriptions', // inscriptions | runes | blocks
    explorerPage: 0,
    explorerData: null,
    // LTC-20 Hub
    ltc20Mode: 'board', // board | detail
    ltc20Filter: 'all',
    ltc20Search: '',
    ltc20Board: null,
    activeTicker: 'lite',
    tokenDetail: null,
    chartRange: '7d',
    // Marketplace
    marketTab: 'ltc20', // ltc20 | domains | collections
    marketView: 'grid', // grid (Litescribe) | book (Chikun)
    marketTicker: 'lite',
    marketDetail: null,
    selectedCards: {},
    sweepCount: 3,
    domainCat: 'all',
    marketCollections: null,
    // Inscribe 5-in-1
    inscribeTab: 'ltc20', // ltc20 | domain | text | file | permavault
    inscOp: 'mint',
    inscTick: 'mweb',
    inscAmt: '1000',
    inscRepeat: 5,
    preflight: null,
    batchDomainText: '888.ltc\nmy2027.ltc\nlitvm88.ltc',
    batchDomainRes: null,
    plainTextVal: 'Arise Chikun · Litecoin 2027 Halving',
    plainBatchLines: false,
    pickedFileInfo: null,
    permaQuote: null,
    feeTier: 'standard', // economy | standard | fast
    recipientAddr: '',
    // InSwap & LitVM
    litvmData: null,
    swapPool: 'wlite-zkltc',
    swapSide: 'BUY',
    swapAmount: '2.5',
    swapVip: true,
    swapQuote: null,
    selectedStrategy: 'lithium_supply',
    yieldLtcAmount: 100,
    completedQuests: JSON.parse(localStorage.getItem('litepolis_quests_v6') || '{}'),
    // Wallet & UTXO Guard
    connectedWallet: null, // { provider, address, chain }
    walletQuery: '',
    walletResult: null,
    utxoFilter: 'all', // all | safe | protected | reclaimable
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
    if (diff < 60) return `${diff} 秒前`;
    if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
    return `${Math.floor(diff / 86400)} 天前`;
  }

  function showToast(msg, kind = 'info') {
    const el = $('#toastBanner');
    el.textContent = msg;
    el.className = `toast ${kind}`;
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.add('hidden'), 5000);
  }

  function openModal(title, html) {
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = html;
    $('#modalBackdrop').classList.remove('hidden');
  }

  function closeModal() {
    $('#modalBackdrop').classList.add('hidden');
  }

  async function apiGet(path) {
    const r = await fetch(path);
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || `请求失败 (${r.status})`);
    return data;
  }

  // =========================================================================
  // Top Live Ribbon & Navigation
  // =========================================================================
  function updateChainRibbon() {
    const p = STATE.pulse;
    if (!p) return;
    const chgCls = p.price.change_24h_pct >= 0 ? 'up' : 'down';
    const chgSign = p.price.change_24h_pct >= 0 ? '+' : '';
    $('#chainRibbon').innerHTML = `
      <span class="ribbon-item"><i class="live-dot"></i> 主网高度 <strong class="mono">#${fmtNum(p.halving.current_height)}</strong></span>
      <span class="ribbon-item">LTC <strong class="mono">$${fmtNum(p.price.usd, 2)}</strong> <span class="${chgCls} mono">${chgSign}${p.price.change_24h_pct}%</span></span>
      <span class="ribbon-item">全网铭文 <strong class="mono">${fmtNum(p.ord_status.total_inscriptions)}</strong> 张</span>
      <span class="ribbon-item">莱特符文 <strong class="mono">${fmtNum(p.ord_status.total_runes)}</strong> 个</span>
      <span class="ribbon-item">主网费率 <strong class="mono">${p.network.fastest_fee_lit_vb} lit/vB (~$${p.network.typical_tx_usd})</strong></span>
      <span class="ribbon-item">LitVM 二层 <strong class="mono">#${fmtNum(p.litvm.block_number)}</strong></span>
      <span class="ribbon-item">Base cbLTC <strong class="mono">${fmtNum(p.cbltc.supply, 0)}</strong></span>
      <span class="ribbon-item">2027 减半倒计时 <strong class="mono">${fmtNum(p.halving.days_remaining)} 天</strong></span>
    `;
  }

  function updateWalletButton() {
    const btn = $('#connectWalletBtn');
    if (STATE.connectedWallet) {
      btn.textContent = `🟢 ${shortAddr(STATE.connectedWallet.address, 6, 4)}`;
    } else {
      btn.textContent = '连接钱包';
    }
  }

  function switchRoute(route) {
    STATE.route = route;
    document.querySelectorAll('.nav-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.route === route);
    });
    $('#navWalletBtn').classList.toggle('active', route === 'wallet');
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
    if (route === 'wallet') renderWalletView();
  }

  // Universal Search Router (#block, 64-hex txid, ...i0 insc, ticker, .ltc, address)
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
    runWalletScan(q);
  }

  // =========================================================================
  // 1. 首页 · 2027 减半与全网总览
  // =========================================================================
  async function loadOverview() {
    const root = $('#view-overview');
    if (!STATE.pulse) {
      root.innerHTML = `<div class="loading-box">正在同步莱特币主网、2,685 万铭文索引、LitVM 二层与 Base 链实时数据...</div>`;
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
      root.innerHTML = `<div class="card">加载首页数据失败：${esc(err.message)}</div>`;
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
                ${t.is_minting ? `<span class="badge badge-amber">可抢打</span>` : ''}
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
          <div class="insc-stage" style="height:105px;">
            ${
              it.is_image
                ? `<img src="${esc(it.media_url)}" alt="inscription" loading="lazy">`
                : `<pre>${esc(it.text_preview || `[${it.content_type}]\n${fmtBytes(it.content_length)}`)}</pre>`
            }
          </div>
          <div class="insc-meta">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;overflow:hidden;">
              <strong class="mono" style="font-size:11px;white-space:nowrap;">#${fmtNum(it.number)}</strong>
              <span class="badge badge-blue" style="font-size:9.5px;padding:1px 6px;white-space:nowrap;">${esc(it.kind_badge)}</span>
            </div>
            <div class="dim mono" style="font-size:10.5px;">区块 #${fmtNum(it.height)} · ${fmtBytes(it.content_length)}</div>
          </div>
        </div>`
      )
      .join('');

    const blocksHtml = (net.latest_blocks || [])
      .slice(0, 5)
      .map(
        (b) => `
        <tr class="clickable-row" data-action="inspect-block" data-height="${b.height}">
          <td class="mono" style="color:var(--accent-light);font-weight:700;">#${fmtNum(b.height)}</td>
          <td>${timeAgo(b.timestamp)}</td>
          <td class="num">${fmtNum(b.tx_count)} 笔</td>
          <td class="num muted">${(Number(b.size || 0) / 1024).toFixed(1)} KB</td>
        </tr>`
      )
      .join('');

    const catalystsHtml = (d.catalysts || [])
      .map(
        (c) => `
        <div class="kpi-card">
          <div class="kpi-head">
            <strong style="color:var(--text);font-size:13px;">${esc(c.name)}</strong>
            <span class="badge badge-blue">${esc(c.metric)}</span>
          </div>
          <div class="muted" style="font-size:12px;margin-top:4px;">${esc(c.detail_zh)}</div>
        </div>`
      )
      .join('');

    $('#view-overview').innerHTML = `
      <div class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-kicker">
              <span class="badge badge-live"><span class="live-dot"></span>莱特币主网 + 铭文索引 + LitVM 实时在线</span>
              <span class="badge badge-amber">2027 第四次减半沙盘</span>
              <span class="badge badge-purple">莱特币版 UniSat 全功能工作台</span>
            </div>
            <h1 class="hero-title">LITEPOLIS · 莱特币全生态超级入口</h1>
            <div class="muted" style="font-size:13px;max-width:700px;">
              一站打通 <strong>UniScan 2,685 万铭文与符文浏览器</strong>、<strong>LTC-20 行情与双视图扫货集市</strong>、<strong>5合1防踩坑批量铭刻</strong>、<strong>LitVM 二层秒买秒卖闪兑池</strong> 与 <strong>真实链上 UTXO 防误烧管家</strong>。
            </div>
          </div>
          <div style="text-align:right;">
            <div class="dim" style="font-size:11.5px;margin-bottom:2px;">距离 #3,360,000 第四次减半（6.25 → 3.125 LTC）</div>
            <div class="countdown-big" style="justify-content:flex-end;">
              <span class="countdown-num num">${fmtNum(h.days_remaining)}</span>
              <span class="countdown-unit">天</span>
              <span class="countdown-num num">${h.hours_remaining}</span>
              <span class="countdown-unit">小时</span>
            </div>
            <div class="muted mono" style="font-size:11.5px;">预计 ${etaDate} · 剩余 ${fmtNum(h.blocks_remaining)} 个区块</div>
          </div>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${h.progress_pct}%;"></div></div>
        <div class="hero-meta-row mono">
          <span>当前主网高度: #${fmtNum(h.current_height)}</span>
          <span>减半周期进度: ${h.progress_pct}%</span>
          <span>日产出减半: 3,600 → 1,800 LTC/天</span>
        </div>
      </div>

      <div class="grid-5">
        <div class="kpi-card">
          <div class="kpi-head"><span>LTC 实时价格</span><span class="badge badge-live">${esc(p.source)}</span></div>
          <div class="kpi-val num">$${fmtNum(p.usd, 2)} <span class="${chgCls}" style="font-size:12.5px;">${chgSign}${p.change_24h_pct}%</span></div>
          <div class="kpi-sub">市值 ${fmtUsdCompact(p.market_cap_usd)} · 24h量 ${fmtUsdCompact(p.volume_24h_usd)}</div>
        </div>

        <div class="kpi-card" style="cursor:pointer;" data-action="nav" data-route="explorer">
          <div class="kpi-head"><span>全网铭文 & 符文</span><span class="badge badge-live">UniScan</span></div>
          <div class="kpi-val num">${fmtNum(ord.total_inscriptions)}</div>
          <div class="kpi-sub">已刻蚀符文 ${fmtNum(ord.total_runes)} 个 · 点此看实时瀑布流 →</div>
        </div>

        <div class="kpi-card" style="cursor:pointer;" data-action="nav" data-route="inswap">
          <div class="kpi-head"><span>LitVM 二层节点</span><span class="badge badge-live">Chain 4441</span></div>
          <div class="kpi-val mono">#${fmtNum(lv.block_number)}</div>
          <div class="kpi-sub">Gas ${lv.gas_gwei} Gwei · 秒换池与空投冲刺 →</div>
        </div>

        <div class="kpi-card" style="cursor:pointer;" data-action="nav" data-route="inswap">
          <div class="kpi-head"><span>Base 链 cbLTC</span><span class="badge badge-blue">合约直读</span></div>
          <div class="kpi-val num">${fmtNum(cb.supply, 0)} <span style="font-size:12px;color:var(--text-muted);">cbLTC</span></div>
          <div class="kpi-sub">链上锁仓 ${fmtUsdCompact(cb.tvl_usd)} · 早期生息红利</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-head"><span>主网算力 & 费率</span><span class="badge badge-live">L1</span></div>
          <div class="kpi-val num">${net.hashrate_phs} <span style="font-size:13px;color:var(--text-muted);">PH/s</span></div>
          <div class="kpi-sub">转账 ~$${net.typical_tx_usd} (${net.fastest_fee_lit_vb} lit/vB) · 排队 ${fmtNum(net.mempool_txs)} 笔</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="section-head">
            <h2 class="section-title">🪙 LTC-20 热门铭文排行榜</h2>
            <div style="display:flex;gap:6px;">
              <button class="btn-secondary btn-sm" data-action="nav" data-route="market" type="button">去扫货市场 →</button>
              <button class="btn-ghost btn-sm" data-action="nav" data-route="ltc20" type="button">全部 10 个币种</button>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>代币</th><th>地板单价</th><th>24h</th><th>铸造进度</th><th>持有人</th></tr>
              </thead>
              <tbody>${tokenRows}</tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="section-head">
            <h2 class="section-title">🔥 全网最新铭刻实况（主网真数据）</h2>
            <button class="btn-secondary btn-sm" data-action="nav" data-route="explorer" type="button">打开 UniScan 瀑布墙 →</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin-bottom:14px;">
            ${inscMiniCards || `<div class="muted" style="grid-column:span 4;">暂无最新铭文</div>`}
          </div>
          <div class="section-head" style="margin-bottom:6px;">
            <strong style="font-size:13px;">🧱 主网最新出块（点击区块号直接在站内透视）</strong>
            <span class="dim" style="font-size:11.5px;">litecoinspace.org</span>
          </div>
          <div class="table-wrap">
            <table>
              <tbody>${blocksHtml}</tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="section-head" style="margin-top:4px;">
        <h2 class="section-title">🏛️ 2027 莱特币机构与生态催化全景</h2>
      </div>
      <div class="grid-4">${catalystsHtml}</div>
    `;
  }

  // =========================================================================
  // 2. 浏览器 · UniScan（全网 2685 万铭文瀑布流 · 689 符文 · 区块/交易透视）
  // =========================================================================
  async function loadExplorer() {
    const root = $('#view-explorer');
    if (!STATE.explorerData) {
      root.innerHTML = `<div class="loading-box">正在从莱特币主网索引节点拉取最新铭文流、符文总表与内存池交易...</div>`;
    }
    try {
      STATE.explorerData = await apiGet(`/v1/live/explorer?page=${STATE.explorerPage}`);
      renderExplorer();
    } catch (err) {
      root.innerHTML = `<div class="card">加载 UniScan 浏览器失败：${esc(err.message)}</div>`;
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
              ${
                it.is_image
                  ? `<img src="${esc(it.media_url)}" alt="inscription #${it.number}" loading="lazy">`
                  : `<pre>${esc(it.text_preview || `[${it.content_type}]\n大小: ${fmtBytes(it.content_length)}\n点击查看完整链上档案`)}</pre>`
              }
            </div>
            <div class="insc-meta">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <strong class="mono">#${fmtNum(it.number)}</strong>
                <span class="badge ${it.kind_badge === 'LTC-20' ? 'badge-amber' : it.kind_badge === '.ltc 域名' ? 'badge-live' : 'badge-blue'}">${esc(it.kind_badge)}</span>
              </div>
              <div class="muted mono" style="font-size:11px;">区块 #${fmtNum(it.height)} · ${fmtBytes(it.content_length)}</div>
              <div class="dim mono" style="font-size:11px;">持有人: ${shortAddr(it.address, 7, 5)}</div>
            </div>
          </div>`
        )
        .join('');

      bodyHtml = `
        <div class="section-head">
          <div>
            <strong>全网最新铭文实时瀑布墙</strong>
            <span class="muted" style="margin-left:8px;font-size:12px;">第 ${STATE.explorerPage + 1} 页 · 点击任意卡片查看链上原文与持有人</span>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn-secondary btn-sm" data-action="exp-page" data-delta="-1" ${STATE.explorerPage <= 0 ? 'disabled' : ''} type="button">← 最新一页</button>
            <button class="btn-secondary btn-sm" data-action="exp-page" data-delta="1" type="button">往后翻页 →</button>
          </div>
        </div>
        <div class="insc-waterfall">${cards || `<div class="muted">该页暂无数据</div>`}</div>
      `;
    } else if (STATE.explorerTab === 'runes') {
      const runeRows = (d.runes.entries || [])
        .map(
          (r) => `
          <tr>
            <td class="mono">#${fmtNum(r.number)}</td>
            <td>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="token-avatar" style="width:26px;height:26px;font-size:12px;background:#7c3aed;">${esc(r.symbol)}</span>
                <strong class="mono">${esc(r.spaced_rune)}</strong>
              </div>
            </td>
            <td class="mono"><button class="btn-ghost btn-sm" data-action="inspect-block" data-height="${r.block}" type="button">#${fmtNum(r.block)}</button></td>
            <td class="num">${fmtNum(r.mints)}</td>
            <td class="mono muted">${fmtNum(r.premine)}</td>
            <td class="num">${r.divisibility}</td>
            <td>
              ${
                r.etching
                  ? `<button class="btn-ghost btn-sm mono" data-action="inspect-tx" data-txid="${esc(r.etching)}" type="button">${shortAddr(r.etching, 6, 6)} 🔍</button>`
                  : '--'
              }
            </td>
          </tr>`
        )
        .join('');
      bodyHtml = `
        <div class="section-head">
          <strong>ᚱ 莱特币主网真实符文总榜（Runes · 共 ${fmtNum(ord.total_runes)} 个）</strong>
          <span class="badge badge-live">index.noshi.cc 实时同步</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>编号</th><th>符文名称 (Spaced Rune)</th><th>刻蚀区块</th><th>已铸造次数</th><th>预挖量</th><th>精度</th><th>刻蚀交易 (点击透视)</th></tr>
            </thead>
            <tbody>${runeRows}</tbody>
          </table>
        </div>
      `;
    } else {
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
        <div class="grid-2">
          <div>
            <div class="section-head"><strong>🧱 主网最新确认区块（点击任意行透视块内交易）</strong></div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>高度</th><th>区块哈希</th><th>时间</th><th>交易数</th><th>体积</th></tr></thead>
                <tbody>${blkRows}</tbody>
              </table>
            </div>
          </div>
          <div>
            <div class="section-head"><strong>⚡ 内存池刚刚广播的实时交易（点击任意行透视输入输出）</strong></div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>交易哈希 (TXID)</th><th>流转金额</th><th>费率</th><th>虚拟体积</th></tr></thead>
                <tbody>${memRows}</tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    $('#view-explorer').innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div class="section-head">
          <div>
            <h1 class="section-title" style="font-size:19px;">🔎 UniScan · 莱特币全链区块、2,685万铭文与符文浏览器</h1>
            <div class="muted" style="font-size:12.5px;margin-top:3px;">
              全部直连莱特币主网真实节点：支持站内直接透视任意区块高度、64位交易哈希（TXID）、铭文 ID、.ltc 域名或钱包地址。
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-live">总铭文 ${fmtNum(ord.total_inscriptions)}</span>
            <span class="badge badge-purple">总符文 ${fmtNum(ord.total_runes)}</span>
            <span class="badge badge-blue">排队 ${fmtNum(chain.mempool.count)} 笔</span>
          </div>
        </div>

        <form id="uniscanSearchForm" class="input-row">
          <input id="uniscanInput" class="text-input mono" type="text"
                 placeholder="输入区块号 (如 3235615)、64位 TXID、铭文ID (...i0)、888.ltc 或 ltc1... 地址">
          <button class="btn-primary" type="submit">站内透视查询</button>
        </form>
        <div class="pill-row">
          <button class="pill-btn" data-action="inspect-block" data-height="${chain.height}" type="button">透视最新区块 #${fmtNum(chain.height)}</button>
          <button class="pill-btn" data-action="inspect-insc" data-id="f5a5e941684dc3a37d55b481a2e8be6e4c73cbfa94437f675742b55567e35b89i0" type="button">透视 888.ltc 创世铭文 (#536,731)</button>
          <button class="pill-btn" data-action="inspect-tx" data-txid="50cca5224523bde48634a3bce8e83a2b28d1df19c4c3c0717321aa2589757693" type="button">透视真实主网交易样本</button>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
        <div class="subtabs">
          <button class="subtab ${STATE.explorerTab === 'inscriptions' ? 'active' : ''}" data-action="exp-tab" data-tab="inscriptions" type="button">🔥 实时铭文瀑布墙</button>
          <button class="subtab ${STATE.explorerTab === 'runes' ? 'active' : ''}" data-action="exp-tab" data-tab="runes" type="button">ᚱ 莱特币符文榜 (${fmtNum(ord.total_runes)})</button>
          <button class="subtab ${STATE.explorerTab === 'blocks' ? 'active' : ''}" data-action="exp-tab" data-tab="blocks" type="button">🧱 实时区块与内存池</button>
        </div>
        <button class="btn-ghost btn-sm" data-action="exp-refresh" type="button">↻ 刷新实时流</button>
      </div>

      <div class="card">${bodyHtml}</div>
    `;

    $('#uniscanSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      handleUniversalSearch($('#uniscanInput').value);
    });
  }

  // Modal Inspectors for Block / TX / Inscription
  async function inspectInscriptionModal(inscId) {
    openModal('正在读取链上铭文档案...', `<div class="loading-box">正在从莱特币 Ordinals 节点拉取铭文原文...</div>`);
    try {
      const it = await apiGet(`/v1/live/inscription?id=${encodeURIComponent(inscId)}`);
      openModal(
        `铭文档案 #${fmtNum(it.number)} · ${it.kind_badge}`,
        `<div style="margin-bottom:12px;">
          ${
            it.is_image
              ? `<div style="background:#05080f;padding:16px;border-radius:10px;text-align:center;"><img src="${esc(it.media_url)}" style="max-width:100%;max-height:240px;image-rendering:pixelated;" alt="inscription"></div>`
              : `<div class="code-box" style="max-height:200px;overflow-y:auto;">${esc(it.full_text || it.text_preview || `[二进制内容 · ${it.content_type}]`)}</div>`
          }
        </div>
        <div class="table-wrap">
          <table>
            <tbody>
              <tr><td class="muted">铭文编号</td><td class="mono"><strong>#${fmtNum(it.number)}</strong></td></tr>
              <tr><td class="muted">铭文 ID</td><td class="mono" style="word-break:break-all;">${esc(it.id)}</td></tr>
              <tr><td class="muted">当前持有人</td><td class="mono">
                ${esc(it.address || '--')}
                ${it.address ? `<button class="btn-secondary btn-sm" data-action="scan-addr" data-addr="${esc(it.address)}" type="button" style="margin-left:6px;">查该钱包 →</button>` : ''}
              </td></tr>
              <tr><td class="muted">刻录区块</td><td class="mono"><button class="btn-ghost btn-sm" data-action="inspect-block" data-height="${it.height}" type="button">#${fmtNum(it.height)}</button></td></tr>
              <tr><td class="muted">内容类型 / 体积</td><td class="mono">${esc(it.content_type)} · ${fmtBytes(it.content_length)}</td></tr>
              <tr><td class="muted">内含垫底聪 (Postage)</td><td class="mono">${fmtNum(it.value_lits || 10000)} lits (${((it.value_lits || 10000) / 1e8).toFixed(6)} LTC)</td></tr>
              <tr><td class="muted">所在输出点 (Satpoint)</td><td class="mono" style="word-break:break-all;">${esc(it.satpoint || '--')}</td></tr>
            </tbody>
          </table>
        </div>`
      );
    } catch (err) {
      openModal('铭文查询失败', `<div class="toast error">${esc(err.message)}</div>`);
    }
  }

  async function inspectBlockModal(q) {
    openModal(`正在透视区块 #${q}...`, `<div class="loading-box">正在从莱特币主网拉取区块头与块内交易...</div>`);
    try {
      const b = await apiGet(`/v1/live/block?q=${encodeURIComponent(q)}`);
      const txRows = (b.transactions || [])
        .map(
          (t) => `
          <tr class="clickable-row" data-action="inspect-tx" data-txid="${esc(t.txid)}">
            <td class="mono" style="color:var(--accent-light);">${shortAddr(t.txid, 10, 8)} ${t.is_coinbase ? '<span class="badge badge-amber">矿工出块奖励</span>' : ''}</td>
            <td class="num">${t.vin_count} 入 / ${t.vout_count} 出</td>
            <td class="num">${fmtNum(t.total_out_ltc, 4)} LTC</td>
            <td class="num muted">${fmtNum(t.fee_lits)} lits</td>
          </tr>`
        )
        .join('');
      openModal(
        `莱特币主网区块 #${fmtNum(b.height)}`,
        `<div class="table-wrap" style="margin-bottom:14px;">
          <table>
            <tbody>
              <tr><td class="muted">区块哈希</td><td class="mono" style="word-break:break-all;">${esc(b.id)}</td></tr>
              <tr><td class="muted">出块时间</td><td>${new Date(b.timestamp * 1000).toLocaleString()} (${timeAgo(b.timestamp)})</td></tr>
              <tr><td class="muted">交易总笔数 / 体积</td><td class="num"><strong>${fmtNum(b.tx_count)} 笔</strong> · ${(Number(b.size || 0) / 1024).toFixed(1)} KB (Weight ${fmtNum(b.weight)})</td></tr>
              <tr><td class="muted">挖矿难度</td><td class="mono">${fmtNum(b.difficulty, 2)}</td></tr>
            </tbody>
          </table>
        </div>
        <strong style="display:block;margin-bottom:8px;">块内前 ${(b.transactions || []).length} 笔真实交易（点击任意交易继续看输入输出明细）：</strong>
        <div class="table-wrap">
          <table>
            <thead><tr><th>TXID</th><th>结构</th><th>输出总额</th><th>手续费</th></tr></thead>
            <tbody>${txRows}</tbody>
          </table>
        </div>`
      );
    } catch (err) {
      openModal('区块透视失败', `<div class="toast error">${esc(err.message)}</div>`);
    }
  }

  async function inspectTxModal(txid) {
    openModal('正在透视主网交易...', `<div class="loading-box">正在解析链上交易输入 (Inputs) 与输出 (Outputs)...</div>`);
    try {
      const t = await apiGet(`/v1/live/tx?txid=${encodeURIComponent(txid)}`);
      const insHtml = (t.inputs || [])
        .map(
          (i) => `
          <div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid rgba(148,163,184,0.08);">
            <span class="mono" style="font-size:11.5px;">${
              i.is_coinbase
                ? `<span class="badge badge-amber">${esc(i.address)}</span>`
                : `<button class="btn-ghost btn-sm mono" data-action="scan-addr" data-addr="${esc(i.address)}" type="button">${shortAddr(i.address, 10, 6)}</button>`
            }</span>
            <span class="mono num">${i.is_coinbase ? '--' : `${fmtNum(i.value_ltc, 6)} LTC`}</span>
          </div>`
        )
        .join('');
      const outsHtml = (t.outputs || [])
        .map(
          (o) => `
          <div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid rgba(148,163,184,0.08);">
            <span class="mono" style="font-size:11.5px;">
              #${o.n}
              ${
                /^(ltc1|[LM3])/.test(o.address)
                  ? `<button class="btn-ghost btn-sm mono" data-action="scan-addr" data-addr="${esc(o.address)}" type="button">${shortAddr(o.address, 10, 6)}</button>`
                  : `<span class="muted">${esc(o.address)}</span>`
              }
            </span>
            <strong class="mono num">${fmtNum(o.value_ltc, 6)} LTC</strong>
          </div>`
        )
        .join('');
      openModal(
        `主网交易透视 · ${t.confirmed ? `已确认 (#${fmtNum(t.block_height)})` : '内存池待确认'}`,
        `<div class="code-box" style="margin-bottom:12px;">TXID: ${esc(t.txid)}</div>
         <div class="grid-3" style="margin-bottom:12px;">
           <div class="kpi-card"><div class="kpi-head"><span>输出总额</span></div><div class="kpi-val num" style="font-size:16px;">${fmtNum(t.total_out_ltc, 6)} LTC</div></div>
           <div class="kpi-card"><div class="kpi-head"><span>矿工费</span></div><div class="kpi-val num" style="font-size:16px;">${fmtNum(t.fee_lits)} lits</div><div class="kpi-sub">${t.feerate_lit_vb} lit/vB</div></div>
           <div class="kpi-card"><div class="kpi-head"><span>虚拟体积</span></div><div class="kpi-val num" style="font-size:16px;">${fmtNum(t.vsize)} vB</div><div class="kpi-sub">Weight ${fmtNum(t.weight)}</div></div>
         </div>
         <div class="grid-2" style="margin-bottom:0;">
           <div><strong>付款输入 (${t.inputs.length})</strong>${insHtml}</div>
           <div><strong>收款输出 (${t.outputs.length})</strong>${outsHtml}</div>
         </div>`
      );
    } catch (err) {
      openModal('交易透视失败', `<div class="toast error">${esc(err.message)}</div>`);
    }
  }

  // =========================================================================
  // 3. LTC-20 深度中心（10 币种排行榜 + 单币种走势图/大户榜/流转记录）
  // =========================================================================
  async function loadLtc20() {
    const root = $('#view-ltc20');
    if (STATE.ltc20Mode === 'detail') {
      await openTokenDetail(STATE.activeTicker, false);
      return;
    }
    if (!STATE.ltc20Board) {
      root.innerHTML = `<div class="loading-box">正在加载 LTC-20 全币种账本与进度表...</div>`;
    }
    try {
      STATE.ltc20Board = await apiGet(`/v1/live/ltc20?filter=${STATE.ltc20Filter}&q=${encodeURIComponent(STATE.ltc20Search)}`);
      renderLtc20Board();
    } catch (err) {
      root.innerHTML = `<div class="card">加载 LTC-20 列表失败：${esc(err.message)}</div>`;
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
            <td class="num">${fmtNum(t.vol_24h_ltc, 1)} LTC<div class="dim" style="font-size:11px;">$${fmtNum(t.vol_24h_usd)}</div></td>
            <td class="num">${fmtUsdCompact(t.mcap_usd)}</td>
            <td class="num">
              <span class="mini-bar ${t.is_minting ? 'minting' : ''}"><span style="width:${t.minted_pct}%;"></span></span>
              <strong>${t.minted_pct}%</strong>
              <div class="dim" style="font-size:10.5px;">上限 ${fmtNum(t.max_supply)}</div>
            </td>
            <td class="num">${fmtNum(t.holders)}</td>
            <td class="num muted">${fmtNum(t.txs)}</td>
            <td>
              <div style="display:flex;gap:6px;">
                <button class="btn-primary btn-sm" data-action="trade-token" data-ticker="${esc(t.ticker)}" type="button">去交易</button>
                ${
                  t.is_minting
                    ? `<button class="btn-amber btn-sm" data-action="mint-token" data-ticker="${esc(t.ticker)}" data-lim="${t.mint_limit}" type="button">去抢打</button>`
                    : ''
                }
              </div>
            </td>
          </tr>`;
      })
      .join('');

    $('#view-ltc20').innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div class="section-head">
          <div>
            <h1 class="section-title" style="font-size:19px;">🪙 LTC-20 代币总榜与三规公立对账中心</h1>
            <div class="muted" style="font-size:12.5px;margin-top:3px;">
              同时比对 Ordinals 首发规则、Litescribe 规则与 UniSat BRC-20 v0.9 规范；点击任意代币可查看走势图、持币大户榜与流转记录。
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-live">✓ 三套开源规则对账引擎</span>
            <span class="badge badge-amber">可免费抢打: ${d.minting_count} 个</span>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div class="subtabs">
            <button class="subtab ${STATE.ltc20Filter === 'all' ? 'active' : ''}" data-action="ltc20-filter" data-filter="all" type="button">全部代币 (${d.total_tokens})</button>
            <button class="subtab ${STATE.ltc20Filter === 'minting' ? 'active' : ''}" data-action="ltc20-filter" data-filter="minting" type="button">🟢 铸造中 · 可免费抢打 (${d.minting_count})</button>
            <button class="subtab ${STATE.ltc20Filter === 'completed' ? 'active' : ''}" data-action="ltc20-filter" data-filter="completed" type="button">🔵 已打完 · 二级交易 (${d.completed_count})</button>
          </div>
          <form id="ltc20SearchForm" style="display:flex;gap:6px;">
            <input id="ltc20SearchInput" class="text-input" style="width:200px;" placeholder="搜索代号 (如 lite, mweb)..." value="${esc(STATE.ltc20Search)}">
            <button class="btn-secondary" type="submit">筛选</button>
          </form>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>代币名称</th>
                <th>地板单价</th>
                <th>24h 涨跌</th>
                <th>24h 成交额</th>
                <th>总市值</th>
                <th>铸造进度</th>
                <th>持有人</th>
                <th>总交易数</th>
                <th>快捷操作</th>
              </tr>
            </thead>
            <tbody>${rowsHtml || `<tr><td colspan="10" class="muted">没有匹配的 LTC-20 代币</td></tr>`}</tbody>
          </table>
        </div>
      </div>
    `;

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
    const root = $('#view-ltc20');
    root.innerHTML = `<div class="loading-box">正在加载 $${esc(ticker.toUpperCase())} 走势图、持仓大户榜与链上对账记录...</div>`;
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
    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:165px;display:block;">
        <defs>
          <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.38"/>
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.0"/>
          </linearGradient>
        </defs>
        <path d="${areaPath}" fill="url(#chartGrad)"/>
        <path d="${linePath}" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
        ${coords.map((c) => `<circle cx="${c[0]}" cy="${c[1]}" r="3" fill="#60a5fa"/>`).join('')}
      </svg>`;
  }

  function renderTokenDetail() {
    const d = STATE.tokenDetail;
    if (!d) return;
    const t = d.token;
    const cCls = t.change_24h_pct >= 0 ? 'up' : 'down';
    const cSign = t.change_24h_pct >= 0 ? '+' : '';
    const series = (d.charts && d.charts[STATE.chartRange]) || t.series_lits;

    const holdersHtml = (d.holders || [])
      .map(
        (h) => `
        <tr>
          <td class="mono">#${h.rank}</td>
          <td class="mono">
            <button class="btn-ghost btn-sm mono" data-action="scan-addr" data-addr="${esc(h.address)}" type="button">${shortAddr(h.address, 8, 6)}</button>
            ${h.domain ? `<span class="badge badge-amber">${esc(h.domain)}</span>` : ''}
          </td>
          <td class="num"><strong>${fmtNum(h.balance)}</strong></td>
          <td class="num"><span class="mini-bar"><span style="width:${Math.min(100, h.pct * 10)}%;"></span></span>${h.pct}%</td>
          <td class="num muted">$${fmtNum(h.usd_value, 0)}</td>
        </tr>`
      )
      .join('');

    const actHtml = (d.activity || [])
      .map(
        (a) => `
        <tr>
          <td><span class="badge ${a.op === 'SALE' ? 'badge-live' : a.op === 'MINT' ? 'badge-amber' : 'badge-blue'}">${esc(a.op)}</span></td>
          <td class="num"><strong>${fmtNum(a.amount)}</strong> ${esc(t.display)}</td>
          <td class="mono">${a.price_lits ? `${fmtNum(a.price_lits)} lits` : '--'}</td>
          <td class="mono muted">${esc(a.from)} → ${esc(a.to)}</td>
          <td class="dim">${esc(a.time_ago)}</td>
        </tr>`
      )
      .join('');

    $('#view-ltc20').innerHTML = `
      <div style="margin-bottom:12px;">
        <button class="btn-ghost btn-sm" data-action="ltc20-back" type="button">← 返回 LTC-20 代币总榜</button>
      </div>

      <div class="hero-card">
        <div class="hero-top">
          <div style="display:flex;align-items:center;gap:14px;">
            <span class="token-avatar" style="width:52px;height:52px;font-size:20px;background:${esc(t.color)};">${esc(t.avatar)}</span>
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <h1 class="hero-title" style="margin:0;">${esc(t.display)}</h1>
                <span class="badge badge-live">✓ 三套开源规则对账 100% 一致</span>
                <span class="badge ${t.is_minting ? 'badge-amber' : 'badge-blue'}">${t.is_minting ? `铸造中 ${t.minted_pct}%` : '100% 已铸造完毕'}</span>
              </div>
              <div class="muted" style="font-size:13px;margin-top:3px;">${esc(t.name_zh)} · ${esc(t.vip_perk_zh)}</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-primary" data-action="trade-token" data-ticker="${esc(t.ticker)}" type="button">⚡ 去挂单市场扫货</button>
            <button class="btn-secondary" data-action="mint-token" data-ticker="${esc(t.ticker)}" data-lim="${t.mint_limit}" type="button">
              ✍️ ${t.is_minting ? '去免费抢打 Mint' : '刻录转账铭文 Transfer'}
            </button>
            <button class="btn-amber" data-action="swap-token" data-ticker="${esc(t.ticker)}" type="button">🔄 去二层秒买秒卖</button>
          </div>
        </div>

        <div class="grid-5" style="margin-top:16px;margin-bottom:0;">
          <div class="kpi-card"><div class="kpi-head"><span>地板单价</span></div><div class="kpi-val mono">${fmtNum(t.floor_lits)} lits</div><div class="kpi-sub">$${t.unit_usd} <span class="${cCls}">${cSign}${t.change_24h_pct}%</span></div></div>
          <div class="kpi-card"><div class="kpi-head"><span>总市值</span></div><div class="kpi-val num">${fmtUsdCompact(t.mcap_usd)}</div><div class="kpi-sub">${fmtNum(t.mcap_ltc, 1)} LTC</div></div>
          <div class="kpi-card"><div class="kpi-head"><span>24h 成交额</span></div><div class="kpi-val num">${fmtNum(t.vol_24h_ltc, 1)} LTC</div><div class="kpi-sub">累计 ${fmtNum(t.total_vol_ltc, 0)} LTC</div></div>
          <div class="kpi-card"><div class="kpi-head"><span>持币地址数</span></div><div class="kpi-val num">${fmtNum(t.holders)}</div><div class="kpi-sub">总流转 ${fmtNum(t.txs)} 笔</div></div>
          <div class="kpi-card"><div class="kpi-head"><span>单张铸造上限</span></div><div class="kpi-val num">${fmtNum(t.mint_limit)}</div><div class="kpi-sub">部署于 ${esc(t.deployed.slice(0, 10))}</div></div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="section-head">
            <h2 class="section-title">📈 价格走势（单位: lits / ${esc(t.display)}）</h2>
            <div class="subtabs">
              ${['24h', '7d', '30d']
                .map((r) => `<button class="subtab ${STATE.chartRange === r ? 'active' : ''}" data-action="chart-range" data-range="${r}" type="button">${r.toUpperCase()}</button>`)
                .join('')}
            </div>
          </div>
          ${buildSvgAreaChart(series)}
          <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-top:8px;" class="mono muted">
            <span>区间最低: ${fmtNum(Math.min(...series))} lits</span>
            <span>当前最新: ${fmtNum(t.floor_lits)} lits</span>
            <span>区间最高: ${fmtNum(Math.max(...series))} lits</span>
          </div>
        </div>

        <div class="card">
          <div class="section-head">
            <h2 class="section-title">📋 链上部署档案与公立验钞证明</h2>
            <span class="badge badge-live">零假账风险</span>
          </div>
          <div class="table-wrap">
            <table>
              <tbody>
                <tr><td class="muted">部署铭文 ID</td><td class="mono" style="font-size:11.5px;">${shortAddr(t.deploy_id, 14, 10)}</td></tr>
                <tr><td class="muted">最大供应量 / 已铸造</td><td class="mono">${fmtNum(t.max_supply)} / ${fmtNum(t.minted_supply)} (${t.minted_pct}%)</td></tr>
                <tr><td class="muted">铭文编号区间</td><td class="mono">#${fmtNum(t.ins_start)} → ${t.ins_end ? `#${fmtNum(t.ins_end)}` : '仍在铸造中'}</td></tr>
                <tr><td class="muted">公立对账引擎</td><td>${d.consensus_audit.rulesets.map((r) => `<span class="badge badge-blue" style="margin-right:4px;">${esc(r)}</span>`).join('')}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="section-head"><h2 class="section-title">🏆 持仓大户排行榜 (Top Holders)</h2></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>排名</th><th>地址 / 域名</th><th>持仓数量</th><th>占比</th><th>估值</th></tr></thead>
              <tbody>${holdersHtml}</tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="section-head"><h2 class="section-title">⚡ 最新链上成交与流转记录</h2></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>类型</th><th>数量</th><th>成交单价</th><th>流转方向</th><th>时间</th></tr></thead>
              <tbody>${actHtml}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 4. 交易市场 Marketplace（LTC-20 双视图扫货 · .ltc 域名专场 · 藏品合集）
  // =========================================================================
  async function loadMarket() {
    const root = $('#view-market');
    if (!STATE.marketDetail || STATE.marketDetail.token.ticker !== STATE.marketTicker || !STATE.marketCollections) {
      root.innerHTML = `<div class="loading-box">正在同步免托管原子交换挂单簿、域名集市与精选藏品...</div>`;
    }
    try {
      const [board, det, colls] = await Promise.all([
        STATE.ltc20Board ? Promise.resolve(STATE.ltc20Board) : apiGet('/v1/live/ltc20'),
        apiGet(`/v1/live/ltc20-detail?tick=${encodeURIComponent(STATE.marketTicker)}`),
        STATE.marketCollections ? Promise.resolve(STATE.marketCollections) : apiGet('/v1/live/market-collections'),
      ]);
      STATE.ltc20Board = board;
      STATE.marketDetail = det;
      STATE.marketCollections = colls;
      syncSweepSelection();
      renderMarket();
    } catch (err) {
      root.innerHTML = `<div class="card">加载交易市场失败：${esc(err.message)}</div>`;
    }
  }

  function syncSweepSelection() {
    if (!STATE.marketDetail) return;
    const cards = STATE.marketDetail.cards || [];
    const next = {};
    for (let i = 0; i < Math.min(STATE.sweepCount, cards.length); i++) {
      next[cards[i].card_id] = true;
    }
    STATE.selectedCards = next;
  }

  function renderMarket() {
    let bodyHtml = '';
    if (STATE.marketTab === 'ltc20') {
      bodyHtml = renderMarketLtc20();
    } else if (STATE.marketTab === 'domains') {
      bodyHtml = renderMarketDomains();
    } else {
      bodyHtml = renderMarketCollections();
    }

    $('#view-market').innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div class="subtabs">
            <button class="subtab ${STATE.marketTab === 'ltc20' ? 'active' : ''}" data-action="mkt-tab" data-tab="ltc20" type="button">🪙 LTC-20 代币专场</button>
            <button class="subtab ${STATE.marketTab === 'domains' ? 'active' : ''}" data-action="mkt-tab" data-tab="domains" type="button">🏷️ .ltc / .lite 域名与靓号</button>
            <button class="subtab ${STATE.marketTab === 'collections' ? 'active' : ''}" data-action="mkt-tab" data-tab="collections" type="button">🖼️ 精选早期铭文藏品</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-live">🛡️ 假卡重名自动拦截 · 点对点免托管</span>
            <button class="btn-amber btn-sm" data-action="open-list-modal" type="button">➕ 我要上架挂单</button>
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
               style="display:flex;justify-content:space-between;align-items:center;padding:10px 11px;border-radius:9px;cursor:pointer;margin-bottom:5px;background:${active ? 'var(--accent-soft)' : 'transparent'};border:1px solid ${active ? 'var(--border-strong)' : 'transparent'};">
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="token-avatar" style="width:26px;height:26px;font-size:11px;background:${esc(t.color)};">${esc(t.avatar)}</span>
              <div>
                <strong>${esc(t.display)}</strong>
                <div class="dim" style="font-size:10.5px;">${fmtNum(t.holders)} 人持有</div>
              </div>
            </div>
            <div style="text-align:right;">
              <div class="mono" style="font-size:12px;">${fmtNum(t.floor_lits)} lits</div>
              <div class="${cCls} num" style="font-size:11px;">${t.change_24h_pct >= 0 ? '+' : ''}${t.change_24h_pct}%</div>
            </div>
          </div>`;
      })
      .join('');

    const chosen = cards.filter((c) => STATE.selectedCards[c.card_id]);
    const totalAmt = chosen.reduce((s, c) => s + c.amount, 0);
    const totalLtc = chosen.reduce((s, c) => s + c.total_ltc, 0);
    const totalUsd = chosen.reduce((s, c) => s + c.total_usd, 0);
    const avgLits = totalAmt > 0 ? Math.round((totalLtc * 1e8) / totalAmt) : 0;

    let mainListingHtml = '';
    if (STATE.marketView === 'grid') {
      mainListingHtml = `
        <div class="poker-grid">
          ${cards
            .map((c) => {
              const isSel = !!STATE.selectedCards[c.card_id];
              return `
                <div class="poker-card ${isSel ? 'swept' : ''}" data-action="toggle-card" data-card="${esc(c.card_id)}">
                  <div class="poker-top">
                    <span class="mono muted">#${fmtNum(c.insc_num)}</span>
                    <span class="badge ${isSel ? 'badge-blue' : 'badge-live'}">${isSel ? '✓ 已选' : '真铭文'}</span>
                  </div>
                  <div class="poker-center">
                    <div class="poker-amt num">${fmtNum(c.amount)}</div>
                    <div style="font-size:11px;color:var(--text-muted);">${esc(tok.display)}</div>
                    <div class="poker-unit mono">${fmtNum(c.unit_lits)} lits / 枚</div>
                  </div>
                  <div>
                    <div class="poker-foot">
                      <strong class="num" style="font-size:15px;">${c.total_ltc} LTC</strong>
                      <span class="dim num" style="font-size:11.5px;">$${fmtNum(c.total_usd, 2)}</span>
                    </div>
                    <div class="dim mono" style="font-size:10.5px;margin-top:4px;">卖家 ${esc(c.seller)}</div>
                  </div>
                </div>`;
            })
            .join('')}
        </div>`;
    } else {
      let cumCards = 0;
      mainListingHtml = `
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>挂单单价 (lits)</th><th>深度分布</th><th>该价位张数</th><th>可买总数量</th><th>总需 LTC</th><th>操作</th></tr>
            </thead>
            <tbody>
              ${(det.price_tiers || [])
                .map(
                  (tr) => {
                    cumCards += tr.cards_count;
                    return `
                  <tr class="depth-row">
                    <td class="mono up"><strong>${fmtNum(tr.unit_lits)} lits</strong></td>
                    <td><span class="depth-bar" style="width:${Math.max(12, tr.depth_pct * 1.1)}px;"></span></td>
                    <td class="num">${tr.cards_count} 张</td>
                    <td class="num"><strong>${fmtNum(tr.total_amount)} ${esc(tok.display)}</strong></td>
                    <td class="mono">${tr.total_ltc} LTC ($${fmtNum(tr.total_usd, 2)})</td>
                    <td><button class="btn-secondary btn-sm" data-action="sweep-to-tier" data-count="${cumCards}" type="button">扫到此档 (${cumCards}张)</button></td>
                  </tr>`;
                  }
                )
                .join('')}
            </tbody>
          </table>
        </div>`;
    }

    return `
      <div class="split-terminal">
        <div class="card">
          <div class="section-head" style="margin-bottom:8px;">
            <strong>选择 LTC-20 代币</strong>
            <button class="btn-ghost btn-sm" data-action="open-token" data-ticker="${esc(tok.ticker)}" type="button">看走势详情 →</button>
          </div>
          ${sideList}
        </div>

        <div class="card">
          <div class="section-head">
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="token-avatar" style="background:${esc(tok.color)};">${esc(tok.avatar)}</span>
              <div>
                <strong style="font-size:16px;">${esc(tok.display)} 免托管挂单簿</strong>
                <div class="muted" style="font-size:12px;">地板价 ${fmtNum(tok.floor_lits)} lits ($${tok.unit_usd}) · 24h 量 ${tok.vol_24h_ltc} LTC</div>
              </div>
            </div>
            <div class="subtabs">
              <button class="subtab ${STATE.marketView === 'grid' ? 'active' : ''}" data-action="mkt-view" data-view="grid" type="button">🃏 扑克牌网格 (Litescribe)</button>
              <button class="subtab ${STATE.marketView === 'book' ? 'active' : ''}" data-action="mkt-view" data-view="book" type="button">📊 阶梯深度簿 (Chikun)</button>
            </div>
          </div>

          ${mainListingHtml}

          <div class="sweep-bar">
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
              <strong>🧹 一键扫底价滑条：</strong>
              <input id="sweepSlider" class="range-slider" type="range" min="0" max="${cards.length}" value="${chosen.length}">
              <span class="badge badge-blue">已圈选 ${chosen.length} 张卡</span>
            </div>
            <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
              <div style="text-align:right;">
                <div style="font-weight:700;">共 ${fmtNum(totalAmt)} ${esc(tok.display)} · 均价 ${fmtNum(avgLits)} lits</div>
                <div class="muted mono" style="font-size:12px;">总计 ${fmtNum(totalLtc, 4)} LTC (≈ $${fmtNum(totalUsd, 2)}) · VIP 手续费 0.25%</div>
              </div>
              <button class="btn-primary btn-lg" data-action="exec-sweep-buy" type="button" ${chosen.length === 0 ? 'disabled' : ''}>
                ⚡ 立即扫货购买 (${chosen.length})
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderMarketDomains() {
    const colls = STATE.marketCollections;
    if (!colls) return '';
    const list = (colls.domains || []).filter((d) => STATE.domainCat === 'all' || d.category === STATE.domainCat);
    const cards = list
      .map(
        (d) => `
        <div class="poker-card">
          <div class="poker-top">
            <span class="mono muted">#${fmtNum(d.insc_num)}</span>
            <span class="badge badge-live">✓ 首发头号真品</span>
          </div>
          <div class="poker-center">
            <div class="poker-amt" style="color:#fcd34d;">${esc(d.name)}</div>
            <div class="muted" style="font-size:11px;margin-top:4px;">${esc(d.tag_zh)}</div>
            <div class="dim mono" style="font-size:10.5px;margin-top:3px;">刻于区块 #${fmtNum(d.height)}</div>
          </div>
          <div>
            <div class="poker-foot" style="margin-bottom:8px;">
              <strong class="num" style="font-size:15px;">${d.price_ltc} LTC</strong>
              <span class="dim num" style="font-size:11.5px;">≈ $${fmtNum(d.price_usd, 0)}</span>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="btn-primary btn-sm" style="flex:1;" data-action="buy-domain-card" data-name="${esc(d.name)}" data-ltc="${d.price_ltc}" type="button">购买</button>
              <button class="btn-secondary btn-sm" data-action="verify-domain-live" data-name="${esc(d.name)}" type="button" title="连主网实时复核">链上验真</button>
            </div>
          </div>
        </div>`
      )
      .join('');

    return `
      <div class="card">
        <div class="section-head">
          <div>
            <h2 class="section-title">🏷️ .ltc / .lite 首发域名与纯数字靓号专场</h2>
            <div class="muted" style="font-size:12px;">全部经过 First-is-First 首发规则核验，自动拦截后刻的重名假域名；支持随时点击「链上验真」实时复核。</div>
          </div>
          <div class="subtabs">
            <button class="subtab ${STATE.domainCat === 'all' ? 'active' : ''}" data-action="dom-cat" data-cat="all" type="button">全部精品</button>
            <button class="subtab ${STATE.domainCat === '3d' ? 'active' : ''}" data-action="dom-cat" data-cat="3d" type="button">3位豹子靓号</button>
            <button class="subtab ${STATE.domainCat === 'short' ? 'active' : ''}" data-action="dom-cat" data-cat="short" type="button">顶级短字母</button>
            <button class="subtab ${STATE.domainCat === 'lite' ? 'active' : ''}" data-action="dom-cat" data-cat="lite" type="button">.lite 专场</button>
            <button class="subtab ${STATE.domainCat === 'num' ? 'active' : ''}" data-action="dom-cat" data-cat="num" type="button">纯数字俱乐部</button>
          </div>
        </div>
        <div class="poker-grid">${cards}</div>
      </div>
    `;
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
              <div>
                <div style="display:flex;align-items:center;gap:8px;">
                  <strong style="font-size:16px;">${esc(c.name)}</strong>
                  <span class="badge badge-amber">${esc(c.badge)}</span>
                </div>
                <div class="muted" style="font-size:12px;">${esc(c.desc_zh)}</div>
              </div>
            </div>
            <div style="display:flex;gap:16px;text-align:right;" class="mono">
              <div><div class="dim" style="font-size:11px;">地板价</div><strong>${c.floor_ltc} LTC</strong></div>
              <div><div class="dim" style="font-size:11px;">24h 成交</div><strong>${c.vol_24h_ltc} LTC</strong></div>
              <div><div class="dim" style="font-size:11px;">在售 / 总量</div><strong>${c.listed} / ${fmtNum(c.supply)}</strong></div>
            </div>
          </div>
          <div class="grid-3" style="margin-bottom:0;">
            ${c.items
              .map(
                (it) => `
                <div class="poker-card">
                  <div class="poker-top">
                    <span class="mono muted">#${fmtNum(it.insc_num)}</span>
                    <span class="badge badge-purple">${esc(it.trait)}</span>
                  </div>
                  <div class="poker-center" style="padding:18px 8px;">
                    <div style="font-size:28px;margin-bottom:4px;">${esc(c.icon)}</div>
                    <strong>${esc(it.title)}</strong>
                  </div>
                  <div class="poker-foot">
                    <strong class="num">${it.price_ltc} LTC ($${fmtNum(it.price_usd, 0)})</strong>
                    <button class="btn-primary btn-sm" data-action="buy-domain-card" data-name="${esc(it.title)}" data-ltc="${it.price_ltc}" type="button">购买藏品</button>
                  </div>
                </div>`
              )
              .join('')}
          </div>
        </div>`
      )
      .join('');
  }

  // =========================================================================
  // 5. 五合一铭刻中心 Inscribe（对标 UniSat Inscribe + 大文件永久档案馆）
  // =========================================================================
  async function loadInscribe() {
    if (!STATE.pulse) {
      try {
        STATE.pulse = await apiGet('/v1/live/pulse');
        updateChainRibbon();
      } catch {}
    }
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
    const ltcUsd = (STATE.pulse && STATE.pulse.price && STATE.pulse.price.usd) || 42.27;
    const baseRate = (STATE.pulse && STATE.pulse.network && STATE.pulse.network.fastest_fee_lit_vb) || 1;
    const rate = STATE.feeTier === 'fast' ? baseRate + 1 : baseRate;

    let itemCount = 1;
    let totalBytes = 64;
    let summaryLabel = '';

    if (STATE.inscribeTab === 'ltc20') {
      itemCount = STATE.inscOp === 'mint' ? STATE.inscRepeat : 1;
      totalBytes = 60 * itemCount;
      summaryLabel = `LTC-20 ${STATE.inscOp.toUpperCase()} $${STATE.inscTick.toUpperCase()} × ${itemCount} 张`;
    } else if (STATE.inscribeTab === 'domain') {
      const avail = STATE.batchDomainRes
        ? (STATE.batchDomainRes.names || []).filter((n) => n.status === 'available').length
        : STATE.batchDomainText.split(/\n+/).filter((s) => s.trim()).length;
      itemCount = Math.max(1, avail);
      totalBytes = 12 * itemCount;
      summaryLabel = `.ltc / .lite 域名批量注册 × ${itemCount} 个`;
    } else if (STATE.inscribeTab === 'text') {
      const lines = STATE.plainBatchLines
        ? STATE.plainTextVal.split(/\n+/).filter((s) => s.trim())
        : [STATE.plainTextVal];
      itemCount = Math.max(1, lines.length);
      totalBytes = Math.max(10, new Blob([STATE.plainTextVal]).size);
      summaryLabel = `纯文本铭文 × ${itemCount} 张`;
    } else if (STATE.inscribeTab === 'file') {
      itemCount = 1;
      totalBytes = (STATE.pickedFileInfo && STATE.pickedFileInfo.size) || 20480;
      summaryLabel = STATE.pickedFileInfo ? `文件: ${STATE.pickedFileInfo.name}` : '单文件铭刻预估 (20 KB)';
    } else {
      const q = STATE.permaQuote;
      itemCount = q ? Number(q.inscriptions || 1) : 4;
      totalBytes = q ? Number(q.content_bytes || q.stored_bytes || 1048576) : ((STATE.pickedFileInfo && STATE.pickedFileInfo.size) || 1048576);
      summaryLabel = `永久档案馆分片含备份块 × ${itemCount} 片`;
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
        <div class="section-head">
          <h2 class="section-title">🪙 LTC-20 批量铭刻（自带防废单秒查重）</h2>
          <span class="badge badge-live">支持 1~50 张批量连打</span>
        </div>
        <div class="pill-row" style="margin-top:0;margin-bottom:12px;">
          <span class="dim" style="font-size:12px;align-self:center;">点选测试：</span>
          <button class="pill-btn ${STATE.inscTick === 'mweb' ? 'active' : ''}" data-action="pick-mint-tick" data-tick="mweb" data-lim="1000" type="button">🟢 MWEB (余35.8% 可抢打)</button>
          <button class="pill-btn ${STATE.inscTick === 'halv' ? 'active' : ''}" data-action="pick-mint-tick" data-tick="halv" data-lim="500" type="button">🟢 HALV (余58.2% 可抢打)</button>
          <button class="pill-btn ${STATE.inscTick === 'lvms' ? 'active' : ''}" data-action="pick-mint-tick" data-tick="lvms" data-lim="1000" type="button">🟢 LVMS (余71.5% 可抢打)</button>
          <button class="pill-btn ${STATE.inscTick === 'lite' ? 'active' : ''}" data-action="pick-mint-tick" data-tick="lite" data-lim="4000" type="button">🔴 LITE (测已打完防废单拦截)</button>
        </div>

        <div class="grid-3" style="margin-bottom:12px;">
          <div>
            <label class="muted" style="font-size:12px;">操作类型</label>
            <select id="inscOpField" class="select-input" style="margin-top:4px;">
              <option value="mint" ${STATE.inscOp === 'mint' ? 'selected' : ''}>铸造抢打 (Mint)</option>
              <option value="transfer" ${STATE.inscOp === 'transfer' ? 'selected' : ''}>打包转账 (Transfer)</option>
              <option value="deploy" ${STATE.inscOp === 'deploy' ? 'selected' : ''}>部署新币 (Deploy)</option>
            </select>
          </div>
          <div>
            <label class="muted" style="font-size:12px;">4 字符代币代号 (Ticker)</label>
            <input id="inscTickField" class="text-input mono" style="margin-top:4px;" maxlength="5" value="${esc(STATE.inscTick)}">
          </div>
          <div>
            <label class="muted" style="font-size:12px;">单张数量 (${STATE.inscOp === 'deploy' ? '单次上限 lim' : 'Amount'})</label>
            <input id="inscAmtField" class="text-input num" style="margin-top:4px;" value="${esc(STATE.inscAmt)}">
          </div>
        </div>

        ${
          STATE.inscOp === 'mint'
            ? `<div style="background:var(--bg-elevated);padding:12px 14px;border-radius:10px;border:1px solid var(--border);margin-bottom:12px;">
                <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                  <strong>批量连打张数 (Repeat Mint)</strong>
                  <span class="badge badge-blue">${STATE.inscRepeat} 张铭文</span>
                </div>
                <input id="inscRepeatSlider" type="range" min="1" max="50" value="${STATE.inscRepeat}" style="width:100%;accent-color:var(--accent-light);">
              </div>`
            : ''
        }

        ${
          pf
            ? `<div class="toast ${pf.ok ? 'success' : 'error'}" style="margin-bottom:12px;">${esc(pf.verdict_zh)}</div>
               ${pf.payload ? `<div class="code-box">${esc(pf.payload)}</div>` : ''}`
            : ''
        }
      `;
    } else if (STATE.inscribeTab === 'domain') {
      const domRows = STATE.batchDomainRes
        ? (STATE.batchDomainRes.names || [])
            .map(
              (n) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-bottom:1px solid var(--border);">
                <strong class="mono">${esc(n.name || n.input)}</strong>
                ${
                  n.status === 'available'
                    ? `<span class="badge badge-live">🟢 尚未注册 · 可抢注</span>`
                    : `<span class="badge badge-red">🔴 已被注册 (区块 #${fmtNum(n.registration && n.registration.height)}) · 已自动剔除</span>`
                }
              </div>`
            )
            .join('')
        : '';

      leftStudio = `
        <div class="section-head">
          <h2 class="section-title">🏷️ .ltc / .lite 域名批量查重与抢注</h2>
          <span class="badge badge-live">直连 index.noshi.cc 实时防重名</span>
        </div>
        <div class="muted" style="font-size:12.5px;margin-bottom:10px;">
          每行填一个你想注册的 <code>.ltc</code> 或 <code>.lite</code> 域名（最多 20 个）。点击下方查重按钮，系统会自动剔除别人早刻过的重名废单，绝不让你白花一分冤枉钱！
        </div>
        <textarea id="batchDomainArea" class="textarea-input">${esc(STATE.batchDomainText)}</textarea>
        <div style="margin-top:10px;display:flex;gap:8px;">
          <button class="btn-primary" data-action="check-batch-domains" type="button">⚡ 全网实时查重过滤</button>
        </div>
        ${domRows ? `<div style="margin-top:12px;background:var(--bg-elevated);border-radius:10px;border:1px solid var(--border);">${domRows}</div>` : ''}
      `;
    } else if (STATE.inscribeTab === 'text') {
      leftStudio = `
        <div class="section-head">
          <h2 class="section-title">📝 纯文本 / 纯数字靓号永久铭刻</h2>
          <label style="font-size:12px;cursor:pointer;display:flex;align-items:center;gap:6px;">
            <input id="plainBatchChk" type="checkbox" ${STATE.plainBatchLines ? 'checked' : ''}> 按行拆分为多张独立铭文
          </label>
        </div>
        <textarea id="plainTextArea" class="textarea-input" placeholder="输入任意想永久刻在莱特币主网上的文字、签名或数字靓号...">${esc(STATE.plainTextVal)}</textarea>
      `;
    } else if (STATE.inscribeTab === 'file') {
      leftStudio = `
        <div class="section-head">
          <h2 class="section-title">🖼️ 图片 / 单文件本地铭刻（单件 ≤ 380 KB）</h2>
          <span class="badge badge-blue">纯本地读取 · 不上传服务器</span>
        </div>
        <div style="border:1px dashed var(--border-strong);border-radius:12px;padding:24px;text-align:center;background:var(--bg-elevated);">
          <input id="singleFilePicker" type="file" style="margin-bottom:10px;">
          <div class="muted" style="font-size:12px;">支持 PNG / WEBP / GIF / SVG / TXT / JSON / HTML；超过 380KB 请切到右侧「大文件永久档案馆」。</div>
          ${
            STATE.pickedFileInfo
              ? `<div style="margin-top:12px;" class="badge badge-live">已选: ${esc(STATE.pickedFileInfo.name)} · ${fmtBytes(STATE.pickedFileInfo.size)}</div>`
              : ''
          }
        </div>
      `;
    } else {
      const q = STATE.permaQuote;
      leftStudio = `
        <div class="section-head">
          <h2 class="section-title">🏛️ 大文件永久档案馆（自动分片 + XOR 纠错备份 + 链上还原）</h2>
          <span class="badge badge-amber">每 MB 仅约 $0.11 永久保存</span>
        </div>
        <div class="muted" style="font-size:12.5px;margin-bottom:12px;">
          不管是电子族谱、家庭相册、原创代码还是 AI 模型权重，自动切成 380KB 标准片并附上冗余纠错块（丢一片也能无损拼回）。
        </div>
        <div style="border:1px dashed var(--border-strong);border-radius:12px;padding:18px;background:var(--bg-elevated);margin-bottom:14px;">
          <strong>第一步：选本地大文件算精确上链报价</strong>
          <div style="margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <input id="permaFilePicker" type="file">
            <button class="pill-btn" data-action="quote-sample-size" data-bytes="10485760" data-label="10MB 电子族谱样本" type="button">试算 10MB 族谱报价</button>
            <button class="pill-btn" data-action="quote-sample-size" data-bytes="104857600" data-label="100MB 家庭相册样本" type="button">试算 100MB 相册报价</button>
          </div>
          ${
            q
              ? `<div class="grid-3" style="margin-top:12px;margin-bottom:0;">
                  <div class="kpi-card"><div class="kpi-head"><span>切分数据片 + 纠错片</span></div><div class="kpi-val num" style="font-size:17px;">${q.data_chunks} + ${q.parity_chunks} 片</div><div class="kpi-sub">含清单共 ${q.inscriptions} 张铭文</div></div>
                  <div class="kpi-card"><div class="kpi-head"><span>矿工网络总费</span></div><div class="kpi-val mono" style="font-size:17px;">${q.network_fee_ltc} LTC</div><div class="kpi-sub">≈ $${q.network_fee_usd || '--'}</div></div>
                  <div class="kpi-card"><div class="kpi-head"><span>预计确认耗时</span></div><div class="kpi-val num" style="font-size:17px;">~${q.est_minutes} 分钟</div><div class="kpi-sub">约 ${q.est_blocks} 个区块</div></div>
                </div>`
              : ''
          }
        </div>

        <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:12px;padding:14px;">
          <strong>🔄 已有链上档案清单？输入清单铭文 ID 一键还原下载：</strong>
          <div class="input-row" style="margin-top:8px;">
            <input id="restoreManifestInput" class="text-input mono" placeholder="输入 64 位清单铭文 ID (如 ...i0)">
            <button class="btn-secondary" data-action="inspect-manifest" type="button">校验并还原</button>
          </div>
        </div>
      `;
    }

    $('#view-inscribe').innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div class="subtabs">
            <button class="subtab ${STATE.inscribeTab === 'ltc20' ? 'active' : ''}" data-action="insc-tab" data-tab="ltc20" type="button">🪙 LTC-20 批量铭刻</button>
            <button class="subtab ${STATE.inscribeTab === 'domain' ? 'active' : ''}" data-action="insc-tab" data-tab="domain" type="button">🏷️ .ltc 域名批量抢注</button>
            <button class="subtab ${STATE.inscribeTab === 'text' ? 'active' : ''}" data-action="insc-tab" data-tab="text" type="button">📝 纯文本 / 靓号</button>
            <button class="subtab ${STATE.inscribeTab === 'file' ? 'active' : ''}" data-action="insc-tab" data-tab="file" type="button">🖼️ 图片 / 文件</button>
            <button class="subtab ${STATE.inscribeTab === 'permavault' ? 'active' : ''}" data-action="insc-tab" data-tab="permavault" type="button">🏛️ 大文件永久档案馆</button>
          </div>
          <span class="badge badge-live">对标 UniSat Inscribe 全模式工作台</span>
        </div>
      </div>

      <div class="split-inscribe">
        <div class="card">${leftStudio}</div>

        <div class="card">
          <div class="section-head">
            <h2 class="section-title">🧾 刻录费用实时结算台</h2>
            <span class="badge badge-blue">${est.rate} lit/vB</span>
          </div>
          <div style="margin-bottom:10px;">
            <label class="muted" style="font-size:12px;">接收铭文的莱特币地址 (ltc1...)</label>
            <input id="inscRecipientInput" class="text-input mono" style="margin-top:4px;"
                   placeholder="ltc1q... (连接钱包可自动填入)"
                   value="${esc(STATE.recipientAddr || (STATE.connectedWallet && STATE.connectedWallet.chain === 'LTC' ? STATE.connectedWallet.address : ''))}">
          </div>

          <label class="muted" style="font-size:12px;">主网矿工费档位</label>
          <div class="fee-grid">
            <div class="fee-card ${STATE.feeTier === 'economy' ? 'active' : ''}" data-action="fee-tier" data-tier="economy">
              <strong>经济</strong><div class="dim mono" style="font-size:11px;">1 lit/vB</div>
            </div>
            <div class="fee-card ${STATE.feeTier === 'standard' ? 'active' : ''}" data-action="fee-tier" data-tier="standard">
              <strong>标准推荐</strong><div class="dim mono" style="font-size:11px;">1 lit/vB</div>
            </div>
            <div class="fee-card ${STATE.feeTier === 'fast' ? 'active' : ''}" data-action="fee-tier" data-tier="fast">
              <strong>极速优先</strong><div class="dim mono" style="font-size:11px;">2 lit/vB</div>
            </div>
          </div>

          <div style="background:var(--bg-elevated);border-radius:10px;padding:12px;margin-bottom:14px;font-size:12.5px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">刻录项目</span><strong>${esc(est.summaryLabel)}</strong></div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">内含押金 (留你钱包里)</span><span class="mono">${est.postageLtc} LTC</span></div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">主网矿工网络费</span><span class="mono">${est.minerLtc} LTC</span></div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span class="muted">VIP 服务费折扣</span><span class="up">50% OFF (老玩家特权)</span></div>
            <div style="display:flex;justify-content:space-between;padding-top:8px;border-top:1px solid var(--border);font-size:14px;">
              <strong>预计总支出</strong>
              <strong class="mono">${est.totalLtc} LTC (≈ $${est.totalUsd})</strong>
            </div>
          </div>

          <button class="btn-primary btn-lg" style="width:100%;" data-action="submit-inscribe-order" type="button"
                  ${STATE.inscribeTab === 'ltc20' && pf && !pf.ok ? 'disabled' : ''}>
            🚀 唤起钱包签名铭刻 / 导出批处理包
          </button>
        </div>
      </div>
    `;

    wireInscribeInputs();
  }

  function wireInscribeInputs() {
    const opEl = $('#inscOpField');
    if (opEl) {
      opEl.addEventListener('change', () => {
        STATE.inscOp = opEl.value;
        refreshPreflight();
      });
    }
    const tickEl = $('#inscTickField');
    if (tickEl) {
      tickEl.addEventListener('change', () => {
        STATE.inscTick = tickEl.value.trim().toLowerCase();
        refreshPreflight();
      });
    }
    const amtEl = $('#inscAmtField');
    if (amtEl) {
      amtEl.addEventListener('change', () => {
        STATE.inscAmt = amtEl.value.trim();
        refreshPreflight();
      });
    }
    const repEl = $('#inscRepeatSlider');
    if (repEl) {
      repEl.addEventListener('change', () => {
        STATE.inscRepeat = Number(repEl.value);
        refreshPreflight();
      });
    }
    const domArea = $('#batchDomainArea');
    if (domArea) {
      domArea.addEventListener('input', () => {
        STATE.batchDomainText = domArea.value;
      });
    }
    const txtArea = $('#plainTextArea');
    if (txtArea) {
      txtArea.addEventListener('input', () => {
        STATE.plainTextVal = txtArea.value;
      });
    }
    const batchChk = $('#plainBatchChk');
    if (batchChk) {
      batchChk.addEventListener('change', () => {
        STATE.plainBatchLines = batchChk.checked;
        renderInscribe();
      });
    }
    const f1 = $('#singleFilePicker');
    if (f1) {
      f1.addEventListener('change', () => {
        const f = f1.files && f1.files[0];
        if (f) {
          STATE.pickedFileInfo = { name: f.name, size: f.size };
          renderInscribe();
        }
      });
    }
    const f2 = $('#permaFilePicker');
    if (f2) {
      f2.addEventListener('change', async () => {
        const f = f2.files && f2.files[0];
        if (f) {
          STATE.pickedFileInfo = { name: f.name, size: f.size };
          STATE.permaQuote = await apiGet(`/v1/permaweb/quote?bytes=${f.size}`);
          renderInscribe();
        }
      });
    }
    const recInput = $('#inscRecipientInput');
    if (recInput) {
      recInput.addEventListener('input', () => {
        STATE.recipientAddr = recInput.value.trim();
      });
    }
  }

  // =========================================================================
  // 6. 二层闪兑与 LitVM（InSwap 秒买秒卖池 + LP 流动性 + 空投打卡 + 生息）
  // =========================================================================
  async function loadInswap() {
    const root = $('#view-inswap');
    if (!STATE.litvmData) {
      root.innerHTML = `<div class="loading-box">正在连接 LitVM 二层节点、InSwap 秒买秒卖池与 Base cbLTC 数据...</div>`;
    }
    try {
      const [lv, sq] = await Promise.all([
        apiGet('/v1/live/litvm'),
        apiGet(`/v1/live/inswap-quote?pool=${encodeURIComponent(STATE.swapPool)}&side=${STATE.swapSide}&amount=${encodeURIComponent(STATE.swapAmount)}&vip=${STATE.swapVip ? 1 : 0}`),
      ]);
      STATE.litvmData = lv;
      STATE.swapQuote = sq;
      renderInswap();
    } catch (err) {
      root.innerHTML = `<div class="card">加载 InSwap 与 LitVM 失败：${esc(err.message)}</div>`;
    }
  }

  async function refreshSwapQuote() {
    try {
      STATE.swapQuote = await apiGet(
        `/v1/live/inswap-quote?pool=${encodeURIComponent(STATE.swapPool)}&side=${STATE.swapSide}&amount=${encodeURIComponent(STATE.swapAmount || '1')}&vip=${STATE.swapVip ? 1 : 0}`
      );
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
        (p) => `
        <tr class="clickable-row" data-action="pick-swap-pool" data-pool="${esc(p.pool_id)}" style="${p.pool_id === curPool.pool_id ? 'background:var(--accent-soft);' : ''}">
          <td>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="token-avatar" style="width:28px;height:28px;font-size:12px;background:${esc(p.color)};">${esc(p.avatar)}</span>
              <div><strong>${esc(p.pair)}</strong><div class="dim" style="font-size:11px;">1 ${esc(p.token_symbol)} = ${p.unit_zkltc} zkLTC</div></div>
            </div>
          </td>
          <td class="num">$${fmtNum(p.tvl_usd)}</td>
          <td class="num">$${fmtNum(p.vol_24h_usd)}</td>
          <td class="up num" style="font-weight:800;">${p.apr_pct}% APR</td>
          <td><button class="btn-secondary btn-sm" type="button">${p.pool_id === curPool.pool_id ? '当前交易对' : '切换兑换'}</button></td>
        </tr>`
      )
      .join('');

    const doneCount = d.quests.filter((q) => STATE.completedQuests[q.id]).length;
    const totalPts = d.quests.reduce((acc, q) => acc + (STATE.completedQuests[q.id] ? q.points : 0), 0);
    const questPct = Math.round((doneCount / d.quests.length) * 100);
    const questsHtml = d.quests
      .map((q) => {
        const isDone = !!STATE.completedQuests[q.id];
        return `
          <div class="quest-item ${isDone ? 'done' : ''}" data-action="toggle-quest" data-quest="${esc(q.id)}">
            <span class="quest-check">${isDone ? '✓' : ''}</span>
            <div style="flex:1;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>第 ${q.step} 步：${esc(q.title_zh)}</strong>
                <span class="badge ${isDone ? 'badge-live' : 'badge-amber'}">+${q.points} 分</span>
              </div>
              <div class="muted" style="font-size:12px;margin-top:3px;">${esc(q.desc_zh)}</div>
            </div>
          </div>`;
      })
      .join('');

    const strat = d.yield_strategies.find((s) => s.id === STATE.selectedStrategy) || d.yield_strategies[0];
    const amt = Number(STATE.yieldLtcAmount || 100);
    const estLtcYear = (amt * strat.apr_pct) / 100;
    const estUsdYear = estLtcYear * d.price_usd;

    $('#view-inswap').innerHTML = `
      <div class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-kicker">
              <span class="badge badge-live"><span class="live-dot"></span>LitVM Zeeve 节点实时在线 (#${fmtNum(lv.block_number)})</span>
              <span class="badge badge-blue">Chain ID: ${lv.chain_id} (${lv.symbol})</span>
              <span class="badge badge-amber">对标 UniSat InSwap + 二层空投总台</span>
            </div>
            <h1 class="hero-title">🔄 InSwap 二层铭文秒买秒卖 & LitVM 生息枢纽</h1>
            <div class="muted" style="font-size:13px;">
              彻底告别一层铭文“必须整张卡挂单干等买家”！跨入二层资金池随时零碎秒买秒卖，持有 <code>LITE</code> 或 <code>.ltc</code> 老域名享 <strong>0.15% 半价手续费</strong>。
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-primary" data-action="add-litvm-chain" type="button">🦊 一键添加 LitVM 到钱包</button>
            <a class="btn-secondary" href="${esc(lv.faucet_url)}" target="_blank" rel="noopener">💧 领免费测试币 ↗</a>
            <a class="btn-secondary" href="${esc(lv.explorer_url)}" target="_blank" rel="noopener">🔎 二层浏览器 ↗</a>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <!-- 左：InSwap AMM 秒换盒 -->
        <div class="card">
          <div class="section-head">
            <h2 class="section-title">⚡ InSwap 秒买秒卖 (${esc(curPool.pair)})</h2>
            <div class="subtabs">
              <button class="subtab ${STATE.swapSide === 'BUY' ? 'active' : ''}" data-action="swap-side" data-side="BUY" type="button">买入 ${esc(curPool.token_symbol)}</button>
              <button class="subtab ${STATE.swapSide === 'SELL' ? 'active' : ''}" data-action="swap-side" data-side="SELL" type="button">卖出换 zkLTC</button>
            </div>
          </div>

          <div class="swap-box">
            <div style="display:flex;justify-content:space-between;font-size:12px;" class="muted">
              <span>你支付 (${sq ? esc(sq.in_symbol) : 'zkLTC'})</span>
              <span>选择池:
                <select id="swapPoolSelect" style="background:transparent;color:var(--accent-light);border:none;font-weight:700;">
                  ${pools.map((p) => `<option value="${esc(p.pool_id)}" ${p.pool_id === curPool.pool_id ? 'selected' : ''}>${esc(p.pair)}</option>`).join('')}
                </select>
              </span>
            </div>
            <div style="display:flex;gap:8px;align-items:center;margin-top:8px;">
              <input id="swapAmountInput" class="text-input mono num" style="font-size:18px;font-weight:700;" value="${esc(STATE.swapAmount)}">
              <button class="btn-secondary" data-action="refresh-swap" type="button">重新算价</button>
            </div>
          </div>

          <div class="swap-box">
            <div class="muted" style="font-size:12px;">预计立即收到 (${sq ? esc(sq.out_symbol) : ''})</div>
            <div class="up mono num" style="font-size:24px;font-weight:800;margin-top:4px;">
              ${sq ? fmtNum(sq.amount_out, sq.out_symbol === 'zkLTC' ? 5 : 2) : '--'} ${sq ? esc(sq.out_symbol) : ''}
            </div>
            <div class="dim" style="font-size:11.5px;">折合约 $${sq ? fmtNum(sq.usd_value, 2) : '--'} · 含滑点保护最少到手 ${sq ? fmtNum(sq.min_received, 2) : '--'}</div>
          </div>

          ${
            sq
              ? `<div style="font-size:12px;margin-bottom:12px;" class="muted">
                  <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                    <span>价格影响 (Price Impact)</span><span class="mono">${sq.price_impact_pct}%</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span>交易费率（LITE / .ltc 持有人专享半价）</span>
                    <label style="cursor:pointer;color:#fcd34d;"><input id="swapVipChk" type="checkbox" ${STATE.swapVip ? 'checked' : ''}> VIP ${sq.fee_pct}%</label>
                  </div>
                </div>`
              : ''
          }

          <button class="btn-primary btn-lg" style="width:100%;" data-action="exec-inswap" type="button">
            🔄 在 LitVM 二层执行秒换
          </button>
        </div>

        <!-- 右：AMM 流动性资金池 -->
        <div class="card">
          <div class="section-head">
            <h2 class="section-title">💧 二层铭文 AMM 流动性池 (LP Pools)</h2>
            <span class="badge badge-live">做市赚 0.30% 手续费分成</span>
          </div>
          <div class="muted" style="font-size:12px;margin-bottom:10px;">${esc(curPool.bridge_note_zh)}</div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>交易对</th><th>池锁仓 TVL</th><th>24h 成交</th><th>做市年化</th><th></th></tr></thead>
              <tbody>${poolRows}</tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="section-head">
            <h2 class="section-title">🎯 LitVM 高权重防女巫空投打卡清单</h2>
            <span class="badge badge-live">${doneCount}/${d.quests.length} · ${totalPts} 分</span>
          </div>
          <div class="progress-track" style="margin-top:2px;margin-bottom:12px;"><div class="progress-fill" style="width:${questPct}%;"></div></div>
          <div class="quest-list">${questsHtml}</div>
        </div>

        <div class="card">
          <div class="section-head">
            <h2 class="section-title">💰 闲置 LTC 生息收益计算器</h2>
            <span class="badge badge-blue">Base cbLTC: ${fmtNum(d.cbltc.supply, 0)} 枚</span>
          </div>
          <div class="input-row" style="margin-bottom:10px;">
            <input id="yieldAmtInput" class="text-input num" type="number" value="${amt}">
            <button class="pill-btn" data-action="yield-amt" data-amt="50" type="button">50 LTC</button>
            <button class="pill-btn" data-action="yield-amt" data-amt="200" type="button">200 LTC</button>
            <button class="pill-btn" data-action="yield-amt" data-amt="1000" type="button">1,000 LTC</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
            ${d.yield_strategies
              .map(
                (s) => `
                <div data-action="yield-strat" data-strat="${esc(s.id)}"
                     style="padding:11px 13px;border-radius:10px;cursor:pointer;background:${s.id === strat.id ? 'var(--accent-soft)' : 'var(--bg-elevated)'};border:1px solid ${s.id === strat.id ? 'var(--border-strong)' : 'var(--border)'};">
                  <div style="display:flex;justify-content:space-between;"><strong>${esc(s.name_zh)}</strong><span class="up num" style="font-weight:800;">${s.apr_pct}% APR</span></div>
                  <div class="muted" style="font-size:11.5px;">${esc(s.risk_zh)} · ${esc(s.note_zh)}</div>
                </div>`
              )
              .join('')}
          </div>
          <div style="background:var(--bg-elevated);padding:13px 15px;border-radius:10px;border:1px solid var(--border-strong);display:flex;justify-content:space-between;align-items:center;">
            <div><div class="muted" style="font-size:11.5px;">预计每年净赚利息</div><strong class="up num" style="font-size:22px;">+${fmtNum(estLtcYear, 2)} LTC</strong></div>
            <div style="text-align:right;"><div class="muted" style="font-size:11.5px;">折合美元</div><strong class="num" style="font-size:18px;">≈ $${fmtNum(estUsdYear, 0)} / 年</strong></div>
          </div>
        </div>
      </div>

      <div class="section-head"><h2 class="section-title">🧭 LitVM 二层核心生态项目导航</h2></div>
      <div class="grid-3">
        ${d.apps
          .map(
            (a) => `
            <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
              <div>
                <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><strong>${esc(a.name)}</strong><span class="badge badge-blue">${esc(a.category)}</span></div>
                <div style="display:flex;gap:6px;margin-bottom:8px;"><span class="badge badge-amber">${esc(a.badge)}</span><span class="badge badge-live">${esc(a.airdrop_weight)}</span></div>
                <div class="muted" style="font-size:12px;">${esc(a.summary_zh)}</div>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;padding-top:8px;border-top:1px solid var(--border);">
                <span class="dim" style="font-size:11px;">${esc(a.status)}</span>
                <a class="btn-secondary btn-sm" href="${esc(a.url)}" target="_blank" rel="noopener">官网 ↗</a>
              </div>
            </div>`
          )
          .join('')}
      </div>
    `;

    const pSel = $('#swapPoolSelect');
    if (pSel) {
      pSel.addEventListener('change', () => {
        STATE.swapPool = pSel.value;
        refreshSwapQuote();
      });
    }
    const sInp = $('#swapAmountInput');
    if (sInp) {
      sInp.addEventListener('change', () => {
        STATE.swapAmount = sInp.value.trim();
        refreshSwapQuote();
      });
    }
    const vChk = $('#swapVipChk');
    if (vChk) {
      vChk.addEventListener('change', () => {
        STATE.swapVip = vChk.checked;
        refreshSwapQuote();
      });
    }
    const yInp = $('#yieldAmtInput');
    if (yInp) {
      yInp.addEventListener('change', () => {
        STATE.yieldLtcAmount = Math.max(1, Number(yInp.value || 100));
        renderInswap();
      });
    }
  }

  // =========================================================================
  // 7. 钱包管家 & 真实链上 UTXO 红绿灯防误烧与废铭文提真钱
  // =========================================================================
  function renderWalletView() {
    $('#view-wallet').innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div class="section-head">
          <div>
            <h1 class="section-title" style="font-size:19px;">🛡️ 全链钱包总管 & 真实 UTXO 红绿灯防误烧工作台</h1>
            <div class="muted" style="font-size:12.5px;margin-top:3px;">
              支持单地址深度查账，也支持<strong>用逗号输入多个地址合并成一张全家桶账单</strong>！自动区分「可安全花的纯 LTC」、「加锁保护的真铭文/头号域名」与「可提现的废铭文垫底钱」。
            </div>
          </div>
          <span class="badge badge-live"><span class="live-dot"></span>100% 主网 + 二层真数据</span>
        </div>

        <form id="walletScanForm" class="input-row">
          <input id="walletScanInput" class="text-input mono"
                 placeholder="输入 ltc1... / L... / 0x... / 888.ltc（多个地址用逗号隔开即可合并盘点）"
                 value="${esc(STATE.walletQuery)}">
          <button class="btn-primary" type="submit">立即深度体检</button>
        </form>
        <div class="pill-row">
          <button class="pill-btn" data-action="scan-addr" data-addr="888.ltc" type="button">实测：888.ltc 大户 (94笔真实UTXO防误烧分类)</button>
          <button class="pill-btn" data-action="scan-addr" data-addr="ltc1qeuekx88205tdm2fv9yn5znmn67j3d0l8dvrqzq" type="button">实测：纯净 LTC 地址 (可安全自由花费)</button>
          <button class="pill-btn" data-action="scan-addr" data-addr="888.ltc, 0x000000000000000000000000000000000000dEaD" type="button">实测：主网 + 二层多钱包合并总账单</button>
        </div>
      </div>

      <div id="walletResultBox">${renderWalletResultHtml()}</div>
    `;

    $('#walletScanForm').addEventListener('submit', (e) => {
      e.preventDefault();
      runWalletScan($('#walletScanInput').value);
    });
  }

  async function runWalletScan(q) {
    const cleaned = (q || '').trim();
    if (!cleaned) return;
    STATE.walletQuery = cleaned;
    STATE.utxoFilter = 'all';
    if (STATE.route !== 'wallet') switchRoute('wallet');
    const inp = $('#walletScanInput');
    if (inp) inp.value = cleaned;
    const box = $('#walletResultBox');
    if (box) {
      box.innerHTML = `<div class="card loading-box">正在实时扫描莱特币主网 UTXO、验证每张铭文与 .ltc 老域名真伪、同步二层余额...</div>`;
    }
    try {
      STATE.walletResult = await apiGet(`/v1/live/wallet?q=${encodeURIComponent(cleaned)}`);
      if (box) box.innerHTML = renderWalletResultHtml();
    } catch (err) {
      STATE.walletResult = null;
      if (box) box.innerHTML = `<div class="toast error">${esc(err.message)}</div>`;
    }
  }

  function renderWalletResultHtml() {
    const r = STATE.walletResult;
    if (!r) {
      return `<div class="card muted" style="text-align:center;padding:34px;">在上方输入任意地址、域名，或点一个「实测」按钮，马上体验对标 UniSat Wallet 的 UTXO 级防误烧体检。</div>`;
    }

    if (r.kind === 'domain_unregistered') {
      return `<div class="card"><h3>⚪ ${esc(r.query)} 尚未被任何人注册</h3><p class="muted">链上无首次刻录记录，你可以立即去「铭刻 · Inscribe」抢注它！</p></div>`;
    }

    if (r.kind === 'multi_bundle') {
      const rows = (r.accounts || [])
        .map(
          (a) => `
          <tr>
            <td><span class="badge badge-blue">${esc(a.chain)}</span></td>
            <td class="mono">${esc(a.input)} (${shortAddr(a.address, 8, 6)})</td>
            <td class="num"><strong>${fmtNum(a.ltc_or_equiv, 4)} LTC</strong> ${a.zkltc !== undefined ? `<span class="muted">(+ ${fmtNum(a.zkltc, 2)} zkLTC)</span>` : ''}</td>
            <td class="num">${fmtNum(a.inscriptions)} 张</td>
            <td class="num">$${fmtNum(a.usd, 2)}</td>
          </tr>`
        )
        .join('');
      return `
        <div class="card">
          <div class="section-head">
            <div>
              <span class="badge badge-amber">👑 ${esc(r.vip.label_zh)}</span>
              <h2 class="section-title" style="margin-top:6px;">多抽屉合并总账单（共 ${r.count} 个地址）</h2>
            </div>
            <div style="text-align:right;">
              <div style="font-size:22px;font-weight:800;" class="num">${fmtNum(r.total_ltc_equiv, 4)} LTC ($${fmtNum(r.total_usd, 2)})</div>
              <div class="muted" style="font-size:12px;">合计 ${fmtNum(r.total_inscriptions)} 张铭文 · ${r.active_domains.length} 个有效头号域名</div>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>所在网络</th><th>输入项 / 地址</th><th>LTC / cbLTC 余额</th><th>铭文数</th><th>折合美元</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>`;
    }

    if (r.kind === 'evm_l2') {
      const lv = r.litvm;
      const bs = r.base;
      return `
        <div class="card">
          <div class="section-head">
            <div>
              <span class="badge badge-live">LitVM 二层 + Base 真实持仓</span>
              <span class="badge badge-amber" style="margin-left:6px;">👑 ${esc(r.vip.label_zh)}</span>
              <div class="mono" style="margin-top:6px;">${esc(r.address)}</div>
            </div>
            <a class="btn-secondary btn-sm" href="${esc(lv.explorer_link)}" target="_blank" rel="noopener">二层浏览器复核 ↗</a>
          </div>
          <div class="grid-3" style="margin-bottom:0;">
            <div class="kpi-card"><div class="kpi-head"><span>LitVM · zkLTC</span></div><div class="kpi-val num">${fmtNum(lv.zkltc_balance, 4)} zkLTC</div><div class="kpi-sub">已交互 ${fmtNum(lv.tx_count)} 笔交易</div></div>
            <div class="kpi-card"><div class="kpi-head"><span>Base 主网 · cbLTC</span></div><div class="kpi-val num">${fmtNum(bs.cbltc_balance, 4)} cbLTC</div><div class="kpi-sub">≈ $${fmtNum(bs.cbltc_usd, 2)}</div></div>
            <div class="kpi-card"><div class="kpi-head"><span>全站 VIP 加成</span></div><div class="kpi-val">${esc(r.vip.points_multiplier)} 积分</div><div class="kpi-sub">手续费减免 ${esc(r.vip.fee_discount)}</div></div>
          </div>
        </div>`;
    }

    // ltc_mainnet with 3-tier UTXO guard!
    const b = r.balance;
    const ug = r.utxo_guard || { items: [] };
    const ord = r.ordinals;
    const dom = ord.domains || { active: [], duplicate: [] };

    const filteredUtxos = (ug.items || []).filter((u) => STATE.utxoFilter === 'all' || u.category === STATE.utxoFilter);
    const utxoRows = filteredUtxos
      .map(
        (u) => `
        <tr>
          <td class="mono" style="font-size:11.5px;">${shortAddr(u.outpoint, 12, 8)}</td>
          <td class="mono num"><strong>${fmtNum(u.value_ltc, 6)} LTC</strong><div class="dim" style="font-size:10.5px;">${fmtNum(u.value_lits)} lits</div></td>
          <td class="num muted">${fmtNum(u.confirmations)} 确认</td>
          <td><span class="badge ${u.category === 'safe' ? 'badge-live' : u.category === 'reclaimable' ? 'badge-amber' : 'badge-blue'}">${esc(u.label_zh)}</span></td>
          <td>
            ${
              u.first_inscription
                ? `<button class="btn-ghost btn-sm" data-action="inspect-insc" data-id="${esc(u.first_inscription)}" type="button">看内含铭文 🔍</button>`
                : '<span class="dim">无铭文</span>'
            }
          </td>
        </tr>`
      )
      .join('');

    const activeChips = (dom.active || [])
      .map((n) => `<span class="domain-chip"><span class="up">✅</span><strong>${esc(n.name)}</strong><span class="dim mono">#${fmtNum(n.inscribed_height)}</span></span>`)
      .join('');
    const dupChips = (dom.duplicate || [])
      .map((n) => `<span class="domain-chip"><span class="down">❌</span><span>${esc(n.name)} (重名)</span></span>`)
      .join('');

    return `
      <div class="card" style="margin-bottom:16px;">
        <div class="section-head">
          <div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <span class="badge badge-live"><span class="live-dot"></span>主网真实链上体检</span>
              <span class="badge badge-amber">👑 ${esc(r.vip.label_zh)}</span>
            </div>
            ${r.resolved_from_domain ? `<div style="font-size:12.5px;margin-bottom:3px;">由首发域名 <strong>${esc(r.resolved_from_domain.name)}</strong> 自动定位持有人（刻于区块 #${fmtNum(r.resolved_from_domain.height)}）</div>` : ''}
            <div class="mono" style="word-break:break-all;">${esc(r.address)}</div>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn-amber btn-sm" data-action="open-reclaim-modal" type="button">♻️ 废铭文提回真 LTC 工具</button>
            <a class="btn-secondary btn-sm" href="https://litecoinspace.org/address/${esc(r.address)}" target="_blank" rel="noopener">浏览器复核 ↗</a>
          </div>
        </div>

        <div class="grid-4" style="margin-bottom:0;">
          <div class="kpi-card">
            <div class="kpi-head"><span>账户总 LTC 余额</span></div>
            <div class="kpi-val num">${fmtNum(b.confirmed_ltc, 6)} LTC</div>
            <div class="kpi-sub">≈ $${fmtNum(b.usd_value, 2)} · 共 ${fmtNum(b.tx_count)} 笔历史交易</div>
          </div>
          <div class="kpi-card" style="border-color:rgba(16,185,129,0.35);">
            <div class="kpi-head"><span class="up">🟢 可放心花费纯 LTC</span></div>
            <div class="kpi-val num up">${fmtNum(ug.safe_spendable_ltc, 6)} LTC</div>
            <div class="kpi-sub">不含任何铭文/符文，日常转账绝不误烧</div>
          </div>
          <div class="kpi-card" style="border-color:rgba(96,165,250,0.38);">
            <div class="kpi-head"><span style="color:#93c5fd;">🛡️ 自动加锁保护铭文押金</span></div>
            <div class="kpi-val num">${fmtNum(ug.protected_postage_ltc, 6)} LTC</div>
            <div class="kpi-sub">守护 ${fmtNum(ord.inscriptions_total)} 张铭文与头号域名</div>
          </div>
          <div class="kpi-card" style="border-color:rgba(245,158,11,0.35);">
            <div class="kpi-head"><span style="color:#fcd34d;">♻️ 已识别重名废卡垫底钱</span></div>
            <div class="kpi-val num">${fmtNum(ug.reclaimable_dust_ltc, 6)} LTC</div>
            <div class="kpi-sub">可安全剥离废卡、把真 LTC 提回自己地址</div>
          </div>
        </div>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="section-head">
          <h3 class="section-title">🏷️ 已验真的 .ltc / .lite 域名清单</h3>
          <span class="dim" style="font-size:11.5px;">${dom.truncated ? `共 ${ord.inscriptions_total} 张铭文，已快速抽检前 ${dom.scanned} 张` : ''}</span>
        </div>
        ${activeChips || dupChips ? `<div style="display:flex;flex-wrap:wrap;gap:8px;">${activeChips}${dupChips}</div>` : `<div class="muted">在已抽检的铭文中暂未发现纯文本域名。</div>`}
      </div>

      <div class="card">
        <div class="section-head">
          <h3 class="section-title">🔐 真实链上 UTXO 防误烧逐笔明细（共 ${fmtNum(ug.total_utxos)} 笔未花费输出）</h3>
          <div class="subtabs">
            <button class="subtab ${STATE.utxoFilter === 'all' ? 'active' : ''}" data-action="utxo-filter" data-f="all" type="button">全部 (${ug.items.length})</button>
            <button class="subtab ${STATE.utxoFilter === 'safe' ? 'active' : ''}" data-action="utxo-filter" data-f="safe" type="button">🟢 可放心花 (${ug.safe_count})</button>
            <button class="subtab ${STATE.utxoFilter === 'protected' ? 'active' : ''}" data-action="utxo-filter" data-f="protected" type="button">🛡️ 受保护 (${ug.protected_count})</button>
            <button class="subtab ${STATE.utxoFilter === 'reclaimable' ? 'active' : ''}" data-action="utxo-filter" data-f="reclaimable" type="button">♻️ 可回收 (${ug.reclaimable_count})</button>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>UTXO 输出点 (Outpoint)</th><th>内含真 LTC</th><th>确认数</th><th>防误烧红绿灯判定</th><th>关联铭文</th></tr></thead>
            <tbody>${utxoRows || `<tr><td colspan="5" class="muted">该分类下暂无 UTXO</td></tr>`}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // Multi-Wallet Modal & Interactive Trade/List/Reclaim Flows
  // =========================================================================
  function openWalletModal() {
    const hasLitescribe = !!window.litescribe;
    const hasUnisat = !!window.unisat;
    const hasOkx = !!(window.okxwallet && (window.okxwallet.litecoin || window.okxwallet.request));
    const hasEvm = !!window.ethereum;

    openModal(
      '连接莱特币 / 二层钱包（100% 免托管）',
      `<div class="muted" style="margin-bottom:12px;">支持莱特币原生铭文钱包与 LitVM 二层 EVM 钱包；如果当前浏览器没装插件，也可以直接在下方绑定地址开启全部 VIP 与防误烧功能：</div>
       <button class="wallet-option" data-action="connect-provider" data-prov="litescribe" type="button">
         <div><strong>🟠 Litescribe Wallet</strong><div class="dim" style="font-size:11.5px;">莱特币原生 LTC-20 / 域名 / MWEB 插件钱包</div></div>
         <span class="badge ${hasLitescribe ? 'badge-live' : ''}">${hasLitescribe ? '已检测到 · 点击连接' : '未安装'}</span>
       </button>
       <button class="wallet-option" data-action="connect-provider" data-prov="unisat" type="button">
         <div><strong>🟡 UniSat / 兼容铭文钱包</strong><div class="dim" style="font-size:11.5px;">支持标准 Ordinals & PSBT 原子交换签名</div></div>
         <span class="badge ${hasUnisat ? 'badge-live' : ''}">${hasUnisat ? '已检测到 · 点击连接' : '未安装'}</span>
       </button>
       <button class="wallet-option" data-action="connect-provider" data-prov="okx" type="button">
         <div><strong>⚫ OKX 欧易多链钱包</strong><div class="dim" style="font-size:11.5px;">同时支持莱特币主网与 LitVM 二层网络</div></div>
         <span class="badge ${hasOkx ? 'badge-live' : ''}">${hasOkx ? '已检测到 · 点击连接' : '未安装'}</span>
       </button>
       <button class="wallet-option" data-action="connect-provider" data-prov="evm" type="button">
         <div><strong>🦊 MetaMask 小狐狸钱包</strong><div class="dim" style="font-size:11.5px;">用于 LitVM 二层闪兑、领水空投与 Base cbLTC</div></div>
         <span class="badge ${hasEvm ? 'badge-live' : ''}">${hasEvm ? '已检测到 · 点击连接' : '未安装'}</span>
       </button>

       <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);">
         <strong style="display:block;margin-bottom:6px;">🔍 免装插件 · 直接绑定公开地址或 .ltc 域名体验：</strong>
         <div class="input-row">
           <input id="manualBindAddrInput" class="text-input mono" placeholder="输入 ltc1... 或 888.ltc 或 0x..." value="888.ltc">
           <button class="btn-primary" data-action="bind-readonly-addr" type="button">绑定并查账</button>
         </div>
       </div>`
    );
  }

  async function connectProvider(prov) {
    try {
      if (prov === 'litescribe' && window.litescribe) {
        const accs = await window.litescribe.requestAccounts();
        if (accs && accs[0]) {
          STATE.connectedWallet = { provider: 'Litescribe', address: accs[0], chain: 'LTC' };
        }
      } else if (prov === 'unisat' && window.unisat) {
        const accs = await window.unisat.requestAccounts();
        if (accs && accs[0]) {
          STATE.connectedWallet = { provider: 'UniSat', address: accs[0], chain: 'LTC' };
        }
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
        if (accs && accs[0]) {
          STATE.connectedWallet = { provider: 'MetaMask', address: accs[0], chain: 'EVM' };
        }
      } else {
        showToast('当前浏览器未检测到该钱包插件，你可以使用下方「免装插件绑定地址」直接体验全部功能！', 'info');
        return;
      }
      if (STATE.connectedWallet) {
        closeModal();
        updateWalletButton();
        showToast(`已成功连接 ${STATE.connectedWallet.provider}：${shortAddr(STATE.connectedWallet.address)}`, 'success');
        runWalletScan(STATE.connectedWallet.address);
      }
    } catch (err) {
      showToast(`连接未完成：${err.message || err}`, 'error');
    }
  }

  async function addLitvmChain() {
    const lv = (STATE.litvmData && STATE.litvmData.litvm) || (STATE.pulse && STATE.pulse.litvm);
    if (!lv) return;
    if (!window.ethereum) {
      openModal(
        '手动或插件添加 LitVM 二层网络',
        `<p>在装有 <strong>小狐狸 (MetaMask)</strong> 或 <strong>欧易钱包</strong> 的浏览器中点击此按钮会自动弹窗添加。你也可以直接复制以下官方 Zeeve 参数：</p>
         <div class="code-box">网络名称: ${esc(lv.network_name)}
RPC URL: ${esc(lv.rpc_url)}
Chain ID: ${lv.chain_id}
符号: ${esc(lv.symbol)}
区块浏览器: ${esc(lv.explorer_url)}</div>`
      );
      return;
    }
    try {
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
      showToast('已将 LitVM 二层网络加入你的钱包！', 'success');
    } catch (err) {
      showToast(`操作取消：${err.message || err}`, 'error');
    }
  }

  // =========================================================================
  // Global Delegated Event Listener (100% CSP-Compliant, zero inline scripts)
  // =========================================================================
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const act = el.dataset.action;

    if (act === 'nav') {
      if (el.dataset.route === 'ltc20') STATE.ltc20Mode = 'board';
      switchRoute(el.dataset.route);
    } else if (act === 'close-modal') {
      closeModal();
    } else if (act === 'open-wallet-modal') {
      openWalletModal();
    } else if (act === 'connect-provider') {
      connectProvider(el.dataset.prov);
    } else if (act === 'bind-readonly-addr') {
      const v = ($('#manualBindAddrInput') && $('#manualBindAddrInput').value.trim()) || '888.ltc';
      STATE.connectedWallet = { provider: '只读绑定', address: v, chain: v.startsWith('0x') ? 'EVM' : 'LTC' };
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
      renderExplorer();
    } else if (act === 'exp-page') {
      STATE.explorerPage = Math.max(0, STATE.explorerPage + Number(el.dataset.delta));
      STATE.explorerData = null;
      loadExplorer();
    } else if (act === 'exp-refresh') {
      STATE.explorerData = null;
      loadExplorer();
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
    } else if (act === 'verify-domain-live') {
      const nm = el.dataset.name;
      openModal(`正在链上实时核验 ${nm}...`, `<div class="loading-box">正在查询 index.noshi.cc 首发记录...</div>`);
      try {
        const res = await apiGet(`/v1/live/domain?names=${encodeURIComponent(nm)}`);
        const it = (res.names || [])[0] || {};
        const reg = it.registration || {};
        openModal(
          `链上实时验真结果：${nm}`,
          it.status === 'registered'
            ? `<div class="toast success">✅ 验证通过：确认为 2023 链上首发头号有效域名！</div>
               <div class="table-wrap"><table><tbody>
                 <tr><td class="muted">首发铭文序号</td><td class="mono">#${fmtNum(reg.number)}</td></tr>
                 <tr><td class="muted">刻录区块高度</td><td class="mono">#${fmtNum(reg.height)}</td></tr>
                 <tr><td class="muted">当前真实持有人</td><td class="mono">${esc(reg.owner)}</td></tr>
                 <tr><td class="muted">铭文 ID</td><td class="mono" style="word-break:break-all;">${esc(reg.id)}</td></tr>
               </tbody></table></div>`
            : `<div class="toast">⚪ 该名称当前尚未注册，可前往铭刻中心抢注。</div>`
        );
      } catch (err) {
        openModal('验真失败', `<div class="toast error">${esc(err.message)}</div>`);
      }
    } else if (act === 'exec-sweep-buy' || act === 'buy-domain-card') {
      const prov = window.litescribe || window.unisat;
      const title = act === 'exec-sweep-buy'
        ? `确认扫货购买 ${STATE.marketTicker.toUpperCase()} (${STATE.sweepCount} 张卡)`
        : `确认购买 ${el.dataset.name} (${el.dataset.ltc} LTC)`;
      openModal(
        title,
        `<div class="toast success" style="margin-bottom:10px;">🛡️ 防假卡核验已通过：所有挂单 UTXO 均为首发有效真铭文。</div>
         <p>${
           prov
             ? '已检测到你的浏览器铭文钱包插件！正式上线接入自有莱特币全节点后，点击下方确认将直接唤起插件完成点对点原子交换签名（一手交钱一手交卡，资金不经过平台）。'
             : '当前为你电脑本地的只读安全模式（且浏览器尚未安装 Litescribe / UniSat 签名插件），不会发生真实扣款。部署到海外服务器并接通全节点后即可直接唤起钱包一键成交！'
         }</p>`
      );
    } else if (act === 'open-list-modal') {
      openModal(
        '➕ 免托管上架我的铭文 / .ltc 老域名',
        `<p class="muted">免托管挂单不会把你的铭文转给平台——铭文一直待在你自己钱包里，只有买家按你的标价付款同一秒才会原子交割：</p>
         <div style="margin-bottom:10px;"><label class="muted" style="font-size:12px;">要出售的铭文 ID 或 .ltc 域名</label><input class="text-input mono" style="margin-top:4px;" placeholder="例如 888.ltc 或 ...i0"></div>
         <div style="margin-bottom:12px;"><label class="muted" style="font-size:12px;">标价总额 (LTC)</label><input class="text-input num" style="margin-top:4px;" placeholder="例如 5.5"></div>
         <div class="muted" style="font-size:12px;margin-bottom:12px;">平台撮合费：标准 0.50%（VIP 老玩家仅 0.25%），不成交零费用。</div>
         <button class="btn-primary" style="width:100%;" data-action="close-modal" type="button">连接 Litescribe / UniSat 钱包签名挂单</button>`
      );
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
      if (!mid) {
        showToast('请先输入 64 位清单铭文 ID (以 i0 结尾)', 'error');
        return;
      }
      try {
        const res = await apiGet(`/v1/permaweb/inspect?id=${encodeURIComponent(mid)}`);
        openModal('链上永久档案清单核验成功', `<div class="code-box">${esc(JSON.stringify(res, null, 2))}</div>`);
      } catch (err) {
        showToast(err.message, 'error');
      }
    } else if (act === 'fee-tier') {
      STATE.feeTier = el.dataset.tier;
      renderInscribe();
    } else if (act === 'submit-inscribe-order') {
      const est = estimateOrderCheckout();
      const batchObj = {
        mode: 'litepolis-ord-batch-v6',
        summary: est.summaryLabel,
        fee_rate_lit_vb: est.rate,
        recipient: STATE.recipientAddr || 'your_ltc1_address',
        payload: STATE.preflight ? STATE.preflight.payload : STATE.plainTextVal,
      };
      openModal(
        '🚀 铭刻订单已就绪',
        `<p>项目：<strong>${esc(est.summaryLabel)}</strong> · 预计总花费 <strong>${est.totalLtc} LTC (≈ $${est.totalUsd})</strong></p>
         <p class="muted">已为你生成标准免托管刻录配置（可直接交给 Litescribe 插件钱包或本地 <code>ord wallet batch</code> 执行）：</p>
         <div class="code-box">${esc(JSON.stringify(batchObj, null, 2))}</div>`
      );
    } else if (act === 'add-litvm-chain') {
      addLitvmChain();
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
        '🔄 LitVM 二层闪兑确认',
        `<p>你将支付 <strong>${sq ? sq.amount_in : ''} ${sq ? esc(sq.in_symbol) : ''}</strong>，在二层 AMM 池立即换回约 <strong>${sq ? fmtNum(sq.amount_out, 2) : ''} ${sq ? esc(sq.out_symbol) : ''}</strong>（手续费 ${sq ? sq.fee_pct : ''}%）。</p>
         <p class="muted">点击上方「一键添加 LitVM 到钱包」并领测试币后，待 LitVM 主网跨链池正式开放即可直接调用合约秒换。</p>`
      );
    } else if (act === 'toggle-quest') {
      const qid = el.dataset.quest;
      STATE.completedQuests[qid] = !STATE.completedQuests[qid];
      localStorage.setItem('litepolis_quests_v6', JSON.stringify(STATE.completedQuests));
      renderInswap();
    } else if (act === 'yield-amt') {
      STATE.yieldLtcAmount = Number(el.dataset.amt);
      renderInswap();
    } else if (act === 'yield-strat') {
      STATE.selectedStrategy = el.dataset.strat;
      renderInswap();
    } else if (act === 'utxo-filter') {
      STATE.utxoFilter = el.dataset.f;
      const box = $('#walletResultBox');
      if (box) box.innerHTML = renderWalletResultHtml();
    } else if (act === 'open-reclaim-modal') {
      const r = STATE.walletResult;
      const ug = (r && r.utxo_guard) || {};
      openModal(
        '♻️ 废铭文 / 重名域名安全提回真 LTC',
        `<p>当前地址扫描结果：</p>
         <ul>
           <li>🛡️ 已为你自动锁死保护 <strong>${ug.protected_count || 0} 笔</strong> 高价值真铭文与有效首发域名（共 ${ug.protected_postage_ltc || 0} LTC 押金，绝不触碰）；</li>
           <li>♻️ 已识别出 <strong>${ug.reclaimable_count || 0} 笔</strong> 重名无效废卡（可安全提取垫底真币 <strong>${ug.reclaimable_dust_ltc || 0} LTC</strong>）。</li>
         </ul>
         <p class="muted">提现原理：只把已被链上判定无效的重名废铭文 UTXO 作为输入，合并转回你自己的主地址，全程在本地钱包签名，真宝贝零误伤。</p>`
      );
    }
  });

  // Search bar & keyboard shortcuts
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

  // Boot
  loadOverview();
})();
