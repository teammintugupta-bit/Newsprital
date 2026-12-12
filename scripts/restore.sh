#!/usr/bin/env bash
# Restore a database backup produced by backup.sh
# Usage: ./scripts/restore.sh ./backups/db_20261212_020000.sql.gz
set -euo pipefail

BACKUP_FILE="${1:?Usage: restore.sh <path-to-db_*.sql.gz>}"

set -a
# shellcheck disable=SC1091
source "$(dirname "$0")/../.env"
set +a

echo "This will OVERWRITE the '$DB_NAME' database. Press Ctrl+C to cancel, Enter to continue."
read -r

gunzip -c "$BACKUP_FILE" | mysql -h "${DB_HOST:-127.0.0.1}" -P "${DB_PORT:-3306}" -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME"

echo "Restore complete."
