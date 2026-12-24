/* LITEPOLIS — Pure Chikun x UniSat Style LTC-20 Explorer & Non-Custodial Marketplace */

let lang = 'zh';

const state = {
  route: 'ltc20_list',        // 'ltc20_list' | 'ltc20_detail' | 'names' | 'inscribe' | 'portfolio' | secondary views
  selectedTick: 'lite',
  boardFilter: 'all',         // 'all' | 'in_progress' | 'completed'
  boardSearch: '',
  detailTab: 'activity',      // 'activity' | 'holders' | 'txs' | 'info'
  obMode: 'tiered',           // 'tiered' (Chikun grouped rows) | 'grid' (Litescribe/UniSat square cards) | 'l2' (instant fractional swap)
  sweepCount: 0,
  buyerHandle: 'whale.ltc',
  walletConnected: false,
  walletLabel: '',

  // Inscribe studio state
  insTab: 'mint',             // 'mint' | 'transfer' | 'deploy' | 'domain'
  preflightResult: null,
  preflightError: '',
  verifyResult: null,

  // Domain checker state
  checkerResult: null,
  checkerError: '',

  // Portfolio / wallet state
  address: null,
  bundle: null,
  psbtMode: null,
  psbtResult: null,
  psbtError: '',
  walletSignMsg: '',

  // Data caches
  board: null,
  orderbook: null,
  market: null,
  l2Pools: null,
  l2Quote: null,
  vip: null,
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
  growthHub: null,
  contracts: null,
  apiPath: '/v1/ltc20/orderbook?tick=lite',
  apiOutput: '',
  apiMs: 2
};

function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function shortHash(h, n = 8) {
  if (!h || h.length <= n * 2 + 3) return h || '';
  return `${h.slice(0, n)}...${h.slice(-6)}`;
}

function fmtNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n.toLocaleString() : String(v ?? '');
}

function fmtTime(ts) {
  if (!ts) return '-';
  return new Date(Number(ts) * 1000).toISOString().replace('T', ' ').slice(0, 16);
}

const ALL_ROUTES = [
  'ltc20_list', 'ltc20_detail', 'names', 'inscribe', 'portfolio',
  'overview', 'mweb', 'halving', 'earn', 'payfi', 'perps', 'developers'
];

function setRoute(r) {
  state.route = ALL_ROUTES.includes(r) ? r : 'ltc20_list';
  document.getElementById('moreDropdown')?.classList.add('hidden');
  ALL_ROUTES.forEach(k => {
    const el = document.getElementById('view-' + k);
    if (el) el.classList.toggle('hidden', k !== state.route);
  });
  document.getElementById('nav-ltc20')?.classList.toggle('active', state.route === 'ltc20_list');
  document.getElementById('nav-market')?.classList.toggle('active', state.route === 'ltc20_detail');
  document.getElementById('nav-names')?.classList.toggle('active', state.route === 'names');
  document.getElementById('nav-inscribe')?.classList.toggle('active', state.route === 'inscribe');
  document.getElementById('nav-portfolio')?.classList.toggle('active', state.route === 'portfolio');
  const isMore = ['overview', 'mweb', 'halving', 'earn', 'payfi', 'perps', 'developers'].includes(state.route);
  document.getElementById('nav-more')?.classList.toggle('active', isMore);
  window.scrollTo({ top: 0, behavior: 'instant' });
  renderCurrentView();
}

function syncChromeLabels() {
  const zh = lang === 'zh';
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  document.getElementById('langBtn').textContent = zh ? 'EN' : '中文';
  document.getElementById('searchInput').placeholder = zh
    ? '搜索代币 (lite)、地址、.ltc 域名或 #区块...'
    : 'Search tokens (lite), addresses, .ltc names, blocks...';
  document.getElementById('nav-ltc20').textContent = 'LTC-20';
  document.getElementById('nav-market').textContent = zh ? '交易市场' : 'Market';
  document.getElementById('nav-names').textContent = zh ? '域名 · 靓号' : 'Names';
  document.getElementById('nav-inscribe').textContent = zh ? '铭刻' : 'Inscribe';
  document.getElementById('nav-portfolio').textContent = zh ? '我的资产' : 'Portfolio';
  document.getElementById('nav-more').textContent = zh ? '生态工具 ▾' : 'More ▾';

  document.getElementById('drop-overview').textContent = zh ? '主网区块与巨鲸' : 'Blocks & Whales';
  document.getElementById('drop-mweb').textContent = zh ? 'MWEB 隐私池监控' : 'MWEB Shield';
  document.getElementById('drop-halving').textContent = zh ? '2027 减半与机构' : '2027 Halving';
  document.getElementById('drop-earn').textContent = zh ? 'yLTC 存币生息' : 'yLTC Earn';
  document.getElementById('drop-payfi').textContent = zh ? '域名收款与闪兑 U' : 'PayFi USDC';
  document.getElementById('drop-perps').textContent = zh ? '白银与实物铜合约' : 'Silver & Copper';
  document.getElementById('drop-dev').textContent = zh ? '开放 API 接口' : 'Open API';

  const wBtn = document.getElementById('walletBtn');
  if (state.walletConnected) {
    wBtn.textContent = `● ${state.walletLabel}`;
    wBtn.classList.add('connected');
  } else {
    wBtn.textContent = zh ? '连接钱包' : 'Connect Wallet';
    wBtn.classList.remove('connected');
  }
  document.getElementById('t-footer-left').textContent = zh
    ? 'LITEPOLIS · 开源三规则对账 LTC-20 浏览器与非托管市场'
    : 'LITEPOLIS · Open-Consensus LTC-20 Explorer & Non-Custodial Market';
  document.getElementById('t-footer-right').textContent = zh
    ? '零私钥接触 · 点对点原子交割 · 手续费 0.20%'
    : 'Non-Custodial · Atomic PSBT Swaps · 0.20% Fee';
}

/* =========================================================================
   VIEW 1: LTC-20 EXPLORER LIST (Pure Chikun x Litescribe High-Density Table)
   ========================================================================= */
