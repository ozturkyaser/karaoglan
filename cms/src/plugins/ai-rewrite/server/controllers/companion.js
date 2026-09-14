'use strict';

/**
 * companion.js — Controller für den KI-Companion / KI-Autor.
 *
 *   GET  /ai-rewrite/companion/context  → Umgebungsinfo fürs Widget/Wizard
 *        { hasApiKey, model, imageModel, canEditSchema, contentTypeCount, creatableTypes }
 *   POST /ai-rewrite/companion/chat     → eine freie Chat-Runde (agentisch)
 *   POST /ai-rewrite/companion/plan     → strukturierte Vor-Analyse (Wizard-Schritt 2)
 *        body: { message } → { plan }
 *   POST /ai-rewrite/companion/execute  → geführte Ausführung (Wizard-Schritt 3)
 *        body: { message, plan, doImage, imagePrompt } → { reply, actions, restarting, primary }
 *
 * Nutzt denselben Google-API-Key & Modell wie „KI umformulieren"
 * (ai-rewrite-Settings-Store). KEINE Hard-Blocks (Auftrag des Inhabers).
 */

const { buildTools, persistAuditTrail } = require('../tools');
const { runAgent, planIntent } = require('../gemini');
const { buildCompanionSystemPrompt } = require('../companion-prompt');

const MAX_HISTORY = 16; // letzte N sichtbare Nachrichten als Kontext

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

/** api::-Content-Types als kompakter Katalog für Analyse & UI. */
function contentTypeCatalog(strapi) {
  return Object.keys(strapi.contentTypes)
    .filter((uid) => uid.startsWith('api::'))
    .map((uid) => {
      const ct = strapi.contentTypes[uid];
      const hint = ct.info?.description ? String(ct.info.description).slice(0, 120) : '';
      return {
        uid,
        label: ct.info?.displayName || ct.info?.singularName || uid,
        kind: ct.kind, // 'singleType' | 'collectionType'
        hint,
      };
    });
}

/** Kern-Runde: baut Werkzeuge + Prompt, führt den Agenten aus, protokolliert. */
async function runTurn(strapi, { apiKey, model, imageModel }, { message, history }) {
  const schemaEditable = canEditSchema(strapi);
  const { declarations, execute, auditTrail } = buildTools(strapi, {
    canEditSchema: schemaEditable,
    apiKey,
    imageModel,
  });
  const today = new Date().toISOString().slice(0, 10);
  const systemInstruction = buildCompanionSystemPrompt({ canEditSchema: schemaEditable, today });

  try {
    const result = await runAgent({
      apiKey, model, systemInstruction,
      history: history || [], message,
      declarations, execute, maxSteps: 10,
    });
    await persistAuditTrail(strapi, auditTrail, { model, promptUsed: message, usage: result.usage });

    const restarting = result.actions.some(
      (a) => a.ok && (a.name === 'create_content_type' || a.name === 'add_fields')
    );
    // Deep-Link-Ziel: die letzte erfolgreiche Schreib-Aktion mit documentId + uid.
    const primary = [...result.actions].reverse().find((a) => a.ok && a.documentId && a.uid) || null;
    return { ...result, restarting, primary };
  } catch (err) {
    await persistAuditTrail(strapi, auditTrail, { model, promptUsed: message, errorMessage: err.message });
    throw err;
  }
}

