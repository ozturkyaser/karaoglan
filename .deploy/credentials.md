# omerkara — Live-Zugänge

_Stand: 2026-09-14 · gepflegt vom projekt-deployer._

> Letzter Deploy 2026-06-03: Repo-Snapshot nach `/var/www/omerkara-src/` gespiegelt,
> `companions.sh` idempotent gelaufen (Strapi-Build ok, kein OOM). post-deploy.sh hat
> `dist/` frisch aus Live-Strapi gebaut: 28 Seiten, 1031 Felder aus Strapi (4 via
> Fallback) und nach `/var/www/omerkara/` gespiegelt. Alle drei Dienste active+enabled.
> cms-ai (Phase 2) lief bereits und wurde nicht angefasst (ENABLE_CMS_AI=0).
> Live-Checks: Frontend 200 (gültiges TLS), CMS /admin 200, /_health 204, API extern 200.

> **Letzter Deploy 14.09.2026 (Textfassung 11):** Repo-Snapshot (`website/`, `scripts/`,
> `cms/` inkl. neuer Schema-Dateien, Projekt-Markdowns) nach `/var/www/omerkara-src/`
> gespiegelt — ohne `node_modules`, `.git`, `cms/public/uploads`, `cms/.private-uploads`.
> Vorab Uploads-Backup: `/root/backups/omerkara-uploads-20260914-153640` (83 Dateien,
> davon 15 KI-Bilder) — nach dem Deploy unverändert 83/15, kein Medienverlust.
> `companions.sh` (ENABLE_CMS_AI=0, ENABLE_CMS_AI_MCP=0, SKIP_POSTDEPLOY_BUILD=1) lief
> Exit 0; Strapi-Admin-Build 143 s mit `NODE_OPTIONS=--max-old-space-size=3072` — **kein
> OOM**, `/var/www/omerkara-cms/build/` = 324 Dateien / 30 MB (nicht leer). Danach
> explizites `systemctl restart demo-omerkara-cms` (Regel 2: neue Schema-Felder migrieren
> nur bei vollem Restart), `/_health` = 204 nach 24 s. Neue Felder verifiziert:
> `populate[blocks]` liefert **200** (kein 400) auf home-page, legal-impressum,
> legal-datenschutz, kanzlei-page, kontakt-page; SEO-`description` maxLength 200 → 320.
> `post-deploy.sh` danach separat: Build aus Live-Strapi = **30 Seiten · 1100 Felder aus
> Strapi · 30 Felder via Fallback**, nach `/var/www/omerkara/` gespiegelt.
> Live-Abnahme gegen https://omer.ventureyoungs.de (alle 31 ausgelieferten HTML-Dateien,
> mit Cache-Bust): 31× HTTP 200, **0× „Fachanwalt", 0× „Rechts- und Steuerkanzlei"**,
> „Anwalts- und Steuerkanzlei Karaoglan" auf jeder Seite. `check-f11.mjs` gegen die
> heruntergeladenen Live-Seiten: 0 Resttreffer, Logo-Subline + Footer-Berufsträgerzeile
> auf allen 30 deutschen Seiten. Impressum/Datenschutz live identisch zur lokalen
> Fassung 11 (kein alter Fassung-10-Text aus dem Strapi hochgekommen).
> CMS `/admin` 200, `/api` 200, `/_health` 204; alle vier Dienste active.
> Auffälligkeit: Droplet-RAM knapp (3,9 GB, im Peak ~250 MB frei, Swap 2,9/8 GB) —
> der Strapi-Build braucht weiterhin zwingend das 3-GB-Heap-Limit.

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
