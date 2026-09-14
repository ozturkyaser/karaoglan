# cms-ai-mcp — MCP-Server für den KI-Autor

Macht den KI-Autor über ein **beliebiges MCP-fähiges Modell** steuerbar
(Claude Desktop, OpenAI mit MCP, Cursor, eigene Agenten …). Der Server ist ein
**dünner Adapter**: er enthält keine eigene Business-Logik, sondern reicht jeden
Tool-Aufruf an die Strapi-Roh-Route `/ai-rewrite/mcp/execute` durch, die exakt
dieselbe Werkzeug-Schicht (`buildTools` im `ai-rewrite`-Plugin) nutzt wie der
eingebaute KI-Autor-Wizard. Guards (reservierte Slugs), Datums-Backstop und
`ai-edit-log`-Protokollierung gelten dadurch 1:1.

## Exponierte Werkzeuge (12)

`list_content_types`, `get_content_type_schema`, `list_entries`, `get_entry`,
`create_entry`, `update_entry`, `delete_entry`, `publish_entry`,
`unpublish_entry`, `generate_image`, `create_content_type`, `add_fields`.

## Architektur

```
Modell (Claude/OpenAI)                MCP-Server                Strapi (ai-rewrite)
  │  MCP JSON-RPC (Streamable HTTP)      │  HTTP + Bearer            │
  │  Bearer MCP_CLIENT_TOKEN             │  CMS_AI_MCP_SECRET        │
  ├─ initialize / tools/list ──────────►│                           │
  │                                      ├─ GET  /ai-rewrite/mcp/tools ─► declarations
  ├─ tools/call {name,args} ───────────►│                           │
  │                                      ├─ POST /ai-rewrite/mcp/execute ─► buildTools().execute()
  │◄──────────── Ergebnis (JSON) ───────┤◄──────────────────────────┤
```

- **Live:** `https://cms.omer.ventureyoungs.de/mcp` (Caddy leitet `/mcp` auf
  `127.0.0.1:9031` weiter). Der Server selbst bindet nur lokal.
- **Strapi-Route** liegt unter `/ai-rewrite/mcp/*` (anderer Pfad-Präfix) und
  wird vom MCP-Server über `127.0.0.1:9015` angesprochen — nie über Caddy.

## Zwei Secrets

| Variable            | Zweck                                   | Wo |
|---------------------|-----------------------------------------|----|
| `CMS_AI_MCP_SECRET` | MCP-Server ↔ Strapi (Roh-Route)         | `/etc/karaoglan-cms.env` (auch von Strapi gelesen) |
| `MCP_CLIENT_TOKEN`  | Modell-Client ↔ MCP-Server (Bearer)     | `/etc/karaoglan-cms.env` |

Fehlt eines der Secrets, ist die jeweilige Ebene **fail-closed** gesperrt.

## Lokaler Betrieb

```bash
cp .env.example .env      # CMS_AI_MCP_SECRET + MCP_CLIENT_TOKEN eintragen
npm install
npm run start             # Streamable HTTP auf 127.0.0.1:9031
# oder für Clients, die den Prozess selbst starten:
npm run stdio
```

## Client-Konfiguration (Beispiel Claude Desktop, Remote-HTTP)

```json
{
  "mcpServers": {
    "karaoglan-ki-autor": {
      "url": "https://cms.omer.ventureyoungs.de/mcp",
      "headers": { "Authorization": "Bearer <MCP_CLIENT_TOKEN>" }
    }
  }
}
```

Clients ohne native Remote-MCP-Unterstützung verbinden sich per
`npx mcp-remote https://cms.omer.ventureyoungs.de/mcp --header "Authorization: Bearer <MCP_CLIENT_TOKEN>"`.

## Deploy

Läuft als systemd-Dienst `demo-omerkara-cms-ai-mcp` über
`scripts/deploy/companions.sh` (Opt-in: `ENABLE_CMS_AI_MCP=1`). Details im
Projekt-Root unter `08-MCP-Server-Plan.md`.
