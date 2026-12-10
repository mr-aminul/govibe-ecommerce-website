#!/usr/bin/env bash
# Deploy GoVibe storefront on the VPS (run on the server as root).
# App: /var/www/govibe  Service: govibe-web.service :3003
# Domain: govibe.com.bd (+ www) via scripts/caddy/govibe-web.caddy
set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/govibe}"
BRANCH="${BRANCH:-main}"
SERVICE_NAME="${SERVICE_NAME:-govibe-web.service}"

cd "$APP_DIR"
git fetch origin
git reset --hard "origin/${BRANCH}"

# Re-exec so the rest of this deploy uses the script that was just pulled
# (bash keeps running the old file contents otherwise).
if [[ "${GOVIBE_DEPLOY_REEXEC:-}" != "1" ]]; then
  export GOVIBE_DEPLOY_REEXEC=1
  exec bash "$APP_DIR/scripts/deploy-vps.sh"
fi

npm ci
# Drop stale Full Route / data cache so storefront never serves empty defaults
# baked from a previous failed API reachability window.
rm -rf "${APP_DIR}/.next/cache"
# Build may need more RAM than the running app; this only affects `npm run build`.
export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=2048}"
npm run build

# --- Caddy: storefront + /api/media → MinIO bypass ---
# Keeps the previous live snippet if the new one fails validation (e.g. an old
# govibe.com.bd block still lives in the main Caddyfile).
CADDY_SRC="$APP_DIR/scripts/caddy/govibe-web.caddy"
CADDY_DST="/etc/caddy/conf.d/govibe-web.caddy"
if [[ -f "$CADDY_SRC" ]] && ! cmp -s "$CADDY_SRC" "$CADDY_DST"; then
  CADDY_BACKUP=""
  if [[ -f "$CADDY_DST" ]]; then
    CADDY_BACKUP="$(mktemp)"
    cp "$CADDY_DST" "$CADDY_BACKUP"
  fi
  mkdir -p "$(dirname "$CADDY_DST")"
  cp "$CADDY_SRC" "$CADDY_DST"
  if caddy validate --config /etc/caddy/Caddyfile >/dev/null 2>&1; then
    systemctl reload caddy
  else
    echo "WARNING: Caddyfile validation failed with govibe-web.caddy; restored previous config." >&2
    echo "  Check: caddy validate --config /etc/caddy/Caddyfile (duplicate govibe.com.bd block?)" >&2
    if [[ -n "$CADDY_BACKUP" ]]; then
      cp "$CADDY_BACKUP" "$CADDY_DST"
    else
      rm -f "$CADDY_DST"
    fi
  fi
  if [[ -n "$CADDY_BACKUP" ]]; then
    rm -f "$CADDY_BACKUP"
  fi
fi

# --- Resource guardrails (memory cap + health watchdog + nightly restart) ---
DROPIN_DIR="/etc/systemd/system/${SERVICE_NAME}.d"
mkdir -p "$DROPIN_DIR"
cp "$APP_DIR/scripts/systemd/govibe-web-memory.conf" "$DROPIN_DIR/memory.conf"
systemctl daemon-reload

# Intelligent heal: if :3003 stops answering, restart (same as Viable).
WATCHDOG_SRC="$APP_DIR/scripts/govibe-web-watchdog.sh"
WATCHDOG_BIN="/usr/local/sbin/govibe-web-watchdog"
install -m 755 "$WATCHDOG_SRC" "$WATCHDOG_BIN"
WATCHDOG_CRON="/etc/cron.d/govibe-web-watchdog"
cat >"$WATCHDOG_CRON" <<EOF
# Restart GoVibe when local health check fails (hung Next / memory pressure).
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin
* * * * * root ${WATCHDOG_BIN}
EOF
chmod 644 "$WATCHDOG_CRON"

# Nightly restart at 03:25 local time — offset from Viable's 03:15.
CRON_FILE="/etc/cron.d/govibe-web-nightly"
cat >"$CRON_FILE" <<CRON
# Restart GoVibe overnight so memory creep does not accumulate.
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin
25 3 * * * root /bin/systemctl restart ${SERVICE_NAME}
CRON
chmod 644 "$CRON_FILE"

# Drop the old weekly `.next/cache` wipe — it forced cold pages every Sunday.
# Nightly restart above is enough for memory; keep the warm Next cache.
rm -f /etc/cron.d/govibe-web-cache-wipe

systemctl restart "$SERVICE_NAME"
systemctl --no-pager --full status "$SERVICE_NAME" | head -20

# next start needs a moment after systemd restart
# Port map on this VPS: Viable app :3000, Viable PostgREST :3001,
# GoVibe PostgREST :3002, GoVibe app :3003.
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:3003/}"
health=000
for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do
  health="$(curl -fsS -o /dev/null -w '%{http_code}' "$HEALTH_URL" || true)"
  if [[ "$health" == "200" ]]; then
    break
  fi
  sleep 2
done
echo "health=${health} url=${HEALTH_URL}"
if [[ "$health" != "200" ]]; then
  echo "Deploy finished but local health check did not return 200." >&2
  exit 1
fi

# Confirm media is served by Caddy→MinIO (not queued on Next).
media_health="$(curl -fsS -o /dev/null -w '%{http_code}' --max-time 8 \
  "http://127.0.0.1/api/media/govibe-product-images/" -H "Host: govibe.com.bd" || true)"
# Bucket root may 403/404; any response from Caddy/MinIO (not connection fail) is fine.
echo "media_probe_via_caddy=${media_health}"

echo "Deploy complete ($(git rev-parse --short HEAD))."
echo "Caddy media bypass + memory cap + health watchdog + nightly restart are active."
