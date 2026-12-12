#!/usr/bin/env bash
# Database + uploads backup script for हिंदी समाचार.
# Usage: ./scripts/backup.sh [destination-dir]
# Schedule nightly via cron, e.g.:
#   0 2 * * * /path/to/hindinews/scripts/backup.sh /var/backups/hindinews
set -euo pipefail

DEST="${1:-./backups}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
mkdir -p "$DEST"

# Load DB credentials from .env
set -a
# shellcheck disable=SC1091
source "$(dirname "$0")/../.env"
set +a

echo "Backing up database '$DB_NAME'..."
mysqldump --no-tablespaces -h "${DB_HOST:-127.0.0.1}" -P "${DB_PORT:-3306}" -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" \
  | gzip > "$DEST/db_${TIMESTAMP}.sql.gz"

echo "Backing up uploaded media..."
tar -czf "$DEST/uploads_${TIMESTAMP}.tar.gz" -C "$(dirname "$0")/../public" uploads 2>/dev/null || true

# Keep only the last 14 backups of each type
ls -1t "$DEST"/db_*.sql.gz 2>/dev/null | tail -n +15 | xargs -r rm --
ls -1t "$DEST"/uploads_*.tar.gz 2>/dev/null | tail -n +15 | xargs -r rm --

echo "Backup complete: $DEST/db_${TIMESTAMP}.sql.gz"
