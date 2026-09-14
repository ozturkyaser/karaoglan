#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# scripts/deploy/post-deploy.sh
#
# Läuft auf dem Server, NACHDEM Strapi up ist.
# Aufgabe:
#   1) Wartet kurz, bis Strapi HTTP antwortet (max 60s).
#   2) Führt im Projekt-Root den Build aus (scripts/build-from-strapi.mjs)
#      gegen die LIVE-Strapi-Instanz (STRAPI_URL=http://127.0.0.1:9015).
#   3) Spiegelt den frischen dist/ in das öffentliche Webroot (/var/www/<slug>/).
#
# Wird üblicherweise von companions.sh aufgerufen — kann aber auch standalone
# laufen (z.B. nach einem Strapi-Inhalts-Publish per Webhook). Siehe Plan §14.5.
#
# ENV (mit Defaults):
#   PROJECT_ROOT  Pfad zum Projekt-Quellverzeichnis (Standard: vom Aufrufer)
#   WEBROOT       Pfad zum öffentlichen Webroot     (z.B. /var/www/omerkara)
#   STRAPI_URL    Strapi-Endpoint                    (z.B. http://127.0.0.1:9015)
#   STRAPI_PUBLIC_READ_TOKEN  optional — wenn gesetzt, wird er an den Build durchgereicht
# -----------------------------------------------------------------------------

set -euo pipefail

PROJECT_ROOT="${PROJECT_ROOT:?PROJECT_ROOT muss gesetzt sein}"
WEBROOT="${WEBROOT:?WEBROOT muss gesetzt sein}"
STRAPI_URL="${STRAPI_URL:-http://127.0.0.1:9015}"
PUBLIC_READ_TOKEN="${STRAPI_PUBLIC_READ_TOKEN:-}"

log() { echo "[post-deploy] $*"; }

# ---- 1. Auf Strapi warten ----------------------------------------------------

log "Warte auf Strapi unter ${STRAPI_URL} ..."
ok=0
for i in $(seq 1 30); do
  if curl -fsS -o /dev/null --max-time 3 "${STRAPI_URL}/_health" \
      || curl -fsS -o /dev/null --max-time 3 "${STRAPI_URL}/admin/init" \
      || curl -fsS -o /dev/null --max-time 3 "${STRAPI_URL}/api"; then
    ok=1
    break
  fi
  sleep 2
done

if [[ "$ok" != "1" ]]; then
  log "WARN: Strapi antwortet nicht. Build wird trotzdem versucht — wenn er an"
  log "      404er scheitert, bleibt das bisherige Webroot unverändert."
fi

# ---- 2. Build im Projekt-Root ------------------------------------------------

log "Build: STRAPI_URL=${STRAPI_URL} node scripts/build-from-strapi.mjs"
cd "$PROJECT_ROOT"

# Node-Deps für den Build sicherstellen (cheerio ist devDependency im Root).
if [[ ! -d node_modules ]]; then
  log "Installiere Build-Deps (Root) ..."
  npm install --no-audit --no-fund
fi

env STRAPI_URL="$STRAPI_URL" STRAPI_PUBLIC_READ_TOKEN="$PUBLIC_READ_TOKEN" \
    node scripts/build-from-strapi.mjs

if [[ ! -d dist ]]; then
  log "FEHLER: dist/ wurde nicht erzeugt — Build fehlgeschlagen, Webroot bleibt unangetastet."
  exit 4
fi

# ---- 3. dist/ ins Webroot spiegeln -------------------------------------------

log "Spiegele dist/ nach ${WEBROOT}/ ..."
mkdir -p "$WEBROOT"
rsync -a --delete dist/ "$WEBROOT/"

log "fertig."
