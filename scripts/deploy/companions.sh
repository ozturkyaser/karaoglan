#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# scripts/deploy/companions.sh
#
# Wird vom projekt-deployer NACH dem statischen Frontend-Deploy aufgerufen.
# Bringt die Companion-Services dieses Projekts live:
#   - Strapi v5  (Headless-CMS)   → systemd-Dienst `demo-omerkara-cms`
#                                  → Caddy-Vhost cms.<host>
#   - cms-ai      (KI-Endpoint)    → systemd-Dienst `demo-omerkara-cms-ai`
#                                  → nur lokal-bound (kein Vhost), Phase 2
#
# Außerdem:
#   - Pflegt das Webroot frisch aus der Live-Strapi via build-from-strapi.mjs
#     ("post-deploy"-Schritt): das statische Frontend bekommt jede neue
#     Inhaltsänderung beim Deploy automatisch mit.
#
# Voraussetzungen (Inhaber legt sie EINMALIG an, siehe 05-Headless-CMS-Plan.md §14.2):
#   - /etc/karaoglan-cms.env     → Strapi-Secrets + DATABASE_URL
#   - /etc/karaoglan-cms-ai.env  → ANTHROPIC_API_KEY + STRAPI_EDITOR_BOT_TOKEN +
#                                   CMS_AI_SHARED_SECRET
#   - DNS-A-Record cms.<host>    → Droplet-IP
#
# Idempotent: kann beliebig oft aufgerufen werden.
# -----------------------------------------------------------------------------

set -euo pipefail

# ---- Konfiguration -----------------------------------------------------------

PROJECT_SLUG="${PROJECT_SLUG:-omerkara}"                       # /var/www/<slug>/
CMS_SLUG="${CMS_SLUG:-omerkara-cms}"                            # /var/www/<cms_slug>/
CMS_AI_SLUG="${CMS_AI_SLUG:-omerkara-cms-ai}"                   # /var/www/<cms_ai_slug>/
MCP_SLUG="${MCP_SLUG:-omerkara-cms-ai-mcp}"                     # /var/www/<mcp_slug>/

STRAPI_PORT="${STRAPI_PORT:-9015}"
CMS_AI_PORT="${CMS_AI_PORT:-9016}"
REBUILD_PORT="${REBUILD_PORT:-9020}"   # 9017-9019 auf dem Demo-Server bereits belegt
MCP_PORT="${MCP_PORT:-9031}"           # MCP-Server (nur 127.0.0.1, via Caddy /mcp-Pfad exponiert)

# CMS-Host wird per Convention vor das Frontend-Host gestellt.
# Default = cms.omer.ventureyoungs.de (Frontend ist omer.ventureyoungs.de).
FRONTEND_HOST="${FRONTEND_HOST:-omer.ventureyoungs.de}"
CMS_HOST="${CMS_HOST:-cms.${FRONTEND_HOST}}"

# Pfade auf dem Server
WEBROOT="/var/www/${PROJECT_SLUG}"
CMS_DIR="/var/www/${CMS_SLUG}"
CMS_AI_DIR="/var/www/${CMS_AI_SLUG}"
MCP_DIR="/var/www/${MCP_SLUG}"

CMS_ENV_FILE="/etc/karaoglan-cms.env"
CMS_AI_ENV_FILE="/etc/karaoglan-cms-ai.env"

# Verhalten (per ENV überschreibbar)
ENABLE_CMS_AI="${ENABLE_CMS_AI:-0}"                              # default 0 = Phase 2 noch nicht starten
ENABLE_CMS_AI_MCP="${ENABLE_CMS_AI_MCP:-0}"                     # default 0 = MCP-Server nicht starten (opt-in)
ENABLE_REBUILD_LISTENER="${ENABLE_REBUILD_LISTENER:-1}"         # default 1 = Auto-Rebuild bei Strapi-Publish
SKIP_POSTDEPLOY_BUILD="${SKIP_POSTDEPLOY_BUILD:-0}"              # default 0 = nach Strapi-Start Frontend rebuilden

log() { echo "[companions] $*"; }
section() { echo; echo "=== $* ==="; }

