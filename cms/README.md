# cms/ — Strapi v5 Backend für die Rechts- und Steuerkanzlei Karaoglan

Dieses Verzeichnis enthält das **Strapi-v5-Backend** als versioniertes
Schema-Gerüst. Die Inhalts-Modelle (Single-Types, Collection-Types,
Components) sind als JSON-Schemata abgelegt, sodass der Inhaber das CMS mit
`npm install` und `npm run develop` lokal hochziehen kann.

> **Status:** Schemata und Code-Gerüst vollständig vorhanden. Strapi selbst
> wurde in diesem Lauf **nicht** durch `create-strapi` initialisiert, weil
> der interaktive Setup-Schritt einen Super-Admin-Account anlegen würde, der
> dem Inhaber gehören muss. Stattdessen sind alle erforderlichen Strapi-Dateien
> manuell angelegt (Config, Schemata, Controller/Routes/Services-Stubs).

## Erste Inbetriebnahme

```bash
cd cms
cp .env.example .env

# .env mit OpenSSL-Secrets befüllen (alle 5 zufälligen Werte erzeugen)
openssl rand -base64 32  # → APP_KEYS (auch 2-3x für die Liste; siehe unten)
openssl rand -base64 32  # → API_TOKEN_SALT
openssl rand -base64 32  # → ADMIN_JWT_SECRET
openssl rand -base64 32  # → TRANSFER_TOKEN_SALT
openssl rand -base64 32  # → JWT_SECRET

npm install
npm run develop
```

Strapi öffnet beim ersten Start eine Browser-Seite unter
`http://localhost:1337/admin/`. **Dort den Super-Admin-Account anlegen.**

> Hinweis: in `.env` muss `APP_KEYS` eine kommagetrennte Liste von 2-4 Secrets sein,
> z.B. `APP_KEYS=keyA==,keyB==,keyC==,keyD==`. Strapi rotiert diese.

## Content-Types (Soll-Modell, vollständig versioniert)

### Single-Types (i18n DE Default, TR Sekundär — sofern nicht anders vermerkt)

| UID | Datei |
|---|---|
| `api::global-setting.global-setting` | `src/api/global-setting/content-types/global-setting/schema.json` |
| `api::legal-impressum.legal-impressum` | `src/api/legal-impressum/...` *(nicht-i18n)* |
| `api::legal-datenschutz.legal-datenschutz` | `src/api/legal-datenschutz/...` *(nicht-i18n)* |
| `api::home-page.home-page` | `src/api/home-page/...` |
| `api::kanzlei-page.kanzlei-page` | `src/api/kanzlei-page/...` |
| `api::kontakt-page.kontakt-page` | `src/api/kontakt-page/...` |
| `api::karriere-page.karriere-page` | `src/api/karriere-page/...` |
| `api::links-page.links-page` | `src/api/links-page/...` |
| `api::tr-landing-page.tr-landing-page` | `src/api/tr-landing-page/...` *(nur TR, nicht-i18n)* |

### Collection-Types

| UID | Datei |
|---|---|
| `api::service-area.service-area` | `src/api/service-area/...` |
| `api::service-detail.service-detail` | `src/api/service-detail/...` |
| `api::job-posting.job-posting` | `src/api/job-posting/...` |
| `api::external-link.external-link` | `src/api/external-link/...` *(nicht-i18n)* |
| `api::nav-item.nav-item` | `src/api/nav-item/...` |
| `api::ai-edit-log.ai-edit-log` | `src/api/ai-edit-log/...` *(nicht-i18n, kein Draft/Publish)* |

### Components

- `seo.seo-meta` (`src/components/seo/seo-meta.json`)
- `blocks.accordion-group` (`src/components/blocks/accordion-group.json`)
- `blocks.repeater-item` (`src/components/blocks/repeater-item.json`)

## Rollen und Tokens (im Strapi-Admin manuell einzurichten)

### Strapi-User-Rollen (Admin-UI Zugriff)

| Rolle | Zweck | Berechtigungen |
|---|---|---|
| **Super Admin** | Agentur / Entwickler | Default |
| **Editor** | Kunde Rechtsanwalt Karaoglan | Alle Content-Types **außer**: `legal-impressum`, Rollen/Token-Verwaltung, Plugin-Installation. |

### API-Token-Rollen (nicht User-Rollen, sondern Token-Permissions)

