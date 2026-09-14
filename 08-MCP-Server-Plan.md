# 08 — MCP-Server für den KI-Autor

**Ziel:** Den KI-Autor (bislang nur im Strapi-Admin als Wizard/Widget nutzbar)
über ein **beliebiges MCP-fähiges Modell** steuerbar machen — Claude, OpenAI,
Cursor, eigene Agenten. Auftrag des Inhabers (2026-07-01): „Server-MCP".

## 1. Grundidee — dünner Adapter, keine zweite Logik

Die 12 KI-Autor-Werkzeuge existieren bereits gebündelt in
`cms/src/plugins/ai-rewrite/server/tools.js` (`buildTools(strapi, env)` →
`{ declarations, execute }`). Der Wizard ruft sie über den agentischen
Companion-Loop auf. Der MCP-Server ruft **dieselbe** `execute`-Funktion auf —
nur ohne Gemini dazwischen, weil das steuernde Modell schon der MCP-Client ist.

Dadurch gelten alle bestehenden Leitplanken automatisch mit:
- Reservierte-Slug-Guard für `custom-page`
- Datums-Backstop (leere Datumsfelder → heutiges Datum, kein erfundenes 2023)
- `ai-edit-log`-Protokollierung jeder Schreibaktion
- Schema-Sperre im Produktiv-Modus (`create_content_type`/`add_fields` nur im
  Develop-Modus)

## 2. Zwei Bausteine

### 2a. Strapi: Roh-Werkzeug-Route (neu)
`cms/src/plugins/ai-rewrite/server/controllers/mcp.js` + Registrierung in
`strapi-server.js` (admin-Router, aber `auth:false`):

- `GET  /ai-rewrite/mcp/tools`   → `{ context, tools:[declarations] }`
- `POST /ai-rewrite/mcp/execute` → `{ name, args }` → Ergebnis von `execute`

Auth: **kein Admin-JWT** (Maschinen-Clients haben keinen), stattdessen statisches
Shared-Secret `CMS_AI_MCP_SECRET` als `Authorization: Bearer …` bzw.
`X-MCP-Secret`. Fehlt das ENV → komplett gesperrt (fail-closed). Konstantzeit-
Vergleich gegen Timing-Angriffe.

### 2b. Standalone MCP-Server (neu): `cms-ai-mcp/`
Node/Express + `@modelcontextprotocol/sdk`. Beim Start lädt er die
Deklarationen von `/ai-rewrite/mcp/tools`, konvertiert die Gemini-Parameter
(`STRING`/`OBJECT`…) in JSON-Schema und registriert jede als MCP-Tool. Bei
`tools/call` reicht er `{name,args}` an `/ai-rewrite/mcp/execute` durch.

Transporte:
- **Streamable HTTP** (Default, Server) — bindet `127.0.0.1:9031`, Client-Auth
  per Bearer `MCP_CLIENT_TOKEN`, Session-verwaltet.
- **stdio** (`--stdio`) — für lokale Clients, die den Prozess selbst starten.

## 3. Netz & Sicherheit

```
Modell ──HTTPS /mcp (Bearer MCP_CLIENT_TOKEN)──► Caddy ──► 127.0.0.1:9031 (MCP)
MCP ──HTTP 127.0.0.1:9015/ai-rewrite/mcp/* (Bearer CMS_AI_MCP_SECRET)──► Strapi
```

- Öffentlich erreichbar nur `https://cms.omer.ventureyoungs.de/mcp` (Caddy-Pfad,
  bestehendes TLS-Zertifikat, kein neuer DNS-Record nötig).
- MCP-Server + Strapi-Roh-Route binden nur lokal.
- Zwei getrennte Secrets (Client→MCP, MCP→Strapi), beide in
  `/etc/karaoglan-cms.env` (chmod 600). `CMS_AI_MCP_SECRET` liest auch Strapi.

## 4. Deploy

`scripts/deploy/companions.sh` Abschnitt **5c** (Opt-in `ENABLE_CMS_AI_MCP=1`):
1. Secrets `CMS_AI_MCP_SECRET` + `MCP_CLIENT_TOKEN` aus `/etc/karaoglan-cms.env`
   lesen oder erzeugen; bei Neu-Erzeugung des Strapi-Secrets Strapi neu starten.
2. `cms-ai-mcp/` nach `/var/www/omerkara-cms-ai-mcp/` spiegeln, `npm install`.
3. systemd `demo-omerkara-cms-ai-mcp` (bindet 127.0.0.1:9031).
4. Caddy-Vhost `cms.…` um `handle /mcp*` → `127.0.0.1:9031` erweitert.

`deploy.config.json` führt den Companion (`cms-ai-mcp`, Port 9031, Phase 3).

**Wichtig:** Die Plugin-Änderung ist rein serverseitig (kein Admin-UI-Teil) →
Strapi braucht **nur einen Neustart**, keinen (teuren) Admin-Rebuild.

## 5. Verifikation

- `curl -H "Authorization: Bearer $CMS_AI_MCP_SECRET" https://cms…/ai-rewrite/mcp/tools`
  → JSON mit 12 tools (nur intern/localhost testen).
- MCP-Handshake über `/mcp`: `initialize` → Session-ID, `tools/list` → 12 Tools,
  `tools/call list_content_types` → Content-Type-Katalog.
- Ohne/mit falschem Bearer → 401.

Lokal bereits als End-to-End-Rauchtest gegen Mock-Strapi bestätigt
(initialize/tools/list/tools/call/401).
