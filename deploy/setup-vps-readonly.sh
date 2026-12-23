#!/usr/bin/env bash
# Turnkey Read-Only Ubuntu 24.04 VPS Setup for Litesight (1TB NVMe SSD recommended)
# Security: Litecoin Core runs unpruned with disablewallet=1 and loopback-only RPC.
set -euo pipefail

APP_USER="litesight"
DATA_ROOT="/var/lib/litesight"
LTC_DIR="${DATA_ROOT}/litecoin"
IDX_DIR="${DATA_ROOT}/index"
APP_DIR="/opt/litesight"

if [[ "$(id -u)" -ne 0 ]]; then
  echo "Run as root: sudo bash $0" >&2
  exit 1
fi

apt-get update -qq
apt-get install -y --no-install-recommends python3 gpg curl ca-certificates caddy

if ! id -u "${APP_USER}" >/dev/null 2>&1; then
  useradd --system --home-dir "${DATA_ROOT}" --create-home --shell /usr/sbin/nologin "${APP_USER}"
fi
mkdir -p "${LTC_DIR}" "${IDX_DIR}" "${APP_DIR}"
chown -R "${APP_USER}:${APP_USER}" "${DATA_ROOT}"
chmod 700 "${LTC_DIR}" "${IDX_DIR}"

cat > "${LTC_DIR}/litecoin.conf" <<'EOF'
chain=main
server=1
daemon=0
disablewallet=1
prune=0
txindex=1
rpcbind=127.0.0.1
rpcallowip=127.0.0.1
rpcport=9332
dbcache=4096
maxconnections=40
EOF
chown "${APP_USER}:${APP_USER}" "${LTC_DIR}/litecoin.conf"
chmod 600 "${LTC_DIR}/litecoin.conf"

cat > /etc/systemd/system/litecoind.service <<EOF
[Unit]
Description=Litecoin Core Unpruned Mainnet Node (Wallet Disabled)
After=network-online.target
Wants=network-online.target

[Service]
User=${APP_USER}
Group=${APP_USER}
ExecStart=/usr/local/bin/litecoind -datadir=${LTC_DIR} -conf=${LTC_DIR}/litecoin.conf
Restart=on-failure
RestartSec=15
TimeoutStopSec=300
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full
ProtectHome=true

[Install]
WantedBy=multi-user.target
EOF

cat > /etc/systemd/system/litesight-indexer.service <<EOF
[Unit]
Description=Litesight Full-Stack Mainnet & MWEB Indexer
After=litecoind.service
Requires=litecoind.service

[Service]
User=${APP_USER}
Group=${APP_USER}
WorkingDirectory=${APP_DIR}
Environment=PYTHONDONTWRITEBYTECODE=1
ExecStart=/usr/bin/python3 -B -m litesight.indexer \
  --db ${IDX_DIR}/mainnet.sqlite3 \
  --network main \
  --url http://127.0.0.1:9332 \
  --cookie ${LTC_DIR}/.cookie \
  --ordinal-start-height 2465000 \
  --batch 1024 \
  --follow
Restart=on-failure
RestartSec=10
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full
ProtectHome=true

[Install]
WantedBy=multi-user.target
EOF

cat > /etc/systemd/system/litesight-api.service <<EOF
[Unit]
Description=Litesight Read-Only Portal & REST API
After=litesight-indexer.service

[Service]
User=${APP_USER}
Group=${APP_USER}
WorkingDirectory=${APP_DIR}
Environment=PYTHONDONTWRITEBYTECODE=1
ExecStart=/usr/bin/python3 -B -m litesight.api \
  --db ${IDX_DIR}/mainnet.sqlite3 \
  --network main \
  --host 127.0.0.1 \
  --port 8780
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full
ProtectHome=true

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
echo "Litesight systemd units installed. Place GPG-verified litecoind in /usr/local/bin/, sync repository to ${APP_DIR}, then enable services."