function renderLtc20List() {
  const el = document.getElementById('view-ltc20_list');
  if (!el || !state.board) return;
  const zh = lang === 'zh';
  const brd = state.board;
  const f = state.boardFilter;
  const q = (state.boardSearch || '').trim().toLowerCase();

  const list = brd.tokens.filter(tk => {
    if (f === 'in_progress' && tk.is_fully_minted) return false;
    if (f === 'completed' && !tk.is_fully_minted) return false;
    if (q && !tk.ticker.toLowerCase().includes(q)) return false;
    return true;
  });

  // Top 3 spotlight cards (clean subtle surface cards)
  const spotlights = brd.tokens.slice(0, 3).map(tk => `
    <div class="card clickable-row" style="margin-bottom:0;padding:15px 18px;cursor:pointer;" data-action="open-token-page" data-tick="${esc(tk.ticker)}">
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <div style="display:flex;align-items:center;gap:11px;">
          <span class="tok-avatar" style="background:${esc(tk.avatar_color)};">${esc(tk.avatar)}</span>
          <div>
            <div style="font-weight:800;font-size:15px;">${esc(tk.ticker)}</div>
            <div class="muted" style="font-size:12px;">${tk.is_fully_minted ? (zh ? '已铸造 100%' : '100% Minted') : `${tk.mint_progress_pct}% ${zh ? '铸造中' : 'Minting'}`}</div>
          </div>
        </div>
        <div style="text-align:right;">
          <div class="mono" style="font-weight:700;">Ł ${esc(tk.floor_ltc)}</div>
          <div class="${tk.is_up ? 'up-txt' : 'down-txt'}" style="font-size:12px;">${esc(tk.change_24h)}</div>
        </div>
      </div>
    </div>
  `).join('');

  const rows = list.map(tk => `
    <tr class="clickable-row" data-action="open-token-page" data-tick="${esc(tk.ticker)}">
      <td class="muted mono">${esc(tk.rank)}</td>
      <td>
        <div style="display:flex;align-items:center;gap:12px;">
          <span class="tok-avatar" style="background:${esc(tk.avatar_color)};">${esc(tk.avatar)}</span>
          <div>
            <div style="font-weight:700;font-size:15px;color:#fff;">${esc(tk.ticker)}</div>
            <div class="sub-num">#${esc(fmtNum(tk.inscription_start))} · ${esc(tk.deployed_utc.slice(0, 10))}</div>
          </div>
        </div>
      </td>
      <td class="num mono">
        <div style="font-weight:700;">Ł ${esc(tk.floor_ltc)}</div>
        <div class="sub-num">$${esc(tk.floor_usd)}</div>
      </td>
      <td class="num mono ${tk.is_up ? 'up-txt' : 'down-txt'}">${esc(tk.change_24h)}</td>
      <td class="num mono">
        <div>Ł ${esc(fmtNum(tk.volume_ltc))}</div>
        <div class="sub-num">$${esc(fmtNum(tk.volume_usd))}</div>
      </td>
      <td class="num mono">
        <div>Ł ${esc(fmtNum(tk.market_cap_ltc))}</div>
        <div class="sub-num">$${esc(fmtNum(tk.market_cap_usd))}</div>
      </td>
      <td class="num mono">${esc(fmtNum(tk.holders_count))}</td>
      <td class="num mono">${esc(fmtNum(tk.transactions_count))}</td>
      <td class="num">
        <div class="prog-cell">
          <div class="prog-label">
            <span class="muted">${tk.is_fully_minted ? (zh ? '已完成' : 'Done') : (zh ? '铸造中' : 'Minting')}</span>
            <span style="color:${tk.is_fully_minted ? '#10b981' : '#60a5fa'};">${esc(tk.mint_progress_pct)}%</span>
          </div>
          <div class="prog-bar">
            <div class="prog-fill ${tk.is_fully_minted ? '' : 'minting'}" style="width:${Math.max(5, tk.mint_progress_pct)}%;"></div>
          </div>
        </div>
      </td>
    </tr>
  `).join('');

  el.innerHTML = `
    <div class="three-col" style="margin-bottom:22px;">${spotlights}</div>

    <div class="page-head">
      <h1 class="page-title">LTC-20</h1>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <div class="seg-group">
          <button class="seg-btn ${f === 'all' ? 'active' : ''}" data-action="board-filter" data-filter="all" type="button">${zh ? `全部 (${brd.total_deployed_tokens})` : `All (${brd.total_deployed_tokens})`}</button>
          <button class="seg-btn ${f === 'in_progress' ? 'active' : ''}" data-action="board-filter" data-filter="in_progress" type="button">${zh ? `铸造中 (${brd.in_progress_tokens})` : `In-Progress (${brd.in_progress_tokens})`}</button>
          <button class="seg-btn ${f === 'completed' ? 'active' : ''}" data-action="board-filter" data-filter="completed" type="button">${zh ? `已完成 (${brd.completed_tokens})` : `Completed (${brd.completed_tokens})`}</button>
        </div>
        <input id="tickFilterInput" type="text" value="${esc(state.boardSearch)}"
               placeholder="${zh ? '筛选代号...' : 'Filter tick...'}"
               style="width:148px;height:36px;background:var(--surface);border:1px solid var(--border);border-radius:9px;padding:0 12px;color:#fff;font-size:13px;outline:none;">
      </div>
    </div>

    <div class="clean-table-wrap">
      <table>
        <thead>
          <tr>
            <th style="width:48px;">#</th>
            <th>${zh ? '代号' : 'Tick'}</th>
            <th class="num">${zh ? '价格' : 'Price'}</th>
            <th class="num">24h %</th>
            <th class="num">${zh ? '总成交额' : 'Total Volume'}</th>
            <th class="num">${zh ? '市值' : 'Market Cap'}</th>
            <th class="num">${zh ? '持有人' : 'Holders'}</th>
            <th class="num">${zh ? '交易数' : 'Transactions'}</th>
            <th class="num">${zh ? '进度' : 'Progress'}</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

/* =========================================================================
   VIEW 2: TOKEN DETAIL & BUYING PAGE (1:1 Chikun Split + Litescribe Grid)
   ========================================================================= */
function buildCleanPriceSvg(pts) {
  const arr = (pts && pts.length >= 2) ? pts : [9000, 10000];
  const w = 580, h = 175, px = 8, py = 18;
  const lo = Math.min(...arr), hi = Math.max(...arr);
  const span = Math.max(1, hi - lo);
  const coords = arr.map((v, i) => [
    px + (i / (arr.length - 1)) * (w - px * 2),
    h - py - ((v - lo) / span) * (h - py * 2)
  ]);
  const line = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${coords[0][0].toFixed(1)},${h - 4} ${line} ${coords[coords.length - 1][0].toFixed(1)},${h - 4}`;
  const end = coords[coords.length - 1];
  return `
    <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:165px;display:block;">
      <defs>
        <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.0"/>
        </linearGradient>
      </defs>
      <polygon points="${area}" fill="url(#priceFill)"/>
      <polyline points="${line}" fill="none" stroke="#60a5fa" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${end[0].toFixed(1)}" cy="${end[1].toFixed(1)}" r="3.8" fill="#60a5fa"/>
    </svg>
  `;
}