| Token-Name | Zweck | Berechtigungen |
|---|---|---|
| **public-read** | Frontend-Build (`scripts/build-from-strapi.mjs`) | Nur `find`/`findOne` (GET) auf alle Content-Types. **Kein** `create`/`update`/`delete`. |
| **editor-bot** | KI-Service (`cms-ai/`) | `find`/`findOne`/`update` auf: `home-page`, `kanzlei-page`, `kontakt-page`, `karriere-page`, `links-page`, `service-area`, `service-detail`, `job-posting`, `external-link`, `tr-landing-page`. **`create` auf** `ai-edit-log`. **Kein** `delete`, **kein** Zugriff auf `global-setting`/`legal-impressum`/`legal-datenschutz`. |
| **(Seed-Token, einmalig)** | Initial-Import via `scripts/seed.mjs` | Full Access. **Nach dem Seed löschen.** |

Tokens werden im Strapi-Admin unter *Settings → API Tokens* erzeugt und in die
jeweilige `.env` der zugreifenden Komponente eingetragen:

- `cms/.env`: APP_KEYS / Strapi-Secrets — keine API-Tokens hier
- `cms-ai/.env`: `STRAPI_EDITOR_BOT_TOKEN`
- Build-Tool (Shell): `STRAPI_PUBLIC_READ_TOKEN`

## Sicherheits-Leitplanken für die KI (Plan §4.3)

Der KI-Service (`cms-ai/`) prüft **vor jedem Anthropic-Call** server-seitig:

- Content-Types `legal-impressum`, `legal-datenschutz`, `global-setting`,
  `ai-edit-log` werden komplett geblockt.
- Felder `phone`, `email`, `email_info`, `email_application`, `fax`, `address`,
  `street`, `postal_code`, `city`, `country_code`, `tax_id`, `bar_chamber`,
  `insurance_*` werden geblockt — auch wenn der Editor-Bot-Token Schreibrechte hätte.

Verstöße werden mit HTTP `403` quittiert und in `ai-edit-log` mit Status
`blocked_field` bzw. `blocked_content_type` protokolliert. KI darf zudem
niemals `publishedAt` setzen — alle Schreibvorgänge sind Drafts.

## Plugins

- `@strapi/plugin-i18n` (Locales `de`, `tr`)
- `@strapi/plugin-graphql` (`/graphql`)
- `@strapi/plugin-users-permissions`
- **`ai-rewrite`** (lokal unter `src/plugins/ai-rewrite/`) — Admin-Button neben
  Textfeldern. Ruft per Same-Origin den Proxy-Endpoint, der an `cms-ai/` weiterreicht.

## Seed (Initial-Import aus website/)

```bash
# Voraussetzung: Strapi läuft, ein „Seed"-API-Token mit Full Access existiert
STRAPI_SEED_TOKEN=xxxx npm run seed
```

Das Skript füllt **NICHT**:
- Kontaktdaten/Telefon (Platzhalter — manuell pflegen)
- Pflichtangaben Impressum
- Datenschutzerklärung
- TR-Übersetzungen für Service-Details und Job-Postings

## Ordnerstruktur

```
cms/
├── config/                 # Strapi-Konfiguration (database, server, admin, plugins)
├── database/migrations/    # leer, von Strapi automatisch befüllt
├── public/uploads/         # Media-Library (lokales Filesystem)
├── scripts/
│   └── seed.mjs            # Initial-Import aus website/*.html
├── src/
│   ├── admin/app.js
│   ├── api/                # Alle Content-Types (Schemata + Controller/Route/Service-Stubs)
│   ├── components/         # Reusable Components (seo-meta, accordion-group, repeater-item)
│   ├── extensions/         # leer — für spätere Anpassungen
│   ├── index.js            # Strapi-Bootstrap (leer)
│   └── plugins/
│       └── ai-rewrite/     # Admin-Plugin „Mit KI umformulieren"
├── .env.example
├── .gitignore
└── package.json
```

## Nächste Schritte für den Inhaber

Siehe `../03-Backlog.md` ab „Phase 8 — Strapi-Backend aufsetzen". Konkret:

1. `npm install` in `cms/`
2. `cp .env.example .env` und Secrets erzeugen (`openssl rand -base64 32`)
3. `npm run develop` → Super-Admin anlegen
4. Editor-User-Rolle anlegen, API-Tokens generieren
5. `STRAPI_SEED_TOKEN=xxx npm run seed` → Inhalte importieren
6. Kontaktdaten/Impressum/Datenschutz manuell pflegen
7. `cd ../cms-ai && npm install && npm run start` → KI-Endpoint
8. Im Root: `STRAPI_PUBLIC_READ_TOKEN=xxx npm run build` → `dist/` erzeugen
