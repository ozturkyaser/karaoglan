'use strict';

/**
 * mcp.js — Roh-Werkzeug-Schnittstelle für einen externen MCP-Server.
 *
 * Der eigentliche MCP-Server (Projekt `cms-ai-mcp/`) läuft als eigener Node-
 * Prozess und spricht das MCP-Protokoll (JSON-RPC über Streamable HTTP) mit
 * dem steuernden Modell (Claude, OpenAI, …). Fachlich macht er NICHTS selbst —
 * er reicht Tool-Aufrufe an diese beiden Endpoints durch, die exakt dieselbe
 * Werkzeug-Schicht (`buildTools`) nutzen wie der KI-Autor-Wizard. So gibt es
 * keine zweite Business-Logik: Guards (reservierte Slugs), Datums-Backstop,
 * ai-edit-log-Protokollierung und Schema-Sperre im Produktiv-Modus gelten 1:1.
 *
 *   GET  /ai-rewrite/mcp/tools    → { context, tools:[{name,description,parameters}] }
 *   POST /ai-rewrite/mcp/execute  → body { name, args } → Tool-Ergebnis
 *
 * Auth: KEIN Admin-JWT (externe Maschinen-Clients haben keinen). Stattdessen
 * ein statisches Shared-Secret im Header `Authorization: Bearer <secret>` bzw.
 * `X-MCP-Secret`, das mit ENV `CMS_AI_MCP_SECRET` übereinstimmen muss. Fehlt das
 * ENV, ist die Schnittstelle KOMPLETT gesperrt (fail-closed) — nichts ist offen.
 */

const { buildTools, persistAuditTrail } = require('../tools');

function canEditSchema(strapi) {
  return strapi.config.get('autoReload') === true;
}

async function loadAiConfig(strapi) {
  const svc = strapi.plugin('ai-rewrite').service('settings');
  const cfg = await svc.getFull();
  return {
    apiKey: cfg.googleApiKey || process.env.GOOGLE_API_KEY || '',
    model: cfg.googleModel || process.env.GOOGLE_MODEL || 'gemini-2.5-flash',
    imageModel: cfg.googleImageModel || process.env.GOOGLE_IMAGE_MODEL || 'gemini-2.5-flash-image',
  };
}

/** Konstantzeit-naher Vergleich, damit Timing keine Secret-Länge verrät. */
function safeEqual(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  if (sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  return diff === 0;
}

/** Prüft das Shared-Secret. Liefert true, wenn autorisiert. Fail-closed. */
function isAuthorized(ctx) {
  const expected = process.env.CMS_AI_MCP_SECRET || '';
  if (!expected) return false; // kein Secret gesetzt → Schnittstelle aus
  const auth = ctx.request.header['authorization'] || '';
  const bearer = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : '';
  const headerSecret = ctx.request.header['x-mcp-secret'] || '';
  return safeEqual(bearer, expected) || safeEqual(headerSecret, expected);
}

module.exports = {
  /**
   * GET /ai-rewrite/mcp/tools
   * Liefert die Werkzeug-Deklarationen (Gemini-Format) + Umgebungskontext.
   * Der MCP-Server konvertiert die Parameter selbst in JSON-Schema.
   */
  async tools(ctx) {
    if (!isAuthorized(ctx)) {
      ctx.status = 401;
      ctx.body = { error: 'unauthorized', hint: 'Bearer-Secret fehlt oder falsch (CMS_AI_MCP_SECRET).' };
      return;
    }
    const cfg = await loadAiConfig(strapi);
    const schemaEditable = canEditSchema(strapi);
    // Wir brauchen nur die Deklarationen — execute wird hier nicht aufgerufen.
    const { declarations } = buildTools(strapi, {
      canEditSchema: schemaEditable,
      apiKey: cfg.apiKey,
      imageModel: cfg.imageModel,
    });
    ctx.body = {
      context: {
        hasApiKey: Boolean(cfg.apiKey),
        model: cfg.model,
        imageModel: cfg.imageModel,
        canEditSchema: schemaEditable,
      },
      tools: declarations,
    };
  },

  /**
   * POST /ai-rewrite/mcp/execute
   * body: { name: string, args: object }
   * Führt genau ein Werkzeug aus und protokolliert (ai-edit-log) wie der Wizard.
   */
  async execute(ctx) {
    if (!isAuthorized(ctx)) {
      ctx.status = 401;
      ctx.body = { error: 'unauthorized', hint: 'Bearer-Secret fehlt oder falsch (CMS_AI_MCP_SECRET).' };
      return;
    }
    const body = ctx.request.body || {};
    const name = (body.name || '').trim();
    const args = body.args && typeof body.args === 'object' ? body.args : {};
    if (!name) return ctx.badRequest('name (Werkzeug) ist Pflicht.');

    const cfg = await loadAiConfig(strapi);
    if (!cfg.apiKey && (name === 'generate_image')) {
      ctx.status = 503;
      ctx.body = { ok: false, error: 'Kein Google-API-Key hinterlegt (für generate_image nötig).' };
      return;
    }

    const { execute, auditTrail } = buildTools(strapi, {
      canEditSchema: canEditSchema(strapi),
      apiKey: cfg.apiKey,
      imageModel: cfg.imageModel,
    });

    try {
      const result = await execute(name, args);
      await persistAuditTrail(strapi, auditTrail, { model: cfg.model, promptUsed: `mcp:${name}` });
      // Schema-Änderungen lösen einen Strapi-Neustart aus — als Hinweis mitgeben.
      const restarting = Boolean(result && result.ok && (name === 'create_content_type' || name === 'add_fields'));
      strapi.log?.info(`[ai-mcp] execute ${name} → ok=${result?.ok}${restarting ? ' (Neustart)' : ''}`);
      ctx.body = { ...result, restarting };
    } catch (err) {
      strapi.log?.error(`[ai-mcp] execute ${name} fehlgeschlagen: ${err.message}`);
      ctx.status = 500;
      ctx.body = { ok: false, error: err.message };
    }
  },
};