/** Baut aus einem bestätigten Plan die geführte Auftrags-Nachricht für die Engine. */
function buildGuidedMessage({ message, plan, doImage, imagePrompt, today }) {
  const p = plan || {};
  const heute = today || new Date().toISOString().slice(0, 10);
  const lines = [];
  if (p.intent === 'create') {
    lines.push('[GEFÜHRTER AUFTRAG — NEU ANLEGEN]');
    if (p.targetUid) lines.push(`Ziel-Content-Type: ${p.targetUid}${p.targetLabel ? ` ("${p.targetLabel}")` : ''}.`);
    if (p.title) lines.push(`Titel: "${p.title}".`);
    if (p.slug) lines.push(`Slug: "${p.slug}".`);
    lines.push(`Ursprünglicher Nutzerwunsch: "${message}".`);
    lines.push(`Heutiges Datum: ${heute}.`);
    lines.push('Vorgehen:');
    let step = 1;
    if (doImage) {
      lines.push(`${step++}. Rufe ZUERST generate_image auf mit dem Bild-Prompt: "${imagePrompt || p.imagePrompt || message}". Merke dir die fileId.`);
    }
    lines.push(`${step++}. Erzeuge inhaltlich hochwertige, seriöse deutsche Feldwerte passend zum Schema dieses Content-Types (Tonalität einer Kanzlei). Rufe bei Unsicherheit get_content_type_schema auf.`);
    lines.push(`${step++}. Rufe create_entry auf. Setze title/slug wie oben. Lass Datumsfelder (z. B. published_date) leer — das System trägt automatisch das heutige Datum (${heute}) ein; erfinde niemals ein anderes Datum.${doImage ? ` Setze das Media-Feld "${p.imageField || 'cover_image'}" auf die fileId aus Schritt 1${p.imageField ? ` und, falls vorhanden, das Feld "${p.imageField}_alt" auf einen kurzen Alt-Text` : ''}.` : ''}`);
    lines.push(`${step++}. Veröffentliche NICHT — lass den Eintrag als Entwurf.`);
    lines.push(`${step++}. Antworte kurz auf Deutsch: was angelegt wurde, mit welchem Slug, dass es ein Entwurf ist.`);
  } else if (p.intent === 'edit') {
    lines.push('[GEFÜHRTER AUFTRAG — BESTEHENDES BEARBEITEN]');
    if (p.editTarget) lines.push(`Zu bearbeiten: ${p.editTarget}${p.targetUid ? ` (${p.targetUid})` : ''}.`);
    else if (p.targetUid) lines.push(`Ziel-Content-Type: ${p.targetUid}.`);
    lines.push(`Nutzerwunsch: "${message}".`);
    lines.push('Vorgehen:');
    let step = 1;
    lines.push(`${step++}. Lies zuerst den aktuellen Eintrag (list_entries/get_entry), um bestehende Werte nicht zu überschreiben.`);
    if (doImage) {
      lines.push(`${step++}. Rufe generate_image auf mit dem Bild-Prompt: "${imagePrompt || p.imagePrompt || message}" und hänge die fileId an das passende Media-Feld.`);
    }
    lines.push(`${step++}. Ändere gezielt nur die gemeinten Felder (update_entry).`);
    lines.push(`${step++}. Veröffentliche NICHT (Entwurf), außer der Nutzer bat ausdrücklich darum.`);
    lines.push(`${step++}. Antworte kurz auf Deutsch, was du geändert hast.`);
  } else {
    // unklar → freien Auftrag durchreichen, die Engine fragt ggf. nach.
    return message;
  }
  return lines.join('\n');
}

