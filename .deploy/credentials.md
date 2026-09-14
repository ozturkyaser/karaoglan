# omerkara — Live-Zugänge

_Stand: 2026-06-03 · gepflegt vom projekt-deployer._

> Letzter Deploy 2026-06-03: Repo-Snapshot nach `/var/www/omerkara-src/` gespiegelt,
> `companions.sh` idempotent gelaufen (Strapi-Build ok, kein OOM). post-deploy.sh hat
> `dist/` frisch aus Live-Strapi gebaut: 28 Seiten, 1031 Felder aus Strapi (4 via
> Fallback) und nach `/var/www/omerkara/` gespiegelt. Alle drei Dienste active+enabled.
> cms-ai (Phase 2) lief bereits und wurde nicht angefasst (ENABLE_CMS_AI=0).
> Live-Checks: Frontend 200 (gültiges TLS), CMS /admin 200, /_health 204, API extern 200.

## Frontend (statisch)
- URL: https://omer.ventureyoungs.de
- Quelle: gebaut aus Strapi-Live-Instanz (`scripts/build-from-strapi.mjs`), gespiegelt nach `/var/www/omerkara/` auf dem Demo-Server.

## Strapi Admin (Headless CMS)
- Admin-Login: https://cms.omer.ventureyoungs.de/admin
- REST-API:    https://cms.omer.ventureyoungs.de/api
- Login:       `admin@omerkara.local`
- Passwort:    `AdminPass!2026`  _(Bootstrap-Default — bitte nach erstem Login ändern; Backlog 15.6)_

## cms-ai (KI-Editor-Service)
- Läuft als systemd-Dienst `demo-omerkara-cms-ai` auf 127.0.0.1:9016.
- NICHT öffentlich erreichbar — wird von Strapi-Plugin per Same-Host-HTTP konsumiert.

## rebuild-listener (Auto-Rebuild bei Publish)
- Läuft als systemd-Dienst `demo-omerkara-rebuild` auf 127.0.0.1:9020 (intern).
- Strapi-Webhook „Frontend Auto-Rebuild" (Tabelle `strapi_webhooks`) ruft bei jedem
  Publish `POST /rebuild` mit Header `x-rebuild-secret` → löst `post-deploy.sh` aus.
- Secret: `REBUILD_SECRET=` in `/etc/karaoglan-cms.env`.
- WICHTIG: Frontend ist STATISCH aus Strapi gebaut — ein Publish schlägt erst nach
  diesem Rebuild durch (~10–15 s). Notfall-Trigger: `post-deploy.sh` manuell.

## Server
- Droplet: `venture-demo-clean` (164.92.242.223)  _(Server 2026-07 auf neuen Droplet migriert; alte IP 167.172.166.5 ist tot — SSH-Config + diese Akte am 2026-07-01 angepasst.)_
- SSH:     `ssh venture-demo` (Key: `~/.ssh/venture_deploy`)
- Services: `demo-omerkara-cms`, `demo-omerkara-cms-ai`, `demo-omerkara-rebuild`
- Env-Files (root-only):
  - `/etc/karaoglan-cms.env`     → Strapi-Secrets + Postgres-URL
  - `/etc/karaoglan-cms-ai.env`  → Anthropic-Key + Shared-Secret
- Webroots:
  - `/var/www/omerkara/`        → öffentliches Frontend
  - `/var/www/omerkara-cms/`    → Strapi-Sourcen + Build
  - `/var/www/omerkara-cms-ai/` → KI-Service
  - `/var/www/omerkara-src/`    → Repo-Snapshot (rsync vom Mac)