function renderLtc20Detail() {
  const el = document.getElementById('view-ltc20_detail');
  if (!el || !state.orderbook) return;
  const zh = lang === 'zh';
  const ob = state.orderbook;
  const tk = ob.token;
  const st = ob.stats;
  const dtab = state.detailTab;
  const mode = state.obMode;
  const maxS = ob.cards.length;
  const sweepN = Math.min(state.sweepCount || 0, maxS);

  // Left Sub-Tab Body
  let leftBody = '';
  if (dtab === 'activity') {
    const actRows = ob.cards.map(c => `
      <tr>
        <td class="mono">LTC-20 ${esc(ob.ticker)} #${esc(c.serial)}</td>
        <td><span class="badge b-info">${zh ? '挂单' : 'list'}</span></td>
        <td class="num mono" style="font-weight:700;">${esc(fmtNum(c.amount))}</td>
        <td class="num mono">
          <div>Ł ${esc(c.ask_ltc)}</div>
          <div class="sub-num">${esc(fmtNum(c.unit_lits))} lits/${esc(ob.ticker)}</div>
        </td>
        <td class="num mono muted">${esc(c.seller_domain || shortHash(c.seller, 6))}</td>
      </tr>
    `).join('');
    leftBody = `
      <div class="chart-box">
        <div class="chart-caption">
          <span>${zh ? '单价走势 (聪 / 枚)' : 'Unit Price (lits)'}</span>
          <span class="mono">Low ${esc(fmtNum(st.low_lits))} · High ${esc(fmtNum(st.high_lits))} · Last <strong style="color:#fff;">${esc(fmtNum(st.last_lits))}</strong></span>
        </div>
        ${buildCleanPriceSvg(ob.price_series_lits)}
      </div>
      <div class="clean-table-wrap">
        <table>
          <thead><tr><th>${zh ? '铭文' : 'Inscription'}</th><th>${zh ? '状态' : 'Action'}</th><th class="num">${zh ? '数量' : 'Amount'}</th><th class="num">${zh ? '价格' : 'Price'}</th><th class="num">${zh ? '卖家' : 'Seller'}</th></tr></thead>
          <tbody>${actRows}</tbody>
        </table>
      </div>
    `;
  } else if (dtab === 'holders') {
    const hRows = tk.holders.map(h => `
      <tr>
        <td class="muted mono">${esc(h.rank)}</td>
        <td class="mono">
          <button class="link-btn mono" data-action="inspect-addr" data-query="${esc(h.domain || h.owner)}" type="button">
            ${esc(h.domain ? `${h.domain} (${shortHash(h.owner, 6)})` : shortHash(h.owner, 10))}
          </button>
        </td>
        <td class="num mono" style="font-weight:700;">${esc(fmtNum(h.total))}</td>
        <td class="num mono muted">${esc(h.share_of_minted_pct)}%</td>
        <td class="num mono muted">${esc(fmtNum(h.transferable))}</td>
      </tr>
    `).join('');
    leftBody = `
      <div class="clean-table-wrap">
        <table>
          <thead><tr><th>#</th><th>${zh ? '地址' : 'Address'}</th><th class="num">${zh ? '总余额' : 'Balance'}</th><th class="num">%</th><th class="num">${zh ? '挂单中' : 'In Cards'}</th></tr></thead>
          <tbody>${hRows}</tbody>
        </table>
      </div>
    `;
  } else if (dtab === 'txs') {
    const txRows = tk.events.map(ev => `
      <tr>
        <td class="mono">#${esc(ev.height)}</td>
        <td><span class="badge ${ev.action === 'transfer' ? 'b-ok' : 'b-info'}">${esc(ev.action)}</span></td>
        <td class="num mono" style="font-weight:700;">${esc(fmtNum(ev.amount || '-'))}</td>
        <td class="mono muted">${esc(shortHash(ev.actor || '-', 7))}</td>
        <td class="num mono"><button class="link-btn mono" data-action="open-tx" data-txid="${esc(ev.txid)}" type="button">${esc(shortHash(ev.txid, 7))}</button></td>
      </tr>
    `).join('');
    leftBody = `
      <div class="clean-table-wrap">
        <table>
          <thead><tr><th>${zh ? '区块' : 'Block'}</th><th>${zh ? '类型' : 'Action'}</th><th class="num">${zh ? '数量' : 'Amount'}</th><th>${zh ? '地址' : 'From'}</th><th class="num">TXID</th></tr></thead>
          <tbody>${txRows}</tbody>
        </table>
      </div>
    `;
  } else {
    // Info tab — exact clean stacked rows like Chikun's Info tab!
    leftBody = `
      <div class="info-stack">
        <div class="info-row-box"><div class="i-lbl">Ticker</div><div class="i-val">${esc(ob.ticker)}</div></div>
        <div class="info-row-box"><div class="i-lbl">Inscription ID</div><div class="i-val mono">${esc(ob.mainnet_deploy_id)}</div></div>
        <div class="info-row-box"><div class="i-lbl">Inscription Number</div><div class="i-val mono">${esc(fmtNum(ob.inscription_start))}${ob.inscription_end ? ` → ${esc(fmtNum(ob.inscription_end))}` : ''}</div></div>
        <div class="info-row-box"><div class="i-lbl">${zh ? '总供应量 (Supply)' : 'Supply'}</div><div class="i-val mono">${esc(fmtNum(tk.maximum))}</div></div>
        <div class="info-row-box"><div class="i-lbl">${zh ? '已铸造量 (Supply Minted)' : 'Supply Minted'}</div><div class="i-val mono">${esc(fmtNum(st.minted_display))} (${esc(st.mint_progress_display)}%)</div></div>
        <div class="info-row-box"><div class="i-lbl">${zh ? '单次铸造上限 (Limit Mint)' : 'Limit Mint'}</div><div class="i-val mono">${esc(fmtNum(tk.mint_limit))}</div></div>
        <div class="info-row-box"><div class="i-lbl">${zh ? '小数精度 (Decimals)' : 'Decimals'}</div><div class="i-val mono">${esc(tk.decimals)}</div></div>
        <div class="info-row-box"><div class="i-lbl">${zh ? '开源账本校验' : 'Open Consensus Audit'}</div><div class="i-val" style="color:#34d399;">✓ ${esc(zh ? tk.consensus_audit.verdict_zh : tk.consensus_audit.verdict_en)}</div></div>
      </div>
    `;
  }

  // Right Orderbook Body
  const sweptSlice = ob.cards.slice(0, sweepN);
  const sweptQty = sweptSlice.reduce((s, c) => s + Number(c.amount), 0);
  const sweptLtc = sweptSlice.reduce((s, c) => s + Number(c.ask_ltc), 0);
  const sweptUsd = sweptSlice.reduce((s, c) => s + Number(c.ask_usd), 0);

  let rightOrderbookContent = '';
  if (mode === 'l2') {
    const sq = state.l2Quote;
    rightOrderbookContent = `
      <div style="padding:4px 2px;">
        <div class="muted" style="font-size:12.5px;margin-bottom:14px;">
          ${zh ? '无需凑整张卡片，在 LitVM 二层资金池输入任意零碎 LTC 即可 2 秒闪兑：' : 'Buy or sell any fractional amount instantly via LitVM L2 liquidity pool:'}
        </div>
        <div class="field-box" style="margin-bottom:12px;">
          <label>${zh ? '方向' : 'Direction'}</label>
          <select id="l2SideSelect">
            <option value="BUY" ${!sq || sq.side === 'BUY' ? 'selected' : ''}>${zh ? '买入 ' + ob.display_ticker : 'Buy ' + ob.display_ticker}</option>
            <option value="SELL" ${sq && sq.side === 'SELL' ? 'selected' : ''}>${zh ? '卖出 ' + ob.display_ticker : 'Sell ' + ob.display_ticker}</option>
          </select>
        </div>
        <div class="field-box" style="margin-bottom:14px;">
          <label>${zh ? '输入数量（买填 LTC / 卖填代币数）' : 'Amount'}</label>
          <input id="l2AmtInput" type="text" value="${esc(sq && sq.side === 'SELL' ? '5000' : '0.5')}">
        </div>
        <button class="primary-btn" style="width:100%;" data-action="run-l2-swap" data-tick="${esc(ob.ticker)}" type="button">${zh ? '实时报价' : 'Quote Instant Swap'}</button>
        ${sq ? `
          <div class="info-row-box" style="margin-top:14px;border-color:rgba(59,130,246,0.4);">
            <div class="i-lbl">${zh ? '预计 2 秒到手' : 'Estimated Output'}</div>
            <div class="i-val" style="font-size:18px;color:#34d399;">${esc(sq.receive_display)} <span class="muted" style="font-size:12px;">(~$${esc(sq.receive_usd_est)})</span></div>
            <div class="sub-num" style="margin-top:6px;">${zh ? `费率 ${sq.fee_pct} · 滑点 ${sq.price_impact_pct}%` : `Fee ${sq.fee_pct} · Impact ${sq.price_impact_pct}%`}</div>
          </div>
        ` : ''}
      </div>
    `;
  } else if (mode === 'grid') {
    // Litescribe / UniSat Square Poker Cards
    rightOrderbookContent = ob.cards.length ? `
      <div class="ob-scroll">
        <div class="unisat-grid">
          ${ob.cards.map((c, idx) => `
            <div class="u-card ${idx < sweepN ? 'swept' : ''}" data-cardidx="${idx}">
              <div>
                <div class="u-top">
                  <span>${esc(c.display_ticker)}</span>
                  <span class="mono">#${esc(c.serial)}</span>
                </div>
                <div class="u-mid">
                  <div class="u-qty mono">${esc(fmtNum(c.amount))}</div>
                  <div class="u-unit mono">${esc(fmtNum(c.unit_lits))} lits/${esc(c.ticker)}</div>
                  <div class="u-unit-sub mono">$${esc(c.unit_usd)}</div>
                </div>
              </div>
              <div class="u-foot">
                <div class="u-seller"><span>${zh ? '卖家' : 'Seller'}</span><span class="mono">${esc(c.seller_domain || shortHash(c.seller, 5))}</span></div>
                <div class="u-total">
                  <span class="u-ltc mono">Ł ${esc(c.ask_ltc)}</span>
                  <span class="u-usd mono">$${esc(c.ask_usd)}</span>
                </div>
                <button class="u-buy" data-action="buy-card" data-outpoint="${esc(c.outpoint)}" data-ask="${esc(c.ask_ltc)}" data-recbuyer="${esc(c.buyer_suggestion)}" type="button">${zh ? '购买' : 'Buy'}</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : `<div class="muted" style="padding:24px 0;text-align:center;">${zh ? '暂无挂单' : 'No active listings'}</div>`;
  } else {
    // Default 'tiered': Exact Chikun Price-Tiered Clean Horizontal Cards
    rightOrderbookContent = ob.price_tiers.length ? `
      <div class="ob-scroll">
        ${ob.price_tiers.map(tier => `
          <div class="tier-block">
            <div class="tier-head mono">
              <span>Ł ${esc(tier.unit_ltc)}</span>
              <span>$${esc(tier.unit_usd)}</span>
            </div>
            ${tier.cards.map(c => `
              <div class="tier-card ${c.card_index < sweepN ? 'swept' : ''}" data-cardidx="${c.card_index}">
                <div class="tc-qty mono">${esc(fmtNum(c.amount))}</div>
                <div class="tc-price mono">
                  <div class="tc-ltc">Ł ${esc(c.ask_ltc)}</div>
                  <div class="tc-usd">$${esc(c.ask_usd)}</div>
                </div>
                <button class="tc-buy-btn" data-action="buy-card" data-outpoint="${esc(c.outpoint)}" data-ask="${esc(c.ask_ltc)}" data-recbuyer="${esc(c.buyer_suggestion)}" type="button">${zh ? '购买' : 'Buy'}</button>
              </div>
            `).join('')}
          </div>
        `).join('')}
      </div>
    ` : `<div class="muted" style="padding:24px 0;text-align:center;">${zh ? '暂无挂单' : 'No active listings'}</div>`;
  }

  el.innerHTML = `
    <button class="back-crumb" data-action="nav-route" data-route="ltc20_list" type="button">← LTC-20</button>

    <div class="market-split">
      <!-- Left 58%: Token Header + Metrics + Chart/Holders/Txs/Info -->
      <div>
        <div class="token-hero">
          <div class="token-hero-left">
            <span class="tok-avatar xl" style="background:${esc(ob.avatar_color)};">${esc(ob.avatar)}</span>
            <div>
              <h1 class="token-symbol-h1">${esc(ob.display_ticker)}</h1>
              <div class="muted" style="font-size:12.5px;margin-top:2px;">
                ${st.is_completed_display ? (zh ? '已全部铸造完成' : '100% Minted') : `${st.mint_progress_display}% ${zh ? '铸造进行中' : 'In-Progress'}`}
              </div>
            </div>
          </div>
          <div style="display:flex;gap:8px;">
            ${!st.is_completed_display ? `<button class="emerald-btn" data-action="go-inscribe-tick" data-insmode="mint" data-tick="${esc(ob.ticker)}" type="button">${zh ? '去铸造' : 'Mint'}</button>` : ''}
            <button class="ghost-btn" data-action="go-inscribe-tick" data-insmode="transfer" data-tick="${esc(ob.ticker)}" type="button">${zh ? '上架卖单' : 'List Token'}</button>
          </div>
        </div>

        <div class="metrics-row mono">
          <div class="metric-item"><div class="m-val">Ł ${esc(st.best_ask_ltc)}</div><div class="m-lbl">${zh ? '最低单价' : 'Price'}</div></div>
          <div class="metric-item"><div class="m-val">Ł ${esc(fmtNum(st.market_cap_ltc))}</div><div class="m-lbl">${zh ? '总市值' : 'Market Cap'}</div></div>
          <div class="metric-item"><div class="m-val">${esc(fmtNum(tk.maximum))}</div><div class="m-lbl">${zh ? '总供应量' : 'Supply'}</div></div>
          <div class="metric-item"><div class="m-val">${esc(fmtNum(st.holders_display))}</div><div class="m-lbl">${zh ? '持有人' : 'Holders'}</div></div>
          <div class="metric-item"><div class="m-val">${esc(fmtNum(st.transactions_display))}</div><div class="m-lbl">${zh ? '交易笔数' : 'Transactions'}</div></div>
        </div>

        <div class="detail-tabs">
          <button class="dtab-btn ${dtab === 'activity' ? 'active' : ''}" data-action="set-dtab" data-dtab="activity" type="button">${zh ? '动态' : 'Activity'}</button>
          <button class="dtab-btn ${dtab === 'holders' ? 'active' : ''}" data-action="set-dtab" data-dtab="holders" type="button">${zh ? '持有人' : 'Holders'}</button>
          <button class="dtab-btn ${dtab === 'txs' ? 'active' : ''}" data-action="set-dtab" data-dtab="txs" type="button">${zh ? '流转记录' : 'Transactions'}</button>
          <button class="dtab-btn ${dtab === 'info' ? 'active' : ''}" data-action="set-dtab" data-dtab="info" type="button">${zh ? '信息' : 'Info'}</button>
        </div>

        ${leftBody}
      </div>

      <!-- Right 42%: Sweep Slider + Tiered / Grid / L2 Orderbook -->
      <div class="orderbook-pane">
        <div class="ob-toolbar">
          <div class="seg-group">
            <button class="seg-btn ${mode === 'tiered' ? 'active' : ''}" data-action="set-obmode" data-obmode="tiered" type="button">${zh ? '按单价列表' : 'Orderbook'}</button>
            <button class="seg-btn ${mode === 'grid' ? 'active' : ''}" data-action="set-obmode" data-obmode="grid" type="button">${zh ? '方块卡片' : 'Cards'}</button>
            ${ob.ticker in { lite: 1, chik: 1, lits: 1 } ? `<button class="seg-btn ${mode === 'l2' ? 'active' : ''}" data-action="set-obmode" data-obmode="l2" type="button">${zh ? '零碎闪兑' : 'Instant Swap'}</button>` : ''}
          </div>
          <span class="muted" style="font-size:12px;">${esc(maxS)} ${zh ? '张在售' : 'Listed'}</span>
        </div>

        ${mode !== 'l2' && maxS > 0 ? `
          <div class="sweep-strip">
            <span class="muted" style="font-size:12px;">${zh ? '扫货' : 'Sweep'}</span>
            <input id="sweepRangeInput" type="range" min="0" max="${esc(maxS)}" value="${esc(sweepN)}">
            <span class="sweep-num mono" id="sweepNumLabel">${esc(sweepN)}</span>
          </div>
          <div id="sweepCheckoutZone">
            ${sweepN > 0 ? `
              <div class="sweep-checkout-bar">
                <div>
                  <strong class="mono">${esc(fmtNum(sweptQty))} ${esc(ob.display_ticker)}</strong>
                  <div class="muted mono" style="font-size:11.5px;">Ł ${sweptLtc.toFixed(4)} (~$${sweptUsd.toFixed(2)})</div>
                </div>
                <button class="primary-btn" data-action="exec-sweep" data-tick="${esc(ob.ticker)}" type="button">${zh ? `购买 ${sweepN} 张` : `Buy ${sweepN}`}</button>
              </div>
            ` : ''}
          </div>
        ` : ''}

        ${rightOrderbookContent}
      </div>
    </div>
  `;
}

