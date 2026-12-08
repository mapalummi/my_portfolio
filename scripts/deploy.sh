#!/usr/bin/env bash
# Builds the app and mirrors it to All-Inkl via FTPS.
# Usage:
#   npm run deploy           backup current server state, build, upload
#   npm run deploy:dry       show changes without touching the server
#   npm run deploy:rollback  re-upload the latest backup from .deploy-backups/
set -euo pipefail
cd "$(dirname "$0")/.."

readonly ENV_FILE=".env.deploy"
readonly BUILD_DIR="dist/my_portfolio/browser"
readonly CONFIG_FILE="src/app/config.php"
readonly BACKUP_ROOT=".deploy-backups"

fail() { echo "❌ $1" >&2; exit 1; }

MODE="deploy"
case "${1:-}" in
  --dry-run) MODE="dry" ;;
  --rollback) MODE="rollback" ;;
  "") ;;
  *) fail "Unknown option: $1" ;;
esac

[[ -f "$ENV_FILE" ]] || fail "$ENV_FILE missing – copy .env.deploy.example and fill it in."
grep -q '^FTP_PASS=' "$ENV_FILE" \
  && fail "$ENV_FILE contains a plaintext password. Delete the FTP_PASS line; the password lives in the Keychain."
# Only the env file may opt in, never a variable left over in the shell
unset FTP_USER_RESTRICTED_TO_SITE
set -a; source "$ENV_FILE"; set +a
: "${FTP_HOST:?FTP_HOST not set}" "${FTP_USER:?FTP_USER not set}"

# Same Keychain entry scheme as the global `deploy` script; asks once on first use
load_password() {
  local service="ftp-deploy:$FTP_HOST"
  if ! security find-generic-password -s "$service" -a "$FTP_USER" >/dev/null 2>&1; then
    echo "🔑 Enter the FTP password for $FTP_USER (stored in the Keychain):" >&2
    security add-generic-password -s "$service" -a "$FTP_USER" -w || fail "Could not store the password."
  fi
  security find-generic-password -s "$service" -a "$FTP_USER" -w || fail "No access to the Keychain."
}
FTP_PASS="$(load_password)"

# Guard against mirroring with --delete into the account root.
# "/" is only allowed for an FTP user restricted to the website folder (explicit opt-in).
[[ -n "${FTP_REMOTE_DIR:-}" ]] || fail "FTP_REMOTE_DIR not set."
# Anything made only of "/" and "." (e.g. //, /., /./) is the root as well
if [[ -z "${FTP_REMOTE_DIR//[\/.]/}" && "${FTP_USER_RESTRICTED_TO_SITE:-}" != "true" ]]; then
  fail "FTP_REMOTE_DIR=/ needs FTP_USER_RESTRICTED_TO_SITE=true (only for an FTP user limited to the website folder)."
fi

# Files the server keeps no matter what we upload
readonly EXCLUDES='--exclude-glob .htaccess --exclude-glob rate-limit-data/ --exclude-glob config.php'

if [[ "$MODE" == "rollback" ]]; then
  SOURCE_DIR="$(ls -d "$BACKUP_ROOT"/*/ 2>/dev/null | sort | tail -1)"
  [[ -n "$SOURCE_DIR" ]] || fail "No backup found in $BACKUP_ROOT/."
  echo "⏪ Rolling back to $SOURCE_DIR"
  PRE_STEP=""
  POST_STEP=""
  MIRROR_FLAGS=""
else
  [[ -f "$CONFIG_FILE" ]] || fail "$CONFIG_FILE missing – copy src/app/config.example.php and fill it in."
  echo "🔨 Building…"
  npx ng build
  SOURCE_DIR="$BUILD_DIR"

  if [[ "$MODE" == "dry" ]]; then
    PRE_STEP=""
    POST_STEP="echo '(dry run) would upload config.php'"
    MIRROR_FLAGS="--dry-run"
  else
    BACKUP_DIR="$BACKUP_ROOT/$(date +%Y-%m-%d_%H-%M-%S)"
    mkdir -p "$BACKUP_DIR"
    echo "💾 Backing up server state to $BACKUP_DIR"
    PRE_STEP="mirror --no-perms --exclude-glob rate-limit-data/ \"$FTP_REMOTE_DIR\" \"$BACKUP_DIR\""
    POST_STEP="put -O \"$FTP_REMOTE_DIR\" \"$CONFIG_FILE\""
    MIRROR_FLAGS=""
  fi
fi

echo "🚀 Syncing $SOURCE_DIR → $FTP_HOST:$FTP_REMOTE_DIR ${MIRROR_FLAGS:+(dry run)}"
# Password via env var so it never shows up in the process list
export LFTP_PASSWORD="$FTP_PASS"
lftp --env-password -u "$FTP_USER" "$FTP_HOST" <<LFTP
set cmd:fail-exit true
set ftp:ssl-force true
set ftp:ssl-protect-data true
set ssl:verify-certificate true
set net:max-retries 2
$PRE_STEP
# --no-perms: local files may be 700 on macOS, which would make them unreadable for the web server
mirror --reverse --delete --no-perms --verbose --parallel=4 $MIRROR_FLAGS $EXCLUDES \
  "$SOURCE_DIR" "$FTP_REMOTE_DIR"
$POST_STEP
LFTP

echo "✅ Done${MIRROR_FLAGS:+ (nothing changed on the server)}"
