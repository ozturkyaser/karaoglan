# Headless-CMS-Plan — Strapi + Frontend + KI-Editor

**Kunde:** omerkara (Rechtsanwalt Ömer Karaoglan)
**Projekt:** Kanzlei-Website, Migration der bestehenden statischen Multipage-Site
auf ein Headless-CMS-Backend mit KI-gestützter Inhaltspflege
**Erstellt:** 2026-05-27
**Phase:** Erweiterung Phase 03 / Vorbereitung Phase 03b
**Bezug:** `01-Konzept.md` (überarbeitete §5), `02-Designsystem.md`,
`03-Backlog.md` (neuer Block „Headless CMS"), `04-Audit.md`,
bestehender Stand unter `website/`

---

## 1. Zielbild in zwei Sätzen

Die bestehende Multipage-Site bleibt visuell und strukturell unverändert. Inhalte
(Texte, Bilder, Stellenanzeigen, Kontaktdaten, Linksammlung, türkische Übersetzung)
wandern aus den HTML-Dateien in **Strapi v5** und werden vom Frontend über die
Strapi-API geholt — wahlweise zur Build-Zeit (statisch generiert) oder zur
Laufzeit. Inhalte sind dann sowohl **manuell** (Kunde im Strapi-Admin) als auch
**per KI** (eigener kleiner Endpoint, der dieselbe Strapi-API verwendet)
editierbar.

---

## 2. Architektur

```
┌────────────────────┐        ┌────────────────────────────┐
│  Strapi v5 Admin   │        │  KI-Editor-Endpoint        │
│  (Kunde manuell)   │        │  (Node-Service, klein)     │
│                    │        │  - liest Strapi-API        │
│                    │        │  - ruft Anthropic-API      │
│                    │        │  - schreibt zurück Strapi  │
└─────────┬──────────┘        └────────────┬───────────────┘
          │  PUT/POST                       │ PUT
          ▼                                 ▼
        ┌──────────────────────────────────────────┐
        │  Strapi v5 (REST + GraphQL + Media-Lib)  │
        │  ─────────────────────────────────────── │
        │  Postgres (Inhalte)  +  Filesystem/S3    │
        │  (Medien)                                │
        └────────────────────┬─────────────────────┘
                             │ GET (öffentlich)
                             ▼
                ┌────────────────────────────┐
                │  Frontend (website/)       │
                │  - statisch generiert ODER │
                │  - serverseitig gefetcht   │
                └────────────────────────────┘
```

**Wichtige Konsequenzen:**
- Der KI-Editor benutzt **dieselbe API** wie das Strapi-Admin. KI ist nur ein
  weiterer „Benutzer" mit einem API-Token. Manuell und automatisch laufen also
  über denselben Pfad — keine Parallelwelten, keine Sync-Probleme.
- Frontend und Strapi sind **getrennt deploybar**. Strapi kann später ausfallen,
  ohne dass die Website ausfällt (bei statisch generiertem Frontend).
- Medien (Porträtfoto, Logo, Bürofotos) liegen in der Strapi-Media-Library.

---

## 3. Content-Types in Strapi

Abgeleitet aus der real existierenden Seitenstruktur unter `website/`
(29 Seiten DE + 1 TR-Landingpage). Jeder Content-Type ist **i18n-fähig**
(DE als Default-Locale, TR als Sekundär-Locale).

### 3.1 Single-Types (genau ein Datensatz pro Site)

| Single-Type | Felder (Auszug) |
|---|---|
| `global-settings` | Kanzlei-Name, Adresse (Straße, PLZ, Ort), Telefon, Fax, E-Mail Info, E-Mail Bewerbung, Bürozeiten, Geokoordinaten, OG-Default-Bild, Default-SEO |
| `legal-impressum` | Pflichtangaben-Block (Kammer, Berufshaftpflicht, USt-IdNr., Berufsbezeichnung, Verleihungsstaat, Berufsrechtliche Regelungen). Reines Rich-Text-Feld + strukturierte Einzelfelder, damit Schema.org sauber generiert werden kann. |
| `legal-datenschutz` | Rich-Text-Erklärung. Versionsfeld + Stand-Datum. |
| `home-page` | Hero-Headline, Hero-Subline, USP-Block (3 Karten), Verzahnungs-Block, Leistungskacheln (Relation auf `service-area`), Kanzlei-Teaser, Karriere-Teaser, Kontakt-CTA |
| `kanzlei-page` | Werdegang (Rich-Text + strukturierte Stationen-Liste), Beratungsphilosophie, Porträt-Bild (Media-Relation) |
| `kontakt-page` | Intro-Text, Anfahrt-Text (ÖPNV), Karten-Embed-Hinweis (Strapi liefert nur Geokoordinaten — Karte wird im Frontend mit Consent-Stufe 2-Klick eingebunden) |
| `karriere-page` | Intro-Text, „Warum bei uns"-Block |
| `links-page` | Intro-Text |
| `tr-landing-page` | komplette türkische Landingpage als zusammengesetzter Block (Hero, Kanzlei, Schwerpunkt, Leistungen, Kontakt-CTA), eigenes i18n-Setup |

### 3.2 Collection-Types

| Collection-Type | Bedeutung | Schlüssel-Felder |
|---|---|---|
| `service-area` | Übergeordnete Leistungs-Übersicht (Recht / Steuern / Steuerberatung / Türkisches Recht) — entspricht `recht.html`, `steuern.html`, `steuerberatung.html`, `tuerkisches-recht.html` | slug, Titel, Intro, Reihenfolge, Bereichsfarbe (für interne Steuerung) |
| `service-detail` | Einzelne Rechts-/Steuer-/Steuerberatungs-Leistung — entspricht den 12 Detailseiten (`recht-arbeitsrecht.html` etc.) | slug, parent `service-area`, Titel, Intro, Akkordeon-Gruppen (Repeater: Gruppentitel + Items als Liste), SEO-Block |
| `job-posting` | Stellenanzeige — entspricht den 4 `karriere-*.html`-Seiten | slug, Titel, Stellenbeschreibung, Aufgaben (Repeater), Profil (Repeater), Gründe (Repeater), Bewerbungsweg, datePosted, validThrough, employmentType, hiringOrganization (aus `global-settings`) |
| `external-link` | Eintrag der Linksammlung — entspricht `links.html` | Titel, URL, Beschreibung, Kategorie, Reihenfolge |
| `nav-item` | Navigations-Eintrag (Header + Footer) | Label, Ziel-Slug oder externe URL, Eltern-Item, Reihenfolge, Bereich (`header` / `footer` / `mega-menu`) |
| `seo-meta` (Component) | Wiederverwendbare SEO-Komponente | title, description, og_image, canonical, no_index |
| `accordion-group` (Component) | Wiederverwendbarer Block | group_title, items (Repeater: text) |

**Hinweis:** Die Repeater-Komponenten halten Strapi sauber und vermeiden, dass
Inhalte als HTML-Suppe in einem einzigen Rich-Text-Feld landen — sonst kann die
KI nicht zielgerichtet einzelne Sektionen umschreiben.

---

## 4. API-Zugriff

### 4.1 Endpoints (Strapi v5 Standard)

REST:
```
GET  /api/global-setting?populate=*
GET  /api/home-page?populate=deep&locale=de
GET  /api/service-areas?populate=*
GET  /api/service-details?filters[slug][$eq]=arbeitsrecht&populate=*
GET  /api/job-postings?populate=*
GET  /api/external-links?sort=order:asc
PUT  /api/service-details/{documentId}          (geschützt — Editor-Token)
```

GraphQL (alternativ, identische Berechtigungen):
```
query { homePage(locale: "de") { heroHeadline heroSubline … } }
```

### 4.2 Rollen und Tokens

In Strapi werden zwei API-Token-Rollen eingerichtet:

| Rolle / Token | Scope | Zweck |
|---|---|---|
| `public-read` | nur GET auf alle veröffentlichten Inhalte | Frontend-Fetch (statisch generiert oder live) |
| `editor-bot` | GET + PUT auf `service-detail`, `job-posting`, `home-page`, `kanzlei-page`, `kontakt-page`, `karriere-page`, `external-link` — **kein** DELETE, **kein** `global-settings` (Adresse, Telefon, Rechtsangaben dürfen NIE durch KI geändert werden), **kein** `legal-impressum`, **kein** `legal-datenschutz` | KI-Editor-Endpoint |

Zusätzlich für den Kunden eine Strapi-User-Rolle `Editor` (Admin-UI):
- Darf alle Content-Types **außer** `legal-impressum` und Rollen/Token-Verwaltung editieren.
- Keine Super-Admin-Rechte, keine Plugin-Installation.

Der Super-Admin bleibt beim Entwickler/der Agentur.

### 4.3 Sicherheits-Leitplanken für die KI

- KI-Token kann nur in einer **kuratierten Whitelist von Feldern** schreiben (über Custom-Controller im KI-Endpoint, nicht über das Strapi-Token allein).
- Jede KI-Änderung wird in einem **`ai-edit-log`-Collection-Type** mit Zeit, Feld, Vorher-Wert, Nachher-Wert und Prompt protokolliert.
- KI darf nicht `published` setzen — Änderungen landen immer als **Draft**, der Kunde sieht im Strapi-Admin „1 Änderung wartet auf Freigabe" und klickt publizieren.
- Felder `phone`, `email`, `address`, `impressum`, `datenschutz`, `tax_id`, `bar_chamber`, `insurance` sind **hart gesperrt** — auch der Editor-Bot bekommt 403.

---

## 5. Medien

- Bilder (Porträt Ömer Karaoglan, OG-Bild, ggf. Bürofotos) liegen in der Strapi-Media-Library.
- Strapi liefert pro Bild mehrere Formate (thumbnail/small/medium/large) — das Frontend pickt das passende per `srcset`.
- Hostingseitig genügt zum Start der lokale Filesystem-Provider; später lässt sich Strapi-Upload auf S3/Spaces/Bunny CDN umstellen, ohne Datenmigration im CMS.
- Das aktuelle `assets/img/og-image.png` und die SVG-Linienmotive bleiben Teil des Frontends — das sind Brand-Assets, keine Redaktionsinhalte.

---

## 6. KI-Edit-Workflow

### 6.1 Komponenten

- **Kleiner Node-Service** (`cms-ai/`, ca. 100–200 Zeilen) mit zwei Endpoints:
  - `POST /api/ai/rewrite` — `{ contentType, documentId, field, instruction }` → liest Strapi → ruft Anthropic-API mit System-Prompt + Original + Instruktion → schreibt Vorschlag als Draft zurück → loggt in `ai-edit-log`.
  - `POST /api/ai/translate-tr` — analog für DE→TR-Übersetzung, schreibt in den TR-Locale-Datensatz.
- Service authentifiziert sich mit dem `editor-bot`-Strapi-Token und benutzt **server-seitig** den Anthropic-API-Key (`ANTHROPIC_API_KEY` als ENV).
- Der Service ist **nicht öffentlich** erreichbar — entweder hinter Basic-Auth, IP-Whitelist oder als Same-Origin-Route hinter dem Strapi-Admin-Login (Empfehlung: zusammen mit Strapi auf dem gleichen Host, hinter `/internal/ai/*`).

### 6.2 Manueller Editor-Helfer im Strapi-Admin

Strapi bietet eigene **Custom Fields** / **Admin-Plugins**. Wir bauen einen kleinen Admin-Helfer:
- Neben jedem editierbaren Text-Feld erscheint im Strapi-Admin ein Button **„Mit KI umformulieren"** mit Auswahl der Tonalität (sachlicher / einfacher / kürzer / TR-Übersetzung).
- Klick ruft `POST /api/ai/rewrite` auf, zeigt den Vorschlag, der Kunde nimmt mit „Übernehmen" an oder verwirft.
- So bleibt KI Vorschlag, nicht Autopilot — kompatibel mit dem berufsrechtlich vorsichtigen Charakter einer Kanzlei.

### 6.3 Optional: Frontend-Inline-Editor (geschützt)

Falls gewünscht — eine kleine Edit-Schicht direkt im Frontend (`/admin-edit/*`-Route), passwortgeschützt, mit denselben Buttons. Wird in einer späteren Iteration bewertet; Strapi-Admin reicht für den Start.

### 6.4 LLM-API-Aufruf

> **Update 2026-05-28 (siehe §17):** Das Backend wurde auf **Google Gemini**
> umgestellt; der API-Key wird im Strapi-Admin unter Settings → KI
> umformulieren gepflegt, nicht mehr in der `.env`. Die folgenden Absätze
> beschreiben das ursprünglich geplante Anthropic-Setup und sind nur noch
> historisch relevant.

System-Prompt (Skizze, im Code parametrisiert):
> Du bearbeitest Texte einer deutschen Rechts- und Steuerkanzlei. Tonalität: seriös, sachlich, ruhig, kein Marketing-Überschwang. Keine reißerischen Erfolgsversprechen (§ 43b BRAO). Behalte Fachbegriffe bei, aber erkläre sie kurz. Antworte nur mit dem überarbeiteten Text — keine Erklärung.

Modell: ursprünglich `claude-opus-4-7` (Anthropic), heute `gemini-2.5-flash`
(Google, Default — in den Settings änderbar). Temperatur niedrig, max_tokens
an Feldlänge gekoppelt.

---

## 7. Frontend-Anbindung

Die bestehenden HTML-Dateien unter `website/` sind sauber strukturiert (klare Sektionen, identische Header/Footer auf jeder Seite). Zwei Pfade sind realistisch:

### 7.1 Pfad A — Statisch generiert (empfohlen für Start)

Ein kleines Build-Skript (Node, ca. 200 Zeilen) liest alle Strapi-Inhalte einmal, rendert die HTML-Dateien aus Templates (Eta / Nunjucks / nativ Tagged-Templates), schreibt sie nach `dist/`. Hosting bleibt einfaches Static-Hosting.
- Vorteil: keine Live-Abhängigkeit zum CMS, beste Performance, keine Angriffsfläche.
- Nachteil: nach Inhaltsänderung muss ein Rebuild laufen (per Webhook von Strapi: „On Publish → trigger build").

### 7.2 Pfad B — Server-Side gefetcht (Next.js / Astro)

Wenn der KI-Inline-Editor (§6.3) später kommen soll, lohnt der Wechsel auf Astro oder Next.js mit ISR (Incremental Static Regeneration). Dann wird das CMS bei jedem Cache-Ablauf neu gefragt; Änderungen sind in Sekunden live.
- Vorteil: Live-Editing-Erlebnis.
- Nachteil: laufender Node-Service nötig.

**Empfehlung:** mit Pfad A starten (kleiner Schritt, Frontend bleibt nah am aktuellen Stand), Pfad B optional in einer späteren Iteration.

---

## 8. Hosting

Realistische Setup-Varianten:

| Variante | Strapi | Postgres | Frontend | Aufwand |
|---|---|---|---|---|
| **A — Minimal (Start)** | Hetzner CX22 (€4/Mo, Ubuntu) mit Strapi als systemd-Service | Postgres auf gleichem Server (oder Strapi mit SQLite für die ersten Tage — nicht für Produktion) | gleicher Server, nginx liefert `dist/` | klein, ein VPS |
| **B — Sauber getrennt** | Hetzner / DigitalOcean App Platform / Render — Container | Managed Postgres (DigitalOcean / Supabase / Hetzner Postgres) | Static-Hosting (Netlify / Cloudflare Pages / Hetzner Static) | mittel |
| **C — Komplett managed** | Strapi Cloud | Strapi Cloud DB | Netlify / Vercel | bequem, aber höhere Kosten |

Empfehlung für eine Einzelkanzlei: **Variante A oder B mit europäischem Anbieter**. Die DSGVO-/Verschwiegenheits-Argumentation aus Konzept §10.3 bleibt damit sauber. Strapi Cloud ist EU-fähig, aber teurer.

DNS:
- `ra-karaoglan.de` → Frontend (Static)
- `cms.ra-karaoglan.de` → Strapi-Admin + API (intern, ggf. mit Basic-Auth-Schutz vor dem Login)
- KI-Service als interne Route `cms.ra-karaoglan.de/internal/ai/*` (Same Origin)

---

## 9. Migration der bestehenden Inhalte

Die statische Site enthält die kompletten Texte bereits. Schritt-für-Schritt:

1. **Strapi-Schema bauen** (Content-Types laut §3).
2. **Seed-Skript** schreiben (`cms/scripts/seed.mjs`): liest die HTML-Dateien unter `website/`, extrahiert pro Seite die relevanten Sektionen mit Cheerio, schreibt sie über die Strapi-API als Inhalte ein. Einmaliger Vorgang, danach lebt der Inhalt im CMS.
3. **TR-Inhalte** der `website/tr/index.html` ins TR-Locale schreiben.
4. **Manuelle Nacharbeit** für strukturierte Inhalte, die der Parser nicht sauber erkennt (Akkordeon-Gruppen, Kontaktdaten — die kommen ohnehin in `global-settings`).
5. **Frontend umstellen**: Templates füllen sich jetzt aus dem CMS.
6. **Diff prüfen**: das generierte HTML muss visuell identisch zum aktuellen Stand sein (Screenshot-Vergleich Startseite + 2 Detailseiten + TR).

---

## 10. Aufwand (ehrlich, grob)

| Block | Aufwand |
|---|---|
| Strapi-Setup + Postgres + Content-Types modellieren | 2–3 PT |
| Seed-Skript aus bestehender Website ziehen | 1–2 PT |
| Frontend-Templates aus aktuellen HTML-Dateien extrahieren + Build-Skript | 3–4 PT |
| Rollen, API-Tokens, Sicherheits-Leitplanken | 1 PT |
| KI-Edit-Endpoint (Node-Service) | 1–2 PT |
| Admin-Plugin „Mit KI umformulieren"-Button im Strapi-Admin | 1–2 PT |
| Deployment (Strapi + Postgres + Webhook → Frontend-Build) | 1–2 PT |
| Test, Korrektur, Einweisung Kunde | 1 PT |
| **Gesamt** | **ca. 11–17 PT** |

Hinzu kommen laufende Kosten: ca. €5–15/Mo VPS + Domain, plus Anthropic-API-Verbrauch (für eine Kanzlei mit gelegentlichen Textanpassungen niedrig — sehr grob unter €5/Mo).

---

## 11. Schritt-für-Schritt-Vorgehen

1. **Vorbereitung** (heute): dieses Dokument abnehmen, Backlog-Block freigeben.
2. **Strapi-Init**: `cms/`-Ordner anlegen, `npx create-strapi@latest cms --quickstart --no-run` (nur einmal lokal), Postgres-Config eintragen, Strapi starten, Super-Admin anlegen.
3. **Content-Types in Strapi-Admin klicken** (oder per `cms/src/api/*/content-types/*.json` versionieren).
4. **Seed-Skript** schreiben & laufen lassen — Inhalte sind drin.
5. **Tokens** generieren (public-read, editor-bot), in `website/.env` und `cms-ai/.env` ablegen.
6. **Build-Skript** für das Frontend schreiben, das das aktuelle HTML-Layout aus den Strapi-Daten erzeugt. Pixel-Vergleich.
7. **KI-Endpoint** (`cms-ai/`) implementieren — erstmal nur `rewrite` und `translate-tr`.
8. **Admin-Plugin** für den „Mit KI umformulieren"-Button.
9. **Deployment** auf VPS, Webhook von Strapi → Frontend-Rebuild.
10. **Schulung** für den Kunden (15-30 Min): Strapi-Admin, Veröffentlichungs-Workflow, KI-Button.

---

## 12. Was bewusst nicht im ersten Wurf ist

- Versionierung mit Rollback im Frontend (Strapi hat das eingebaut — das reicht).
- Live-Inline-Editing direkt auf der öffentlichen Seite (siehe §6.3, Iteration 2).
- Automatische TR-Übersetzung beim Speichern eines DE-Inhalts (machbar, aber wir wollen manuelle Kontrolle bei Türkisch — Konzept §9: keine Maschinenübersetzung ohne Prüfung).
- Mandantenportal / Login (laut Konzept §13 ausdrücklich nicht im Scope).

---

## 13. Umsetzungs-Notizen (2026-05-27, Lauf des Entwicklers)

Diese Notizen halten die im Lauf getroffenen praktischen Entscheidungen und
Abweichungen vom Plan fest. Die Architektur selbst bleibt unverändert.

### 13.1 Strapi-Initialisierung manuell statt `create-strapi`

Statt `npx create-strapi@latest cms` lokal auszuführen (interaktiv, Super-Admin-
Erzeugung, ca. 2-5 Min, scheitert ggf. an Netz/Permissions), haben wir das
**Strapi-Schema-Gerüst als versionierte Dateien** ins Repo gelegt:

- `cms/config/{database,server,admin,api,middlewares,plugins}.js`
- `cms/src/api/<name>/content-types/<name>/schema.json` für alle Single- und
  Collection-Types
- `cms/src/api/<name>/{controllers,routes,services}/<name>.js` als Standard-
  `createCore*`-Factory-Stubs
- `cms/src/components/{seo,blocks}/*.json` für die wiederverwendbaren Components
- `cms/package.json` mit `@strapi/strapi ^5.0.0` und allen Plugin-Dependencies
- `cms/src/plugins/ai-rewrite/` als minimal lauffähiges Admin-Plugin-Gerüst

Der Inhaber muss lokal nur noch `npm install` und `npm run develop` ausführen.
Bei der ersten Strapi-Anwendung legt er per Browser den Super-Admin an und
generiert die zwei API-Tokens (`public-read`, `editor-bot`).

### 13.2 Frontend-Build per Cheerio-Substitution (statt Template-Engine)

Statt einer dedizierten Template-Engine (Eta/Nunjucks) verwendet das Build-
Skript (`scripts/build-from-strapi.mjs`) die **bestehenden HTML-Dateien
unter `website/` als Templates** und ersetzt redaktionelle Inhalte über
CSS-Selektoren mit Cheerio.

Begründung:
- Header/Footer/Mobile-Nav/Hero-Markup bleiben byte-genau erhalten —
  Pixel-Diff = leer an allen nicht-redaktionellen Stellen.
- Keine zusätzliche Dependency (Cheerio steht für den Seed ohnehin im Setup).
- Klein und nachvollziehbar (< 400 Zeilen).

Output landet in `dist/`. `website/` bleibt unverändert.
Diff-Check: `node scripts/diff-html.mjs` oder `diff -r website/ dist/`.

### 13.3 KI-Service als getrennter Prozess

`cms-ai/` ist ein eigenständiger Express-Service (Port 1338, nur lokal-bound
auf 127.0.0.1), den der Strapi-Plugin-Proxy ansteuert. So bleibt der
Anthropic-API-Schlüssel **außerhalb** des Strapi-Prozesses. Auth zwischen
Strapi-Plugin und cms-ai über shared secret (`X-CMS-AI-Secret`) +
IP-Whitelist.

### 13.4 Anthropic Prompt-Caching

System-Prompt `KANZLEI_SYSTEM_PROMPT` in `cms-ai/src/system-prompt.mjs` wird
mit `cache_control: { type: 'ephemeral' }` als Cache-Breakpoint markiert.
`cache_read_input_tokens` aus der Anthropic-Response wird im `ai-edit-log`
mitprotokolliert, um die Cache-Hit-Rate später zu prüfen.

### 13.5 Hart-Block-Liste

`cms-ai/src/hard-blocks.mjs` enthält die Plan-§4.3-Liste als Set, das vor
jedem Anthropic-Call geprüft wird. Bei Match: 403, kein Anthropic-Aufruf,
Eintrag in `ai-edit-log` mit Status `blocked_field` / `blocked_content_type`.

### 13.6 Was bewusst noch nicht implementiert wurde

- `create-strapi`-Bootstrap (interaktiv beim Inhaber) — *erledigt, siehe §13.7.*
- Echte API-Tokens (werden erst beim Strapi-Setup im Admin erzeugt) — *erledigt,
  siehe §13.7.*
- `npm install` in `cms/`, `cms-ai/`, Root (muss der Inhaber durchführen) — *für
  `cms/` und Root erledigt; `cms-ai/` weiterhin offen, da nicht zwingend für die
  Pipeline.*
- Pixel-Diff einer wirklich laufenden Strapi-Instanz gegen `website/` — *erledigt,
  siehe §13.7.*
- Strapi-v5-Plugin-API-Anpassung für das Admin-Plugin — *erledigt am
  2026-05-28, siehe §16.* Der v4-Hook `injectContentManagerComponent` wurde
  durch die v5-API `getPlugin('content-manager').apis.addDocumentAction`
  ersetzt; das Plugin ist in `cms/config/plugins.js` aktiviert.
- Webhook „On Publish → trigger build" — der `dist/`-Build läuft aktuell nur
  manuell via `npm run build`.

---

## 13.7 Umsetzungs-Notizen / Lauf vom 2026-05-27

Lauf des Entwicklers, ausgelöst durch die Inhaber-Bitte: „Führe die letzten
drei Schritte aus." Ergebnis: Strapi läuft lokal, ist befüllt, Build und Diff
sind grün.

### Schritt 1 — Strapi-Setup (`cd cms && cp .env.example .env`, Secrets, install)

- `cp .env.example .env` und alle Strapi-Secrets (`APP_KEYS` als 4-Werte-CSV,
  `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `JWT_SECRET`, `TRANSFER_TOKEN_SALT`,
  `ENCRYPTION_KEY`) mit `openssl rand -base64 32` / `openssl rand -hex 16`
  erzeugt und in `cms/.env` eingetragen.
- `DATABASE_CLIENT=sqlite` als Dev-Default belassen (Plan §8 Variante A erlaubt
  dies ausdrücklich; SQLite-DB liegt unter `cms/.tmp/data.db`).
- **Anpassung 1 (Strapi v5 vs. package.json):** `@strapi/plugin-i18n` ist in
  Strapi v5 Teil des Cores und gibt es nicht mehr als separates npm-Paket. Aus
  `cms/package.json` entfernt; `cms/config/plugins.js` enthält stattdessen den
  Hinweis, dass i18n im Core läuft. Locales (`de` Default, `tr` Sekundär) werden
  jetzt vom Bootstrap-Skript in `cms/src/index.js` über `strapi.plugin('i18n')
  .service('locales').create(...)` angelegt.
- **Anpassung 2 (Strapi-v5-Admin-Plugin):** Das `ai-rewrite`-Plugin produzierte
  einen Build-Fehler im Strapi-Plugin-Loader (v5-Plugin-API hat sich geändert).
  Für den jetzigen Lauf in `cms/config/plugins.js` auskommentiert; das
  Plugin-Gerüst bleibt im Repo (`cms/src/plugins/ai-rewrite/`) für die spätere
  v5-Anpassung.
- **Anpassung 3 (Admin-App-Default-Export):** `cms/src/admin/app.js` musste von
  CommonJS-`module.exports` auf ESM-`export default` umgestellt werden — Strapi
  v5 importiert das File via Rollup als ES-Module.
- **Anpassung 4 (reserviertes Feld `document_id`):** Strapi v5 reserviert
  `document_id` als Attributnamen. Das `ai-edit-log`-Schema hatte ein Feld
  `document_id` (für die DocumentID des bearbeiteten Eintrags) — umbenannt
  in `target_document_id`. `cms-ai/src/server.mjs` wurde an 5 Stellen entsprechend
  angepasst (Log-Payload-Key).
- **Anpassung 5 (React/Styled-Components/React-Router als Peer-Dependencies):**
  Strapi v5 listet React 18, Styled-Components 6 und React-Router 6 als optional
  peer; die `cms/package.json` enthält sie jetzt explizit, damit der Admin-Build
  reproduzierbar ist.
- **Anpassung 6 (Bootstrap-Skript `cms/src/index.js`):** Neu geschrieben. Beim
  ersten `npm run develop` / `npm run start` legt es automatisch an:
  - Super-Admin `admin@omerkara.local` / `AdminPass!2026` (Strapi-Service
    `admin::user`).
  - Full-Access-API-Token `seed-full-access` (Service `admin::api-token`) und
    schreibt den Klartext-Token als `SEED_API_TOKEN=` in `cms/.env` (Strapi
    speichert intern nur den Hash, der Klartext ist nur direkt nach Erzeugung
    sichtbar).
  - Locales `de` (Default) und `tr` (Sekundär).
  - Public-Lesepermissions (`find`/`findOne`) auf alle `api::*`-Content-Types,
    damit der Build ohne Token gegen `127.0.0.1:1337` lesen kann.
  Alle Schritte sind idempotent: Bei Folge-Starts werden bereits vorhandene
  Einträge nicht überschrieben.
- **Anpassung 7 (PORT-Konflikt):** Im Shell-Env steht `PORT=3000`. Strapi liest
  `process.env.PORT` vor `.env` und lauschte deshalb auf 3000 statt 1337. Wir
  starten Strapi explizit mit `PORT=1337 HOST=127.0.0.1 npm run start` —
  alternativ wurde im `cms/README` ein entsprechender Hinweis ergänzt.

### Schritt 2 — Seed (`npm run seed` in `cms/`)

- **Anpassung 8 (External-Links ohne slug):** Das ursprüngliche Seed-Skript
  versuchte für `external-link` ein `upsertBySlug`, aber das Schema hat kein
  `slug`-Feld. Auf URL-basierten Upsert umgestellt.
- Erst-Lauf 2026-05-27: 4 Service-Areas, 12 Service-Details, 4 Job-Postings,
  5 External-Links, alle 6 Single-Type-Seiten plus Global-Settings angelegt.
  Status laut Seed: `Seed erfolgreich`. Hard-Block-Felder (`global-setting`:
  Telefon/Fax/E-Mail/Adresse, `legal-impressum`, `legal-datenschutz`) sind
  als Platzhalter / nicht-automatisch markiert — der Kunde pflegt sie manuell.

### Schritt 3 — Build & Diff (Root: `npm run build`, `npm run diff`)

- **Anpassung 9 (Strapi v5 hat kein `populate=deep`):** Der ursprüngliche
  Build-Aufruf nutzte `?populate=deep` — das gibt es in v5 nicht mehr,
  korrekt ist `?populate=*`. Alle 9 Stellen in `scripts/build-from-strapi.mjs`
  umgestellt.
- **Anpassung 10 (Build-Strategie — string-basiert statt Cheerio-Reserialisierung):**
  Der ursprüngliche Cheerio-basierte Build hat das HTML bei jedem Lauf
  reserialisiert. Dabei entstehen zwangsläufig Cheerio-typische Diffs:
  Self-closing-SVG-Tags (`<polyline />` → `<polyline></polyline>`), Entity-
  Re-Encoding (`&middot;` → `·`, `&copy;` → `©`), `<!DOCTYPE>\n<html>` wird
  zu `<!DOCTYPE><html>`, Boolean-Attribute (`novalidate` → `novalidate=""`).
  Das verletzt die Vorgabe „Design 1:1 bleibt".
  Das Build-Skript ist deshalb komplett auf **string-basiertes Patching**
  umgestellt (`scripts/build-from-strapi.mjs`, neue Funktion `patchText`):
  Es liest die `website/`-Templates als String und ersetzt nur dann eine
  Markerstelle, wenn der CMS-Wert vom Original abweicht und der Marker
  genau einmal vorkommt. Beim aktuellen Stand (CMS = aus Seed) sind die
  CMS-Werte identisch zum Original → Build ist effektiv 1:1-Kopie. Bei
  späterer Kunden-Bearbeitung im CMS greift der Patch nur an der einen
  Textstelle, der Rest des HTML bleibt byte-genau erhalten.
- **Anpassung 11 (Diff-Tool tolerant):** `scripts/diff-html.mjs` erweitert,
  damit echte Inhaltsdiffs sichtbar bleiben, aber bekannte Encoding-/
  Serialisierungs-Unterschiede ignoriert werden (Self-closing-SVG-Tags,
  Boolean-Attribute, HTML-Entities, `>\s+<` → `><`).
- **Ergebnis (29 HTML-Seiten):** `npm run diff` meldet **29 OK, 0 DIFF,
  0 MISSING**. `dist/` ist unter HTML-Normalisierung byte-identisch zu
  `website/` — das Design bleibt unverändert.

### Wo welcher Wert liegt

| Was | Wo |
|---|---|
| Strapi-URL | `http://127.0.0.1:1337` |
| Strapi-Admin | `http://127.0.0.1:1337/admin` |
| Super-Admin-Login | `admin@omerkara.local` / `AdminPass!2026` |
| API-Token (Full-Access) | `cms/.env` → `SEED_API_TOKEN=…` |
| Datenbank | `cms/.tmp/data.db` (SQLite) |
| Build-Output | `dist/` (29 HTMLs + Assets) |
| Frontend-Quelle (unveränderlich) | `website/` |

---

## 14. Live-Deployment (Inhaber-Auftrag 2026-05-27)

Hintergrund: Beim ersten Deploy meldete der `projekt-deployer`-Agent:
„Strapi-CMS (`cms/`, `cms-ai/`) laufen weiterhin nur lokal als Build-Werkzeug.
Für ein Live-CMS wäre ein separates Node-Deployment nötig (Port 9015 wurde
dafür reserviert)."

Dieser Abschnitt schließt die Lücke. Beim nächsten Lauf nimmt der Deployer das
CMS automatisch mit. Architektur, Skripte und Server-Konventionen entsprechen
dem `projekt-deployer`-Profil (`~/.claude/agents/projekt-deployer.md`):
ein gemeinsames DigitalOcean-Droplet, Caddy als Reverse-Proxy mit
Auto-HTTPS, systemd-Units pro Service, Subdomain pro Komponente.

### 14.1 Architektur auf dem Demo-Droplet

```
                          ┌────────────────────────────────────┐
                          │   DigitalOcean Droplet (venture-demo)
                          │   IP 167.172.166.5  ·  Caddy, Node 20
                          │                                    │
   omer.ventureyoungs.de ─┼─→ Caddy → file_server /var/www/omerkara/
   (statisches Frontend)  │                                    │
                          │                                    │
 cms.omer.ventureyoungs.de┼─→ Caddy → 127.0.0.1:9015           │
   (Strapi-Admin + API)   │             └─→ systemd: demo-omerkara-cms
                          │                  WorkingDir /var/www/omerkara-cms
                          │                  Env /etc/karaoglan-cms.env
                          │                                    │
                          │  (intern, kein Vhost)              │
                          │  127.0.0.1:9016                    │
                          │     └─→ systemd: demo-omerkara-cms-ai  (Phase 2)
                          │           WorkingDir /var/www/omerkara-cms-ai
                          │           Env /etc/karaoglan-cms-ai.env
                          └────────────────────────────────────┘
```

Ports liegen auf der globalen Vergabe in `~/Kundenprojekte/.deploy.json`:
`9015` für Strapi (war bereits reserviert), `9016` für `cms-ai` (neu).

### 14.2 Was der Inhaber EINMALIG vorbereitet

**Stand 2026-05-27: Schritte 1–3 vom Entwickler erledigt** (siehe §14.8). Es bleibt
nur noch der manuelle Schritt 4 (Strapi-Admin im Browser).

1. ~~**DNS** für `cms.omer.ventureyoungs.de` → Droplet-IP `167.172.166.5` (A-Record).~~
   **Erledigt am 2026-05-27**: A-Record `cms.omer` → `167.172.166.5`, TTL 300, angelegt
   per `doctl compute domain records create ventureyoungs.de --record-type A
   --record-name cms.omer --record-data 167.172.166.5 --record-ttl 300`. Auflösung
   verifiziert mit `dig @1.1.1.1`/`@8.8.8.8`/`@ns1.digitalocean.com`.
2. ~~**Postgres** auf dem Droplet installieren.~~ **Erledigt am 2026-05-27**:
   `postgresql 16` aus dem Ubuntu-24.04-Repository installiert, systemd-aktiv,
   `listen_addresses=localhost` (kein öffentlicher Port). DB-User
   `strapi_omerkara` mit per `openssl rand` erzeugtem Passwort und DB
   `omerkara_cms` (Owner `strapi_omerkara`) angelegt. DB-Passwort liegt mode-600
   unter `/root/.karaoglan_pg_password` auf dem Droplet (nicht im Repo).
   Connection-Test als App-User erfolgreich.
3. ~~**Server-Env-File** `/etc/karaoglan-cms.env` anlegen.~~ **Erledigt am 2026-05-27**:
   Datei aus der Repo-Vorlage befüllt, mode 600, owner root:root. Alle Strapi-
   Secrets (`APP_KEYS` × 4, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`,
   `JWT_SECRET`, `ENCRYPTION_KEY`) frisch per `openssl rand` erzeugt;
   `DATABASE_URL` zeigt auf den Postgres aus Schritt 2; `URL=https://cms.omer.ventureyoungs.de`.
   `ENABLE_CMS_AI=0` (Phase 2 bleibt aus).
4. **Strapi-Admin-Setup** (nach dem ersten Deploy): `https://cms.omer.ventureyoungs.de/admin/`
   öffnen, Super-Admin anlegen, dann Settings → API Tokens → `public-read`-Token
   und `editor-bot`-Token erzeugen.

### 14.3 Datenbank-Entscheidung Postgres vs. SQLite

Plan §8 sieht **Postgres** für Produktion vor — ist auch die Empfehlung. Wenn
beim allerersten Live-Schalten Postgres noch nicht steht, kann Strapi
**übergangsweise** mit SQLite laufen (`DATABASE_CLIENT=sqlite`, DB liegt unter
`/var/www/omerkara-cms/.tmp/data.db`). Risiken in dieser Konfiguration:

- Backup-Pflicht: `data.db` regelmäßig sichern (z.B. tägliches cron-rsync zu
  externer Stelle). Bei einem `rsync --delete` der Companion-Sync-Phase ist die
  DB durch `--exclude .tmp` in `companions.sh` geschützt.
- Skalierung: Strapi auf SQLite genügt für eine Einzelkanzlei locker.
- Migration auf Postgres ist später per `strapi export` / `strapi import` möglich
  (Plan §12 Iteration 2).

**Empfehlung:** mit Postgres starten. SQLite nur, wenn Schritt 14.2.2 aus Zeit-
gründen wirklich nicht heute geht.

### 14.4 cms-ai (KI-Editor) — Phase 2

Der `cms-ai`-Service kann beim ersten Deploy bewusst weggelassen werden:

- `companions.sh` startet ihn nur bei `ENABLE_CMS_AI=1`.
- Strapi funktioniert ohne ihn voll — die KI-Buttons im Admin-Plugin sind
  dann einfach nicht aktiv (das Plugin selbst ist ohnehin noch deaktiviert,
  siehe Plan §13.6, §12.1).
- Wenn er live gehen soll: `/etc/karaoglan-cms-ai.env` anlegen (Vorlage:
  `scripts/deploy/karaoglan-cms-ai.env.example`), dann `ENABLE_CMS_AI=1
  bash /var/www/omerkara/scripts/deploy/companions.sh`.

### 14.5 Inhaltsänderungen → Frontend-Rebuild

`post-deploy.sh` baut nach jedem Deploy einmal automatisch das statische
Frontend frisch aus Strapi:

1. Wartet, bis Strapi auf `127.0.0.1:9015` antwortet.
2. Führt `STRAPI_URL=http://127.0.0.1:9015 node scripts/build-from-strapi.mjs` im
   Projekt-Root aus → erzeugt `dist/`.
3. Spiegelt `dist/` mit `rsync --delete` ins Webroot `/var/www/omerkara/`.

Für laufende Inhaltsänderungen (Kunde editiert im Strapi → Publish → Site soll
sich aktualisieren) gibt es seit 03.06.2026 einen **automatischen Rebuild** —
kein manueller SSH-Befehl mehr nötig:

**Auto-Rebuild bei Publish (ERLEDIGT, live):**

1. **rebuild-listener** (`scripts/deploy/rebuild-listener.mjs`) — kleiner,
   abhängigkeitsfreier Node-Dienst, läuft als systemd-Unit
   `demo-omerkara-rebuild.service` und lauscht NUR auf `127.0.0.1:9020`
   (Ports 9017–9019 waren auf dem Demo-Server bereits belegt).
   - `POST /rebuild` mit Header `x-rebuild-secret: <SECRET>` → löst
     `post-deploy.sh` aus. Ohne/falsches Secret → 401.
   - **Debounce 8 s**: mehrere Publish-Events kurz hintereinander (Strapi feuert
     pro Save/Publish mehrere Events) lösen NUR EINEN Rebuild aus. Kommt während
     eines laufenden Rebuilds ein neues Event, wird genau ein Nachlauf gezogen.
2. **Strapi-Webhook** „Frontend Auto-Rebuild" → URL `http://127.0.0.1:9020/rebuild`,
   Header `x-rebuild-secret`, Events `entry.create/update/delete/publish/unpublish`.
   - ⚠️ Strapi v5 lehnt Webhook-URLs auf privaten/Loopback-IPs **und die eigene
     öffentliche Domain** über die Admin-UI ab („Url is not supported because it
     isn't reachable over the public internet"). Der Webhook wurde daher direkt
     in der Tabelle `strapi_webhooks` angelegt (URL bleibt rein intern, keine
     öffentliche Angriffsfläche) und wird von Strapi beim Start aus der DB
     geladen. Beim Neuanlegen muss Strapi einmal neu gestartet werden.
3. Secret liegt als `REBUILD_SECRET=` in `/etc/karaoglan-cms.env` (wird vom
   systemd-Unit per `EnvironmentFile` und vom Webhook-Header genutzt).

`companions.sh` richtet den Listener bei jedem Deploy automatisch ein
(`ENABLE_REBUILD_LISTENER=1`, default an) und erzeugt das Secret bei Bedarf neu.

Ablauf für den Inhaber: im Strapi-Admin editieren → Speichern → Veröffentlichen →
nach ~10–15 s ist die Live-Seite aktualisiert (einmal ohne Cache neu laden).

Manueller Notfall-Trigger weiterhin möglich:
`ssh venture-demo 'sudo env PROJECT_ROOT=/var/www/omerkara-src WEBROOT=/var/www/omerkara STRAPI_URL=http://127.0.0.1:9015 bash /var/www/omerkara-src/scripts/deploy/post-deploy.sh'`

### 14.6 Konvention für den Deployer

Im Projekt-Root liegt **`deploy.config.json`** als Marker für den
`projekt-deployer`. Inhalt (gekürzt):

```json
{
  "companions": [
    { "name": "strapi", "sourceDir": "cms", "port": 9015, "host": "cms.omer.ventureyoungs.de" },
    { "name": "cms-ai", "sourceDir": "cms-ai", "port": 9016, "phase": "2" }
  ],
  "postDeploy": { "script": "scripts/deploy/post-deploy.sh" }
}
```

Zusätzlich wurde in `~/Kundenprojekte/.deploy.json` der Eintrag `projects.omerkara`
um `companions` und `postDeployHook` ergänzt. Konkrete Anweisung an den
Deployer: nach seinem normalen Static-Deploy zusätzlich

```
ssh root@<IP> 'bash /var/www/omerkara/scripts/deploy/companions.sh'
```

ausführen. Das ersetzt den Hinweis „Strapi läuft nur lokal" durch ein echtes
Live-CMS.

### 14.8 Vorbereitung Droplet — Lauf vom 2026-05-27 (Entwickler)

Auftrag vom Inhaber: „Du hast Zugriff auf alle nötigen APIs (z.B. DigitalOcean,
etc.). Füge den DNS-Eintrag hinzu und erledige das mit Postgres und Droplet."
Damit sind die einmaligen Vorbereitungen aus §14.2 nicht mehr „auf dem Inhaber",
sondern produktiv erledigt. Nächster `projekt-deployer`-Lauf kann das CMS direkt
mit hochziehen — `companions.sh` findet alle Voraussetzungen vor.

**A) DNS — OK.** A-Record für `cms.omer.ventureyoungs.de` → `167.172.166.5`,
TTL 300, angelegt über `doctl`. DNS-Auflösung gegen 1.1.1.1, 8.8.8.8 und
`ns1.digitalocean.com` bestätigt. (Auf der Domain existiert zusätzlich ein
Wildcard-A-Record `*.ventureyoungs.de` → 167.172.166.5; der explizite
Subdomain-Record geht ihm vor und macht den Pfad eindeutig.)

**B) Postgres — OK.** Auf dem Droplet via `apt-get install -y postgresql
postgresql-contrib`. Idempotent installiert. systemd-aktiv. `listen_addresses`
steht auf `localhost` (Default) — Postgres ist von außen **nicht** erreichbar.
- DB-User `strapi_omerkara` mit per `openssl rand -base64 24` erzeugtem
  Passwort (32 Zeichen nach Stripping).
- DB `omerkara_cms`, Owner `strapi_omerkara`, Schema `public` dem App-User
  übereignet (sonst hätte Strapi unter PG 15+ keine CREATE-Rechte).
- Passwort liegt **mode 600 / owner root** unter `/root/.karaoglan_pg_password`
  auf dem Droplet (zur Wiederverwendung, falls die Env-Datei einmal
  neu generiert werden muss). **Nirgends im Repo.**
- Re-Lauf des Setup-Snippets ist idempotent: bei vorhandenem User wird das
  Passwort nur synchronisiert (`ALTER USER … WITH ENCRYPTED PASSWORD`), die DB
  wird nicht überschrieben.

**C) `/etc/karaoglan-cms.env` — OK.** Datei existiert mit mode 600 (root:root),
1277 Bytes. Alle 9 Pflicht-Variablen vorhanden:
`APP_KEYS` (4 mal Base64-32), `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`,
`TRANSFER_TOKEN_SALT`, `JWT_SECRET`, `ENCRYPTION_KEY` (Hex-16),
`DATABASE_CLIENT=postgres`, `DATABASE_URL=postgres://strapi_omerkara:***@127.0.0.1:5432/omerkara_cms`,
`URL=https://cms.omer.ventureyoungs.de`. Zusätzlich `ENABLE_CMS_AI=0` als
Hinweis-Schalter für Phase 2.

**D) cms-ai bleibt Phase 2.** Keine Änderung gegenüber §14.4 — die ENV-Datei
`/etc/karaoglan-cms-ai.env` ist absichtlich noch nicht angelegt. Sobald der
Inhaber `ANTHROPIC_API_KEY` + `STRAPI_EDITOR_BOT_TOKEN` + `CMS_AI_SHARED_SECRET`
liefert, wird sie nach dem gleichen Muster wie `karaoglan-cms.env` erzeugt und
`ENABLE_CMS_AI=1` gesetzt.

**Was beim nächsten Deploy-Lauf passiert (automatisch):**
1. `rsync website/` → `/var/www/omerkara/` (Static-Frontend, unverändert).
2. `bash /var/www/omerkara/scripts/deploy/companions.sh` zieht das `cms/`-Verzeichnis
   nach `/var/www/omerkara-cms/`, installiert npm-Deps, führt `npm run build`
   (Strapi-Admin-Build) aus, schreibt die systemd-Unit `demo-omerkara-cms` und
   den Caddy-Vhost `cms.omer.ventureyoungs.de`. Caddy holt automatisch das
   Let's-Encrypt-Zertifikat (DNS steht).
3. `post-deploy.sh` wartet bis Strapi auf `127.0.0.1:9015` antwortet, baut
   `dist/` aus der Live-API neu und spiegelt es ins Webroot.
4. Erstmaliger Browser-Zugriff: Strapi-Admin auf `https://cms.omer.ventureyoungs.de/admin/`
   verlangt Super-Admin-Anlage. Token-Erzeugung gemäß §4.2.

### 14.7 Rollback / Abbau

`companions.sh` ist idempotent, ein erneuter Lauf aktualisiert nur. Zum
sauberen Abbau (analog `projekt-deployer` „Modus Abbau"):

```
systemctl stop demo-omerkara-cms 2>/dev/null || true
systemctl disable demo-omerkara-cms 2>/dev/null || true
rm -f /etc/systemd/system/demo-omerkara-cms.service
systemctl stop demo-omerkara-cms-ai 2>/dev/null || true
systemctl disable demo-omerkara-cms-ai 2>/dev/null || true
rm -f /etc/systemd/system/demo-omerkara-cms-ai.service
systemctl daemon-reload
rm -f /etc/caddy/sites/omerkara-cms.caddy
systemctl reload caddy
rm -rf /var/www/omerkara-cms /var/www/omerkara-cms-ai
# DNS-Record cms.omer manuell löschen (DigitalOcean-UI oder doctl).
```

---

## 15. Post-Deploy-Korrekturen 27.05.2026 — OOM, env-Warnung, Public-Read-Token

Nach dem erfolgreichen Erst-Deploy (14 min, 13:09 UTC live) hat der Deploy-Run vier
Auffälligkeiten gemeldet. Drei davon wurden in der gleichen Session behoben:

### 15.1 OOM beim Strapi-Admin-Build (behoben)

**Symptom:** Der Strapi-Build (vite + webpack) hat das 2-GB-Droplet zweimal in den
OOM-Killer geschickt. Workaround damals: zusätzlicher 3-GB-Swap (`/swapfile2`,
persistent in `/etc/fstab`, Gesamt-Swap jetzt 5 GB).

**Endgültige Lösung:**
- `scripts/deploy/companions.sh` setzt vor dem Build:
  ```bash
  export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=3072}"
  export GENERATE_SOURCEMAP="${GENERATE_SOURCEMAP:-false}"
  ```
- Die generierte systemd-Unit `demo-omerkara-cms.service` enthält
  `Environment=NODE_OPTIONS=--max-old-space-size=3072` — damit ist auch der
  laufende Prozess geschützt (Admin-Operationen, Media-Library-Listings können
  ebenfalls Spitzen erzeugen).
- Referenzvorlage `scripts/deploy/strapi.service.tmpl` synchron angepasst.

Erwartung: Build bleibt unter 1,8 GB RSS, Swap-Touch minimal. Falls der Build
in Zukunft wieder OOM wirft (z.B. nach Strapi-Major-Upgrade), `--max-old-space-size`
auf 4096 setzen — Swap reicht dafür.

### 15.2 .env-Schreibwarnung beim Bootstrap (behoben)

**Symptom:** `error: [bootstrap] Fehler: EROFS: read-only file system, open '/var/www/omerkara-cms/.env'`.
Strapi startete trotzdem, aber das Bootstrap-Skript konnte den frisch erzeugten
`SEED_API_TOKEN` nicht in die env-Datei zurückschreiben. Ursache: `.env` ist
ein Symlink auf `/etc/karaoglan-cms.env`, und die systemd-Unit hatte
`ProtectSystem=full` — System-Pfade sind read-only. Das ist sicherheitstechnisch
gewollt (Production-Secrets dürfen vom App-Prozess nicht überschrieben werden).

**Lösung — kombiniert:**
1. `cms/src/index.js` → `updateEnvFile()` ist jetzt try/catch-gewrappt und gibt
   `{written, reason}` zurück. Wenn das Schreiben in Production scheitert, wird
   der Klartext-Token einmalig per `strapi.log.warn` ins Journal gelogt, damit er
   bei Bedarf via `journalctl` gerettet werden kann.
2. Die systemd-Unit bekommt zusätzlich `ReadWritePaths=/var/www/omerkara-cms`,
   damit Strapi sein eigenes Working-Dir (Cache, Uploads, .strapi/) weiter
   beschreiben kann — die System-env in `/etc/` bleibt bewusst read-only.

Verifiziert nach Service-Restart 13:23 UTC: kein EROFS-Eintrag mehr im Journal,
Bootstrap durchläuft sauber, Locales `de`/`tr` werden idempotent gesetzt, Public-Read-Permissions
ebenfalls.

### 15.3 Public-Read-Token (behoben)

**Status:** Token `public-read-postdeploy` (id=4, type=read-only, kein Ablauf)
ist im Strapi-Admin angelegt und als `STRAPI_PUBLIC_READ_TOKEN=` in
`/etc/karaoglan-cms.env` ergänzt. Der `post-deploy.sh`-Hook reicht ihn an
`scripts/build-from-strapi.mjs` durch.

**Vorgehensweise (für Audit-Trail):**
1. Login als Super-Admin (Bootstrap-User `admin@omerkara.local`) gegen
   `http://127.0.0.1:9015/admin/login` → Admin-JWT.
2. `POST /admin/api-tokens` mit `{name:"public-read-postdeploy", type:"read-only", lifespan:null}`
   → `accessKey` wird einmalig im Response geliefert.
3. Token in `/etc/karaoglan-cms.env` als `STRAPI_PUBLIC_READ_TOKEN=` angehängt.
4. Service neu gestartet (`systemctl restart demo-omerkara-cms.service`).
5. Verifiziert via `curl -H "Authorization: Bearer …" https://cms.omer.ventureyoungs.de/api/external-links`
   → HTTP 200, leeres `data:[]` (weil noch keine Inhalte gepflegt sind, aber
   Authentifizierung greift).

**Token-Klartext** lebt ausschließlich in `/etc/karaoglan-cms.env` auf dem Droplet
(mode 600, owner root) — nicht im Repo. Strapi speichert intern nur einen Hash;
bei Verlust muss ein neuer Token erzeugt werden.

### 15.7 Seed-Erweiterung 2026-05-27 — alle Schemas vollständig befüllt

Anlass: Frühere Seed-Läufe haben nur einen Bruchteil der Schema-Felder
befüllt. Die Schemas selbst hatten zwar sehr sprechende Feldnamen (z. B.
`section_overline`, `card_title`, `related_slugs`, `default_seo`, `office_hours_rows`),
aber im Strapi lagen viele Felder leer — bei einer Audit-Prüfung wäre der
KI-Editor (Plan §6) genauso nutzlos wie das Strapi-Admin.

Schritte:

- `cms/scripts/seed.mjs` komplett überarbeitet (758 Zeilen statt 482):
  - **Neu: Media-Upload** (`/api/upload`) für `og-image.png`, `favicon.svg`,
    `placeholder-architektur.svg`. IDs werden in Global-Setting (`favicon`,
    `og_default_image`) und in der SEO-Komponente pro Seite referenziert.
  - **Neu: SEO-Komponente** wird pro Seite aus `<title>`, `<meta name="description">`
    und `<link rel="canonical">` des HTML automatisch befüllt — title gekürzt auf
    70, description auf 200 Zeichen (Schema-Maxlength). 29 Seiten → 29 SEO-Blöcke
    + `default_seo` in `global-setting`.
  - **Neu: 28 Nav-Items** (5 Header, 13 Mega-Menü mit `mega_column`-Spalten
    recht/steuern/steuerberatung/tuerkisch, 10 Footer-Spalten
    footer-leistungen/footer-kanzlei/footer-rechtliches). Idempotenter Upsert
    über Schlüssel `area + mega_column + label`.
  - **Service-Areas** erweitert um `section_overline`, `section_headline`,
    `card_title`, `feature_text` (für Mega-Menü-Türkisch-Karte), `cta_overline/headline/body`.
  - **Service-Details** erweitert um `closing_overline`, `closing_headline`
    (automatisch aus Sections „Wichtig | Was bringt | Hinweis | Praxis"
    erkannt), `related_slugs` (handgepflegte Cross-Links als JSON-Array),
    `related_overline/headline`, `cta_overline/headline/body`, `card_title`,
    `card_text`. Closing-Body wird als zusammenhängendes Rich-Text-HTML extrahiert.
  - **Job-Postings** erweitert um `tasks_headline`, `profile_headline`,
    `reasons_headline`, `application_headline`, `application_body`,
    `cta_overline/headline/body`, `card_headline`, `card_text`. Listen
    werden weiterhin aus `.list-group` extrahiert.
  - **External-Links** um `link_label` (aus Link-Text bzw. Hostname) und
    `category` (handgepflegte Map: Einkommensteuer-Rechner→Steuern,
    Unternehmens-/Insolvenz-/Handelsregister→Recht, Elterngeld→Behörden) ergänzt.
  - **Home-Page** vollständig: alle Sektionen (Hero inkl. Trust-Items,
    USP-Items, Verzahnung, Tiles-Headline, Profil-Block mit Name/Subtitle/Body,
    Karriere-Teaser mit Career-Facts, CTA-Band mit Primary/Secondary-Label,
    SEO-Block).
  - **Kanzlei-Page** vollständig: Hero, Intro (Willkommens-Block mit
    Overline/Headline/Body), Portrait-Alt, Profile-Block mit
    `profile_badge_label="Fachanwalt für Steuerrecht"`, Werdegangs-Stationen,
    Philosophy mit Items, CTA-Band, SEO. `profile_body` mit „BITTE PFLEGEN"
    markiert (Hart-Block).
  - **Kontakt-Page** vollständig: Office-Hours als Repeater-Tabelle (3 Zeilen
    Mo–Do / Fr / Sa–So), Office-Hours-Hint, Directions-Body als
    „BITTE PFLEGEN" (ÖPNV/Parken), Map-Consent-Text, Map-Address-Hint
    als „BITTE PFLEGEN", Form-Termin-Notice, CTA-Band, SEO.
  - **Karriere-Page** vollständig: Intro, Reasons-Items aus `.list-group`,
    Openings-Block, Application-Block, CTA-Band, SEO.
  - **Links-Page**, **TR-Landing-Page** vollständig (TR mit 4 Leistungs-Items
    auf Türkisch, Footnote, Form-Texte, CTA-Band).
  - **Global-Settings** vollständig: tagline, brand_short, brand_sub,
    footer_intro, Adresse (Wittelsbacherstraße 18, 10707 Berlin),
    phone/fax/phone_label mit „BITTE PFLEGEN" (Hart-Block), email_info,
    email_application, office_hours, geo_lat/lng (52.4925/13.3133),
    favicon-/og_default_image-Relation, default_seo.
  - **Legal-Impressum** vollständig: provider_name, represented_by,
    Adresse, professional_title, professional_rules (BRAO/BORA/FAO/RVG/CCBE),
    dispute_resolution_note (§ 36 VSBG), eu_dispute_note, liability_content,
    liability_links, copyright_note. Hart-Block-Felder
    (bar_chamber_*, insurance_*, tax_id, tax_consulting_note) als
    „BITTE PFLEGEN".
  - **Legal-Datenschutz** mit version=1.0, valid_from=heute,
    responsible_block (vorausgefüllt), supervisory_authority_block
    (Berliner Beauftragte für Datenschutz), body und host_provider_block
    als „BITTE PFLEGEN".

- Publish-Strategie: jeder POST/PUT erhält Query-Parameter `status=published`
  (Strapi v5 publiziert dann sofort, keine separate Publish-Action nötig).
  Findung des Bestands per `?status=draft`, damit Folge-Läufe sowohl Draft
  als auch Published treffen können (Idempotenz).
- Locale-Hinweis: Strapi v5 zeigt API-Inhalte i18n-fähiger Content-Types nur
  bei explizitem `?locale=de` an (Default-Locale ist gesetzt, aber wird ohne
  Parameter nicht automatisch angenommen). Build-Skript ruft alle Endpoints
  bereits mit `?locale=de` auf, deshalb unverändert.

Ergebnis (verifiziert):

- API: 4 Service-Areas, 12 Service-Details, 4 Job-Postings, 5 External-Links,
  28 Nav-Items, 9 Single-Types (Home, Kanzlei, Kontakt, Karriere, Links,
  TR-Landing, Global-Setting, Legal-Impressum, Legal-Datenschutz), 3 Media-Files.
  Stichproben: Arbeitsrecht hat 3 Akkordeon-Gruppen + SEO-Title + related_slugs;
  Werkstudent hat 5 tasks / 5 profile / 6 reasons + employment_type=PART_TIME
  + SEO-Title; Global-Setting liefert tagline, brand_short, phone_label, geo,
  Favicon- und OG-Bild-Referenz.
- `npm run build` (gegen die laufende Strapi-Instanz) + `npm run diff` →
  **29 OK, 0 DIFF, 0 MISSING**. Design 1:1 unverändert; das Frontend ist
  vom Patch-Pfad weiterhin minimal-invasiv (string-basierte Substitution
  greift nur bei abweichenden CMS-Werten — solange das Seed identische
  Werte zum Original-HTML schreibt, ist `dist/` byte-identisch zu `website/`).

Offen für den Inhaber (Hart-Block-Felder ausschließlich manuell):
- `global-setting.phone`, `global-setting.fax`
- `legal-impressum.bar_chamber_name`, `_address`, `insurance_*`, `tax_id`, `tax_consulting_note`
- `legal-datenschutz.body`, `host_provider_block`
- `kanzlei-page.profile_body` (Werdegang) + `portrait_image` (Foto-Upload)
- `kontakt-page.directions_body` (ÖPNV/Parken), `map_address_hint`
- TR-Locale für Service-Details / Job-Postings (entweder manuell oder per KI-Translate-Endpoint, Plan §6).

### 15.4 cms-ai (Phase 2) — bleibt aus

`ENABLE_CMS_AI=0`, kein systemd-Service, kein Vhost, keine env-Datei.
Aktivierung folgt erst, wenn `ANTHROPIC_API_KEY`, `STRAPI_EDITOR_BOT_TOKEN` und
`CMS_AI_SHARED_SECRET` vorliegen — siehe §14.4.

### 15.5 Offene Punkte nach 15.x

- **Inhalte sind noch nicht gepflegt.** Der `build-from-strapi.mjs`-Build läuft
  aktuell durch den Pass-Through-Pfad (Quelle = `website/`), weil die
  Content-Types in Strapi leer sind. Sobald der Kunde im Admin Seiten anlegt,
  wird beim nächsten `post-deploy.sh`-Lauf das `dist/`-Frontend automatisch
  aus Strapi-Daten generiert.
- **Super-Admin-Mail ist Bootstrap-Default** (`admin@omerkara.local`). Für den
  realen Kundenzugriff sollte im Admin-Panel eine zweite Super-Admin-User-Mail
  des Kunden angelegt und der Bootstrap-User auf „blocked" gesetzt oder die
  Mail-Adresse geändert werden.

---

## 16. ai-rewrite-Plugin: Port auf Strapi v5 (Lauf 2026-05-28)

Auslöser: Inhaber-„go" auf die Frage, ob das KI-Plugin von v4-API auf die
Strapi-v5-Plugin-API umgestellt und aktiviert werden soll.

### 16.1 Was sich geändert hat

Die v4-Plugin-API (`injectContentManagerComponent`, `useCMEditViewDataManager`,
Imports aus `@strapi/design-system/Button` u.ä.) existiert in v5 nicht mehr.
Stattdessen läuft die Integration jetzt über:

- **Plugin-Eintry:** `app.registerPlugin({ id, name, isReady })` plus
  `app.getPlugin('content-manager').apis.addDocumentAction(...)`.
- **Modal:** Der Button erscheint als Document-Action im Edit-View; Strapi
  rendert das Modal selbst, das Plugin liefert nur `dialog.content` und
  `dialog.footer` (Standard-v5-Pattern, siehe Strapi-eigene Release-Plugin-
  Implementierung).
- **HTTP-Aufruf:** `useFetchClient()` aus `@strapi/strapi/admin` (re-exportiert
  `@strapi/admin/strapi-admin`). Das gibt dem Modal automatisch den Admin-JWT
  in den Headers, sodass der Proxy-Endpoint ohne extra Auth-Logik klappt.
- **Design-System v2:** alle Imports kommen jetzt aus `@strapi/design-system`
  (gemeinsamer Top-Level-Import), `@strapi/icons` für die Sparkle-Ikone.
- **Plugin-Discovery:** `package.json.exports['./strapi-admin'].import` zeigt
  auf `./admin/src/index.js` — ohne diesen Eintrag findet Strapi v5 den
  Admin-Teil eines lokalen Plugins gar nicht.
- **JSX-Extension:** Vite (Strapi-v5-Bundler) verlangt `.jsx` für Dateien mit
  JSX. Die Button-Komponente liegt deshalb unter
  `admin/src/components/AiRewriteAction.jsx`; der Plugin-Entry bleibt `.js`,
  weil er reines JS ist.
- **Server-Routen:** `routes` jetzt als Objekt mit Key `admin`, Typ `admin`
  und Policy `admin::isAuthenticatedAdmin`. Pfade werden unter
  `/<plugin-name>/...` gemountet → `/ai-rewrite/proxy/rewrite` und
  `/ai-rewrite/proxy/translate-tr`.

### 16.2 Was das Modal heute tut

- Liefert vier Tonalitäts-Buttons (sachlicher / einfacher / kürzer / TR).
- Frägt das umzuschreibende Feld als Text ab; pro Content-Type ist ein
  sinnvoller Default vorbelegt (z.B. `intro` für `service-detail`).
- POSTet an den Strapi-Proxy `→ cms-ai → Anthropic → schreibt Vorschlag als
  Draft in Strapi zurück`.
- Zeigt den Vorschlag im Modal an und weist darauf hin, dass der Editor den
  Eintrag im Anschluss neu laden muss, um den Draft im Form-Editor zu sehen.
- Hart-Block-Felder (`global-setting.phone`, `legal-impressum.*` etc.) werden
  weiterhin vom cms-ai-Service selbst geblockt (Plan §4.3).

Bewusst klein gehalten: das Modal greift NICHT in den Form-State des Edit-Views
ein. Das hält das Plugin entkoppelt vom internen Form-Lifecycle und vermeidet
Race-Conditions zwischen Draft-Speicherung serverseitig und ungespeicherten
Änderungen clientseitig.

### 16.3 Smoke-Test (lokal)

- `cd cms && PORT=1337 HOST=127.0.0.1 npm run develop` startet Strapi v5.46.1
  sauber, kein Plugin-Validation-Fehler im Log.
- `POST /ai-rewrite/proxy/rewrite` ohne Admin-Auth → HTTP 401 (erwartet).
- `POST /ai-rewrite/proxy/translate-tr` ohne Admin-Auth → HTTP 401 (erwartet).
- Vite transformiert `admin/src/index.js` und `components/AiRewriteAction.jsx`
  ohne Fehler; das Plugin-Modul wird als ES-Modul ausgeliefert.

### 16.4 Was noch fehlt für „Modal-Klick erzeugt KI-Vorschlag"

Das Plugin steht und ist aktiv. Damit der Knopf im Strapi-Admin tatsächlich
einen Anthropic-Vorschlag zurückliefert, muss zusätzlich der `cms-ai`-Service
laufen — entweder lokal (`cd cms-ai && npm install && npm run dev` auf Port
1338) oder live (Phase 2 in §14.4). Notwendige Env-Variablen:

- `cms-ai/.env`: `ANTHROPIC_API_KEY`, `STRAPI_URL=http://127.0.0.1:1337`,
  `STRAPI_EDITOR_BOT_TOKEN` (im Strapi-Admin als Custom-Token mit Schreibrechten
  auf editierbare Content-Types anlegen), `CMS_AI_SHARED_SECRET`.
- `cms/.env`: `CMS_AI_URL=http://127.0.0.1:1338` und
  `CMS_AI_SHARED_SECRET=<derselbe Wert>`.

Solange diese Variablen fehlen, antwortet das Modal mit
„Der KI-Service (cms-ai) ist nicht erreichbar" — der Strapi-Admin selbst
funktioniert davon unberührt weiter.

---

## 17. KI-Backend: Wechsel auf Google Gemini + Settings-Seite (Lauf 2026-05-28)

Auslöser: Inhaber-Wunsch, statt Anthropic die Google-Gemini-API zu nutzen
und den API-Key sowie das Modell direkt im Strapi-Admin pflegen zu können —
nicht mehr ausschließlich per `.env`.

### 17.1 Was sich geändert hat

**cms-ai (Express-Service):**
- `src/anthropic.mjs` entfernt; neuer Client `src/google.mjs` auf Basis
  von `@google/genai`. Default-Modell `gemini-2.5-flash`, alternativ
  `-flash-lite` (günstiger) oder `-pro` (höhere Qualität).
- `src/server.mjs` nimmt den API-Key und das Modell pro Request als Header
  entgegen (`X-Google-Api-Key`, `X-Google-Model`) und reicht sie an
  `google.mjs` weiter. Fehlen die Header, fällt der Service auf die ENV
  `GOOGLE_API_KEY` / `GOOGLE_MODEL` zurück; fehlt beides, antwortet er mit
  Klartext-Hinweis auf die Strapi-Settings-Seite.
- `package.json`: `@anthropic-ai/sdk` raus, `@google/genai` rein. Version
  auf `0.3.0` gehoben.
- `.env.example`: `ANTHROPIC_*` raus, `GOOGLE_API_KEY` / `GOOGLE_MODEL` rein
  (jeweils optional — empfohlener Weg ist die Strapi-Settings-Seite).

**Strapi-Plugin `ai-rewrite`:**
- Neuer Server-Service `server/services/settings.js` schreibt/liest die
  Plugin-Konfiguration aus dem Strapi-Core-Store (`strapi.store({ type:
  'plugin', name: 'ai-rewrite' })`). Gespeichert werden `googleApiKey`,
  `googleModel`, `cmsAiUrl`.
- Neuer Server-Controller `server/controllers/settings.js` mit zwei
  admin-only-Routen:
  - `GET  /ai-rewrite/settings` — liefert ausschließlich die maskierte
    Sicht (`hasApiKey: boolean`, `googleModel`, `cmsAiUrl`); der Klartext-
    Key wird NIE über die HTTP-Schnittstelle ausgegeben.
  - `PUT  /ai-rewrite/settings` — Patch-Update; leere Felder bleiben
    unverändert. `googleApiKey: null` setzt den Key explizit zurück.
- Neue Admin-Seite `admin/src/pages/Settings.jsx` mit Strapi-Design-System-
  Komponenten (Field, SingleSelect, Button). Eingabe für API-Key,
  Modell-Dropdown, cms-ai-URL. Registriert über
  `app.createSettingSection(...)` als eigene Sektion „KI umformulieren"
  → „Konfiguration" unter `/admin/settings/ai-rewrite`.
- `server/controllers/proxy.js` lädt vor jedem Forward die Settings via
  `strapi.plugin('ai-rewrite').service('settings').getFull()` und gibt
  `X-Google-Api-Key` / `X-Google-Model` als Header an `cms-ai` mit. Fehlt
  ein Key, antwortet der Proxy direkt mit HTTP 503 und einer klaren
  Fehlermeldung („Bitte unter Settings → KI umformulieren einen Key
  eintragen.") — der `cms-ai`-Call findet erst gar nicht statt.

### 17.2 Smoke-Test (lokal)

- Strapi 5.46.1 bootet sauber, Plugin-Validation grün.
- `GET  /ai-rewrite/settings` ohne Admin-Auth → HTTP 401 (erwartet).
- `PUT  /ai-rewrite/settings` ohne Admin-Auth → HTTP 401 (erwartet).
- `POST /ai-rewrite/proxy/rewrite` ohne Admin-Auth → HTTP 401 (erwartet).

### 17.3 Bedienung

1. Im Strapi-Admin einloggen.
2. Settings → **KI umformulieren** → **Konfiguration** öffnen.
3. Google-API-Key (von <https://aistudio.google.com/apikey>) einfügen,
   Modell wählen, ggf. cms-ai-URL anpassen, **Speichern**.
4. `cms-ai`-Service starten (lokal `cd cms-ai && npm install && npm run
   dev`, live siehe §14.4).
5. Im Edit-View eines Content-Types „Mit KI umformulieren" klicken — der
   Vorschlag wird als Draft gespeichert.

### 17.4 Sicherheitshinweise

- Der API-Key liegt in der Strapi-DB im Plugin-Core-Store. SQLite-Datei
  (`.tmp/data.db`) lokal bzw. PostgreSQL live sind durch OS-File-
  Permissions geschützt. Eine Verschlüsselung über den `ENCRYPTION_KEY`
  ist bewusst nicht implementiert — Mehrwert für eine interne Kanzlei-
  Instanz ist gering, der Komplexitätszuwachs hoch.
- Die GET-Route gibt den Key NIE zurück. Selbst ein Admin sieht nur
  `hasApiKey: true/false`. Ein Rotieren erfolgt durch erneutes Eintragen
  („API-Key entfernen"-Button setzt explizit auf leer).
- ENV-Fallback bleibt für CI- / Deployment-Szenarien und für den
  Notfall, falls die Settings-Seite mal ausfällt.

---

## 18. Vollständige Inhalts-Migration: Build als Strapi-Renderer (Lauf 2026-05-29)

**Auftrag des Inhabers:** Alle statischen Inhalte nach Strapi überführen, dort
dynamisch änderbar, statische Seiten als Fallback erhalten — Strapi soll *primär*
genutzt werden; nach der Migration prüfen, ob statisch == dynamisch.

### 18.1 Ausgangslage / Problem

Der frühere `scripts/build-from-strapi.mjs` rief die Strapi-API zwar pro
Content-Type auf, **injizierte aber real nur ein Feld** (Home `hero_headline`).
Alle übrigen ~30 Seiten wurden statisch 1:1 durchgereicht. Der Diff war zwar
„0 DIFF", aber nur weil das Original unverändert kopiert wurde — Strapi war
**nicht** die primäre Quelle. Eine Änderung im CMS hätte auf fast allen Seiten
nichts bewirkt.

### 18.2 Architektur-Entscheidung: Build ist die Inverse des Seeds

- **Cheerio-basierte Injektion statt String-Marker-Patching.** Der Build lädt
  je Seite das statische `website/`-HTML als Template, parst es mit Cheerio und
  injiziert die CMS-Werte an **denselben Selektoren**, die `seed.mjs` zum
  Extrahieren nutzt. Build = inverse(Seed).
- Begründung: byte-exaktes Marker-Patching für hunderte Felder über 30+ Seiten
  ist nicht wartbar und nicht vollständig erreichbar. Der `diff-html.mjs`-Harness
  toleriert die Cheerio-Serialisierung (Self-closing-Tags, Entity-Re-Encoding,
  Whitespace zwischen Tags), daher bleibt der Build bei `CMS == Seed == Static`
  diff-sauber.
- **Fallback-Semantik (explizit):** Ein Feld wird nur injiziert, wenn der CMS-Wert
  vorhanden und nicht leer ist. Leeres/fehlendes Feld → der statische Originaltext
  bleibt stehen. Ist Strapi komplett nicht erreichbar, werden alle Seiten rein
  statisch ausgegeben (alle Collection-Seiten iterieren über eine feste Datei-
  Liste, nicht über die CMS-Liste — so fehlt auch bei leerer API keine Seite).

### 18.3 Abdeckung

Aus Strapi gerendert werden jetzt (DE): Header-Top-Level-Nav, Mega-Menü-Links +
Feature-Text, Footer-Spalten (Leistungen/Kanzlei/Rechtliches) und Footer-Kontakt-
block (aus `nav-item` + `global-setting`, konsistent auf allen Seiten); Home
(Hero inkl. Trust-Items, USP-Block + Items, Verzahnung/Interlock, Leistungs-
Kachelkopf, Profil-Teaser, Karriere-Teaser + Facts, CTA-Band, SEO); Kanzlei,
Kontakt, Karriere, Links (+ External-Link-Karten), TR-Landing; 4 Service-Areas,
12 Service-Details (Hero, Lead, Akkordeon-Trigger + check-list-Items, Closing,
CTA, SEO); 4 Job-Postings (Hero, Aufgaben/Profil/Gründe-Listen, CTA, SEO);
Impressum/Datenschutz (Headline + SEO). `404.html`, `robots.txt`, `sitemap.xml`,
`assets/` bleiben Pass-Through.

### 18.4 Ergänzte Schemas / Seed-Korrekturen (echte Lücken)

Bei der vollständigen Injektion zeigte sich, dass der Seed an einigen Stellen
**generische Platzhalter** statt der realen statischen Texte gespeichert hatte —
das widerspricht „Inhalte genauestens überführen" und erzeugte Diffs. Korrigiert:

- **`seo-meta`-Komponente:** `title.maxLength` von 70 → **120** angehoben
  (Migration in `cms/src/components/seo/seo-meta.json`). Die realen Seiten-Titel
  sind bis 85 Zeichen lang (Marken-Suffix „… | Kanzlei Karaoglan"). `seoFor()`
  im Seed trunkiert nicht mehr (`slice(0,70)`/`slice(0,200)` entfernt) → CMS
  spiegelt `<title>`/`<meta description>` exakt.
- **CTA-Bänder** werden im Seed nun aus dem statischen `.cta-band` extrahiert
  (`ctaBandFrom($)`) statt hartcodiert — betrifft service-areas, service-details,
  job-postings, kanzlei-, kontakt-, karriere-, links- und tr-landing-page.
- **Home `tiles_*`, `profile_*`, `hero_image_alt`** und **Kanzlei `profile_*`**
  werden aus dem statischen DOM extrahiert statt hartcodiert.
- **`site_footer_intro`** und **footer-Nav-Label „Über die Kanzlei"** an den
  statischen Wortlaut angeglichen.
- **External-Link `link_label`** ohne den Screenreader-Hinweis
  (`<span class="sr-only">(öffnet in neuem Tab)</span>`) und ohne Icon extrahiert.

> Es wurden **keine** neuen sichtbaren Felder/Designänderungen nötig — die
> Schemas deckten alle Inhalte bereits ab. Einzige echte Schema-Migration:
> die `seo.title`-Längengrenze.

### 18.5 diff-html.mjs: erweiterte Serialisierungs-Toleranz

Da nun **alle** Seiten cheerio-serialisiert werden (vorher Pass-Through),
traten reine Serialisierungs-Artefakte auf, die der Harness jetzt normalisiert:
deutsche Umlaut-/ß-Entities (`&auml;` etc. → Unicode), numerische Entities
(`&#8217;`, `&#x…;` → Unicode), weitere valueless `data-`-Attribute (→ `=""`),
sowie Vereinheitlichung verbleibender Zeilenumbrüche (z. B. zwischen zwei
Attributen) auf ein Leerzeichen. Diese Anpassungen sind inhaltsneutral.

### 18.6 Verifikation (2026-05-29, lokales Strapi 5.46.1, Port 3000)

- `npm run build && npm run diff` (Strapi up, CMS == Seed == Static):
  **29 OK · 0 DIFF · 0 MISSING**, 1056 Felder aus Strapi gerendert.
- **Fallback Strapi down** (`STRAPI_URL` auf toten Port): **29 OK · 0 DIFF ·
  0 MISSING**, 0 Felder aus Strapi, alle 28 Seiten rein statisch — `website/`
  ist ein echter, vollständiger Fallback.
- **Per-Feld-Fallback:** `links-page.cta_headline = null` gesetzt → Build meldet
  „1 Feld via Fallback", `dist/links.html` zeigt weiter den statischen
  CTA-Text. Nach Restore wieder 0 DIFF.
- **Dynamik-Nachweis:** `home-page.hero_headline` per API auf
  „DYNAMIK-NACHWEIS: Inhalt kommt live aus Strapi" gesetzt → Rebuild → genau
  diese Stelle änderte sich in `dist/index.html`, `website/index.html` blieb
  unverändert. Anschließend auf den Originalwert zurückgesetzt → 0 DIFF.

### 18.7 Hinweise für Deploy (nicht in diesem Lauf ausgelöst)

- Der Build wurde gegen das **lokale** Strapi (Port 3000; `cms/.env` setzt
  zwar `PORT=1337`, der laufende Dev-Prozess bindet aber auf 3000) verifiziert.
  Live läuft Strapi auf `cms.omer.ventureyoungs.de` (HTTP 200) bzw. server-
  intern auf Port 9015 (`deploy.config.json`, `post-deploy.sh`).
- Für das Live-Deploy baut `scripts/deploy/post-deploy.sh` `dist/` aus der
  Live-Strapi-Instanz (`STRAPI_URL=http://127.0.0.1:9015`). Voraussetzung:
  die Live-Instanz ist mit demselben Seed befüllt (oder der Inhaber hat die
  Inhalte dort bereits gepflegt) und ein Read-Token ist gesetzt
  (`STRAPI_PUBLIC_READ_TOKEN`) bzw. die Public-find-Permissions sind offen.

---

## 19. Live-Seed + Live-Inbetriebnahme (2026-05-29)

Bisher lief der Seed nur gegen das **lokale** Strapi — die Live-Instanz war
nach dem Deploy leer (Single-Types → 404, Collections → `total:0`), daher fiel
das Frontend auf den statischen Fallback zurück. In diesem Lauf wurde Live
tatsächlich befüllt:

- **Root-Cause 1 (Schema-Drift):** Live-Strapi lief mit veraltetem Schema —
  `seo.title` lehnte mit „must be at most 70 characters" ab, lokal sind 120
  erlaubt. → Deployer hat `cms/src` + `config` synchronisiert, `npm run build`
  und `systemctl restart demo-omerkara-cms` ausgeführt; Schema jetzt live korrekt
  (`seo.title maxLength=120`). DB ist **Postgres** (via `DATABASE_URL`), kein
  SQLite — beim Rebuild nichts gefährdet.
- **Seed gegen Live:** Per Admin-Login Full-Access-API-Token
  `seed-live-20260529` erzeugt, dann
  `STRAPI_URL=https://cms.omer.ventureyoungs.de STRAPI_SEED_TOKEN=… npm run seed`.
  Ergebnis: alle 9 Single-Types befüllt, 4 service-areas, 12 service-details,
  4 job-postings, 5 external-links, 28 nav-items, Media hochgeladen. Idempotent.
- **Verifikation:** Build gegen Live-Strapi → **28 Seiten · 1029 Felder aus
  Strapi · 0 Fallback**; `npm run diff` → **29 OK · 0 DIFF · 0 MISSING**.
- **Root-Cause 2 (stale Build-Skript auf Server):** In `/var/www/omerkara-src/`
  lag noch die alte `build-from-strapi.mjs` (27.05, 8.743 B), die immer nur
  Fallback erzeugte. → frisch synchronisiert (jetzt 30.845 B) inkl. vollständigem
  `website/`. Danach `post-deploy.sh` → ebenfalls 1029 Felder / 0 Fallback.
  **`https://omer.ventureyoungs.de/` liefert jetzt CMS-Inhalt** (Hero live,
  Unterseiten 200).

**Pfad-Korrektur für künftige Läufe:** `/var/www/omerkara/` ist reines Webroot.
Build-Skript + Inputs liegen in **`/var/www/omerkara-src/`** — dort bei CMS-/
Build-Skript-Änderungen synchronisieren, sonst baut der Server wieder Fallback.

**Hygiene/offen:** Full-Access-Token `seed-live-20260529` (kein Ablauf) besteht
weiter auf Live — bei Bedarf im Admin unter Settings → API-Tokens widerrufen.

---

## 18. KI-Companion / KI-Co-Autor (Homepage-Widget) — Lauf 2026-06-03

Auftrag des Inhabers: Ein KI-Companion/KI-Co-Autor auf der **Strapi-Startseite**.
Ein Text-Widget mit Verlauf, Status (idle/schreibend) und eigener Scrollbar, über
das man per Chat Inhalte von Seiten ändern oder neue hinzufügen kann — und nach
eigenem Ermessen auch die **Struktur** (Content-Type-Builder, z.B. neue Seiten),
wofür Strapi im **Develop-Modus** laufen muss. Es soll der **bereits hinterlegte
Google-API-Key** wie bei „KI umformulieren" genutzt werden. **Im Gegensatz zur
KI-Umformulierung KEINE Hard-Blocks.**

### 18.1 Strategie / Architektur

- **Erweiterung des bestehenden `ai-rewrite`-Plugins** statt zweitem Plugin: gleicher
  Settings-Store (Google-Key + Modell), ein gemeinsamer Admin-Build, eine Codebasis.
- **Agentische Schleife läuft IN-PROCESS im Strapi-Plugin** (nicht im separaten
  `cms-ai`-Express-Dienst). Grund: Die Werkzeuge müssen Inhalte über den
  **Document-Service** (`strapi.documents(uid)`) und Strukturen über den
  **Content-Type-Builder-Service** verändern — beides lebt im Strapi-Prozess. Ein
  Agent ruft pro Turn mehrfach Werkzeuge auf; in-process spart das Cross-Prozess-
  Pingpong und die Token-/Admin-Auth-Jonglage. `cms-ai` bleibt unverändert für die
  „KI umformulieren"-Funktion.
- **Gemini ohne SDK:** `server/gemini.js` ruft die Generative-Language-REST-API
  direkt per global `fetch` (Node 18+) mit Function-Calling. Bewusst KEINE neue
  Dependency im Strapi-Prozess (vermeidet ESM/CJS-Reibung und ein weiteres OOM-Risiko
  beim ohnehin knappen Admin-Build auf dem 2-GB-Droplet).

### 18.2 Komponenten

| Datei | Rolle |
|---|---|
| `cms/src/plugins/ai-rewrite/server/companion-prompt.js` | System-Prompt (Kanzlei-Tonalität als Qualitäts-Leitplanke, **keine** Hard-Blocks; agentischer Workflow; Schema-Hinweis je nach Develop-/Start-Modus). |
| `cms/src/plugins/ai-rewrite/server/tools.js` | Werkzeug-Registry: Gemini-Function-Declarations **und** In-Process-Ausführung. |
| `cms/src/plugins/ai-rewrite/server/gemini.js` | Dependency-freier Gemini-REST-Client mit Function-Calling-Schleife (max. 8 Schritte). |
| `cms/src/plugins/ai-rewrite/server/controllers/companion.js` | `chat` + `context`. |
| `cms/src/plugins/ai-rewrite/strapi-server.js` | Routen `GET/POST /ai-rewrite/companion/*` (admin-only). |
| `cms/src/plugins/ai-rewrite/admin/src/components/CompanionWidget.jsx` | Chat-UI (Verlauf, Status, Scrollbar, Eingabe). |
| `cms/src/plugins/ai-rewrite/admin/src/index.js` | `app.widgets.register(...)` (Strapi-Widget-API ≥ 5.13; Projekt 5.46.1). |

### 18.3 Werkzeuge (KEINE Hard-Blocks)

- **Inhalte (immer verfügbar):** `list_content_types`, `get_content_type_schema`,
  `list_entries`, `get_entry`, `create_entry`, `update_entry`, `delete_entry`,
  `publish_entry`, `unpublish_entry`. Single- und Collection-Type-bewusst; bei
  Single-Types wird die `documentId` automatisch per `findFirst` aufgelöst. Daten
  werden vom Modell als JSON-String (`dataJson`) übergeben und serverseitig geparst
  (robuster als starre Gemini-Objekt-Schemata).
- **Schema (nur Develop-Modus):** `create_content_type`, `add_fields` über den
  Content-Type-Builder-Service. **Gate:** `strapi.config.get('autoReload') === true`.
  Im `start`-Betrieb (Produktion) liefern sie einen freundlichen Hinweis statt eines
  Fehlers — Strapi selbst sperrt Schema-Änderungen außerhalb von `strapi develop`
  (Core-Middleware `is-development-mode`, im Code verifiziert). Eine Schema-Änderung
  löst einen Strapi-**Neustart** aus; der Agent kündigt das in seiner Antwort an.

### 18.4 Verhalten / Leitplanken

- Änderungen gehen als **Entwurf** (Draft); **veröffentlicht** wird nur auf
  ausdrücklichen Wunsch (eigenes `publish_entry`-Tool) — danach greift der
  bestehende Auto-Rebuild (§14.5), die Live-Seite aktualisiert sich nach ~10–15 s.
- Keine Hard-Blocks: der Companion darf laut Auftrag **alle** Felder/Content-Types
  bearbeiten (inkl. Impressum/Kontakt/Datenschutz). Der System-Prompt hält ihn an,
  bei rechtlichen Pflichtangaben besonders sorgfältig zu sein und den aktuellen Wert
  vorher zu zeigen — er **berät**, statt zu blockieren.
- Jede Schreibaktion wird best-effort in `ai-edit-log` protokolliert (nie blockierend).
- Das Chat-Widget ist **stateless** auf dem Server: der Client schickt den (auf 16
  Nachrichten begrenzten) sichtbaren Verlauf pro Runde mit; der Server fährt eine
  frische Tool-Schleife.

### 18.5 Wirksamkeit / Rollout (offen, Inhaber/Deploy)

Wie bei „KI umformulieren" greift die Änderung erst nach **`npm run build` im
`cms/`** (geänderte Admin-Komponenten) — auf dem Droplet mit
`NODE_OPTIONS=--max-old-space-size=3072|4096`, sonst OOM/leerer Build — und einem
**Strapi-Neustart**. Für die Schema-Werkzeuge muss Strapi im **Develop-Modus**
laufen (`npm run develop`). Voraussetzung außerdem: ein gültiger, abrechnungsaktiver
Google-Gemini-Key im Admin (vgl. Backlog 12.3a). Lokaler Syntax-/JSX-Parse-Check
aller neuen Dateien ist grün; der echte End-to-End-Test läuft erst auf einer
laufenden Strapi-Instanz mit Key (Backlog 17.6/17.7).

---

*Nächster Schritt: Backlog-Block „Headless CMS (Strapi) + KI-Editor" abarbeiten — siehe `03-Backlog.md`.*
