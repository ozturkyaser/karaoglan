'use strict';

/**
 * Proxy-Controller — leitet den Admin-Modal-Klick an den cms-ai-Service
 * weiter. Der Google-API-Key und die Strapi-Editor-Bot-Berechtigungen liegen
 * in den Plugin-Einstellungen (Strapi-Settings → KI umformulieren) bzw. im
 * cms-ai-Prozess — nie in diesem Controller hartkodiert.
 *
 * Ablauf je Request:
 *   1. Settings aus Plugin-Store laden (cms-ai-URL, Google-API-Key, Modell).
 *   2. Optional ENV-Fallback: CMS_AI_URL, CMS_AI_SHARED_SECRET.
 *   3. POST an cms-ai mit Headern X-Google-Api-Key / X-Google-Model.
 */

const DEFAULT_CMS_AI_URL = 'http://127.0.0.1:1338';

/**
 * Löst Route-Metadaten autoritativ aus Strapis eigenem Content-Type-Register.
 * Damit ist der KI-Button unabhängig davon, was das Admin-Frontend an `kind`
 * mitschickt, und unabhängig von naiver Pluralisierung im cms-ai-Service —
 * er funktioniert für ALLE Content-Types (Single- wie Collection-Type),
 * inkl. unregelmäßiger Plurale.
 *
 * @returns {{ kind?: string, pluralName?: string, singularName?: string }}
 */
function resolveRouteInfo(uid, fallbackKind) {
  try {
    const ct = strapi.contentType(uid);
    if (ct) {
      return {
        kind: ct.kind || fallbackKind,
        pluralName: ct.info?.pluralName,
        singularName: ct.info?.singularName,
      };
    }
  } catch (err) {
    strapi.log.warn(`[ai-rewrite] Content-Type ${uid} nicht auflösbar: ${err.message}`);
  }
  return { kind: fallbackKind };
}

async function loadConfig() {
  const settingsSvc = strapi.plugin('ai-rewrite').service('settings');
  const cfg = await settingsSvc.getFull();
  return {
    cmsAiUrl: cfg.cmsAiUrl || process.env.CMS_AI_URL || DEFAULT_CMS_AI_URL,
    sharedSecret: process.env.CMS_AI_SHARED_SECRET || '',
    googleApiKey: cfg.googleApiKey || process.env.GOOGLE_API_KEY || '',
    googleModel: cfg.googleModel || process.env.GOOGLE_MODEL || '',
  };
}

async function callAi(path, payload) {
  const cfg = await loadConfig();

  if (!cfg.googleApiKey) {
    return {
      status: 503,
      data: {
        error: 'no_google_api_key',
        message:
          'Es ist noch kein Google-API-Key hinterlegt. Bitte unter Settings → ' +
          'KI umformulieren einen Key eintragen.',
      },
    };
  }

  const headers = {
    'Content-Type': 'application/json',
    'X-CMS-AI-Secret': cfg.sharedSecret,
    'X-Google-Api-Key': cfg.googleApiKey,
  };
  if (cfg.googleModel) headers['X-Google-Model'] = cfg.googleModel;

  let res;
  try {
    res = await fetch(`${cfg.cmsAiUrl}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
  } catch (err) {
    return {
      status: 502,
      data: {
        error: 'cms_ai_unreachable',
        message: `Der KI-Service (cms-ai) ist nicht erreichbar: ${err.message}`,
      },
    };
  }

  let data;
  try {
    data = await res.json();
  } catch {
    data = { error: 'invalid_json_from_cms_ai' };
  }
  return { status: res.status, data };
}

module.exports = {
  async rewrite(ctx) {
    const body = ctx.request.body || {};
    const { contentType, documentId, field, instruction, locale, kind } = body;
    if (!contentType || !documentId || !field) {
      return ctx.badRequest('contentType, documentId, field sind Pflicht');
    }
    const route = resolveRouteInfo(contentType, kind);
    const { status, data } = await callAi('/api/ai/rewrite', {
      contentType,
      documentId,
      field,
      instruction,
      locale,
      kind: route.kind,
      pluralName: route.pluralName,
      singularName: route.singularName,
    });
    ctx.status = status;
    ctx.body = data;
  },

  async translateTr(ctx) {
    const body = ctx.request.body || {};
    const { contentType, documentId, field, kind } = body;
    if (!contentType || !documentId || !field) {
      return ctx.badRequest('contentType, documentId, field sind Pflicht');
    }
    const route = resolveRouteInfo(contentType, kind);
    const { status, data } = await callAi('/api/ai/translate-tr', {
      contentType,
      documentId,
      field,
      kind: route.kind,
      pluralName: route.pluralName,
      singularName: route.singularName,
    });
    ctx.status = status;
    ctx.body = data;
  },
};
