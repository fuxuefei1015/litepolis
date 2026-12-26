(() => {
  'use strict';
  const params = new URLSearchParams(window.location.search);
  const qLang = (params.get('lang') || '').toLowerCase();
  const isZh = qLang === 'zh' || (!qLang && ((navigator.language || '').toLowerCase().startsWith('zh')));
  const ref = (params.get('ref') || '').trim();
  const targetUrl = ref ? `https://litepolis.com/?ref=${encodeURIComponent(ref)}` : 'https://litepolis.com/';

  const $ = (id) => document.getElementById(id);
  $('wBrandLink').href = targetUrl;
  $('wCtaLink').href = targetUrl;

  if (isZh) {
    $('wLiveTag').textContent = '主网实时同步';
    $('wSubLabel').textContent = '距离 #3,360,000 第四次减半 (6.25 → 3.125 LTC)';
    $('uD').textContent = '天';
    $('uH').textContent = '时';
    $('uM').textContent = '分';
    $('uS').textContent = '秒';
    $('lPrice').textContent = 'LTC 实时价格';
    $('lHeight').textContent = '当前区块';
    $('lHash').textContent = '全网算力';
    $('wCtaLink').textContent = '10秒免费体检钱包 & ETF雷达 → litepolis.com';
  }

  let estTs = Math.floor(Date.parse('2027-07-28T03:00:00Z') / 1000);

  async function syncPulse() {
    try {
      const r = await fetch('/v1/live/pulse');
      if (!r.ok) return;
      const d = await r.json();
      const h = d.halving || {};
      const p = d.price || {};
      const net = d.network || {};
      estTs = Number(h.estimated_timestamp || 0);
      const chg = Number(p.change_24h_pct || 0);
      $('vPrice').textContent = `$${Number(p.usd || 0).toFixed(2)} (${chg >= 0 ? '+' : ''}${chg}%)`;
      $('vPrice').style.color = chg >= 0 ? '#34d399' : '#f87171';
      $('vHeight').textContent = `#${Number(h.current_height || 0).toLocaleString('en-US')}`;
      $('vHash').textContent = `${net.hashrate_phs || '--'} PH/s`;
      const pct = Number(h.progress_pct || 85.32);
      $('wProgBar').style.width = `${pct}%`;
      const eta = estTs ? new Date(estTs * 1000).toISOString().slice(0, 10) : '2027-07-28';
      $('wFootLeft').textContent = isZh
        ? `减半周期进度: ${pct}% · 剩余 ${Number(h.blocks_remaining || 0).toLocaleString('en-US')} 块 · 预计 ${eta}`
        : `Cycle Progress: ${pct}% · ${Number(h.blocks_remaining || 0).toLocaleString('en-US')} blks left · Est. ${eta}`;
      tick();
    } catch {}
  }

  function tick() {
    if (!estTs) return;
    const rem = Math.max(0, Math.floor(estTs - Date.now() / 1000));
    $('wDays').textContent = String(Math.floor(rem / 86400));
    $('wHrs').textContent = String(Math.floor((rem % 86400) / 3600)).padStart(2, '0');
    $('wMins').textContent = String(Math.floor((rem % 3600) / 60)).padStart(2, '0');
    $('wSecs').textContent = String(rem % 60).padStart(2, '0');
  }

  syncPulse();
  setInterval(syncPulse, 30000);
  setInterval(tick, 1000);
})();
