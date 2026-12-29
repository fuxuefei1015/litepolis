#!/usr/bin/env python3
"""Sync daily CC BY 4.0 Litecoin 2027 telemetry snapshot from https://litepolis.com into datasets/."""
from datetime import datetime, timezone
import json
from pathlib import Path
import urllib.request

BASE = 'https://litepolis.com'
ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / 'datasets'


def fetch_json(path):
    req = urllib.request.Request(BASE + path, headers={'User-Agent': 'Litepolis-Telemetry-Sync/1.0'})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode('utf-8'))


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    pulse = fetch_json('/v1/live/pulse')
    yields = fetch_json('/v1/live/yield-pools')
    inst = fetch_json('/v1/live/institutional')
    mining = fetch_json('/v1/live/mining?ghs=21&power_w=3650&elec=0.06')

    now_utc = datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')
    snapshot = {
        'generated_at_utc': now_utc,
        'license': 'CC BY 4.0 (attribution: https://litepolis.com)',
        'source': BASE,
        'price': pulse.get('price'),
        'halving': pulse.get('halving'),
        'network': {
            k: (pulse.get('network') or {}).get(k)
            for k in ('live', 'source', 'hashrate_phs', 'fastest_fee_lit_vb', 'mempool_txs')
        },
        'cbltc': pulse.get('cbltc'),
        'litvm': {
            k: (pulse.get('litvm') or {}).get(k)
            for k in ('live', 'network_name', 'chain_id', 'block_number', 'gas_gwei')
        },
        'live_yield_pools': (yields.get('live_mainnet_pools') or {}).get('pools') or [],
        'institutional_quotes': [
            {
                'name': x.get('name'),
                'ticker': x.get('ticker'),
                'status': x.get('status'),
                'live_quote': x.get('live_quote'),
            }
            for x in (inst.get('institutional') or [])
        ],
        'antminer_l11_pro_daily': mining.get('daily'),
    }
    (OUT_DIR / 'litecoin-2027-pulse.json').write_text(
        json.dumps(snapshot, ensure_ascii=False, indent=2) + '\n',
        encoding='utf-8',
    )

    h = pulse.get('halving') or {}
    p = pulse.get('price') or {}
    cb = pulse.get('cbltc') or {}
    lv = pulse.get('litvm') or {}
    dy = mining.get('daily') or {}
    pools = snapshot['live_yield_pools']

    lines = [
        '# Litecoin 2027 Daily Telemetry Dataset (CC BY 4.0)',
        '',
        f'- **Updated**: `{now_utc}`',
        f'- **Live Source**: https://litepolis.com',
        f'- **Free MCP Server (Zero API Key, 7 Tools)**: `POST https://litepolis.com/mcp`',
        '',
        '## 1. 2027 Halving #4 & Mainnet Pulse',
        '| Metric | Live Value |',
        '| :--- | :--- |',
        f"| LTC Spot Price | **${p.get('usd', '--')}** ({p.get('change_24h_pct', 0):+.2f}% 24h) |",
        f"| Current Block Height | `#{h.get('current_height', '--'):,}` |" if isinstance(h.get('current_height'), int) else f"| Current Block Height | `{h.get('current_height', '--')}` |",
        f"| Halving #4 Target (#3,360,000) | **{h.get('days_remaining', '--')} days** ({h.get('blocks_remaining', '--')} blocks left, {h.get('progress_pct', '--')}%) |",
        f"| Network Hashrate | `{snapshot['network'].get('hashrate_phs', '--')} PH/s` |",
        f"| Base Mainnet cbLTC Supply | `{cb.get('supply', '--')} cbLTC` (${cb.get('tvl_usd', 0):,.0f}) |",
        f"| LitVM LiteForge (Chain 4441) | Block `#{lv.get('block_number', '--')}` |",
        f"| Antminer L11 Pro (21G @ $0.06/kWh) | Net **${dy.get('net_profit_usd', '--')}/day** (Post-2027 Halving: **${dy.get('post_2027_halving_net_usd', '--')}/day**) |",
        '',
        '## 2. Live Mainnet cbLTC / LTC Yield Pools (DeFiLlama)',
        '| Chain | Protocol | Pool | TVL (USD) | Live APY |',
        '| :--- | :--- | :--- | ---: | ---: |',
    ]
    for pl in pools[:6]:
        lines.append(
            f"| {pl.get('chain')} | {pl.get('project_name')} | `{pl.get('symbol')}` | ${pl.get('tvl_usd', 0):,.0f} | **{pl.get('apy_pct', 0):.2f}%** |"
        )
    lines += [
        '',
        '## 3. Wall Street Spot ETF & Public Treasury Live Quotes',
        '| Instrument | Ticker | Live Price | Change |',
        '| :--- | :--- | ---: | ---: |',
    ]
    for iq in snapshot['institutional_quotes']:
        lq = iq.get('live_quote')
        if lq:
            chg = lq.get('change_pct')
            chg_s = f'{chg:+.2f}%' if isinstance(chg, (int, float)) else '--'
            lines.append(f"| {iq['name']} | `{iq['ticker']}` | **${lq.get('price_usd')}** | {chg_s} |")
    lines += [
        '',
        '---',
        'Licensed under CC BY 4.0. Please link back to https://litepolis.com when citing or embedding.',
        '',
    ]
    (OUT_DIR / 'litecoin-2027-pulse.md').write_text('\n'.join(lines), encoding='utf-8')
    print(f'[OK] synced datasets/litecoin-2027-pulse.{{json,md}} ({len(pools)} pools)')


if __name__ == '__main__':
    main()
