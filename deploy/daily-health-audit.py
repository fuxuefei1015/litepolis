#!/usr/bin/env python3
"""Daily production health, live-feed, MCP, and SQLite backup freshness audit for litepolis.com."""
from datetime import datetime, timezone
import glob
import json
import os
import sys
import time
import urllib.request

BASE = os.environ.get('LITEPOLIS_BASE_URL', 'https://litepolis.com').rstrip('/')
BACKUP_DIR = os.environ.get('LITEPOLIS_BACKUP_DIR', '/var/backups/litepolis')


def get(path):
    req = urllib.request.Request(BASE + path, headers={'User-Agent': 'Litepolis-DailyAudit/1.0'})
    with urllib.request.urlopen(req, timeout=15) as r:
        return r.status, r.read().decode('utf-8', 'ignore')


def post_json(path, payload):
    req = urllib.request.Request(
        BASE + path,
        data=json.dumps(payload).encode('utf-8'),
        headers={'Content-Type': 'application/json', 'User-Agent': 'Litepolis-DailyAudit/1.0'},
    )
    with urllib.request.urlopen(req, timeout=15) as r:
        return r.status, json.loads(r.read().decode('utf-8'))


def main():
    errors = []
    routes = ['/', '/zh', '/halving', '/litvm', '/earn', '/mining', '/shield', '/pay', '/mweb', '/guides', '/zh/guides', '/mcp-hub', '/widget', '/health', '/llms.txt', '/llms-install.md', '/.well-known/mcp.json', '/.well-known/ai-catalog.json', '/openapi.json']
    for r in routes:
        try:
            st, _ = get(r)
            if st != 200:
                errors.append(f'{r} returned HTTP {st}')
        except Exception as exc:
            errors.append(f'{r} failed: {exc}')

    try:
        _, ytxt = get('/v1/live/yield-pools')
        yd = json.loads(ytxt)
        if not ((yd.get('live_mainnet_pools') or {}).get('pool_count') or 0):
            errors.append('DeFiLlama live yield pools count is 0')
    except Exception as exc:
        errors.append(f'/v1/live/yield-pools failed: {exc}')

    try:
        st, tl = post_json('/mcp', {'jsonrpc': '2.0', 'id': 1, 'method': 'tools/list'})
        cnt = len(((tl.get('result') or {}).get('tools')) or [])
        if st != 200 or cnt < 10:
            errors.append(f'MCP tools/list unexpected: status={st} count={cnt}')
    except Exception as exc:
        errors.append(f'MCP tools/list failed: {exc}')

    if os.path.isdir(BACKUP_DIR):
        baks = sorted(glob.glob(os.path.join(BACKUP_DIR, '*.bak')), key=os.path.getmtime, reverse=True)
        if not baks:
            errors.append(f'No SQLite backups found in {BACKUP_DIR}')
        else:
            age_h = (time.time() - os.path.getmtime(baks[0])) / 3600.0
            if age_h > 30:
                errors.append(f'Latest SQLite backup is stale ({age_h:.1f}h old)')

    ts = datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')
    if errors:
        print(f'[ALERT] {ts} litepolis.com audit FAILED ({len(errors)} issues):')
        for e in errors:
            print('  -', e)
        sys.exit(1)
    print(f'[OK] {ts} litepolis.com daily audit ALL GREEN ({len(routes)} routes, DeFiLlama, 10-tool MCP, backups fresh)')


if __name__ == '__main__':
    main()
