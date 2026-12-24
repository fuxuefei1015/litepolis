(() => {
  'use strict';

  const STATE = {
    lang: 'zh',
    route: 'overview',
    pulse: null,
    litvm: null,
    inscriptions: null,
    selectedTicker: 'lite',
    selectedStrategy: 'lithium_supply',
    yieldLtcAmount: 100,
    domainResults: null,
    walletQuery: '',
    walletResult: null,
    connectedEvm: null,
    completedQuests: JSON.parse(localStorage.getItem('litepolis_quests_v5') || '{}'),
  };

  const I18N = {
    zh: {
      brandSub: '莱特币生态总入口',
      tabOverview: '总览 · 2027减半',
      tabLitvm: 'LitVM 二层与生息',
      tabInscriptions: '铭文与老域名',
      tabWallet: '全能查钱包',
      connectWallet: '连接钱包',
      footerLeft: 'LITEPOLIS · 莱特币 2027 减半、LitVM 二层、全能查账与 LTC-20 一站式入口',
      footerRight: '100% 纯只读不碰私钥 · 资金永远留在你自己的钱包',
    },
    en: {
      brandSub: 'Litecoin Super Portal',
      tabOverview: 'Overview · Halving',
      tabLitvm: 'LitVM L2 & Yield',
      tabInscriptions: 'LTC-20 & .ltc',
      tabWallet: 'Wallet Scanner',
      connectWallet: 'Connect Wallet',
      footerLeft: 'LITEPOLIS · Litecoin 2027 Halving, LitVM Layer 2, Wallet & LTC-20 Hub',
      footerRight: '100% Non-Custodial · Read-Only · Your Keys Never Leave Your Wallet',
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

  function shortAddr(addr) {
    if (!addr || addr.length < 16) return addr || '--';
    return `${addr.slice(0, 10)}...${addr.slice(-6)}`;
  }

  function timeAgo(ts) {
    if (!ts) return '--';
    const diff = Math.max(0, Math.floor(Date.now() / 1000) - Number(ts));
    if (diff < 60) return STATE.lang === 'zh' ? `${diff} 秒前` : `${diff}s ago`;
    if (diff < 3600) return STATE.lang === 'zh' ? `${Math.floor(diff / 60)} 分钟前` : `${Math.floor(diff / 60)}m ago`;
    return STATE.lang === 'zh' ? `${Math.floor(diff / 3600)} 小时前` : `${Math.floor(diff / 3600)}h ago`;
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

  function applyStaticI18n() {
    const dict = I18N[STATE.lang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
    $('#langToggleBtn').textContent = STATE.lang === 'zh' ? 'EN' : '中文';
    if (STATE.connectedEvm) {
      $('#connectWalletBtn').textContent = shortAddr(STATE.connectedEvm);
    }
  }

  function switchRoute(route) {
    STATE.route = route;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === route);
    });
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('hidden', sec.id !== `view-${route}`);
    });
    if (route === 'overview') loadOverview();
    if (route === 'litvm') loadLitvm();
    if (route === 'inscriptions') loadInscriptions();
    if (route === 'wallet') renderWalletView();
  }

  // =========================================================================
  // 1. 总览 · 2027 减半
  // =========================================================================
  async function loadOverview() {
    const root = $('#view-overview');
    if (!STATE.pulse) {
      root.innerHTML = `<div class="loading-box">正在实时连接莱特币主网、LitVM 二层与 Base 链数据...</div>`;
    }
    try {
      STATE.pulse = await apiGet('/v1/live/pulse');
      renderOverview();
    } catch (err) {
      root.innerHTML = `<div class="card">加载实时行情失败：${esc(err.message)}</div>`;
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
    const chgCls = p.change_24h_pct >= 0 ? 'up' : 'down';
    const chgSign = p.change_24h_pct >= 0 ? '+' : '';
    const etaDate = new Date(h.estimated_timestamp * 1000).toISOString().slice(0, 10);

    const blocksHtml = (net.latest_blocks || [])
      .map(
        (b) => `
        <tr>
          <td class="mono"><a href="https://litecoinspace.org/block/${esc(b.id)}" target="_blank" rel="noopener">#${fmtNum(b.height)}</a></td>
          <td>${timeAgo(b.timestamp)}</td>
          <td class="num">${fmtNum(b.tx_count)} ${zh ? '笔' : 'txs'}</td>
          <td class="num muted">${(Number(b.size || 0) / 1024).toFixed(1)} KB</td>
        </tr>`
      )
      .join('');

    const catalystsHtml = (d.catalysts || [])
      .map(
        (c) => `
        <div style="padding:12px 0; border-bottom:1px solid rgba(148,163,184,0.1);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
            <strong>${esc(zh ? c.name : c.name_en)}</strong>
            <span class="badge badge-blue">${esc(zh ? c.metric : c.metric_en)}</span>
          </div>
          <div class="muted" style="font-size:12.5px;">${esc(zh ? c.detail_zh : c.detail_en)}</div>
        </div>`
      )
      .join('');

    $('#view-overview').innerHTML = `
      <div class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-kicker">
              <span class="badge badge-live"><span class="live-dot"></span>${zh ? '主网实时同步中' : 'Mainnet Live'}</span>
              <span class="badge badge-amber">${zh ? '2027 第四次减半倒计时' : '2027 4th Halving Countdown'}</span>
            </div>
            <h1 class="hero-title">${zh ? '莱特币 2027 减半与二层生态总入口' : 'Litecoin 2027 Halving & LitVM Hub'}</h1>
            <div class="muted" style="font-size:13.5px;">
              ${
                zh
                  ? `区块高度达到 <strong class="mono">#${fmtNum(h.target_height)}</strong> 时，区块奖励从 <strong>6.25 LTC</strong> 砍半到 <strong>3.125 LTC</strong>（每天新产出从 3,600 枚降到 1,800 枚）。`
                  : `At block <strong class="mono">#${fmtNum(h.target_height)}</strong>, block reward drops from <strong>6.25</strong> to <strong>3.125 LTC</strong>.`
              }
            </div>
          </div>
          <div style="text-align:right;">
            <div class="countdown-big">
              <span class="countdown-num num">${fmtNum(h.days_remaining)}</span>
              <span class="countdown-unit">${zh ? '天' : 'Days'}</span>
              <span class="countdown-num num">${h.hours_remaining}</span>
              <span class="countdown-unit">${zh ? '小时' : 'Hrs'}</span>
            </div>
            <div class="muted mono" style="font-size:12px;">
              ${zh ? '预计减半日期' : 'Est. Date'}: ${etaDate} · ${zh ? '剩余' : 'Left'} ${fmtNum(h.blocks_remaining)} ${zh ? '区块' : 'blocks'}
            </div>
          </div>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${h.progress_pct}%;"></div>
        </div>
        <div class="hero-meta-row mono">
          <span>${zh ? '当前真实高度' : 'Current Height'}: #${fmtNum(h.current_height)}</span>
          <span>${zh ? '本轮减半进度' : 'Cycle Progress'}: ${h.progress_pct}%</span>
          <span>${zh ? '目标高度' : 'Target'}: #${fmtNum(h.target_height)}</span>
        </div>
      </div>

      <div class="grid-4">
        <div class="kpi-card">
          <div class="kpi-head">
            <span>${zh ? 'LTC 实时币价' : 'LTC Spot Price'}</span>
            <span class="badge badge-live">${esc(p.source)}</span>
          </div>
          <div class="kpi-val num">$${fmtNum(p.usd, 2)} <span class="${chgCls}" style="font-size:14px;font-weight:700;">${chgSign}${p.change_24h_pct}%</span></div>
          <div class="kpi-sub">${zh ? '总市值' : 'MCap'} ${fmtUsdCompact(p.market_cap_usd)} · 24h ${fmtUsdCompact(p.volume_24h_usd)}</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-head">
            <span>${zh ? 'LitVM 二层网络' : 'LitVM Layer 2'}</span>
            <span class="badge ${lv.live ? 'badge-live' : 'badge-amber'}">${lv.live ? (zh ? '实时在线' : 'Online') : 'RPC'}</span>
          </div>
          <div class="kpi-val mono">#${fmtNum(lv.block_number)}</div>
          <div class="kpi-sub">Chain ID ${lv.chain_id} · Gas ${lv.gas_gwei} Gwei · ${zh ? '测试网空投冲刺' : 'Testnet Live'}</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-head">
            <span>${zh ? 'Base 链 cbLTC 流通量' : 'Base cbLTC Supply'}</span>
            <span class="badge ${cb.live ? 'badge-live' : 'badge-amber'}">Base</span>
          </div>
          <div class="kpi-val num">${fmtNum(cb.supply, 0)} <span style="font-size:13px;color:var(--text-muted);">cbLTC</span></div>
          <div class="kpi-sub">${zh ? '实时锁仓约' : 'TVL'} ${fmtUsdCompact(cb.tvl_usd)} · ${zh ? '不足总市值 0.1%' : '<0.1% of LTC MCap'}</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-head">
            <span>${zh ? '全网算力与手续费' : 'Hashrate & Fee'}</span>
            <span class="badge badge-live">L1</span>
          </div>
          <div class="kpi-val num">${net.hashrate_phs} <span style="font-size:14px;color:var(--text-muted);">PH/s</span></div>
          <div class="kpi-sub">${zh ? '当前转账约' : 'Tx Fee'} ~$${net.typical_tx_usd} (${net.fastest_fee_lit_vb} lit/vB) · ${zh ? '待确认' : 'Mempool'} ${fmtNum(net.mempool_txs)}</div>
        </div>
      </div>

      <div class="grid-3">
        <button class="action-card" data-jump="litvm" type="button">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="action-title">🚀 ${zh ? '去玩 LitVM 二层 · 薅空投' : 'Explore LitVM L2 & Quests'}</span>
            <span class="badge badge-amber">${zh ? '最热风口' : 'Hot'}</span>
          </div>
          <div class="action-desc">${zh ? '一键把 LitVM 加进钱包，领免费测试币，按步骤走完官方生态打卡并测算存币生息。' : 'Add LitVM to MetaMask in 1 click, claim faucet zkLTC and track ecosystem quests.'}</div>
        </button>

        <button class="action-card" data-jump="inscriptions" type="button">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="action-title">🏷️ ${zh ? '查 .ltc 老域名 & LTC-20' : '.ltc Domains & LTC-20 Hub'}</span>
            <span class="badge badge-blue">${zh ? 'VIP 联动' : 'VIP Perks'}</span>
          </div>
          <div class="action-desc">${zh ? '实时验证 2023 老域名真假归属，查看 LITE 等热门铭文行情；持有人享全站手续费 5 折。' : 'Check live .ltc/.lite ownership and browse LTC-20 markets with holder VIP boosts.'}</div>
        </button>

        <button class="action-card" data-jump="wallet" type="button">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="action-title">🔍 ${zh ? '全能查钱包（主网 + 二层 + 域名）' : 'Unified Multi-Layer Wallet Scan'}</span>
            <span class="badge badge-live">${zh ? '真实链上' : 'Live'}</span>
          </div>
          <div class="action-desc">${zh ? '输一个莱特币地址、0x 地址或 888.ltc，一张账单同时看清主网余额、二层资产与有效老域名。' : 'Paste any ltc1..., 0x..., or .ltc name for an instant live portfolio report.'}</div>
        </button>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="section-head">
            <h2 class="section-title">${zh ? '2027 机构与生态大事件' : 'Institutional & 2027 Catalysts'}</h2>
            <span class="badge badge-blue">${zh ? '基本面追踪' : 'Macro'}</span>
          </div>
          ${catalystsHtml}
        </div>

        <div class="card">
          <div class="section-head">
            <h2 class="section-title">${zh ? '莱特币主网最新出块' : 'Latest Litecoin Blocks'}</h2>
            <span class="badge badge-live"><span class="live-dot"></span>litecoinspace.org</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>${zh ? '区块高度' : 'Height'}</th>
                  <th>${zh ? '出块时间' : 'Time'}</th>
                  <th>${zh ? '交易数' : 'Txs'}</th>
                  <th>${zh ? '大小' : 'Size'}</th>
                </tr>
              </thead>
              <tbody>${blocksHtml || `<tr><td colspan="4" class="muted">${zh ? '暂无数据' : 'No data'}</td></tr>`}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    rootEventsOverview();
  }

  function rootEventsOverview() {
    document.querySelectorAll('#view-overview [data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => switchRoute(btn.dataset.jump));
    });
  }

  // =========================================================================
  // 2. LitVM 二层与生息
  // =========================================================================
  async function loadLitvm() {
    const root = $('#view-litvm');
    if (!STATE.litvm) {
      root.innerHTML = `<div class="loading-box">正在实时检测 LitVM LiteForge 二层节点状态...</div>`;
    }
    try {
      STATE.litvm = await apiGet('/v1/live/litvm');
      renderLitvm();
    } catch (err) {
      root.innerHTML = `<div class="card">加载 LitVM 数据失败：${esc(err.message)}</div>`;
    }
  }

  function renderLitvm() {
    const d = STATE.litvm;
    if (!d) return;
    const zh = STATE.lang === 'zh';
    const lv = d.litvm;

    const doneCount = d.quests.filter((q) => STATE.completedQuests[q.id]).length;
    const totalPts = d.quests.reduce((acc, q) => acc + (STATE.completedQuests[q.id] ? q.points : 0), 0);
    const questPct = Math.round((doneCount / d.quests.length) * 100);

    const questsHtml = d.quests
      .map((q) => {
        const isDone = !!STATE.completedQuests[q.id];
        return `
          <div class="quest-item ${isDone ? 'done' : ''}" data-quest="${esc(q.id)}">
            <span class="quest-check">${isDone ? '✓' : ''}</span>
            <div style="flex:1;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong>${zh ? `第 ${q.step} 步：` : `Step ${q.step}: `}${esc(zh ? q.title_zh : q.title_en)}</strong>
                <span class="badge ${isDone ? 'badge-live' : 'badge-amber'}">+${q.points} ${zh ? '积分' : 'pts'}</span>
              </div>
              <div class="muted" style="font-size:12.5px;margin-top:4px;">${esc(zh ? q.desc_zh : q.desc_en)}</div>
            </div>
          </div>`;
      })
      .join('');

    const appsHtml = d.apps
      .map(
        (app) => `
        <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
              <strong style="font-size:15px;">${esc(app.name)}</strong>
              <span class="badge badge-blue">${esc(zh ? app.category : app.category_en)}</span>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
              <span class="badge badge-amber">${esc(zh ? app.badge : app.badge_en)}</span>
              <span class="badge badge-live">${esc(zh ? app.airdrop_weight : app.airdrop_weight_en)}</span>
            </div>
            <div class="muted" style="font-size:12.5px;">${esc(zh ? app.summary_zh : app.summary_en)}</div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid var(--border);">
            <span class="dim" style="font-size:11.5px;">${esc(zh ? app.status : app.status_en)}</span>
            <a class="btn-secondary btn-sm" href="${esc(app.url)}" target="_blank" rel="noopener">${zh ? '访问官网 ↗' : 'Visit ↗'}</a>
          </div>
        </div>`
      )
      .join('');

    const strat = d.yield_strategies.find((s) => s.id === STATE.selectedStrategy) || d.yield_strategies[0];
    const amt = Number(STATE.yieldLtcAmount || 0);
    const estLtcYear = (amt * strat.apr_pct) / 100;
    const estUsdYear = estLtcYear * d.price_usd;

    const stratsHtml = d.yield_strategies
      .map(
        (s) => `
        <div class="strat-card ${s.id === strat.id ? 'selected' : ''}" data-strat="${esc(s.id)}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
            <strong>${esc(zh ? s.name_zh : s.name_en)}</strong>
            <span class="up num" style="font-size:16px;font-weight:800;">${s.apr_pct}% ${zh ? '年化' : 'APR'}</span>
          </div>
          <div class="muted" style="font-size:12px;">${esc(zh ? s.risk_zh : s.risk_en)} · ${esc(zh ? s.note_zh : s.note_en)}</div>
        </div>`
      )
      .join('');

    $('#view-litvm').innerHTML = `
      <div class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-kicker">
              <span class="badge ${lv.live ? 'badge-live' : 'badge-amber'}"><span class="live-dot"></span>${lv.live ? (zh ? 'Zeeve 节点实时在线' : 'Zeeve RPC Live') : 'RPC'}</span>
              <span class="badge badge-blue">Chain ID: ${lv.chain_id} (${lv.symbol})</span>
              <span class="badge badge-amber">${zh ? '预期 ~51% 社区空投激励' : '~51% Community Allocation'}</span>
            </div>
            <h1 class="hero-title">${zh ? 'LitVM 莱特币二层 · 空投打卡与存币生息' : 'LitVM Layer 2 · Quests & Yield'}</h1>
            <div class="muted" style="font-size:13.5px;">
              ${zh ? '莱特币首个官方背书智能合约二层网，当前处于主网与发币前夜。把测试网加进钱包、领免费测试币就能零成本交互。' : 'Litecoin’s first official ZK EVM Layer 2 ahead of mainnet & TGE. Add the network and start exploring.'}
            </div>
          </div>
          <div style="text-align:right;" class="mono">
            <div style="font-size:24px;font-weight:800;">#${fmtNum(lv.block_number)}</div>
            <div class="muted" style="font-size:12px;">Gas: ${lv.gas_gwei} Gwei · ${lv.latency_ms}ms</div>
          </div>
        </div>

        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;">
          <button id="addLitvmNetworkBtn" class="btn-primary" type="button">🦊 ${zh ? '一键添加 LitVM 到钱包' : 'Add LitVM to Wallet'}</button>
          <a class="btn-secondary" href="${esc(lv.faucet_url)}" target="_blank" rel="noopener">💧 ${zh ? '领免费测试币 zkLTC ↗' : 'Claim Testnet zkLTC ↗'}</a>
          <a class="btn-secondary" href="${esc(lv.explorer_url)}" target="_blank" rel="noopener">🔎 ${zh ? '二层区块浏览器 ↗' : 'LitVM Explorer ↗'}</a>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="section-head">
            <h2 class="section-title">${zh ? '防女巫 · 高权重空投通关清单' : 'Airdrop Interaction Checklist'}</h2>
            <span class="badge badge-live">${doneCount} / ${d.quests.length} · ${totalPts} ${zh ? '分' : 'pts'}</span>
          </div>
          <div class="progress-track" style="margin-top:4px;margin-bottom:14px;">
            <div class="progress-fill" style="width:${questPct}%;"></div>
          </div>
          <div class="quest-list">${questsHtml}</div>
          <div class="dim" style="font-size:12px;margin-top:10px;">${zh ? '提示：勾选进度自动保存在你当前浏览器里，方便你每天回来接着打卡。' : 'Tip: Checklist progress saves locally in your browser.'}</div>
        </div>

        <div class="card">
          <div class="section-head">
            <h2 class="section-title">${zh ? '闲置 LTC 生息收益算一算' : 'LTC Yield Estimator'}</h2>
            <span class="badge badge-blue">Base cbLTC: ${fmtNum(d.cbltc.supply, 0)}</span>
          </div>
          <div style="margin-bottom:12px;">
            <label class="muted" style="display:block;font-size:12.5px;margin-bottom:6px;">
              ${zh ? '假设你手里准备拿来生息的莱特币数量（LTC）：' : 'Amount of LTC to deploy:'}
            </label>
            <div class="input-row">
              <input id="yieldLtcInput" class="text-input num" type="number" min="1" max="100000" value="${amt}">
              <button class="pill-btn" data-amt="10" type="button">10 LTC</button>
              <button class="pill-btn" data-amt="100" type="button">100 LTC</button>
              <button class="pill-btn" data-amt="1000" type="button">1,000 LTC</button>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px;">${stratsHtml}</div>

          <div style="background:var(--bg-elevated);border:1px solid var(--border-strong);border-radius:12px;padding:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
            <div>
              <div class="muted" style="font-size:12px;">${zh ? '按当前策略估算，一年大约多赚：' : 'Estimated annual earnings:'}</div>
              <div class="up num" style="font-size:26px;font-weight:800;">+${fmtNum(estLtcYear, 2)} LTC</div>
            </div>
            <div style="text-align:right;">
              <div class="muted" style="font-size:12px;">${zh ? '按实时币价折合美元' : 'Est. USD value'}</div>
              <div class="num" style="font-size:20px;font-weight:700;">≈ $${fmtNum(estUsdYear, 0)} / ${zh ? '年' : 'yr'}</div>
            </div>
          </div>
          <div class="dim" style="font-size:11.5px;margin-top:8px;">
            ${zh ? '说明：以上为参考测算，本站绝不托管你的资金；实际收益以各协议链上实时利率为准。' : 'Estimate only. Non-custodial; actual APY varies on-chain.'}
          </div>
        </div>
      </div>

      <div class="section-head" style="margin-top:8px;">
        <h2 class="section-title">${zh ? 'LitVM 重点生态项目导航' : 'LitVM Ecosystem Directory'}</h2>
        <span class="muted" style="font-size:12.5px;">${zh ? '精选官方战投、核心交易与实物资产 RWA 项目' : 'Curated core protocols on LitVM'}</span>
      </div>
      <div class="grid-3">${appsHtml}</div>
    `;

    $('#addLitvmNetworkBtn').addEventListener('click', () => addLitvmToWallet(lv));
    document.querySelectorAll('#view-litvm [data-quest]').forEach((el) => {
      el.addEventListener('click', () => {
        const qid = el.dataset.quest;
        STATE.completedQuests[qid] = !STATE.completedQuests[qid];
        localStorage.setItem('litepolis_quests_v5', JSON.stringify(STATE.completedQuests));
        renderLitvm();
      });
    });
    document.querySelectorAll('#view-litvm [data-strat]').forEach((el) => {
      el.addEventListener('click', () => {
        STATE.selectedStrategy = el.dataset.strat;
        renderLitvm();
      });
    });
    const yInput = $('#yieldLtcInput');
    yInput.addEventListener('input', () => {
      STATE.yieldLtcAmount = Math.max(0, Number(yInput.value || 0));
      renderLitvm();
      const refreshed = $('#yieldLtcInput');
      refreshed.focus();
      refreshed.setSelectionRange(refreshed.value.length, refreshed.value.length);
    });
    document.querySelectorAll('#view-litvm [data-amt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        STATE.yieldLtcAmount = Number(btn.dataset.amt);
        renderLitvm();
      });
    });
  }

  async function addLitvmToWallet(lv) {
    if (!window.ethereum) {
      openModal(
        '还没检测到浏览器钱包插件',
        `<p>要一键添加 <strong>${esc(lv.network_name)}</strong>，请先在浏览器里安装 <strong>MetaMask（小狐狸）</strong> 或 <strong>OKX 欧易钱包</strong>。</p>
         <p class="muted">如果你习惯手动添加，直接复制下面这组参数填进钱包就行：</p>
         <div class="code-box">网络名称：${esc(lv.network_name)}
RPC 地址：${esc(lv.rpc_url)}
链 ID：${lv.chain_id}
货币符号：${esc(lv.symbol)}
浏览器：${esc(lv.explorer_url)}</div>`
      );
      return;
    }
    try {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: lv.chain_id_hex,
            chainName: lv.network_name,
            nativeCurrency: { name: lv.symbol, symbol: lv.symbol, decimals: 18 },
            rpcUrls: [lv.rpc_url],
            blockExplorerUrls: [lv.explorer_url],
          },
        ],
      });
      showToast('已成功把 LitVM LiteForge 测试网添加到你的钱包！', 'success');
    } catch (err) {
      showToast(`添加网络未完成：${err.message || err}`, 'error');
    }
  }

  // =========================================================================
  // 3. 铭文与老域名
  // =========================================================================
  async function loadInscriptions() {
    const root = $('#view-inscriptions');
    if (!STATE.inscriptions) {
      root.innerHTML = `<div class="loading-box">正在加载铭文行情与老域名查验服务...</div>`;
    }
    try {
      STATE.inscriptions = await apiGet('/v1/live/inscriptions');
      renderInscriptions();
    } catch (err) {
      root.innerHTML = `<div class="card">加载铭文模块失败：${esc(err.message)}</div>`;
    }
  }

  function renderInscriptions() {
    const d = STATE.inscriptions;
    if (!d) return;
    const zh = STATE.lang === 'zh';
    const sel = d.tokens.find((t) => t.ticker === STATE.selectedTicker) || d.tokens[0];

    const domainResHtml = renderDomainResultsHtml();

    const rowsHtml = d.tokens
      .map((t) => {
        const isSel = t.ticker === sel.ticker;
        const chgCls = String(t.change_24h).startsWith('-') ? 'down' : 'up';
        return `
          <tr class="clickable-row" data-ticker="${esc(t.ticker)}" style="${isSel ? 'background:var(--accent-soft);' : ''}">
            <td>
              <div style="display:flex;align-items:center;gap:10px;">
                <span class="token-avatar" style="background:${esc(t.color)};">${esc(t.avatar)}</span>
                <div>
                  <strong style="font-size:14px;">${esc(t.ticker.toUpperCase())}</strong>
                  <div class="dim" style="font-size:11.5px;">${esc(zh ? t.name_zh : t.name_en)}</div>
                </div>
              </div>
            </td>
            <td class="mono">${t.ref_price_ltc} LTC<div class="dim" style="font-size:11px;">$${t.ref_price_usd}</div></td>
            <td class="${chgCls} num" style="font-weight:700;">${esc(t.change_24h)}</td>
            <td class="num"><span class="mini-bar"><span style="width:${t.minted_pct}%;"></span></span>${t.minted_pct}%</td>
            <td class="num">${fmtNum(t.holders)}</td>
            <td class="muted mono">${esc(t.deployed)}</td>
            <td><button class="btn-secondary btn-sm" type="button">${isSel ? (zh ? '已展开' : 'Open') : (zh ? '看挂单 / 刻录' : 'Trade / Mint')}</button></td>
          </tr>`;
      })
      .join('');

    const listingsHtml = (sel.sample_listings || [])
      .map(
        (l) => `
        <div class="listing-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:15px;">${fmtNum(l.amount)} ${esc(sel.ticker.toUpperCase())}</strong>
            <span class="dim mono" style="font-size:11px;">${esc(l.id)}</span>
          </div>
          <div class="muted mono" style="font-size:12px;">${zh ? '单价' : 'Unit'}: ${l.unit_ltc} LTC</div>
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:4px;">
            <strong class="num" style="font-size:16px;">${l.total_ltc} LTC</strong>
            <span class="dim num" style="font-size:12px;">≈ $${fmtNum(l.total_usd, 2)}</span>
          </div>
          <button class="btn-primary btn-sm" data-buy-listing="${esc(l.id)}" data-buy-amt="${l.amount}" data-buy-ltc="${l.total_ltc}" type="button">
            ${zh ? '用钱包购买' : 'Buy with Wallet'}
          </button>
        </div>`
      )
      .join('');

    $('#view-inscriptions').innerHTML = `
      <div class="vip-banner">
        <div>
          <div style="font-weight:700;font-size:15px;margin-bottom:3px;">
            👑 ${zh ? '老玩家 VIP 特权联动：LITE 与 .ltc 域名全站通用' : 'Holder VIP Perks: LITE & .ltc Domains'}
          </div>
          <div class="muted" style="font-size:12.5px;">
            ${zh ? '手里有 2023 年攒的 LITE 币或 .ltc / .lite 老域名？验证持仓后，在全站 LitVM 二层活动与跨链中直接享手续费 5 折 + 双倍积分！' : 'Hold LITE or .ltc/.lite names to unlock 50% fee discounts and 2x LitVM quest points.'}
          </div>
        </div>
        <button id="goVerifyVipBtn" class="btn-amber" type="button">${zh ? '马上验证我的老钱包 →' : 'Verify Wallet →'}</button>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="section-head">
          <h2 class="section-title">🏷️ ${zh ? '.ltc / .lite 老域名真实查验（链上实时）' : 'Live .ltc / .lite Domain Checker'}</h2>
          <span class="badge badge-live"><span class="live-dot"></span>index.noshi.cc ${zh ? '真数据' : 'Live'}</span>
        </div>
        <div class="muted" style="font-size:12.5px;margin-bottom:12px;">
          ${zh ? '按「谁先刻、谁有效」规则实时查询莱特币全网记录，支持逗号一次批量查多个域名：' : 'Live first-is-first Litecoin domain verification (comma-separated batch supported):'}
        </div>
        <form id="domainCheckForm" class="input-row">
          <input id="domainInput" class="text-input" type="text" placeholder="例如：888.ltc, 777.ltc, 12345.ltc" value="${esc(STATE._lastDomainInput || '')}">
          <button class="btn-primary" type="submit">${zh ? '立即验真' : 'Check Live'}</button>
        </form>
        <div class="pill-row">
          <button class="pill-btn" data-quick-domain="888.ltc" type="button">查 888.ltc</button>
          <button class="pill-btn" data-quick-domain="777.ltc" type="button">查 777.ltc</button>
          <button class="pill-btn" data-quick-domain="888.ltc, 777.ltc, bitcoin.ltc" type="button">批量查 3 个热门域名</button>
        </div>
        <div id="domainResultsBox" style="margin-top:14px;">${domainResHtml}</div>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="section-head">
          <h2 class="section-title">🪙 ${zh ? 'LTC-20 热门铭文总表' : 'LTC-20 Token Directory'}</h2>
          <span class="badge badge-amber">${zh ? '参考演示行情 · 接入自有节点后切实时' : 'Reference Mode until Full Node'}</span>
        </div>
        <div class="muted" style="font-size:12px;margin-bottom:12px;">${esc(zh ? d.ltc20_notice_zh : d.ltc20_notice_en)}</div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>${zh ? '铭文代号' : 'Ticker'}</th>
                <th>${zh ? '参考单价' : 'Ref Price'}</th>
                <th>24h</th>
                <th>${zh ? '铸造进度' : 'Minted'}</th>
                <th>${zh ? '持有人' : 'Holders'}</th>
                <th>${zh ? '部署日期' : 'Deployed'}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="section-head">
            <h2 class="section-title">${esc(sel.ticker.toUpperCase())} ${zh ? '参考挂单集市' : 'Reference Listings'}</h2>
            <span class="badge badge-blue">${esc(zh ? sel.vip_perk_zh : sel.vip_perk_en)}</span>
          </div>
          <div class="listing-grid">${listingsHtml}</div>
        </div>

        <div class="card">
          <div class="section-head">
            <h2 class="section-title">✍️ ${zh ? 'LTC-20 刻录文本生成助手' : 'LTC-20 Inscription Text Helper'}</h2>
            <span class="badge badge-live">${zh ? '标准防写错' : 'Safe Format'}</span>
          </div>
          <div class="muted" style="font-size:12.5px;margin-bottom:12px;">
            ${zh ? '帮你把转账/铸造铭文的格式严格拼好，复制后直接贴进 UniSat / Litescribe 钱包就能刻，防止格式错白花手续费：' : 'Generate canonical LTC-20 JSON text to paste into your wallet inscriber.'}
          </div>
          <div class="input-row" style="margin-bottom:10px;">
            <select id="inscOpSelect" class="select-input" style="flex:0 0 140px;">
              <option value="transfer">${zh ? '打包转账 (transfer)' : 'Transfer'}</option>
              <option value="mint">${zh ? '抢打铸造 (mint)' : 'Mint'}</option>
              <option value="deploy">${zh ? '部署新币 (deploy)' : 'Deploy'}</option>
            </select>
            <input id="inscTickInput" class="text-input" style="flex:0 0 110px;" value="${esc(sel.ticker)}" maxlength="8" placeholder="代号">
            <input id="inscAmtInput" class="text-input num" style="flex:1 1 120px;" value="1000" placeholder="数量">
          </div>
          <div id="inscPreviewBox" class="code-box" style="margin-bottom:10px;"></div>
          <button id="copyInscJsonBtn" class="btn-primary btn-sm" type="button">📋 ${zh ? '一键复制标准刻录文本' : 'Copy JSON'}</button>
        </div>
      </div>
    `;

    $('#goVerifyVipBtn').addEventListener('click', () => switchRoute('wallet'));
    $('#domainCheckForm').addEventListener('submit', (e) => {
      e.preventDefault();
      runDomainCheck($('#domainInput').value);
    });
    document.querySelectorAll('#view-inscriptions [data-quick-domain]').forEach((btn) => {
      btn.addEventListener('click', () => {
        $('#domainInput').value = btn.dataset.quickDomain;
        runDomainCheck(btn.dataset.quickDomain);
      });
    });
    document.querySelectorAll('#view-inscriptions [data-ticker]').forEach((row) => {
      row.addEventListener('click', () => {
        STATE.selectedTicker = row.dataset.ticker;
        renderInscriptions();
      });
    });
    document.querySelectorAll('#view-inscriptions [data-buy-listing]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openModal(
          `准备购买 ${fmtNum(btn.dataset.buyAmt)} ${sel.ticker.toUpperCase()}`,
          `<p>这张参考挂单总价 <strong>${esc(btn.dataset.buyLtc)} LTC</strong>（铭文编号 ${esc(btn.dataset.buyListing)}）。</p>
           <p class="muted">当前运行的是你电脑本地的只读版本，为了保证资金安全不会扣款。</p>
           <p>等后续租好海外服务器、接上你自己的莱特币全节点账本后，点这里就会直接唤起 <strong>UniSat / 欧易 / Litescribe</strong> 钱包一键点对点成交（资金不经过平台）。</p>`
        );
      });
    });

    const updateInscPreview = () => {
      const op = $('#inscOpSelect').value;
      const tick = ($('#inscTickInput').value || 'lite').trim().toLowerCase();
      const amt = String($('#inscAmtInput').value || '1000').trim();
      const obj =
        op === 'deploy'
          ? { p: 'ltc-20', op: 'deploy', tick, max: '21000000', lim: amt }
          : { p: 'ltc-20', op, tick, amt };
      $('#inscPreviewBox').textContent = JSON.stringify(obj);
    };
    ['#inscOpSelect', '#inscTickInput', '#inscAmtInput'].forEach((s) => {
      $(s).addEventListener('input', updateInscPreview);
      $(s).addEventListener('change', updateInscPreview);
    });
    updateInscPreview();

    $('#copyInscJsonBtn').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText($('#inscPreviewBox').textContent);
        showToast('已复制标准刻录文本！直接贴进钱包即可刻录。', 'success');
      } catch {
        showToast('请手动选中上面的文本复制。', 'info');
      }
    });

    wireDomainOwnerButtons();
  }

  function renderDomainResultsHtml() {
    if (!STATE.domainResults) return '';
    const zh = STATE.lang === 'zh';
    const list = STATE.domainResults.names || [];
    if (!list.length) return '';
    const rows = list
      .map((item) => {
        if (item.status === 'registered' && item.registration) {
          const r = item.registration;
          return `
            <tr>
              <td><strong>${esc(item.name)}</strong></td>
              <td><span class="badge badge-live">✅ ${zh ? '有效头号域名' : 'Registered'}</span></td>
              <td class="mono">#${fmtNum(r.height)}</td>
              <td class="mono">#${fmtNum(r.number)}</td>
              <td class="mono">
                <button class="btn-ghost btn-sm" data-scan-owner="${esc(r.owner)}" type="button" title="点此查主人全部资产">
                  ${shortAddr(r.owner)} 🔍
                </button>
              </td>
            </tr>`;
        }
        return `
          <tr>
            <td><strong>${esc(item.name || item.input)}</strong></td>
            <td><span class="badge badge-amber">⚪ ${zh ? '暂未注册（可抢注）' : 'Available'}</span></td>
            <td class="dim">--</td>
            <td class="dim">--</td>
            <td class="dim">--</td>
          </tr>`;
      })
      .join('');
    return `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${zh ? '域名' : 'Name'}</th>
              <th>${zh ? '链上状态' : 'Status'}</th>
              <th>${zh ? '刻录区块' : 'Block'}</th>
              <th>${zh ? '铭文序号' : 'Inscription #'}</th>
              <th>${zh ? '当前持有人（点击查钱包）' : 'Owner'}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  function wireDomainOwnerButtons() {
    document.querySelectorAll('[data-scan-owner]').forEach((btn) => {
      btn.addEventListener('click', () => {
        runWalletScan(btn.dataset.scanOwner);
      });
    });
  }

  async function runDomainCheck(raw) {
    const cleaned = (raw || '').trim();
    if (!cleaned) {
      showToast('请先输入要查的域名，比如 888.ltc', 'error');
      return;
    }
    STATE._lastDomainInput = cleaned;
    const box = $('#domainResultsBox');
    if (box) box.innerHTML = `<div class="muted" style="padding:12px 0;">正在实时连线莱特币链上索引查验...</div>`;
    try {
      STATE.domainResults = await apiGet(`/v1/live/domain?names=${encodeURIComponent(cleaned)}`);
      if (box) {
        box.innerHTML = renderDomainResultsHtml();
        wireDomainOwnerButtons();
      }
    } catch (err) {
      if (box) box.innerHTML = `<div class="toast error">查询失败：${esc(err.message)}</div>`;
    }
  }

  // =========================================================================
  // 4. 全能查钱包
  // =========================================================================
  function renderWalletView() {
    const zh = STATE.lang === 'zh';
    const root = $('#view-wallet');
    root.innerHTML = `
      <div class="card" style="margin-bottom:18px;">
        <div class="section-head">
          <h2 class="section-title">🔍 ${zh ? '全能查钱包（主网 LTC + LitVM 二层 + Base cbLTC + 老域名）' : 'Unified Litecoin & L2 Wallet Scanner'}</h2>
          <span class="badge badge-live"><span class="live-dot"></span>${zh ? '100% 实时真数据' : '100% Live Data'}</span>
        </div>
        <div class="muted" style="font-size:13px;margin-bottom:12px;">
          ${zh ? '不需要助记词、不需要密码！直接粘贴任意公开收款地址或 .ltc 域名，系统自动判断是主网还是二层并出总账单：' : 'Read-only! Paste any Litecoin address, 0x EVM address, or .ltc domain:'}
        </div>
        <form id="walletScanForm" class="input-row">
          <input id="walletScanInput" class="text-input mono" type="text"
                 placeholder="输入 ltc1... / L... / M... / 0x... 或 888.ltc"
                 value="${esc(STATE.walletQuery)}">
          <button class="btn-primary" type="submit">${zh ? '立即查账' : 'Scan Live'}</button>
        </form>
        <div class="pill-row">
          <button class="pill-btn" data-sample-wallet="888.ltc" type="button">试查：888.ltc 主人全链资产</button>
          <button class="pill-btn" data-sample-wallet="777.ltc" type="button">试查：777.ltc 主人全链资产</button>
          <button class="pill-btn" data-sample-wallet="0x000000000000000000000000000000000000dEaD" type="button">试查：0x 二层/Base 示范地址</button>
          ${STATE.connectedEvm ? `<button class="pill-btn" data-sample-wallet="${esc(STATE.connectedEvm)}" type="button">查我已连的 0x 钱包</button>` : ''}
        </div>
      </div>

      <div id="walletResultBox">${renderWalletResultHtml()}</div>
    `;

    $('#walletScanForm').addEventListener('submit', (e) => {
      e.preventDefault();
      runWalletScan($('#walletScanInput').value);
    });
    document.querySelectorAll('#view-wallet [data-sample-wallet]').forEach((btn) => {
      btn.addEventListener('click', () => runWalletScan(btn.dataset.sampleWallet));
    });
  }

  async function runWalletScan(q) {
    const cleaned = (q || '').trim();
    if (!cleaned) {
      showToast('请先输入地址或 .ltc 域名', 'error');
      return;
    }
    STATE.walletQuery = cleaned;
    if (STATE.route !== 'wallet') switchRoute('wallet');
    const inp = $('#walletScanInput');
    if (inp) inp.value = cleaned;
    const box = $('#walletResultBox');
    if (box) {
      box.innerHTML = `<div class="card loading-box">正在实时查询莱特币主网余额、铭文记录与老域名真伪，请稍候 2～4 秒...</div>`;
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
      return `<div class="card muted" style="text-align:center;padding:34px;">在上方输入任意地址或点一个「试查」按钮，立刻看到真实的莱特币链上资产总账单。</div>`;
    }
    const zh = STATE.lang === 'zh';

    if (r.kind === 'domain_unregistered') {
      return `
        <div class="card">
          <h3>⚪ ${esc(r.query)} 尚未被注册</h3>
          <p class="muted">链上还没有查到这个域名的有效首次刻录记录，目前处于可抢注状态。</p>
        </div>`;
    }

    if (r.kind === 'ltc_mainnet') {
      const b = r.balance;
      const ord = r.ordinals;
      const dom = ord.domains || { active: [], duplicate: [] };
      const vipBadgeCls = r.vip.level === 'gold' ? 'badge-amber' : r.vip.level === 'silver' ? 'badge-blue' : 'badge';

      const activeChips = (dom.active || [])
        .map((n) => `<span class="domain-chip"><span class="up">✅</span><strong>${esc(n.name)}</strong><span class="dim mono">#${fmtNum(n.inscribed_height)}</span></span>`)
        .join('');
      const dupChips = (dom.duplicate || [])
        .map((n) => `<span class="domain-chip"><span class="down">❌</span><span>${esc(n.name)}</span><span class="dim">重名无效</span></span>`)
        .join('');

      return `
        <div class="card" style="margin-bottom:16px;">
          <div class="section-head">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                <span class="badge badge-live"><span class="live-dot"></span>${zh ? '莱特币主网真实账单' : 'Live Mainnet Report'}</span>
                <span class="badge ${vipBadgeCls}">👑 ${esc(r.vip.label_zh)}</span>
              </div>
              ${
                r.resolved_from_domain
                  ? `<div style="font-size:13px;margin-bottom:4px;">由老域名 <strong>${esc(r.resolved_from_domain.name)}</strong> 自动解析持有人（刻于区块 #${fmtNum(r.resolved_from_domain.height)}）</div>`
                  : ''
              }
              <div class="mono" style="font-size:13px;word-break:break-all;">${esc(r.address)}</div>
            </div>
            <a class="btn-secondary btn-sm" href="https://litecoinspace.org/address/${esc(r.address)}" target="_blank" rel="noopener">${zh ? '区块浏览器复核 ↗' : 'Verify on Explorer ↗'}</a>
          </div>

          <div class="grid-4" style="margin-top:16px;margin-bottom:0;">
            <div class="kpi-card">
              <div class="kpi-head"><span>${zh ? '主网真 LTC 余额' : 'Confirmed LTC'}</span></div>
              <div class="kpi-val num">${fmtNum(b.confirmed_ltc, 4)} <span style="font-size:13px;color:var(--text-muted);">LTC</span></div>
              <div class="kpi-sub">≈ $${fmtNum(b.usd_value, 2)} · 历史总收 ${fmtNum(b.total_received_ltc, 2)} LTC</div>
            </div>

            <div class="kpi-card">
              <div class="kpi-head"><span>${zh ? '交易笔数 & 零钱数' : 'Txs & UTXOs'}</span></div>
              <div class="kpi-val num">${fmtNum(b.tx_count)} <span style="font-size:13px;color:var(--text-muted);">${zh ? '笔' : 'txs'}</span></div>
              <div class="kpi-sub">${zh ? '当前未花费笔数 (UTXO)' : 'UTXOs'}: ${fmtNum(b.utxo_count)}</div>
            </div>

            <div class="kpi-card">
              <div class="kpi-head"><span>${zh ? '链上铭文与符文' : 'Inscriptions & Runes'}</span></div>
              <div class="kpi-val num">${fmtNum(ord.inscriptions_total)} <span style="font-size:13px;color:var(--text-muted);">${zh ? '张铭文' : 'ins'}</span></div>
              <div class="kpi-sub">${zh ? '符文种类' : 'Runes'}: ${fmtNum(ord.runes_count)} · ${zh ? '本次抽检' : 'Checked'} ${fmtNum(dom.scanned || 0)} 张</div>
            </div>

            <div class="kpi-card">
              <div class="kpi-head"><span>${zh ? '全站 VIP 权益' : 'Platform VIP'}</span></div>
              <div class="kpi-val" style="font-size:19px;">${esc(r.vip.points_multiplier)} ${zh ? '积分' : 'Pts'}</div>
              <div class="kpi-sub">${zh ? '手续费减免' : 'Fee Discount'}: ${esc(r.vip.fee_discount)}</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="section-head">
            <h3 class="section-title">🏷️ ${zh ? '该钱包里的 .ltc / .lite 域名验真结果' : 'Detected .ltc / .lite Domains'}</h3>
            <span class="muted" style="font-size:12px;">
              ${dom.truncated ? (zh ? `该地址铭文很多（共 ${ord.inscriptions_total} 张），已快速抽检前 ${dom.scanned} 张` : `Sampled first ${dom.scanned} of ${ord.inscriptions_total} inscriptions`) : ''}
            </span>
          </div>
          ${
            activeChips || dupChips
              ? `<div style="display:flex;flex-wrap:wrap;gap:8px;">${activeChips}${dupChips}</div>`
              : `<div class="muted">${zh ? '在已扫描的铭文里暂未发现纯文本 .ltc / .lite 域名铭文。' : 'No plain-text .ltc/.lite domains found in scanned inscriptions.'}</div>`
          }
        </div>
      `;
    }

    if (r.kind === 'evm_l2') {
      const lv = r.litvm;
      const bs = r.base;
      return `
        <div class="card">
          <div class="section-head">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                <span class="badge badge-live"><span class="live-dot"></span>${zh ? '二层 + Base 跨链真实账单' : 'Live LitVM & Base Report'}</span>
                <span class="badge badge-amber">👑 ${esc(r.vip.label_zh)}</span>
              </div>
              <div class="mono" style="font-size:13px;word-break:break-all;">${esc(r.address)}</div>
            </div>
            <a class="btn-secondary btn-sm" href="${esc(lv.explorer_link)}" target="_blank" rel="noopener">${zh ? '去 LitVM 浏览器看 ↗' : 'LitVM Explorer ↗'}</a>
          </div>

          <div class="grid-3" style="margin-top:16px;margin-bottom:0;">
            <div class="kpi-card">
              <div class="kpi-head"><span>LitVM LiteForge · zkLTC</span><span class="badge ${lv.live ? 'badge-live' : 'badge-amber'}">${lv.live ? '实时' : '离线'}</span></div>
              <div class="kpi-val num">${fmtNum(lv.zkltc_balance, 4)} <span style="font-size:13px;color:var(--text-muted);">zkLTC</span></div>
              <div class="kpi-sub">${zh ? '已发起交互笔数' : 'Tx Count'}: ${fmtNum(lv.tx_count)} ${zh ? '笔' : 'txs'}</div>
            </div>

            <div class="kpi-card">
              <div class="kpi-head"><span>Base 主网 · cbLTC</span><span class="badge ${bs.live ? 'badge-live' : 'badge-amber'}">${bs.live ? '实时' : '离线'}</span></div>
              <div class="kpi-val num">${fmtNum(bs.cbltc_balance, 4)} <span style="font-size:13px;color:var(--text-muted);">cbLTC</span></div>
              <div class="kpi-sub">≈ $${fmtNum(bs.cbltc_usd, 2)} (${zh ? 'Coinbase 官方 1:1 封装' : '1:1 Coinbase Wrapped'})</div>
            </div>

            <div class="kpi-card">
              <div class="kpi-head"><span>${zh ? '二层活动权益' : 'L2 Quest Boost'}</span></div>
              <div class="kpi-val" style="font-size:20px;">${esc(r.vip.points_multiplier)} ${zh ? '积分' : 'Pts'}</div>
              <div class="kpi-sub">${zh ? '去「LitVM 二层」领测试币可立刻提升活跃度' : 'Claim testnet zkLTC to boost activity'}</div>
            </div>
          </div>
        </div>
      `;
    }

    return '';
  }

  // =========================================================================
  // Global Wallet Connect & Events
  // =========================================================================
  async function connectBrowserWallet() {
    if (!window.ethereum) {
      openModal(
        '怎么连接钱包或查自己的币？',
        `<p>当前浏览器窗口里还没有装 <strong>MetaMask（小狐狸）</strong> 或 <strong>欧易 OKX 钱包</strong> 插件。</p>
         <p>你完全不用着急装插件——<strong>直接点「全能查钱包」</strong>，把你的莱特币收款地址（<code>ltc1...</code>）或 <code>0x...</code> 地址粘进去就能查出全部真资产，零风险、不碰私钥。</p>`
      );
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts && accounts[0]) {
        STATE.connectedEvm = accounts[0];
        $('#connectWalletBtn').textContent = shortAddr(STATE.connectedEvm);
        showToast(`已连接钱包 ${shortAddr(STATE.connectedEvm)}，正在为你查询 LitVM 与 Base 资产...`, 'success');
        runWalletScan(STATE.connectedEvm);
      }
    } catch (err) {
      showToast(`已取消连接钱包：${err.message || err}`, 'info');
    }
  }

  function init() {
    applyStaticI18n();

    document.querySelectorAll('[data-route]').forEach((btn) => {
      btn.addEventListener('click', () => switchRoute(btn.dataset.route));
    });

    $('#langToggleBtn').addEventListener('click', () => {
      STATE.lang = STATE.lang === 'zh' ? 'en' : 'zh';
      applyStaticI18n();
      if (STATE.route === 'overview') renderOverview();
      if (STATE.route === 'litvm') renderLitvm();
      if (STATE.route === 'inscriptions') renderInscriptions();
      if (STATE.route === 'wallet') renderWalletView();
    });

    $('#connectWalletBtn').addEventListener('click', connectBrowserWallet);

    $('#globalSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $('#globalSearchInput').value.trim();
      if (!q) return;
      runWalletScan(q);
    });

    $('#modalCloseBtn').addEventListener('click', closeModal);
    $('#modalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop') closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        $('#globalSearchInput').focus();
      }
      if (e.key === 'Escape') closeModal();
    });

    loadOverview();
  }

  init();
})();
