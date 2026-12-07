#!/usr/bin/env bash
# Builds the app and mirrors it to All-Inkl via FTPS.
# Usage: npm run deploy | npm run deploy:dry (shows changes without touching the server)
set -euo pipefail
cd "$(dirname "$0")/.."

readonly ENV_FILE=".env.deploy"
readonly BUILD_DIR="dist/my_portfolio/browser"
readonly CONFIG_FILE="src/app/config.php"

fail() { echo "❌ $1" >&2; exit 1; }

[[ -f "$ENV_FILE" ]] || fail "$ENV_FILE missing – copy .env.deploy.example and fill it in."
[[ -f "$CONFIG_FILE" ]] || fail "$CONFIG_FILE missing – copy src/app/config.example.php and fill it in."

set -a; source "$ENV_FILE"; set +a
: "${FTP_HOST:?FTP_HOST not set}" "${FTP_USER:?FTP_USER not set}" "${FTP_PASS:?FTP_PASS not set}"

# Guard against mirroring with --delete into the account root
if [[ -z "${FTP_REMOTE_DIR:-}" || "$FTP_REMOTE_DIR" == "/" ]]; then
  fail "FTP_REMOTE_DIR must point to the website folder, not the account root."
fi

DRY_RUN=""
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN="--dry-run"

echo "🔨 Building…"
npx ng build

UPLOAD_CONFIG="put -O \"$FTP_REMOTE_DIR\" \"$CONFIG_FILE\""
[[ -n "$DRY_RUN" ]] && UPLOAD_CONFIG="echo '(dry run) would upload config.php'"

echo "🚀 Syncing to $FTP_HOST:$FTP_REMOTE_DIR ${DRY_RUN:+(dry run)}"
# Password via env var so it never shows up in the process list
export LFTP_PASSWORD="$FTP_PASS"
lftp --env-password -u "$FTP_USER" "$FTP_HOST" <<LFTP
set ftp:ssl-force true
set ftp:ssl-protect-data true
set ssl:verify-certificate true
set net:max-retries 2
mirror --reverse --delete --verbose --parallel=4 $DRY_RUN \
  --exclude-glob .htaccess \
  --exclude-glob rate-limit-data/ \
  --exclude-glob config.php \
  "$BUILD_DIR" "$FTP_REMOTE_DIR"
$UPLOAD_CONFIG
LFTP

echo "✅ Done${DRY_RUN:+ (nothing changed on the server)}"