/* =========================================================================
   VIEW 3: .LTC / .LITE NAMES & NUMBER CLUBS CARD MARKET
   ========================================================================= */
function renderNamesView() {
  const el = document.getElementById('view-names');
  if (!el || !state.market) return;
  const zh = lang === 'zh';
  const items = state.market.listings.filter(x => x.category !== 'LTC20');

  let chkBanner = '';
  if (state.checkerError) {
    chkBanner = `<div class="error-msg" style="margin-bottom:16px;">${esc(state.checkerError)}</div>`;
  } else if (state.checkerResult) {
    const cr = state.checkerResult;
    chkBanner = cr.available
      ? `<div class="highlight-banner"><strong>✓ ${esc(cr.query)}</strong> — ${zh ? '尚未被注册，可立即抢注' : 'Available to register'} <button class="emerald-btn" style="margin-left:10px;padding:4px 11px;" data-action="go-inscribe-domain" data-dom="${esc(cr.query)}" type="button">${zh ? '去铭刻注册' : 'Inscribe Now'}</button></div>`
      : `<div class="warn-banner"><strong>${esc(cr.query)}</strong> — ${zh ? `已被注册（首发编号 #${cr.record.serial} · 已自动过滤 ${cr.record.invalid_duplicates_blocked} 笔重名废单）` : `Already registered (Serial #${cr.record.serial})`}</div>`;
  }

  const cards = items.map(it => `
    <div class="u-card">
      <div>
        <div class="u-top">
          <span>${it.category === 'SNS_DOMAIN' ? '.LTC NAME' : 'NUMBER'}</span>
          <span style="color:#34d399;">✓ ${zh ? '首发正品' : 'Verified #1'}</span>
        </div>
        <div class="u-mid">
          <div class="u-qty" style="font-size:23px;color:#60a5fa;">${esc(it.title)}</div>
          <div class="u-unit-sub" style="margin-top:8px;">${esc(zh ? it.subtitle_zh : it.subtitle_en)}</div>
        </div>
      </div>
      <div class="u-foot">
        <div class="u-seller"><span>${zh ? '持有人' : 'Owner'}</span><span class="mono">${esc(it.seller_domain || shortHash(it.seller, 6))}</span></div>
        <div class="u-total">
          <span class="u-ltc mono">Ł ${esc(it.ask_ltc)}</span>
          <span class="u-usd mono">$${esc(it.ask_usd)}</span>
        </div>
        <button class="u-buy" data-action="buy-card" data-outpoint="${esc(it.outpoint)}" data-ask="${esc(it.ask_ltc)}" data-recbuyer="${esc(it.recommended_buyer)}" type="button">${zh ? '购买' : 'Buy'}</button>
      </div>
    </div>
  `).join('');

  el.innerHTML = `
    <div class="page-head">
      <h1 class="page-title">${zh ? '.ltc 域名与纯数字靓号' : 'Names & Numbers'}</h1>
      <div style="display:flex;gap:8px;width:360px;max-width:100%;">
        <input id="checkerInput" class="inline-input" type="text" value="${esc(state.checkerResult ? state.checkerResult.query : '')}" placeholder="${zh ? '查询域名 (777.ltc) 或数字...' : 'Check 777.ltc or number...'}">
        <button class="primary-btn" data-action="run-checker" type="button" style="white-space:nowrap;">${zh ? '查重' : 'Check'}</button>
      </div>
    </div>
    ${chkBanner}
    <div class="unisat-grid">${cards}</div>
  `;
}

/* =========================================================================
   VIEW 4: INSCRIBE & LIST TOKENS STUDIO (Clean Centered UniSat Style)
   ========================================================================= */
