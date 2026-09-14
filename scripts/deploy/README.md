# scripts/deploy/ — Live-Deployment der Companion-Services

Dieses Verzeichnis enthält **alles, was der `projekt-deployer`-Agent ausführen
muss**, damit beim Live-Schalten zusätzlich zum statischen Frontend auch
**Strapi-CMS** und (optional) **cms-ai** mitlaufen.

Hintergrund: Das Frontend von `omerkara` wird über den normalen Static-Pfad
des Deployers ausgespielt (`rsync website/ → /var/www/omerkara/`). Strapi und
cms-ai sind **zusätzliche Node-Services** auf demselben Demo-Droplet. Da der
Deployer pro Projekt nur einen Service-Eintrag in `~/Kundenprojekte/.deploy.json`
kennt, werden die Companions hier per separatem Skript ergänzt.

## Marker für den Deployer

Im Projekt-Root liegt `deploy.config.json`. Der Deployer prüft diese Datei:
wenn sie existiert, MUSS er nach dem normalen Static-Deploy zusätzlich
`bash /var/www/omerkara/scripts/deploy/companions.sh` auf dem Server
ausführen.

## Dateien

| Datei | Zweck |
|---|---|
| `companions.sh` | **Hauptskript.** Synct cms/ + cms-ai/, baut, schreibt systemd-Units, schreibt Caddy-Vhost, ruft post-deploy.sh. Idempotent. |
| `post-deploy.sh` | Baut `dist/` aus Live-Strapi und spiegelt es ins öffentliche Webroot. Wird von `companions.sh` aufgerufen — kann aber auch als Webhook-Ziel (Strapi „On Publish") direkt laufen. |
| `strapi.service.tmpl` | Referenz-Vorlage der systemd-Unit für Strapi (companions.sh erzeugt sie dynamisch). |
| `cms-ai.service.tmpl` | Referenz-Vorlage der systemd-Unit für cms-ai. |
| `caddy-cms.conf.tmpl` | Referenz-Vorlage des Caddy-Vhosts für `cms.<host>`. |
| `karaoglan-cms.env.example` | Vorlage für `/etc/karaoglan-cms.env`. Wird vom Inhaber **einmalig** auf dem Server angelegt. |
| `karaoglan-cms-ai.env.example` | Vorlage für `/etc/karaoglan-cms-ai.env` (Phase 2). |

## Reihenfolge beim allerersten Deploy

1. **Inhaber:** DNS-A-Record `cms.omer.ventureyoungs.de` → Droplet-IP (`167.172.166.5`) anlegen.
2. **Inhaber:** (Optional, empfohlen) Postgres auf dem Droplet installieren und Datenbank `karaoglan_cms` mit User `karaoglan` anlegen:
   ```bash
   apt-get install -y postgresql
   sudo -u postgres createuser -P karaoglan         # Passwort merken
   sudo -u postgres createdb -O karaoglan karaoglan_cms
   ```
3. **Inhaber:** Datei `/etc/karaoglan-cms.env` auf dem Server anlegen (siehe `karaoglan-cms.env.example`).
4. **Deployer:** läuft normal — static deploy (Frontend nach `/var/www/omerkara/`).
5. **Deployer:** führt zusätzlich `bash /var/www/omerkara/scripts/deploy/companions.sh` aus.
6. **Inhaber:** öffnet `https://cms.omer.ventureyoungs.de/admin/`, legt Super-Admin an, generiert die API-Tokens (siehe `cms/README.md` §„Rollen und Tokens").
7. **Inhaber:** (optional, einmalig) Seed über Live-CMS laufen lassen:
   ```bash
   ssh root@<DROPLET-IP>
   cd /var/www/omerkara-cms
   STRAPI_SEED_TOKEN=<seed-token> npm run seed
   ```
8. **Deployer:** beim nächsten Lauf greift `post-deploy.sh` automatisch und
   spiegelt jede Inhaltsänderung des Kunden ins Webroot.

## Folge-Deploys

`companions.sh` ist idempotent — kein gesonderter Eingriff nötig. Bei
Inhaltsänderungen im Strapi-Admin reicht es, `post-deploy.sh` neu zu starten
(per Strapi-Webhook oder von Hand) — das Webroot wird dann frisch erzeugt.

## Was `companions.sh` NICHT macht

- **Erstellt keine Postgres-Datenbank** — der Inhaber legt sie einmalig an.
- **Holt kein TLS-Zertifikat manuell** — Caddy macht das automatisch beim
  ersten Request auf `cms.<host>`, sofern der DNS-Record gesetzt ist.
- **Legt keine Strapi-Tokens an** — die werden im Strapi-Admin generiert.
- **Startet kein `cms-ai`**, solange `ENABLE_CMS_AI=1` nicht gesetzt ist
  (das ist Phase 2 — siehe `05-Headless-CMS-Plan.md` §14.4).