module.exports = {
  async context(ctx) {
    const { apiKey, model, imageModel } = await loadAiConfig(strapi);
    const catalog = contentTypeCatalog(strapi);
    ctx.body = {
      hasApiKey: Boolean(apiKey),
      model,
      imageModel,
      canEditSchema: canEditSchema(strapi),
      contentTypeCount: catalog.length,
      creatableTypes: catalog.filter((c) => c.kind === 'collectionType'),
    };
  },

  async chat(ctx) {
    const body = ctx.request.body || {};
    const message = (body.message || '').trim();
    if (!message) return ctx.badRequest('message ist Pflicht.');

    const cfg = await loadAiConfig(strapi);
    if (!cfg.apiKey) {
      ctx.status = 503;
      ctx.body = {
        error: 'no_google_api_key',
        reply: 'Es ist noch kein Google-API-Key hinterlegt. Bitte unter Settings → KI umformulieren einen Key eintragen.',
        actions: [],
      };
      return;
    }

    const history = Array.isArray(body.messages)
      ? body.messages
          .filter((m) => m && m.text && (m.role === 'user' || m.role === 'assistant' || m.role === 'model'))
          .slice(-MAX_HISTORY)
      : [];

    try {
      const { reply, actions, steps, restarting, primary } = await runTurn(strapi, cfg, { message, history });
      strapi.log?.info(`[ai-companion] chat: ${actions.length} Aktion(en), ${steps} Schritt(e)${restarting ? ', Schema-Änderung → Neustart' : ''}`);
      ctx.body = { reply, actions, restarting, steps, primary };
    } catch (err) {
      strapi.log?.error(`[ai-companion] chat fehlgeschlagen: ${err.message}`);
      ctx.status = 500;
      ctx.body = { error: 'companion_error', reply: `Fehler: ${err.message}`, actions: [] };
    }
  },

  async plan(ctx) {
    const body = ctx.request.body || {};
    const message = (body.message || '').trim();
    if (!message) return ctx.badRequest('message ist Pflicht.');

    const cfg = await loadAiConfig(strapi);
    if (!cfg.apiKey) {
      ctx.status = 503;
      ctx.body = { error: 'no_google_api_key', plan: null };
      return;
    }

    try {
      const catalog = contentTypeCatalog(strapi);
      const { plan } = await planIntent({ apiKey: cfg.apiKey, model: cfg.model, message, contentTypes: catalog });

      // Server-seitige Validierung/Anreicherung (verlässlicher als das Modell):
      const target = plan.targetUid ? strapi.contentTypes[plan.targetUid] : null;
      if (target) {
        plan.targetLabel = target.info?.displayName || plan.targetUid;
        plan.targetKind = target.kind;
        const mediaAttr = Object.entries(target.attributes || {}).find(([, a]) => a && a.type === 'media');
        plan.hasImageField = Boolean(mediaAttr);
        plan.imageField = mediaAttr ? mediaAttr[0] : undefined;
      } else if (plan.intent === 'create') {
        // Modell hat einen nicht existierenden Typ genannt → auf custom-page zurückfallen.
        plan.targetUid = 'api::custom-page.custom-page';
        plan.targetLabel = 'Eigene Seite';
        plan.targetKind = 'collectionType';
        plan.hasImageField = true;
        plan.imageField = 'hero_image';
      }
      if (plan.intent === 'create' && plan.slug) plan.slug = kebab(plan.slug);

      ctx.body = { plan };
    } catch (err) {
      strapi.log?.error(`[ai-companion] plan fehlgeschlagen: ${err.message}`);
      ctx.status = 500;
      ctx.body = { error: 'plan_error', message: err.message, plan: null };
    }
  },

  async execute(ctx) {
    const body = ctx.request.body || {};
    const message = (body.message || '').trim();
    const plan = body.plan || {};
    const doImage = Boolean(body.doImage);
    const imagePrompt = (body.imagePrompt || '').trim();
    if (!message) return ctx.badRequest('message ist Pflicht.');

    const cfg = await loadAiConfig(strapi);
    if (!cfg.apiKey) {
      ctx.status = 503;
      ctx.body = { error: 'no_google_api_key', reply: 'Kein Google-API-Key hinterlegt.', actions: [] };
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const guided = buildGuidedMessage({ message, plan, doImage, imagePrompt, today });

    try {
      const { reply, actions, steps, restarting, primary } = await runTurn(strapi, cfg, { message: guided, history: [] });
      strapi.log?.info(`[ai-autor] execute: intent=${plan.intent}, ${actions.length} Aktion(en), ${steps} Schritt(e)`);
      ctx.body = { reply, actions, restarting, steps, primary };
    } catch (err) {
      strapi.log?.error(`[ai-autor] execute fehlgeschlagen: ${err.message}`);
      ctx.status = 500;
      ctx.body = { error: 'execute_error', reply: `Fehler: ${err.message}`, actions: [] };
    }
  },

  /**
   * POST /ai-rewrite/companion/publish
   * body: { uid, documentId, locale }
   *
   * Deterministisches Veröffentlichen aus dem Wizard-Ergebnis heraus — OHNE den
   * agentischen Umweg über /chat (der den Publish früher teils nur behauptet,
   * aber nicht ausgeführt hat). Ruft direkt das publish_entry-Werkzeug auf, das
   * strapi.documents(uid).publish(...) nutzt, und protokolliert die Aktion.
   */
  async publish(ctx) {
    const body = ctx.request.body || {};
    const uid = (body.uid || '').trim();
    const documentId = (body.documentId || '').trim();
    const locale = (body.locale || 'de').trim();
    if (!uid) return ctx.badRequest('uid ist Pflicht.');

    const cfg = await loadAiConfig(strapi);
    const { execute, auditTrail } = buildTools(strapi, {
      canEditSchema: canEditSchema(strapi),
      apiKey: cfg.apiKey,
      imageModel: cfg.imageModel,
    });

    try {
      const res = await execute('publish_entry', { uid, documentId, locale });
      await persistAuditTrail(strapi, auditTrail, { model: cfg.model, promptUsed: 'wizard:publish' });
      if (!res || res.ok !== true) {
        ctx.status = 400;
        ctx.body = { ok: false, error: res?.error || 'Veröffentlichen fehlgeschlagen.' };
        return;
      }
      strapi.log?.info(`[ai-autor] publish: ${uid} / ${res.published}`);
      ctx.body = { ok: true, published: res.published, note: res.note };
    } catch (err) {
      strapi.log?.error(`[ai-autor] publish fehlgeschlagen: ${err.message}`);
      ctx.status = 500;
      ctx.body = { ok: false, error: err.message };
    }
  },
};

/** Kebab-Case für Slugs (identisch zur tools.js-Logik, hier lokal gehalten). */
function kebab(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
