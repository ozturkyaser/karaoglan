// server.mjs — MCP-Server für den KI-Autor (Karaoglan-CMS).
//
// Exponiert die 12 Strapi-Werkzeuge (list/get/create/update/delete/publish/
// unpublish von Einträgen, generate_image, create_content_type, add_fields …)
// als MCP-Tools. Ein beliebiges MCP-fähiges Modell (Claude Desktop, OpenAI mit
// MCP, Cursor …) kann sich verbinden und damit das CMS in natürlicher Sprache
// steuern — dieselbe Werkzeug-Schicht wie der eingebaute KI-Autor-Wizard.
//
// Transporte:
//   - Streamable HTTP (Default) — für Server-Betrieb hinter Caddy. Bindet
//     127.0.0.1:<MCP_PORT>, Client-Auth per Bearer <MCP_CLIENT_TOKEN>.
//   - stdio (Flag --stdio oder MCP_TRANSPORT=stdio) — für lokale Clients, die
//     den Prozess direkt starten (z. B. Claude Desktop per SSH-Command).
//
// Fachlich macht dieser Prozess NICHTS: jeder Tool-Aufruf wird an die
// Strapi-Roh-Route /ai-rewrite/mcp/execute durchgereicht (siehe strapi.mjs).

import express from 'express';
import { randomUUID } from 'node:crypto';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
  isInitializeRequest,
} from '@modelcontextprotocol/sdk/types.js';
import { fetchTools, executeTool, strapiInfo } from './strapi.mjs';

const SERVER_NAME = 'karaoglan-ki-autor';
const SERVER_VERSION = '0.1.0';
const PORT = parseInt(process.env.MCP_PORT || '9031', 10);
const HOST = process.env.MCP_HOST || '127.0.0.1';
const CLIENT_TOKEN = process.env.MCP_CLIENT_TOKEN || '';

// ---- Gemini-Function-Declaration → JSON-Schema (MCP inputSchema) ------------

const TYPE_MAP = {
  STRING: 'string',
  BOOLEAN: 'boolean',
  NUMBER: 'number',
  INTEGER: 'integer',
  OBJECT: 'object',
  ARRAY: 'array',
};

function toJsonSchema(node) {
  if (!node || typeof node !== 'object') return { type: 'object' };
  const out = {};
  const t = node.type ? TYPE_MAP[String(node.type).toUpperCase()] || String(node.type).toLowerCase() : 'object';
  out.type = t;
  if (node.description) out.description = node.description;
  if (t === 'object') {
    out.properties = {};
    for (const [k, v] of Object.entries(node.properties || {})) {
      out.properties[k] = toJsonSchema(v);
    }
    if (Array.isArray(node.required) && node.required.length) out.required = node.required;
    // MCP-Clients erwarten additionalProperties nicht zwingend; wir lassen es offen.
  } else if (t === 'array' && node.items) {
    out.items = toJsonSchema(node.items);
  }
  return out;
}

/** Baut aus den Strapi-Deklarationen die MCP-Tool-Liste. */
function toMcpTools(declarations) {
  return declarations.map((d) => ({
    name: d.name,
    description: d.description || '',
    inputSchema: toJsonSchema(d.parameters || { type: 'OBJECT', properties: {} }),
  }));
}

// ---- MCP-Server-Fabrik ------------------------------------------------------

/** Erzeugt eine Server-Instanz, die über die gegebene Tool-Liste verfügt. */
function createMcpServer(mcpTools) {
  const server = new Server(
    { name: SERVER_NAME, version: SERVER_VERSION },
    { capabilities: { tools: {} } }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: mcpTools }));

  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const { name, arguments: args } = req.params;
    const known = mcpTools.some((t) => t.name === name);
    if (!known) {
      return {
        content: [{ type: 'text', text: JSON.stringify({ ok: false, error: `Unbekanntes Werkzeug: ${name}` }) }],
        isError: true,
      };
    }
    const result = await executeTool(name, args || {});
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      isError: result && result.ok === false,
    };
  });

  return server;
}

// ---- stdio-Transport --------------------------------------------------------

async function runStdio(mcpTools) {
  const server = createMcpServer(mcpTools);
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // stdout gehört dem Protokoll — Logs auf stderr.
  console.error(`[cms-ai-mcp] stdio bereit, ${mcpTools.length} Werkzeuge, Strapi ${strapiInfo.url}`);
}