function renderInscribeView() {
  const el = document.getElementById('view-inscribe');
  if (!el) return;
  const zh = lang === 'zh';
  const itab = state.insTab;
  const actionMap = { mint: 'MINT_LTC20', transfer: 'TRANSFER_LTC20', deploy: 'DEPLOY_LTC20', domain: 'REGISTER_DOMAIN' };

  let resHtml = '';
  if (state.preflightError) {
    resHtml = `<div class="error-msg">${esc(state.preflightError)}</div>`;
  } else if (state.preflightResult) {
    const pf = state.preflightResult;
    resHtml = pf.safe_to_inscribe ? `
      <div class="highlight-banner" style="margin-top:16px;margin-bottom:0;">
        <div style="font-weight:700;color:#34d399;margin-bottom:6px;">✓ ${esc(zh ? pf.reason_zh : pf.reason_en)}</div>
        <div class="code-box" style="margin-bottom:8px;">${esc(pf.payload_text)}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
          <span class="muted">${zh ? `预计链上网络费: ${pf.estimated_network_fee_ltc} LTC` : `Est. Miner Fee: ${pf.estimated_network_fee_ltc} LTC`}</span>
          <button class="ghost-btn" data-action="copy-text" data-copy="${esc(pf.payload_text)}" type="button">${zh ? '复制铭文内容' : 'Copy JSON'}</button>
        </div>
      </div>
    ` : `<div class="error-msg" style="margin-top:16px;">✕ ${esc(zh ? pf.reason_zh : pf.reason_en)}</div>`;
  }

  el.innerHTML = `
    <div class="inscribe-box">
      <h2 style="margin:0 0 6px;font-size:21px;font-weight:800;">${zh ? '铭刻 (Inscribe)' : 'Inscribe'}</h2>
      <div class="muted" style="font-size:13px;margin-bottom:18px;">
        ${zh ? '刻录前自动校验全网实时余额与重名状态，避免无效手续费损耗。' : 'Real-time consensus check prevents duplicate or minted-out waste.'}
      </div>

      <div class="seg-group" style="margin-bottom:20px;width:100%;display:grid;grid-template-columns:repeat(4,1fr);">
        <button class="seg-btn ${itab === 'mint' ? 'active' : ''}" data-action="set-instab" data-instab="mint" type="button">${zh ? '铸造 Mint' : 'Mint'}</button>
        <button class="seg-btn ${itab === 'transfer' ? 'active' : ''}" data-action="set-instab" data-instab="transfer" type="button">${zh ? '打包卖币' : 'Transfer'}</button>
        <button class="seg-btn ${itab === 'deploy' ? 'active' : ''}" data-action="set-instab" data-instab="deploy" type="button">${zh ? '部署新币' : 'Deploy'}</button>
        <button class="seg-btn ${itab === 'domain' ? 'active' : ''}" data-action="set-instab" data-instab="domain" type="button">${zh ? '.ltc 域名' : '.ltc Name'}</button>
      </div>

      <input type="hidden" id="pfActionSelect" value="${esc(actionMap[itab])}">

      <div class="field-box" style="margin-bottom:14px;">
        <label>${itab === 'domain' ? (zh ? '域名或纯数字 (例如 dragon.ltc)' : 'Domain or Number') : (zh ? '4 字符代币代号 (Tick)' : '4-Char Ticker')}</label>
        <input id="pfTargetInput" type="text" value="${esc(itab === 'domain' ? 'dragon.ltc' : (itab === 'mint' ? 'mweb' : (itab === 'deploy' ? 'gold' : state.selectedTick)))}">
      </div>

      ${itab !== 'domain' ? `
        <div class="field-box" style="margin-bottom:14px;">
          <label>${itab === 'deploy' ? (zh ? '总发行上限 (Max Supply)' : 'Max Supply') : (zh ? '数量 (Amount)' : 'Amount')}</label>
          <input id="pfAmtInput" type="text" value="${esc(itab === 'deploy' ? '21000000' : (itab === 'mint' ? '500' : '1000'))}">
        </div>
      ` : ''}

      <button class="primary-btn" style="width:100%;padding:11px;font-size:14px;" data-action="run-preflight" type="button">
        ${zh ? '下一步 · 校验并生成铭文' : 'Next · Validate & Generate'}
      </button>

      ${resHtml}
    </div>
  `;
}

/* =========================================================================
   VIEW 5: PORTFOLIO / MY WALLET (UniSat Portfolio + Trapped LTC Reclaimer)
   ========================================================================= */
