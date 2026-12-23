const TEXT = {
  zh: {
    tagline: '新一代莱特币全景数据门户 · MWEB 隐私透视 · 2027 减半与二层中枢',
    readonly: '● 纯只读安全终端 · 零私钥接触',
    placeholder: '输入莱特币地址 (ltc1 / L / M / 旧 3) 或链上域名 (如 888.ltc / vault.lite)...',
    search: '全景透视',
    trySample: '一键实测样本：',
    tab1: '① 主网与大额异动',
    tab2: '② MWEB 隐私池透视',
    tab3: '③ 2027 减半与华尔街 ETF',
    tab4: '④ LitVM 二层与跨链',
    tab5: '⑤ 链上原生资产与防误烧',
    kHeight: '当前索引高度',
    kMweb: 'MWEB 隐私池总锁仓',
    kHalving: '距 2027 减半 (#3,360,000)',
    kInflation: '年化通胀率切换',
    kArtifacts: '已识别链上原生资产',
    recentBlocks: '最新已验证区块（含 MWEB HogEx 状态）',
    whaleAlerts: '链上巨鲸与 MWEB 大额进出监控 (≥ 1,000 LTC)',
    addrReport: '全能链上资产与 UTXO 防误烧体检单',
    safeLtc: '可安全自由花费 LTC',
    lockedLtc: '受保护高价值资产 UTXO (自动防误烧)',
    reclaimLtc: '废铭文/重名作废单可回收垫底 LTC'
  },
  en: {
    tagline: 'Full-Stack Litecoin Explorer · MWEB Shield · 2027 Halving & L2 Intelligence',
    readonly: '● Read-Only Security Terminal · Zero Key Exposure',
    placeholder: 'Search Litecoin address (ltc1 / L / M / legacy 3) or SNS domain (e.g. 888.ltc / vault.lite)...',
    search: 'Inspect',
    trySample: 'Live Demo Samples:',
    tab1: '1. Mainnet & Whales',
    tab2: '2. MWEB Privacy Shield',
    tab3: '3. 2027 Halving & ETFs',
    tab4: '4. LitVM L2 & Cross-Chain',
    tab5: '5. Artifacts & Safe UTXO',
    kHeight: 'Indexed Tip Height',
    kMweb: 'MWEB Shielded Pool Locked',
    kHalving: '2027 Halving (#3,360,000)',
    kInflation: 'Annual Inflation Drop',
    kArtifacts: 'Indexed On-Chain Artifacts',
    recentBlocks: 'Recent Verified Blocks (with MWEB HogEx Commitment)',
    whaleAlerts: 'Whale Transfers & MWEB Shield Flows (≥ 1,000 LTC)',
    addrReport: 'Universal Address Portfolio & Safe UTXO Health Check',
    safeLtc: 'Plain Spendable LTC (100% Safe)',
    lockedLtc: 'Protected Valuable Artifact UTXOs (Burn-Locked)',
    reclaimLtc: 'Reclaimable Trapped LTC in Duplicate/Dead Inscriptions'
  }
};

let lang = 'zh';
let state = { overview: null, mweb: null, halving: null, eco: null, artifacts: null, address: null };

function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function applyLabels() {
  const t = TEXT[lang];
  document.getElementById('t-tagline').textContent = t.tagline;
  document.getElementById('t-readonly').textContent = t.readonly;
  document.getElementById('searchInput').placeholder = t.placeholder;
  document.getElementById('searchBtn').textContent = t.search;
  document.getElementById('t-try').textContent = t.trySample;
  document.getElementById('tab-overview').textContent = t.tab1;
  document.getElementById('tab-mweb').textContent = t.tab2;
  document.getElementById('tab-halving').textContent = t.tab3;
  document.getElementById('tab-l2').textContent = t.tab4;
  document.getElementById('tab-artifacts').textContent = t.tab5;
  renderAll();
}

