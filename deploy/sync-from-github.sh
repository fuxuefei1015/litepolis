#!/usr/bin/env bash
# One-click sync on production server: pull latest `main` from GitHub & restart Litepolis API cleanly.
set -euo pipefail
APP_DIR="${1:-/opt/litesight}"
cd "$APP_DIR"
git fetch origin main
git reset --hard origin/main
systemctl restart litesight-api.service
sleep 2
systemctl is-active --quiet litesight-api.service
echo "[OK] Litepolis synced to $(git rev-parse --short HEAD) and service is active."