function renderPortfolioView() {
  const el = document.getElementById('view-portfolio');
  if (!el) return;
  const zh = lang === 'zh';
  const d = state.address;

  if (!d) {
    el.innerHTML = `
      <div class="inscribe-box" style="text-align:center;padding:38px 26px;">
        <h2 style="margin:0 0 8px;font-size:20px;">${zh ? '查询钱包持仓与可提取废铭文' : 'Wallet Portfolio & Dust LTC Reclaimer'}</h2>
        <div class="muted" style="font-size:13px;margin-bottom:20px;">${zh ? '输入任意莱特币地址或 .ltc 域名，查看 LTC-20 余额卡片并提取作废旧铭文里的莱特币' : 'Enter any Litecoin address or .ltc domain to view LTC-20 balances and reclaim trapped LTC'}</div>
        <div class="search-bar" style="max-width:460px;margin:0 auto 14px;">
          <input id="portQueryInput" type="text" value="888.ltc" placeholder="ltc1q... / 888.ltc">
          <button class="primary-btn" data-action="load-portfolio" type="button" style="white-space:nowrap;">${zh ? '查看资产' : 'Load'}</button>
        </div>
        <div class="quick-samples" style="justify-content:center;">
          <button class="chip" data-action="inspect-addr" data-query="888.ltc" type="button">888.ltc</button>
          <button class="chip" data-action="inspect-addr" data-query="whale.ltc" type="button">whale.ltc</button>
          <button class="chip" data-action="inspect-addr" data-query="halving.lite" type="button">halving.lite</button>
        </div>
      </div>
    `;
    return;
  }

  const n = d.native_ltc;
  const tokCards = d.artifacts.ltc20_balances.map(b => `
    <div class="u-card">
      <div>
        <div class="u-top"><span>LTC-20</span><span class="mono">${esc(b.ticker.toUpperCase())}</span></div>
        <div class="u-mid" style="padding:14px 0;">
          <div class="u-qty mono" style="font-size:24px;">${esc(fmtNum(b.total))}</div>
          <div class="u-unit-sub">${zh ? `可用 ${fmtNum(b.available)} · 待转卡 ${fmtNum(b.transferable)}` : `Avail ${b.available} · Transferable ${b.transferable}`}</div>
        </div>
      </div>
      <div class="u-foot" style="display:flex;gap:6px;">
        <button class="u-buy" data-action="open-token-page" data-tick="${esc(b.ticker)}" type="button">${zh ? '去市场' : 'Market'}</button>
        <button class="u-buy" data-action="go-inscribe-tick" data-insmode="transfer" data-tick="${esc(b.ticker)}" type="button">${zh ? '打包卖币' : 'List'}</button>
      </div>
    </div>
  `).join('') || `<div class="muted">${zh ? '该地址暂无 LTC-20 代币' : 'No LTC-20 tokens'}</div>`;

  let psbtBox = '';
  if (state.psbtError) {
    psbtBox = `<div class="error-msg">${esc(state.psbtError)}</div>`;
  } else if (state.psbtResult) {
    const r = state.psbtResult;
    psbtBox = `
      <div class="highlight-banner" style="margin-top:14px;">
        <div style="font-weight:700;color:#34d399;margin-bottom:6px;">
          ${zh
            ? `✓ 已生成免托管提币交易包：合并 ${r.reclaimed_utxo_count} 张失效废单（${r.protected_utxos_locked_count} 个正品铭文已隔离锁死），净取回 ${r.net_reclaimed_ltc} LTC`
            : `✓ Swept ${r.reclaimed_utxo_count} dead UTXOs (${r.protected_utxos_locked_count} valuable assets untouched) → Net ${r.net_reclaimed_ltc} LTC`}
        </div>
        <div class="code-box">${esc(r.psbt_base64)}</div>
        <div style="margin-top:8px;"><button class="emerald-btn" data-action="copy-text" data-copy="${esc(r.psbt_base64)}" type="button">${zh ? '复制待签名 PSBT' : 'Copy PSBT'}</button></div>
      </div>
    `;
  }

  el.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">${esc(d.resolved_domain ? d.resolved_domain.domain : shortHash(d.address, 12))}</h1>
        <div class="mono muted" style="font-size:12.5px;margin-top:3px;">${esc(d.address)}</div>
      </div>
      <div style="display:flex;gap:8px;">
        <input id="portQueryInput" type="text" value="${esc(d.queried)}" style="width:200px;height:36px;background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:0 10px;color:#fff;">
        <button class="ghost-btn" data-action="load-portfolio" type="button">${zh ? '切换地址' : 'Switch'}</button>
      </div>
    </div>

    <div class="safety-boxes">
      <div class="sbox">
        <div><div class="muted" style="font-size:12px;">${zh ? '可自由花普通余额' : 'Clean Spendable LTC'}</div><div class="sbox-val mono">${esc(n.plain_spendable_ltc)} LTC</div><div class="muted" style="font-size:12px;">${esc(n.plain_utxo_count)} UTXOs</div></div>
      </div>
      <div class="sbox">
        <div><div class="muted" style="font-size:12px;">${zh ? '防误烧已保护铭文/域名' : 'Burn-Locked Assets'}</div><div class="sbox-val mono" style="color:#60a5fa;">${esc(n.protected_utxo_count)} ${zh ? '项' : 'Assets'}</div><div class="muted" style="font-size:12px;">${esc(d.artifacts.canonical_domains.length)} Domains · ${esc(d.artifacts.canonical_numbers.length)} Numbers</div></div>
      </div>
      <div class="sbox">
        <div><div class="muted" style="font-size:12px;">${zh ? '废铭文里可取回的真 LTC' : 'Reclaimable Trapped LTC'}</div><div class="sbox-val mono" style="color:#fbbf24;">${esc(n.reclaimable_dust_ltc)} LTC</div><div class="muted" style="font-size:12px;">${esc(n.reclaimable_utxo_count)} ${zh ? '张作废旧单' : 'Dead UTXOs'}</div></div>
        ${n.reclaimable_utxo_count > 0 ? `<button class="amber-btn" data-action="reclaim-dust" data-addr="${esc(d.address)}" type="button">${zh ? '一键取回真 LTC' : 'Reclaim LTC'}</button>` : ''}
      </div>
    </div>
    ${psbtBox}

    <h3 style="margin:24px 0 12px;font-size:16px;">${zh ? 'LTC-20 代币资产' : 'LTC-20 Balances'}</h3>
    <div class="unisat-grid">${tokCards}</div>
  `;
}

/* =========================================================================
   CLEAN CHECKOUT MODAL FOR SINGLE BUY & FLOOR SWEEP
   ========================================================================= */
function openBuyCheckoutModal(psbtData) {
  const zh = lang === 'zh';
  const isSweep = psbtData.mode === 'NON_CUSTODIAL_BATCH_SWEEP_PSBT';
  const itemTitle = isSweep
    ? (zh ? `批量扫货 ${psbtData.swept_cards_count} 张底价卡 (${fmtNum(psbtData.total_tokens_bought)} ${psbtData.display_ticker})` : `Sweep ${psbtData.swept_cards_count} Cards (${psbtData.total_tokens_bought} ${psbtData.display_ticker})`)
    : psbtData.asset.title;
  const priceLtc = isSweep ? psbtData.total_ask_ltc : psbtData.ask_price_ltc;

  const html = `
    <div class="info-stack" style="margin-bottom:16px;">
      <div class="info-row-box">
        <div class="i-lbl">${zh ? '购买标的' : 'Asset'}</div>
        <div class="i-val" style="font-size:18px;color:#60a5fa;">${esc(itemTitle)}</div>
      </div>
      <div class="info-row-box">
        <div class="kv-row"><span>${zh ? '订单价格' : 'Price'}</span><strong class="mono">Ł ${esc(priceLtc)} LTC</strong></div>
        <div class="kv-row"><span>${zh ? '服务费率' : 'Market Fee'}</span><span style="color:#34d399;">${esc(psbtData.platform_fee_pct)} (VIP -${esc(psbtData.fee_discount_pct)}%)</span></div>
        <div class="kv-row"><span>${zh ? '链上矿工费' : 'Network Fee'}</span><span class="mono">${esc(psbtData.miner_fee_ltc)} LTC</span></div>
        <div class="kv-row"><span>${zh ? '买家付款钱包' : 'Buyer Wallet'}</span><span class="mono">${esc(psbtData.buyer_domain || shortHash(psbtData.buyer, 10))} (${zh ? `已保护 ${psbtData.buyer_protected_assets_locked} 项铭文不误烧` : `${psbtData.buyer_protected_assets_locked} assets locked`})</span></div>
      </div>
    </div>
    <div class="muted" style="font-size:12px;margin-bottom:6px;">BIP-174 Unsigned Atomic Swap PSBT</div>
    <div class="code-box" style="margin-bottom:14px;">${esc(psbtData.psbt_base64)}</div>
    <div style="display:flex;gap:10px;">
      <button class="primary-btn" style="flex:1;padding:11px;" data-action="sign-modal-psbt" data-psbthex="${esc(psbtData.psbt_hex)}" type="button">${zh ? '在钱包中签名确认' : 'Sign in Wallet'}</button>
      <button class="ghost-btn" data-action="copy-text" data-copy="${esc(psbtData.psbt_base64)}" type="button">${zh ? '复制 PSBT' : 'Copy PSBT'}</button>
    </div>
    <div id="modalSignFeedback" class="muted" style="font-size:12px;margin-top:10px;"></div>
  `;
  openModal(zh ? '确认购买铭文' : 'Confirm Inscription Purchase', html);
}

/* =========================================================================
   SECONDARY ECOSYSTEM VIEWS (Cleanly Preserved Under "生态工具 ▾")
   ========================================================================= */
function renderSecondaryView() {
  const r = state.route;
  const zh = lang === 'zh';
  if (r === 'overview' && state.overview) {
    const ov = state.overview.overview;
    const rows = ov.recent_blocks.map(b => `
      <tr>
        <td class="mono">#${esc(b.height)}</td>
        <td class="mono">${esc(b.tx_count)}</td>
        <td class="num mono">${esc(b.total_out_ltc)} LTC</td>
        <td class="num mono">${esc(fmtNum(b.mweb_supply_ltc))} LTC</td>
        <td class="num mono">${esc(shortHash(b.hash, 10))}</td>
      </tr>
    `).join('');
    document.getElementById('view-overview').innerHTML = `
      <div class="page-head"><h1 class="page-title">${zh ? '主网最新区块与隐私池账本' : 'Mainnet Blocks & MWEB'}</h1></div>
      <div class="clean-table-wrap"><table><thead><tr><th>${zh ? '高度' : 'Height'}</th><th>Txs</th><th class="num">${zh ? '区块产出流转' : 'Output'}</th><th class="num">MWEB Pool</th><th class="num">Hash</th></tr></thead><tbody>${rows}</tbody></table></div>
    `;
  } else if (r === 'mweb' && state.shieldAudit) {
    const sh = state.shieldAudit;
    document.getElementById('view-mweb').innerHTML = `
      <div class="page-head"><h1 class="page-title">${zh ? 'MWEB 隐私池总账风控审计' : 'MWEB Shield Audit'}</h1></div>
      <div class="safety-boxes">
        <div class="sbox"><div class="muted">${zh ? '安全等级' : 'Risk Level'}</div><div class="sbox-val" style="color:#fbbf24;">${esc(sh.risk_level)}</div></div>
        <div class="sbox"><div class="muted">${zh ? '建议交易所确认数' : 'Recommended Confs'}</div><div class="sbox-val mono">${esc(sh.recommended_cex_confirmations)} Blocks</div></div>
        <div class="sbox"><div class="muted">${zh ? 'BLAKE3 账本吻合率' : 'Integrity'}</div><div class="sbox-val mono" style="color:#34d399;">${esc(sh.integrity_rate_pct)}%</div></div>
      </div>
    `;
  } else if (r === 'halving' && state.halving && state.eco) {
    const hv = state.halving;
    const inst = state.eco.institutional.map(i => `<tr><td>${esc(i.category)}</td><td><strong>${esc(i.entity)}</strong></td><td>${esc(zh ? i.highlight_zh : i.highlight_en)}</td><td><span class="badge b-ok">${esc(i.status)}</span></td></tr>`).join('');
    document.getElementById('view-halving').innerHTML = `
      <div class="page-head"><h1 class="page-title">${zh ? `2027 莱特币减半倒计时 (${hv.days_remaining} 天)` : `2027 Halving (${hv.days_remaining} Days)`}</h1></div>
      <div class="clean-table-wrap"><table><thead><tr><th>Category</th><th>Entity</th><th>Highlight</th><th>Status</th></tr></thead><tbody>${inst}</tbody></table></div>
    `;
  } else if (r === 'earn' && state.earnVaults && state.earnSim) {
    const cards = state.earnVaults.vaults.map(v => `
      <div class="card" style="margin-bottom:0;">
        <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><strong>${esc(zh ? v.name_zh : v.name_en)}</strong><span class="badge b-ok">${esc(v.net_apy_pct)}% APY</span></div>
        <div class="muted" style="font-size:12.5px;">${esc(zh ? v.strategy_zh : v.strategy_en)}</div>
      </div>
    `).join('');
    document.getElementById('view-earn').innerHTML = `<div class="page-head"><h1 class="page-title">yLTC Earn</h1></div><div class="three-col">${cards}</div>`;
  } else if (r === 'payfi' && state.payfiQuote) {
    const qt = state.payfiQuote;
    document.getElementById('view-payfi').innerHTML = `
      <div class="page-head"><h1 class="page-title">${zh ? '.ltc 域名收银与隐私币闪兑 USDC' : '.ltc Domain PayFi Router'}</h1></div>
      <div class="card">
        <div class="kv-row"><span>Merchant</span><strong>${esc(qt.merchant.handle)} (VIP -${esc(qt.merchant.fee_discount_pct)}%)</strong></div>
        <div class="kv-row"><span>Best Route (20 LTC → Clean USDC)</span><strong style="color:#34d399;">${esc(qt.best_route.estimated_receive)} USDC (${esc(qt.best_route.provider)})</strong></div>
      </div>
    `;
  } else if (r === 'perps' && state.perpMarkets) {
    const rows = state.perpMarkets.markets.map(m => `<tr><td><strong>${esc(m.symbol)}</strong></td><td>${esc(zh ? m.title_zh : m.title_en)}</td><td class="num mono">$${esc(m.mark_price_usd)}</td><td class="num mono">${esc(m.max_leverage_x)}x</td></tr>`).join('');
    document.getElementById('view-perps').innerHTML = `<div class="page-head"><h1 class="page-title">${zh ? '白银与实物铜链上合约' : 'Silver & Copper Perps'}</h1></div><div class="clean-table-wrap"><table><thead><tr><th>Symbol</th><th>Asset</th><th class="num">Price</th><th class="num">Max Lev</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  } else if (r === 'developers') {
    const presets = ['/v1/ltc20/board', '/v1/ltc20/orderbook?tick=lite', '/v1/ltc20/sweep-psbt?tick=lite&count=3&buyer=whale.ltc', '/v1/ltc20/token?tick=lite', '/v1/address?q=888.ltc'];
    document.getElementById('view-developers').innerHTML = `
      <div class="page-head"><h1 class="page-title">Open API</h1></div>
      <div class="quick-samples" style="margin-bottom:12px;">${presets.map(p => `<button class="chip mono" data-action="api-preset" data-ep="${esc(p)}" type="button">${esc(p)}</button>`).join('')}</div>
      <pre class="code-box" style="max-height:480px;">${esc(state.apiOutput)}</pre>
    `;
  }
}