function renderKPIs() {
  if (!state.overview) return;
  const t = TEXT[lang];
  const ov = state.overview.overview;
  const hv = state.overview.halving_summary;
  const c = ov.counts;
  const items = [
    [t.kHeight, `#${ov.tip.height}`, `${ov.verified_transactions} txs verified`],
    [t.kMweb, `${ov.mweb_locked_ltc} LTC`, `Status: ${ov.mweb_status}`],
    [t.kHalving, `${hv.days_remaining} Days`, `${hv.blocks_remaining.toLocaleString()} blocks left`],
    [t.kInflation, `${hv.subsidy_now_ltc} → ${hv.subsidy_next_ltc} LTC`, `${hv.annual_inflation_now_pct}% → ${hv.annual_inflation_post_pct}% / yr`],
    [t.kArtifacts, `${c.inscriptions}`, `${c.ltc20_tokens} LTC-20 · ${c.sns_domains} Names · ${c.number_clubs} Numbers`]
  ];
  document.getElementById('kpiStrip').innerHTML = items.map(([k, v, s]) =>
    `<div class="kpi"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div><div class="s">${esc(s)}</div></div>`
  ).join('');
}

function renderOverview() {
  if (!state.overview) return;
  const t = TEXT[lang];
  const ov = state.overview.overview;
  const blocksHtml = ov.recent_blocks.map(b => `<tr>
    <td><strong>#${esc(b.height)}</strong></td>
    <td>${esc(b.tx_count)}</td>
    <td>${esc(b.total_out_ltc)} LTC</td>
    <td><span class="badge b-info">${esc(b.mweb_supply_ltc)} LTC</span></td>
    <td>${esc(b.artifacts_count)}</td>
    <td class="mono">${esc(b.hash.slice(0, 16))}...</td>
  </tr>`).join('');

  const whalesHtml = ov.recent_whales.length ? ov.recent_whales.map(w => `<tr>
    <td>#${esc(w.height)}</td>
    <td><span class="badge ${w.kind.includes('MWEB') ? 'b-warn' : 'b-ok'}">${esc(w.kind)}</span></td>
    <td><strong>${esc(w.amount_ltc)} LTC</strong></td>
    <td class="mono">${esc(w.address)}</td>
  </tr>`).join('') : `<tr><td colspan="4" class="muted">No whale alerts in current window</td></tr>`;

  document.getElementById('panel-overview').innerHTML = `<div class="two-col">
    <div class="card">
      <h3><span>${esc(t.recentBlocks)}</span></h3>
      <table><thead><tr><th>Height</th><th>Txs</th><th>Output LTC</th><th>MWEB Locked</th><th>Artifacts</th><th>Block Hash</th></tr></thead>
      <tbody>${blocksHtml}</tbody></table>
    </div>
    <div class="card">
      <h3><span>${esc(t.whaleAlerts)}</span></h3>
      <table><thead><tr><th>Height</th><th>Alert Type</th><th>Volume</th><th>Destination / Pool</th></tr></thead>
      <tbody>${whalesHtml}</tbody></table>
    </div>
  </div>`;
}

