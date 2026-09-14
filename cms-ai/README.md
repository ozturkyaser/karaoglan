# cms-ai — KI-Editor-Service für Karaoglan-CMS

Kleiner Node/Express-Service, der zwei Endpoints bereitstellt:

- `POST /api/ai/rewrite` — Umformulierung eines Textfeldes
- `POST /api/ai/translate-tr` — DE → TR Übersetzung

Der Service holt das aktuelle Feld aus Strapi, ruft die Google-Gemini-API
(Default `gemini-2.5-flash`) mit dem Kanzlei-System-Prompt auf und schreibt
den Vorschlag **als Draft** zurück in den DE- oder TR-Locale-Datensatz. Jede
Änderung wird im Strapi-Content-Type `ai-edit-log` protokolliert.

## Sicherheits-Leitplanken (Plan §4.3)

Folgende Felder dürfen **niemals** geschrieben werden — Service antwortet
mit `403`:

- `phone`, `email`, `fax`, `email_info`, `email_application`
- `address`, `street`, `postal_code`, `city`, `country_code`
- alle Felder unter Content-Type `legal-impressum`
- alle Felder unter Content-Type `legal-datenschutz`
- `tax_id`, `bar_chamber`, `insurance_*`

Außerdem: KI darf nicht `publishedAt` setzen — Vorschläge bleiben Drafts.

## Setup

```bash
cd cms-ai
cp .env.example .env
# .env mit STRAPI_EDITOR_BOT_TOKEN und CMS_AI_SHARED_SECRET befüllen.
# Google-API-Key NICHT in die .env — er wird im Strapi-Admin unter
# Settings → KI umformulieren gepflegt und vom Strapi-Proxy als Header
# X-Google-Api-Key durchgereicht. (Fallback: ENV GOOGLE_API_KEY.)
npm install
npm run start
```

Default-Port: `1338`. Das Strapi-Plugin `ai-rewrite` ruft den Service per
gespeicherter URL (Settings-Seite) bzw. ENV `CMS_AI_URL` auf — Default
`http://127.0.0.1:1338`.

## Konfiguration via Strapi-Admin

Im Strapi-Admin unter **Settings → KI umformulieren → Konfiguration**:

- **Google API-Key** — wird nie im Klartext zurückgegeben (GET liefert nur
  `hasApiKey: true/false`). Leer lassen behält den bestehenden Wert.
- **Gemini-Modell** — Dropdown: `gemini-2.5-flash` (Default), `-flash-lite`,
  `-pro`.
- **cms-ai Endpoint** — URL des Express-Services (lokal `:1338`, live
  `127.0.0.1:9016`).

Bei jedem Modal-Klick lädt der Strapi-Proxy diese Settings aus dem
Plugin-Core-Store und schickt sie als Header `X-Google-Api-Key` /
`X-Google-Model` an `cms-ai` mit. Nichts ist hardcoded.

## Auth

Der Service prüft auf:
1. Header `X-CMS-AI-Secret` muss mit `CMS_AI_SHARED_SECRET` übereinstimmen.
2. Optional IP-Whitelist über `ALLOWED_IPS`.

In Produktion: zusätzlich hinter Reverse-Proxy / Same-Origin / Basic-Auth.

## Token-Logging

Pro Aufruf wird das `usageMetadata` von Gemini protokolliert:

- `promptTokenCount` → `input_tokens`
- `candidatesTokenCount` → `output_tokens`
- `cachedContentTokenCount` → `cache_read_tokens` (nur bei expliziter
  Cached-Content-Verwendung; per Default 0)

Siehe `src/system-prompt.mjs` für den exakten Prompt.