# ---- Vorab-Prüfungen ---------------------------------------------------------

section "Prüfungen"
if [[ "$(id -u)" != "0" ]]; then
  log "WARN: läuft nicht als root — systemd / nginx-Operationen werden fehlschlagen."
fi

command -v node >/dev/null || { log "FEHLER: node nicht installiert (>=20 erwartet)"; exit 1; }
command -v npm >/dev/null  || { log "FEHLER: npm nicht installiert"; exit 1; }
command -v caddy >/dev/null || log "WARN: caddy nicht gefunden — wird in Provisionierung erwartet."
command -v rsync >/dev/null || { log "FEHLER: rsync nicht installiert"; exit 1; }

if [[ ! -f "$CMS_ENV_FILE" ]]; then
  log "FEHLER: $CMS_ENV_FILE fehlt."
  log "       Inhaber muss diese Datei vorab anlegen (siehe 05-Headless-CMS-Plan.md §14.2)."
  log "       Mindestens: APP_KEYS, API_TOKEN_SALT, ADMIN_JWT_SECRET, TRANSFER_TOKEN_SALT,"
  log "                  JWT_SECRET, ENCRYPTION_KEY, DATABASE_CLIENT, DATABASE_URL."
  exit 2
fi

# ---- Source-Verzeichnis = Projekt-Root --------------------------------------
# Annahme: dieses Skript liegt unter /var/www/omerkara/scripts/deploy/companions.sh,
# also ist der Projekt-Root zwei Ebenen darüber (= WEBROOT) ODER irgendwo anders,
# wenn der Inhaber das Skript per scp aus dem lokalen Repo direkt ausführt.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
log "Skript-Verzeichnis: $SCRIPT_DIR"
log "Projekt-Quelle:     $PROJECT_ROOT"
log "Webroot (Ziel):     $WEBROOT"

if [[ ! -d "$PROJECT_ROOT/cms" ]]; then
  log "FEHLER: $PROJECT_ROOT/cms existiert nicht — falscher Skript-Pfad?"
  exit 3
fi

# ---- 1. Strapi-Sourcen synchronisieren ---------------------------------------

section "Strapi-Sourcen nach $CMS_DIR synchronisieren"
mkdir -p "$CMS_DIR"
rsync -a --delete \
  --exclude node_modules \
  --exclude .tmp \
  --exclude build \
  --exclude .cache \
  --exclude .env \
  --exclude '.env.*' \
  --exclude .strapi \
  --exclude 'public/uploads' \
  --exclude '.private-uploads' \
  "$PROJECT_ROOT/cms/" "$CMS_DIR/"

# .env nur installieren, wenn noch nicht vorhanden — Inhaber pflegt sie über
# das System-File /etc/karaoglan-cms.env, das beim systemd-Start gelesen wird.
# In Strapi-Repo selbst legen wir lediglich einen Symlink, damit der Strapi-CLI
# beim Build die Variablen findet.
ln -sf "$CMS_ENV_FILE" "$CMS_DIR/.env"

log "Strapi-Code synchronisiert."

# ---- 2. Strapi: Dependencies + Build -----------------------------------------

section "Strapi: npm ci + build"
cd "$CMS_DIR"
# Strapi v5 hat schwere native deps (better-sqlite3, sharp); npm ci ist erlaubt
# auch wenn package-lock.json mit rsynct wurde.
if [[ -f package-lock.json ]]; then
  npm ci --omit=dev --no-audit --no-fund || npm ci --no-audit --no-fund
else
  npm install --no-audit --no-fund
fi
# Memory-Limits für den Build: das Droplet hat nur 2 GB RAM (+ 5 GB Swap), und
# der Strapi-Admin-Build (vite + webpack-Kombi) hat hier zweimal OOM verursacht.
# 3 GB Heap-Limit gibt v8 genug Luft, ohne das System zu sprengen — das ist die
# Empfehlung aus der Deployer-Log-Auffälligkeit vom 27.05.2026.
export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=3072}"
export GENERATE_SOURCEMAP="${GENERATE_SOURCEMAP:-false}"
NODE_ENV=production npm run build
log "Strapi-Build fertig (NODE_OPTIONS=${NODE_OPTIONS})."