function renderMweb() {
  if (!state.mweb) return;
  const m = state.mweb;
  const pts = m.history;
  let svg = '';
  if (pts.length >= 2) {
    const vals = pts.map(p => Number(p.supply_lits));
    const lo = Math.min(...vals) * 0.998;
    const hi = Math.max(...vals) * 1.002 || 1;
    const coords = vals.map((v, i) => {
      const x = 20 + (i / (vals.length - 1)) * 660;
      const y = 130 - ((v - lo) / (hi - lo)) * 100;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    svg = `<svg viewBox="0 0 700 150" style="width:100%;height:150px;background:#080d1a;border-radius:10px;margin-bottom:12px;">
      <polyline fill="none" stroke="#38bdf8" stroke-width="3" points="${coords}"/>
    </svg>`;
  }
  const rows = [...pts].reverse().map(p => `<tr>
    <td>#${esc(p.height)}</td>
    <td><strong>${esc(p.supply_ltc)} LTC</strong></td>
    <td>${esc(p.net_flow_ltc)} LTC</td>
    <td>+${esc(p.peg_in_ltc)} / -${esc(p.peg_out_ltc)} LTC</td>
    <td class="mono">${esc((p.mweb_header_hash || '').slice(0, 20))}...</td>
  </tr>`).join('');

  document.getElementById('panel-mweb').innerHTML = `<div class="card">
    <h3><span>MWEB Shielded Pool Consensus Tracker (LIP-0002 HogEx + BLAKE3 Verified)</span>
        <span class="badge b-ok">Locked: ${esc(m.current_shielded_ltc)} LTC</span></h3>
    ${svg}
    <table><thead><tr><th>Height</th><th>Total Shielded LTC</th><th>Net Flow</th><th>Peg-In / Peg-Out</th><th>BLAKE3 MWEB Header Hash</th></tr></thead>
    <tbody>${rows}</tbody></table>
  </div>`;
}

function renderHalving() {
  if (!state.halving || !state.eco) return;
  const h = state.halving;
  const inst = state.eco.institutional.map(i => `<tr>
    <td><span class="badge b-info">${esc(i.category)}</span></td>
    <td><strong>${esc(i.name)}</strong> (${esc(i.ticker)})</td>
    <td>${esc(lang === 'zh' ? i.highlight_zh : i.highlight_en)}</td>
    <td><span class="badge b-ok">${esc(i.status)}</span></td>
  </tr>`).join('');

  const sched = h.schedule.map(s => `<tr>
    <td>Epoch #${esc(s.epoch)}</td><td>${esc(s.height_range)}</td><td>${esc(s.year)}</td><td><strong>${esc(s.subsidy_ltc)} LTC / block</strong></td>
  </tr>`).join('');

  document.getElementById('panel-halving').innerHTML = `<div class="two-col">
    <div class="card">
      <h3><span>Litecoin Halving #4 Countdown (Block #${esc(h.target_halving_height.toLocaleString())})</span>
          <span class="badge b-warn">${esc(h.epoch_progress_pct)}% Epoch Complete</span></h3>
      <div class="progress-track"><div class="progress-fill" style="width:${esc(h.epoch_progress_pct)}%"></div></div>
      <p class="muted">Estimated UTC: <strong>${esc(h.estimated_halving_utc)}</strong> · Daily Issuance drops from <strong>${esc(h.daily_issuance_now_ltc)} LTC</strong> to <strong>${esc(h.daily_issuance_post_ltc)} LTC</strong></p>
      <table><thead><tr><th>Epoch</th><th>Block Range</th><th>Year</th><th>Block Subsidy</th></tr></thead><tbody>${sched}</tbody></table>
    </div>
    <div class="card">
      <h3><span>Wall Street Spot ETFs &amp; Corporate Litecoin Treasuries</span></h3>
      <table><thead><tr><th>Type</th><th>Entity</th><th>Details</th><th>Status</th></tr></thead><tbody>${inst}</tbody></table>
    </div>
  </div>`;
}

function renderL2() {
  if (!state.eco) return;
  const l2rows = state.eco.layer2_and_crosschain.map(x => `<tr>
    <td><strong>${esc(x.name)}</strong></td>
    <td class="mono">${esc(x.architecture)}</td>
    <td>${esc(lang === 'zh' ? x.highlight_zh : x.highlight_en)}</td>
    <td><span class="badge b-info">${esc(x.status)}</span></td>
  </tr>`).join('');

  const wrows = state.eco.wallets.map(w => `<tr>
    <td><strong>${esc(w.name)}</strong></td>
    <td>${esc(lang === 'zh' ? w.focus_zh : w.focus_en)}</td>
  </tr>`).join('');

  document.getElementById('panel-l2').innerHTML = `<div class="two-col">
    <div class="card">
      <h3><span>LitVM ZK Layer-2 &amp; Cross-Chain Liquidity (cbLTC / Charms)</span></h3>
      <table><thead><tr><th>Protocol</th><th>Stack</th><th>Overview</th><th>Stage</th></tr></thead><tbody>${l2rows}</tbody></table>
    </div>
    <div class="card">
      <h3><span>Litecoin Ecosystem Wallets</span></h3>
      <table><thead><tr><th>Wallet</th><th>Capabilities</th></tr></thead><tbody>${wrows}</tbody></table>
    </div>
  </div>`;
}

function renderArtifacts() {
  if (!state.artifacts) return;
  const a = state.artifacts;
  const tokRows = a.ltc20_tokens.map(t => `<tr>
    <td><strong>${esc(t.ticker.toUpperCase())}</strong></td><td>${esc(t.minted)} / ${esc(t.maximum)}</td><td>${esc(t.holders)}</td><td>#${esc(t.deploy_height)}</td>
  </tr>`).join('') || '<tr><td colspan="4" class="muted">None</td></tr>';

  const domRows = a.sns_domains.map(d => `<tr>
    <td><strong>${esc(d.domain)}</strong> ${d.premium ? '<span class="badge b-warn">Premium</span>' : ''}</td>
    <td>#${esc(d.serial)}</td>
    <td class="mono">${esc(d.owner)}</td>
  </tr>`).join('') || '<tr><td colspan="3" class="muted">None</td></tr>';

  const numRows = a.number_clubs.map(n => `<tr>
    <td><strong>#${esc(n.number)}</strong></td>
    <td>${esc(n.club)} · <span class="badge b-info">${esc(n.pattern)}</span></td>
    <td class="mono">${esc(n.owner)}</td>
  </tr>`).join('') || '<tr><td colspan="3" class="muted">None</td></tr>';

  document.getElementById('panel-artifacts').innerHTML = `<div class="two-col">
    <div class="card">
      <h3><span>LTC-20 Fungible Tokens (Multi-Ruleset Verified)</span></h3>
      <table><thead><tr><th>Ticker</th><th>Minted / Max</th><th>Holders</th><th>Deploy Block</th></tr></thead><tbody>${tokRows}</tbody></table>
    </div>
    <div class="card">
      <h3><span>First-is-First On-Chain Domains (.ltc / .lite / .lits)</span></h3>
      <table><thead><tr><th>Domain</th><th>Serial</th><th>Current Owner</th></tr></thead><tbody>${domRows}</tbody></table>
    </div>
  </div>
  <div class="card">
    <h3><span>First-is-First Pure-Number Clubs (1D–6D Digits)</span></h3>
    <table><thead><tr><th>Number</th><th>Club &amp; Trait</th><th>Current Owner</th></tr></thead><tbody>${numRows}</tbody></table>
  </div>`;
}

function renderAddressDrawer() {
  const el = document.getElementById('addressDrawer');
  if (!state.address) {
    el.classList.add('hidden');
    return;
  }
  el.classList.remove('hidden');
  const d = state.address;
  const t = TEXT[lang];
  const n = d.native_ltc;
  const resolvedBanner = d.resolved_domain
    ? `<div class="badge b-ok" style="margin-bottom:8px;">SNS Resolved: ${esc(d.resolved_domain.domain)} → ${esc(d.address)} (Blocked duplicates: ${esc(d.resolved_domain.invalid_duplicates_blocked)})</div>`
    : '';

  const tokList = d.artifacts.ltc20_balances.map(b => `<span class="badge b-info" style="margin-right:6px;">${esc(b.ticker.toUpperCase())}: ${esc(b.available)} avail / ${esc(b.transferable)} reserved</span>`).join('') || '<span class="muted">0 LTC-20</span>';
  const domList = d.artifacts.canonical_domains.map(x => `<span class="badge b-ok" style="margin-right:6px;">${esc(x.domain)} (#${esc(x.serial)})</span>`).join('') || '<span class="muted">0 domains</span>';
  const numList = d.artifacts.canonical_numbers.map(x => `<span class="badge b-warn" style="margin-right:6px;">${esc(x.number)} (${esc(x.pattern)})</span>`).join('') || '<span class="muted">0 numbers</span>';

  const utxoRows = d.utxos.slice(0, 15).map(u => {
    const cls = u.safety === 'PLAIN_SPENDABLE' ? 'b-ok' : (u.safety === 'PROTECTED_ASSET' ? 'b-info' : 'b-warn');
    const desc = u.inscriptions.map(i => `${i.kind}:${i.label || ''} (${i.status})`).join(', ') || 'Plain LTC';
    return `<tr>
      <td class="mono">${esc(u.outpoint.slice(0, 18))}...:${esc(u.outpoint.split(':')[1])}</td>
      <td><strong>${esc(u.value_ltc)} LTC</strong></td>
      <td><span class="badge ${cls}">${esc(u.safety)}</span></td>
      <td>${esc(desc)}</td>
    </tr>`;
  }).join('');

  el.innerHTML = `${resolvedBanner}
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <div><strong>${esc(t.addrReport)}</strong> · <span class="mono">${esc(d.address)}</span> ${d.is_og_address ? '<span class="badge b-warn">OG Address</span>' : ''}</div>
      <div>Total Balance: <strong>${esc(n.total_ltc)} LTC</strong> (${esc(n.utxo_count)} UTXOs)</div>
    </div>
    <div class="safety-boxes">
      <div class="sbox safe"><div class="muted">${esc(t.safeLtc)}</div><div style="font-size:20px;font-weight:700;color:#10b981;">${esc(n.plain_spendable_ltc)} LTC</div><div class="muted">${esc(n.plain_utxo_count)} UTXOs</div></div>
      <div class="sbox lock"><div class="muted">${esc(t.lockedLtc)}</div><div style="font-size:20px;font-weight:700;color:#38bdf8;">${esc(n.protected_asset_ltc)} LTC</div><div class="muted">${esc(n.protected_utxo_count)} Protected UTXOs</div></div>
      <div class="sbox dust"><div class="muted">${esc(t.reclaimLtc)}</div><div style="font-size:20px;font-weight:700;color:#f59e0b;">${esc(n.reclaimable_dust_ltc)} LTC</div><div class="muted">${esc(n.reclaimable_utxo_count)} Reclaimable Dead/Duplicate UTXOs</div></div>
    </div>
    <div style="margin:10px 0;font-size:13px;">
      <div><strong>LTC-20:</strong> ${tokList}</div>
      <div style="margin-top:4px;"><strong>Valid First-is-First Domains:</strong> ${domList}</div>
      <div style="margin-top:4px;"><strong>Valid First-is-First Numbers:</strong> ${numList}</div>
    </div>
    <table><thead><tr><th>UTXO Outpoint</th><th>Value</th><th>Safety Classification</th><th>Attached Artifact / Status</th></tr></thead><tbody>${utxoRows}</tbody></table>`;
}

function renderAll() {
  renderKPIs();
  renderOverview();
  renderMweb();
  renderHalving();
  renderL2();
  renderArtifacts();
  renderAddressDrawer();
}

async function inspectQuery(q) {
  const errEl = document.getElementById('searchError');
  errEl.textContent = '';
  if (!q) return;
  document.getElementById('searchInput').value = q;
  const res = await fetch('/v1/address?q=' + encodeURIComponent(q));
  const data = await res.json();
  if (!res.ok) {
    state.address = null;
    renderAddressDrawer();
    errEl.textContent = data.error || ('HTTP ' + res.status);
    return;
  }
  state.address = data;
  renderAddressDrawer();
}

async function init() {
  const [ov, mw, hv, ec, ar] = await Promise.all([
    fetch('/v1/overview').then(r => r.json()),
    fetch('/v1/mweb').then(r => r.json()),
    fetch('/v1/halving').then(r => r.json()),
    fetch('/v1/ecosystem').then(r => r.json()),
    fetch('/v1/artifacts').then(r => r.json())
  ]);
  state.overview = ov;
  state.mweb = mw;
  state.halving = hv;
  state.eco = ec;
  state.artifacts = ar;
  applyLabels();
}

document.getElementById('langBtn').addEventListener('click', () => { lang = lang === 'zh' ? 'en' : 'zh'; applyLabels(); });
document.getElementById('searchBtn').addEventListener('click', () => inspectQuery(document.getElementById('searchInput').value.trim()));
document.getElementById('searchInput').addEventListener('keydown', e => { if (e.key === 'Enter') inspectQuery(e.target.value.trim()); });
document.querySelectorAll('.chip').forEach(btn => btn.addEventListener('click', () => inspectQuery(btn.dataset.query)));
document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');
  const target = tab.dataset.tab;
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('hidden', p.id !== 'panel-' + target));
}));

init();