function renderCurrentView() {
  syncChromeLabels();
  if (state.route === 'ltc20_list') renderLtc20List();
  else if (state.route === 'ltc20_detail') renderLtc20Detail();
  else if (state.route === 'names') renderNamesView();
  else if (state.route === 'inscribe') renderInscribeView();
  else if (state.route === 'portfolio') renderPortfolioView();
  else renderSecondaryView();
}

function openModal(title, html) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('inspectorModal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('inspectorModal').classList.add('hidden');
}

async function openTxModal(txid) {
  const res = await fetch('/v1/tx?txid=' + encodeURIComponent(txid));
  const tx = await res.json();
  if (!res.ok) return;
  const rows = tx.outputs.map(o => `<tr><td class="mono">#${esc(o.vout)}</td><td class="mono">${esc(o.value_ltc)} LTC</td><td class="mono">${esc(shortHash(o.address, 12))}</td></tr>`).join('');
  openModal(`Transaction · Block #${tx.height}`, `<div class="clean-table-wrap"><table><thead><tr><th>Vout</th><th>Value</th><th>Address</th></tr></thead><tbody>${rows}</tbody></table></div>`);
}

async function loadTokenDetail(tick) {
  const t = (tick || 'lite').toLowerCase();
  state.selectedTick = t;
  state.sweepCount = 0;
  const res = await fetch('/v1/ltc20/orderbook?tick=' + encodeURIComponent(t));
  if (res.ok) {
    state.orderbook = await res.json();
    if (t in { lite: 1, chik: 1, lits: 1 }) {
      const qRes = await fetch(`/v1/ltc20/l2-swap?ticker=${encodeURIComponent(t)}&side=BUY&amount=0.5&trader=888.ltc`);
      if (qRes.ok) state.l2Quote = await qRes.json();
    }
    setRoute('ltc20_detail');
  }
}

async function handleGlobalSearch(raw) {
  const errEl = document.getElementById('searchError');
  errEl.classList.add('hidden');
  const q = (raw || '').trim();
  if (!q) return;

  const res = await fetch('/v1/address?q=' + encodeURIComponent(q));
  const data = await res.json();
  if (!res.ok) {
    errEl.textContent = data.error || 'Not found';
    errEl.classList.remove('hidden');
    return;
  }
  if (data.result_kind === 'LTC20_TOKEN') {
    await loadTokenDetail(data.token.ticker);
  } else if (data.result_kind === 'TX') {
    await openTxModal(data.tx.txid);
  } else if (data.result_kind === 'BLOCK') {
    openModal(`Block #${data.block.height}`, `<div class="info-row-box"><div class="i-lbl">Hash</div><div class="i-val mono">${esc(data.block.hash)}</div></div>`);
  } else {
    state.address = data;
    state.psbtResult = null;
    state.psbtError = '';
    setRoute('portfolio');
  }
}

async function init() {
  const [brd, ob, mkt, l2p, l2q, ov, sh, hv, ec, ev, es, pq, pm] = await Promise.all([
    fetch('/v1/ltc20/board').then(r => r.json()),
    fetch('/v1/ltc20/orderbook?tick=lite').then(r => r.json()),
    fetch('/v1/ltc20/market').then(r => r.json()),
    fetch('/v1/ltc20/l2-pools').then(r => r.json()),
    fetch('/v1/ltc20/l2-swap?ticker=lite&side=BUY&amount=0.5&trader=888.ltc').then(r => r.json()),
    fetch('/v1/overview').then(r => r.json()),
    fetch('/v1/shield/audit').then(r => r.json()),
    fetch('/v1/halving').then(r => r.json()),
    fetch('/v1/ecosystem').then(r => r.json()),
    fetch('/v1/earn/vaults').then(r => r.json()),
    fetch('/v1/earn/simulate?vault_id=yltc-halving-alpha&amount_ltc=36.75&days=180').then(r => r.json()),
    fetch('/v1/payfi/quote?merchant=888.ltc&amount_ltc=20&source_mode=LTC_MWEB&settle_asset=USDC_BASE').then(r => r.json()),
    fetch('/v1/perps/markets').then(r => r.json())
  ]);
  state.board = brd;
  state.orderbook = ob;
  state.market = mkt;
  state.l2Pools = l2p;
  state.l2Quote = l2q;
  state.overview = ov;
  state.shieldAudit = sh;
  state.halving = hv;
  state.eco = ec;
  state.earnVaults = ev;
  state.earnSim = es;
  state.payfiQuote = pq;
  state.perpMarkets = pm;
  state.apiOutput = JSON.stringify(ob, null, 2);
  renderCurrentView();
}