// ---- Streamable-HTTP-Transport ---------------------------------------------

async function runHttp(mcpTools) {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Client-Auth: nur Modelle mit gültigem Bearer-Token dürfen sich verbinden.
  // Fehlt MCP_CLIENT_TOKEN im ENV, ist der HTTP-Transport fail-closed gesperrt.
  function clientAuthorized(req) {
    if (!CLIENT_TOKEN) return false;
    const auth = req.headers['authorization'] || '';
    const bearer = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : '';
    return bearer === CLIENT_TOKEN;
  }

  app.get('/health', (_req, res) =>
    res.json({ ok: true, tools: mcpTools.length, strapi: strapiInfo.url, ts: Date.now() })
  );

  // Session-Registry: pro MCP-Session ein eigener Transport + Server.
  const transports = {};

  app.post('/mcp', async (req, res) => {
    if (!clientAuthorized(req)) {
      res.status(401).json({ jsonrpc: '2.0', error: { code: -32001, message: 'Unauthorized' }, id: null });
      return;
    }
    try {
      const sessionId = req.headers['mcp-session-id'];
      let transport = sessionId ? transports[sessionId] : undefined;

      if (!transport && isInitializeRequest(req.body)) {
        transport = new StreamableHTTPServerTransport({
          sessionIdGenerator: () => randomUUID(),
          onsessioninitialized: (sid) => {
            transports[sid] = transport;
          },
        });
        transport.onclose = () => {
          if (transport.sessionId) delete transports[transport.sessionId];
        };
        const server = createMcpServer(mcpTools);
        await server.connect(transport);
      } else if (!transport) {
        res.status(400).json({
          jsonrpc: '2.0',
          error: { code: -32000, message: 'Keine gültige Session — erst initialize senden.' },
          id: null,
        });
        return;
      }

      await transport.handleRequest(req, res, req.body);
    } catch (err) {
      console.error(`[cms-ai-mcp] POST /mcp Fehler: ${err.message}`);
      if (!res.headersSent) {
        res.status(500).json({ jsonrpc: '2.0', error: { code: -32603, message: 'Interner Fehler' }, id: null });
      }
    }
  });

  // GET (SSE-Notifications) + DELETE (Session beenden) über bestehende Session.
  async function sessionRequest(req, res) {
    if (!clientAuthorized(req)) {
      res.status(401).end();
      return;
    }
    const sessionId = req.headers['mcp-session-id'];
    const transport = sessionId ? transports[sessionId] : undefined;
    if (!transport) {
      res.status(400).send('Unbekannte oder fehlende Session-ID.');
      return;
    }
    await transport.handleRequest(req, res);
  }
  app.get('/mcp', sessionRequest);
  app.delete('/mcp', sessionRequest);

  app.listen(PORT, HOST, () => {
    console.log(`[cms-ai-mcp] Streamable HTTP auf http://${HOST}:${PORT}/mcp — ${mcpTools.length} Werkzeuge, Strapi ${strapiInfo.url}`);
    if (!CLIENT_TOKEN) console.warn('[cms-ai-mcp] WARNUNG: MCP_CLIENT_TOKEN fehlt — HTTP-Transport ist gesperrt (fail-closed).');
  });
}

// ---- Bootstrap --------------------------------------------------------------

async function main() {
  const useStdio = process.argv.includes('--stdio') || process.env.MCP_TRANSPORT === 'stdio';

  if (!strapiInfo.hasSecret) {
    console.error('[cms-ai-mcp] FATAL: CMS_AI_MCP_SECRET nicht gesetzt — kann Strapi nicht ansprechen.');
    process.exit(1);
  }

  let payload;
  try {
    payload = await fetchTools();
  } catch (err) {
    console.error(`[cms-ai-mcp] FATAL: Werkzeuge konnten nicht geladen werden: ${err.message}`);
    process.exit(1);
  }
  const mcpTools = toMcpTools(payload.tools);
  if (!useStdio) {
    console.log(`[cms-ai-mcp] Kontext: Modell=${payload.context?.model}, canEditSchema=${payload.context?.canEditSchema}, hasApiKey=${payload.context?.hasApiKey}`);
  }

  if (useStdio) await runStdio(mcpTools);
  else await runHttp(mcpTools);
}

main().catch((err) => {
  console.error(`[cms-ai-mcp] Start fehlgeschlagen: ${err.message}`);
  process.exit(1);
});
