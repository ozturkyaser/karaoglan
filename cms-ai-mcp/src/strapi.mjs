// strapi.mjs — dünner HTTP-Client zur Roh-Werkzeug-Schnittstelle des ai-rewrite-
// Plugins. Der MCP-Server macht fachlich NICHTS selbst; alles läuft über diese
// zwei Endpoints, die exakt dieselbe buildTools-Schicht wie der KI-Autor nutzen.

const STRAPI_URL = (process.env.STRAPI_URL || 'http://127.0.0.1:9015').replace(/\/+$/, '');
const MCP_SECRET = process.env.CMS_AI_MCP_SECRET || '';

function authHeaders() {
  return {
    Authorization: `Bearer ${MCP_SECRET}`,
    'X-MCP-Secret': MCP_SECRET,
  };
}

/** Holt die Werkzeug-Deklarationen (Gemini-Format) + Umgebungskontext. */
export async function fetchTools() {
  const res = await fetch(`${STRAPI_URL}/ai-rewrite/mcp/tools`, {
    method: 'GET',
    headers: { ...authHeaders(), Accept: 'application/json' },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Strapi /mcp/tools ${res.status}: ${text.slice(0, 300)}`);
  }
  const data = await res.json();
  if (!Array.isArray(data.tools)) throw new Error('Strapi lieferte keine tools-Liste.');
  return data; // { context, tools }
}

/** Führt genau ein Werkzeug in Strapi aus und liefert das Ergebnis-Objekt. */
export async function executeTool(name, args) {
  const res = await fetch(`${STRAPI_URL}/ai-rewrite/mcp/execute`, {
    method: 'POST',
    headers: { ...authHeaders(), 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ name, args: args || {} }),
  });
  const data = await res.json().catch(() => ({ ok: false, error: `Ungültige Antwort (${res.status}).` }));
  if (!res.ok && (data == null || data.ok === undefined)) {
    return { ok: false, error: `Strapi /mcp/execute ${res.status}` };
  }
  return data;
}

export const strapiInfo = { url: STRAPI_URL, hasSecret: Boolean(MCP_SECRET) };
