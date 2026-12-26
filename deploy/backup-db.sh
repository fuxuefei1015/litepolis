#!/usr/bin/env bash
# Daily WAL-safe online SQLite backup for Litepolis state & index databases (14-day retention).
set -euo pipefail
BACKUP_DIR="/var/backups/litepolis"
DATA_DIR="${1:-/var/lib/litesight}"
STAMP="$(date -u +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR"

python3 - "$DATA_DIR" "$BACKUP_DIR" "$STAMP" <<'PY'
import glob, os, sqlite3, sys
data_dir, backup_dir, stamp = sys.argv[1], sys.argv[2], sys.argv[3]
for db in sorted(glob.glob(os.path.join(data_dir, "*.sqlite3"))):
    base = os.path.basename(db)
    dst = os.path.join(backup_dir, f"{base}.{stamp}.bak")
    src_conn = sqlite3.connect(db)
    dst_conn = sqlite3.connect(dst)
    try:
        src_conn.backup(dst_conn)
    finally:
        dst_conn.close()
        src_conn.close()
    print(f"[OK] backed up {base} -> {dst}")
PY

find "$BACKUP_DIR" -name '*.bak' -type f -mtime +14 -delete