# ---- 3. systemd-Unit für Strapi ----------------------------------------------

section "systemd: demo-${CMS_SLUG}.service"
cat > "/etc/systemd/system/demo-${CMS_SLUG}.service" <<UNIT
[Unit]
Description=Strapi CMS (Karaoglan) — demo-${CMS_SLUG}
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=${CMS_DIR}
EnvironmentFile=${CMS_ENV_FILE}
Environment=NODE_ENV=production
Environment=HOST=127.0.0.1
Environment=PORT=${STRAPI_PORT}
# Speicher-Obergrenze für den laufenden Strapi-Prozess (Droplet 2GB + 5GB Swap).
# Verhindert OOM-Kills bei Admin-Operationen / großen Media-Library-Listings.
Environment=NODE_OPTIONS=--max-old-space-size=3072
ExecStart=/usr/bin/npm run start
Restart=always
RestartSec=5
# Keine Schreibrechte außerhalb von WorkingDirectory + /tmp
ProtectSystem=full
ProtectHome=true
NoNewPrivileges=true
# Strapi-Working-Dir muss beschreibbar bleiben (Cache, Logs, hochgeladene Medien,
# Build-Artefakte etc.). Die System-env-Datei in /etc bleibt bewusst read-only —
# das Bootstrap-Skript fängt das jetzt mit try/catch ab (siehe cms/src/index.js).
ReadWritePaths=${CMS_DIR}
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
UNIT

systemctl daemon-reload
systemctl enable --now "demo-${CMS_SLUG}.service"
log "Strapi-Service aktiv. Status:"
systemctl is-active "demo-${CMS_SLUG}.service" || true

# ---- 4. Caddy-Vhost für cms.<host> -------------------------------------------