/* Event Delegation */
document.addEventListener('click', async e => {
  const btn = e.target.closest('[data-action]');
  if (!btn) {
    if (!e.target.closest('.nav-more-wrap')) {
      document.getElementById('moreDropdown')?.classList.add('hidden');
    }
    return;
  }
  const act = btn.dataset.action;

  if (act === 'nav-route') {
    setRoute(btn.dataset.route);
  } else if (act === 'toggle-more-menu') {
    document.getElementById('moreDropdown')?.classList.toggle('hidden');
  } else if (act === 'board-filter') {
    state.boardFilter = btn.dataset.filter;
    renderLtc20List();
  } else if (act === 'open-token-page') {
    closeModal();
    await loadTokenDetail(btn.dataset.tick);
  } else if (act === 'set-dtab') {
    state.detailTab = btn.dataset.dtab;
    renderLtc20Detail();
  } else if (act === 'set-obmode') {
    state.obMode = btn.dataset.obmode;
    renderLtc20Detail();
  } else if (act === 'buy-card') {
    const buyer = state.buyerHandle || btn.dataset.recbuyer || 'whale.ltc';
    let res = await fetch(`/v1/ltc20/buy-psbt?outpoint=${encodeURIComponent(btn.dataset.outpoint)}&ask_ltc=${encodeURIComponent(btn.dataset.ask)}&buyer=${encodeURIComponent(buyer)}&feerate=2`);
    if (!res.ok && btn.dataset.recbuyer) {
      res = await fetch(`/v1/ltc20/buy-psbt?outpoint=${encodeURIComponent(btn.dataset.outpoint)}&ask_ltc=${encodeURIComponent(btn.dataset.ask)}&buyer=${encodeURIComponent(btn.dataset.recbuyer)}&feerate=2`);
    }
    const data = await res.json();
    if (res.ok) openBuyCheckoutModal(data);
  } else if (act === 'exec-sweep') {
    const tick = btn.dataset.tick || state.selectedTick;
    const cnt = Math.max(1, state.sweepCount || 1);
    const res = await fetch(`/v1/ltc20/sweep-psbt?tick=${encodeURIComponent(tick)}&count=${encodeURIComponent(cnt)}&buyer=${encodeURIComponent(state.buyerHandle)}&feerate=2`);
    const data = await res.json();
    if (res.ok) openBuyCheckoutModal(data);
  } else if (act === 'sign-modal-psbt') {
    const fb = document.getElementById('modalSignFeedback');
    const provider = window.litescribe || (window.okxwallet && window.okxwallet.litecoin) || null;
    if (provider && typeof provider.signPsbt === 'function') {
      try {
        const signed = await provider.signPsbt(btn.dataset.psbthex, { autoFinalized: false });
        if (fb) fb.textContent = `✓ Signed (${signed.slice(0, 20)}...)`;
      } catch (err) {
        if (fb) fb.textContent = String(err.message || err);
      }
    } else if (fb) {
      fb.textContent = lang === 'zh'
        ? '未检测到浏览器插件钱包（Litescribe / OKX），可点击右侧“复制 PSBT”导入本地钱包离线签名。'
        : 'No extension wallet detected. Copy PSBT to sign locally in your wallet.';
    }
  } else if (act === 'run-l2-swap') {
    const tick = btn.dataset.tick || state.selectedTick || 'lite';
    const side = document.getElementById('l2SideSelect')?.value || 'BUY';
    const amt = document.getElementById('l2AmtInput')?.value || '0.5';
    const res = await fetch(`/v1/ltc20/l2-swap?ticker=${encodeURIComponent(tick)}&side=${encodeURIComponent(side)}&amount=${encodeURIComponent(amt)}&trader=888.ltc`);
    if (res.ok) { state.l2Quote = await res.json(); renderLtc20Detail(); }
  } else if (act === 'go-inscribe-tick') {
    state.insTab = btn.dataset.insmode || 'mint';
    state.selectedTick = btn.dataset.tick || 'lite';
    state.preflightResult = null;
    state.preflightError = '';
    setRoute('inscribe');
  } else if (act === 'go-inscribe-domain') {
    state.insTab = 'domain';
    state.preflightResult = null;
    setRoute('inscribe');
    const inp = document.getElementById('pfTargetInput');
    if (inp) inp.value = btn.dataset.dom || 'dragon.ltc';
  } else if (act === 'set-instab') {
    state.insTab = btn.dataset.instab;
    state.preflightResult = null;
    state.preflightError = '';
    renderInscribeView();
  } else if (act === 'run-preflight') {
    const pfa = document.getElementById('pfActionSelect')?.value || 'MINT_LTC20';
    const pft = document.getElementById('pfTargetInput')?.value || 'lite';
    const pfm = document.getElementById('pfAmtInput')?.value || '';
    const url = pfa === 'DEPLOY_LTC20'
      ? `/v1/ltc20/preflight?action=DEPLOY_LTC20&target=${encodeURIComponent(pft)}&max=${encodeURIComponent(pfm || '21000000')}&lim=1000`
      : `/v1/ltc20/preflight?action=${encodeURIComponent(pfa)}&target=${encodeURIComponent(pft)}&amount=${encodeURIComponent(pfm)}&sender=888.ltc`;
    const res = await fetch(url);
    const data = await res.json();
    if (res.ok) { state.preflightResult = data; state.preflightError = ''; }
    else { state.preflightResult = null; state.preflightError = data.error; }
    renderInscribeView();
  } else if (act === 'run-checker') {
    const q = document.getElementById('checkerInput')?.value || '';
    const res = await fetch('/v1/check-artifact?q=' + encodeURIComponent(q));
    const data = await res.json();
    if (res.ok) { state.checkerResult = data; state.checkerError = ''; }
    else { state.checkerResult = null; state.checkerError = data.error; }
    renderNamesView();
  } else if (act === 'connect-wallet') {
    const provider = window.litescribe || (window.okxwallet && window.okxwallet.litecoin) || null;
    let addrQuery = '888.ltc';
    if (provider && typeof provider.requestAccounts === 'function') {
      try {
        const accs = await provider.requestAccounts();
        if (accs && accs.length) addrQuery = accs[0];
      } catch (_) {}
    }
    const res = await fetch('/v1/address?q=' + encodeURIComponent(addrQuery));
    if (res.ok) {
      state.address = await res.json();
      state.walletConnected = true;
      state.walletLabel = state.address.resolved_domain ? state.address.resolved_domain.domain : shortHash(state.address.address, 5);
      setRoute('portfolio');
    }
  } else if (act === 'load-portfolio') {
    const q = document.getElementById('portQueryInput')?.value || '888.ltc';
    await handleGlobalSearch(q);
  } else if (act === 'inspect-addr') {
    await handleGlobalSearch(btn.dataset.query);
  } else if (act === 'reclaim-dust') {
    const res = await fetch(`/v1/psbt/reclaim?address=${encodeURIComponent(btn.dataset.addr)}&feerate=2`);
    const data = await res.json();
    if (res.ok) { state.psbtResult = data; state.psbtError = ''; }
    else state.psbtError = data.error;
    renderPortfolioView();
  } else if (act === 'open-tx') {
    await openTxModal(btn.dataset.txid);
  } else if (act === 'copy-text') {
    if (navigator.clipboard && btn.dataset.copy) {
      await navigator.clipboard.writeText(btn.dataset.copy);
      const old = btn.textContent;
      btn.textContent = lang === 'zh' ? '已复制 ✓' : 'Copied ✓';
      setTimeout(() => { btn.textContent = old; }, 1400);
    }
  } else if (act === 'api-preset') {
    const data = await fetch(btn.dataset.ep).then(r => r.json());
    state.apiOutput = JSON.stringify(data, null, 2);
    renderSecondaryView();
  }
});

/* Smooth 60fps Sweep Slider & Search Filter */
document.addEventListener('input', e => {
  if (e.target && e.target.id === 'sweepRangeInput') {
    const n = Number(e.target.value || 0);
    state.sweepCount = n;
    const ob = state.orderbook;
    if (!ob) return;
    const lbl = document.getElementById('sweepNumLabel');
    if (lbl) lbl.textContent = String(n);
    document.querySelectorAll('[data-cardidx]').forEach(el => {
      el.classList.toggle('swept', Number(el.dataset.cardidx) < n);
    });
    const zone = document.getElementById('sweepCheckoutZone');
    if (zone) {
      if (n > 0) {
        const sl = ob.cards.slice(0, n);
        const qty = sl.reduce((s, c) => s + Number(c.amount), 0);
        const ltc = sl.reduce((s, c) => s + Number(c.ask_ltc), 0);
        const usd = sl.reduce((s, c) => s + Number(c.ask_usd), 0);
        const zh = lang === 'zh';
        zone.innerHTML = `
          <div class="sweep-checkout-bar">
            <div>
              <strong class="mono">${esc(fmtNum(qty))} ${esc(ob.display_ticker)}</strong>
              <div class="muted mono" style="font-size:11.5px;">Ł ${ltc.toFixed(4)} (~$${usd.toFixed(2)})</div>
            </div>
            <button class="primary-btn" data-action="exec-sweep" data-tick="${esc(ob.ticker)}" type="button">${zh ? `购买 ${n} 张` : `Buy ${n}`}</button>
          </div>
        `;
      } else {
        zone.innerHTML = '';
      }
    }
  } else if (e.target && e.target.id === 'tickFilterInput') {
    state.boardSearch = e.target.value || '';
    renderLtc20List();
    const inp = document.getElementById('tickFilterInput');
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
});

document.getElementById('langBtn').addEventListener('click', () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  renderCurrentView();
});
document.getElementById('searchInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') handleGlobalSearch(e.target.value);
});
document.addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'SELECT') {
    e.preventDefault();
    document.getElementById('searchInput')?.focus();
  }
});
document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
document.getElementById('inspectorModal').addEventListener('click', e => {
  if (e.target.id === 'inspectorModal') closeModal();
});

init();