section "Caddy-Vhost für ${CMS_HOST}"
cat > "/etc/caddy/sites/${CMS_SLUG}.caddy" <<CADDY
# Strapi-Admin + REST/GraphQL-API für Rechtsanwaltskanzlei Karaoglan
# Subdomain ${CMS_HOST} → reverse_proxy auf 127.0.0.1:${STRAPI_PORT}
# Pfad /mcp* → externer MCP-Server (127.0.0.1:${MCP_PORT}), damit ein
# MCP-fähiges Modell (Claude/OpenAI) den KI-Autor steuern kann.
${CMS_HOST} {
  encode gzip
  @mcp path /mcp /mcp/*
  handle @mcp {
    reverse_proxy 127.0.0.1:${MCP_PORT} {
      header_up X-Forwarded-Proto {scheme}
      header_up X-Forwarded-Host  {host}
    }
  }
  handle {
    reverse_proxy 127.0.0.1:${STRAPI_PORT} {
      header_up X-Forwarded-Proto {scheme}
      header_up X-Forwarded-Host  {host}
      # WebSocket-Upgrade für Strapi-Admin Live-Reload
      header_up Connection {>Connection}
      header_up Upgrade {>Upgrade}
    }
  }
  log {
    output file /var/log/caddy/${CMS_SLUG}.log
    format console
  }
}
CADDY

mkdir -p /var/log/caddy
systemctl reload caddy || true
log "Caddy-Vhost installiert. HTTPS-Zertifikat wird automatisch geholt (kann 30-90s dauern)."

# ---- 5. cms-ai (optional / Phase 2) ------------------------------------------

if [[ "$ENABLE_CMS_AI" == "1" ]]; then
  section "cms-ai (Phase 2 — KI-Editor-Service)"
  if [[ ! -f "$CMS_AI_ENV_FILE" ]]; then
    log "WARN: $CMS_AI_ENV_FILE fehlt — überspringe cms-ai."
  else
    mkdir -p "$CMS_AI_DIR"
    rsync -a --delete \
      --exclude node_modules \
      --exclude .env \
      --exclude '.env.*' \
      "$PROJECT_ROOT/cms-ai/" "$CMS_AI_DIR/"
    ln -sf "$CMS_AI_ENV_FILE" "$CMS_AI_DIR/.env"

    cd "$CMS_AI_DIR"
    npm install --omit=dev --no-audit --no-fund

    cat > "/etc/systemd/system/demo-${CMS_AI_SLUG}.service" <<UNIT
[Unit]
Description=cms-ai (Anthropic-Proxy für Strapi) — demo-${CMS_AI_SLUG}
After=network-online.target demo-${CMS_SLUG}.service
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=${CMS_AI_DIR}
EnvironmentFile=${CMS_AI_ENV_FILE}
Environment=NODE_ENV=production
Environment=HOST=127.0.0.1
Environment=PORT=${CMS_AI_PORT}
ExecStart=/usr/bin/npm run start
Restart=always
RestartSec=5
ProtectSystem=full
ProtectHome=true
NoNewPrivileges=true
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
UNIT

    systemctl daemon-reload
    systemctl enable --now "demo-${CMS_AI_SLUG}.service"
    log "cms-ai-Service aktiv (nur 127.0.0.1:${CMS_AI_PORT})."
  fi
else
  log "cms-ai bleibt für diesen Lauf aus (ENABLE_CMS_AI=0). Phase 2 — siehe Plan §14.4."
fi

# ---- 5b. rebuild-listener: Auto-Rebuild bei Strapi-Publish -------------------
# Lauscht NUR auf 127.0.0.1:${REBUILD_PORT}. Strapi ruft ihn per Webhook
# (entry.publish/unpublish/update) -> löst post-deploy.sh aus. So schlägt jede
# Inhaltsänderung im Strapi-Admin automatisch auf das statische Frontend durch.
# Secret kommt aus REBUILD_SECRET (in $CMS_ENV_FILE oder Umgebung).

if [[ "$ENABLE_REBUILD_LISTENER" == "1" ]]; then
  section "rebuild-listener (Auto-Rebuild bei Publish, nur 127.0.0.1:${REBUILD_PORT})"

  # Secret bestimmen: ENV > $CMS_ENV_FILE > neu generieren und in $CMS_ENV_FILE ablegen.
  REBUILD_SECRET="${REBUILD_SECRET:-}"
  if [[ -z "$REBUILD_SECRET" ]] && grep -q '^REBUILD_SECRET=' "$CMS_ENV_FILE" 2>/dev/null; then
    REBUILD_SECRET="$(grep '^REBUILD_SECRET=' "$CMS_ENV_FILE" | head -1 | cut -d= -f2-)"
  fi
  if [[ -z "$REBUILD_SECRET" ]]; then
    REBUILD_SECRET="$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"
    echo "REBUILD_SECRET=${REBUILD_SECRET}" >> "$CMS_ENV_FILE"
    log "Neues REBUILD_SECRET erzeugt und in $CMS_ENV_FILE abgelegt."
    log "  -> Im Strapi-Admin als Webhook-Header  x-rebuild-secret  eintragen (siehe Plan §14.6)."
  fi

  cat > "/etc/systemd/system/demo-${PROJECT_SLUG}-rebuild.service" <<UNIT
[Unit]
Description=omerkara rebuild-listener (Auto-Rebuild bei Strapi-Publish) — demo-${PROJECT_SLUG}-rebuild
After=network-online.target demo-${CMS_SLUG}.service
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=${PROJECT_ROOT}
Environment=NODE_ENV=production
Environment=HOST=127.0.0.1
Environment=PORT=${REBUILD_PORT}
Environment=PROJECT_ROOT=${PROJECT_ROOT}
Environment=WEBROOT=${WEBROOT}
Environment=STRAPI_URL=http://127.0.0.1:${STRAPI_PORT}
Environment=POST_DEPLOY=${SCRIPT_DIR}/post-deploy.sh
EnvironmentFile=${CMS_ENV_FILE}
ExecStart=/usr/bin/node ${SCRIPT_DIR}/rebuild-listener.mjs
Restart=always
RestartSec=5
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
UNIT

  systemctl daemon-reload
  systemctl enable --now "demo-${PROJECT_SLUG}-rebuild.service"
  systemctl restart "demo-${PROJECT_SLUG}-rebuild.service"
  log "rebuild-listener aktiv (nur 127.0.0.1:${REBUILD_PORT})."
  log "Webhook-URL für Strapi:  http://127.0.0.1:${REBUILD_PORT}/rebuild   Header: x-rebuild-secret"
else
  log "rebuild-listener bleibt aus (ENABLE_REBUILD_LISTENER=0)."
fi

# ---- 5c. cms-ai-mcp: MCP-Server für den KI-Autor -----------------------------
# Exponiert die 12 KI-Autor-Werkzeuge als MCP-Tools. Lauscht NUR auf
# 127.0.0.1:${MCP_PORT}; von außen via Caddy-Pfad https://${CMS_HOST}/mcp
# erreichbar. Zwei Secrets (beide in $CMS_ENV_FILE, chmod 600):
#   - CMS_AI_MCP_SECRET  = MCP-Server ↔ Strapi (dieselbe Werkzeug-Schicht)
#   - MCP_CLIENT_TOKEN   = Modell-Client ↔ MCP-Server (Bearer)
# Beide werden bei Bedarf erzeugt und in $CMS_ENV_FILE abgelegt.

if [[ "$ENABLE_CMS_AI_MCP" == "1" ]]; then
  section "cms-ai-mcp (MCP-Server für KI-Autor, nur 127.0.0.1:${MCP_PORT})"

  STRAPI_NEEDS_RESTART=0

  # CMS_AI_MCP_SECRET: ENV > $CMS_ENV_FILE > neu erzeugen (Strapi liest es aus $CMS_ENV_FILE).
  CMS_AI_MCP_SECRET="${CMS_AI_MCP_SECRET:-}"
  if [[ -z "$CMS_AI_MCP_SECRET" ]] && grep -q '^CMS_AI_MCP_SECRET=' "$CMS_ENV_FILE" 2>/dev/null; then
    CMS_AI_MCP_SECRET="$(grep '^CMS_AI_MCP_SECRET=' "$CMS_ENV_FILE" | head -1 | cut -d= -f2-)"
  fi
  if [[ -z "$CMS_AI_MCP_SECRET" ]]; then
    CMS_AI_MCP_SECRET="$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"
    echo "CMS_AI_MCP_SECRET=${CMS_AI_MCP_SECRET}" >> "$CMS_ENV_FILE"
    STRAPI_NEEDS_RESTART=1
    log "Neues CMS_AI_MCP_SECRET erzeugt und in $CMS_ENV_FILE abgelegt (Strapi wird neu gestartet)."
  fi

  # MCP_CLIENT_TOKEN: ENV > $CMS_ENV_FILE > neu erzeugen (nur MCP-Server braucht es).
  MCP_CLIENT_TOKEN="${MCP_CLIENT_TOKEN:-}"
  if [[ -z "$MCP_CLIENT_TOKEN" ]] && grep -q '^MCP_CLIENT_TOKEN=' "$CMS_ENV_FILE" 2>/dev/null; then
    MCP_CLIENT_TOKEN="$(grep '^MCP_CLIENT_TOKEN=' "$CMS_ENV_FILE" | head -1 | cut -d= -f2-)"
  fi
  if [[ -z "$MCP_CLIENT_TOKEN" ]]; then
    MCP_CLIENT_TOKEN="$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"
    echo "MCP_CLIENT_TOKEN=${MCP_CLIENT_TOKEN}" >> "$CMS_ENV_FILE"
    log "Neues MCP_CLIENT_TOKEN erzeugt und in $CMS_ENV_FILE abgelegt."
  fi

  # Strapi muss das neue CMS_AI_MCP_SECRET kennen → Neustart, falls gerade erzeugt.
  if [[ "$STRAPI_NEEDS_RESTART" == "1" ]]; then
    systemctl restart "demo-${CMS_SLUG}.service" || true
    log "Strapi neu gestartet, damit CMS_AI_MCP_SECRET geladen wird."
  fi

  # Sourcen spiegeln + Dependencies.
  mkdir -p "$MCP_DIR"
  rsync -a --delete \
    --exclude node_modules \
    --exclude .env \
    --exclude '.env.*' \
    "$PROJECT_ROOT/cms-ai-mcp/" "$MCP_DIR/"
  cd "$MCP_DIR"
  npm install --omit=dev --no-audit --no-fund

  cat > "/etc/systemd/system/demo-${MCP_SLUG}.service" <<UNIT
[Unit]
Description=cms-ai-mcp (MCP-Server für KI-Autor) — demo-${MCP_SLUG}
After=network-online.target demo-${CMS_SLUG}.service
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=${MCP_DIR}
EnvironmentFile=${CMS_ENV_FILE}
Environment=NODE_ENV=production
Environment=MCP_HOST=127.0.0.1
Environment=MCP_PORT=${MCP_PORT}
Environment=MCP_TRANSPORT=http
Environment=STRAPI_URL=http://127.0.0.1:${STRAPI_PORT}
ExecStart=/usr/bin/node src/server.mjs
Restart=always
RestartSec=5
ProtectSystem=full
ProtectHome=true
NoNewPrivileges=true
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
UNIT

  systemctl daemon-reload
  systemctl enable --now "demo-${MCP_SLUG}.service"
  systemctl restart "demo-${MCP_SLUG}.service"
  log "cms-ai-mcp aktiv (nur 127.0.0.1:${MCP_PORT})."
  log "Öffentliche MCP-URL:  https://${CMS_HOST}/mcp   (Header: Authorization: Bearer <MCP_CLIENT_TOKEN>)"
  log "Client-Token (MCP_CLIENT_TOKEN) steht in $CMS_ENV_FILE — dem Inhaber sicher übergeben."
else
  log "cms-ai-mcp bleibt aus (ENABLE_CMS_AI_MCP=0). Opt-in via ENABLE_CMS_AI_MCP=1."
fi

# ---- 6. Post-Deploy: dist/ frisch aus Live-Strapi bauen + spiegeln -----------

if [[ "$SKIP_POSTDEPLOY_BUILD" == "1" ]]; then
  log "Post-Deploy-Build übersprungen (SKIP_POSTDEPLOY_BUILD=1)."
else
  section "Post-Deploy: dist/ aus Live-Strapi bauen"
  if [[ -x "$SCRIPT_DIR/post-deploy.sh" ]]; then
    PROJECT_ROOT="$PROJECT_ROOT" \
    WEBROOT="$WEBROOT" \
    STRAPI_URL="http://127.0.0.1:${STRAPI_PORT}" \
      bash "$SCRIPT_DIR/post-deploy.sh"
  else
    log "post-deploy.sh nicht ausführbar — übersprungen."
  fi
fi

# ---- 7. Status-Bericht -------------------------------------------------------

section "Status"
echo "Frontend:    https://${FRONTEND_HOST}      (statisch, ${WEBROOT})"
echo "Strapi:      https://${CMS_HOST}            (reverse_proxy → 127.0.0.1:${STRAPI_PORT})"
echo "Strapi-Svc:  demo-${CMS_SLUG}.service       ($(systemctl is-active demo-${CMS_SLUG}.service 2>/dev/null || echo unknown))"
if [[ "$ENABLE_CMS_AI" == "1" ]]; then
  echo "cms-ai:      127.0.0.1:${CMS_AI_PORT} (intern, kein Vhost)"
  echo "cms-ai-Svc:  demo-${CMS_AI_SLUG}.service    ($(systemctl is-active demo-${CMS_AI_SLUG}.service 2>/dev/null || echo unknown))"
else
  echo "cms-ai:      DEAKTIVIERT (ENABLE_CMS_AI=0)"
fi
if [[ "$ENABLE_REBUILD_LISTENER" == "1" ]]; then
  echo "Rebuild:     127.0.0.1:${REBUILD_PORT}/rebuild (Auto-Rebuild bei Publish, Header x-rebuild-secret)"
  echo "Rebuild-Svc: demo-${PROJECT_SLUG}-rebuild.service ($(systemctl is-active demo-${PROJECT_SLUG}-rebuild.service 2>/dev/null || echo unknown))"
else
  echo "Rebuild:     DEAKTIVIERT (ENABLE_REBUILD_LISTENER=0)"
fi
echo
log "fertig."
