/**
 * Strapi-REST-Client für cms-ai. Liest Felder, schreibt Drafts zurück,
 * legt Log-Einträge in ai-edit-log an.
 *
 * Wichtig (Strapi v5):
 *   - Single-Types haben KEINE Collection-Route mit documentId. Die REST-Route
 *     ist `/api/<singularName>` (ohne ID). Collection-Types: `/api/<pluralName>/<id>`.
 *   - Draft & Publish: GET liefert per Default nur die PUBLIZIERTE Version.
 *     Der Editor bearbeitet aber den Draft → wir lesen/schreiben immer mit
 *     `?status=draft`, sonst 404 bei noch nicht publizierten Einträgen.
 */

const STRAPI_URL = process.env.STRAPI_URL || 'http://localhost:1337';
const TOKEN = process.env.STRAPI_EDITOR_BOT_TOKEN;

async function strapi(method, path, body) {
  if (!TOKEN) throw new Error('STRAPI_EDITOR_BOT_TOKEN nicht gesetzt');
  const res = await fetch(`${STRAPI_URL}/api${path}`, {
    method,
    headers: {
      'Authorization': `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  if (!res.ok) {
    const err = new Error(`Strapi ${method} ${path} → ${res.status}: ${text.slice(0, 200)}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

/** Ist der Content-Type ein Single-Type? Akzeptiert die diversen Schreibweisen,
 *  die Admin/Proxy liefern können ('singleType', 'single-types', …). */
function isSingleType(kind) {
  return /single/i.test(String(kind || ''));
}

function buildPath(contentType, documentId, { kind, locale, draft, pluralName, singularName } = {}) {
  // Bevorzugt die vom Strapi-Proxy gelieferten echten Route-Namen
  // (info.pluralName / info.singularName). Nur wenn die fehlen, fällt
  // cms-ai auf die naive Ableitung aus der UID zurück. So funktioniert der
  // KI-Button zuverlässig für ALLE Content-Types — auch solche mit
  // unregelmäßigem Plural.
  const base = isSingleType(kind)
    ? `/${singularName || uidToSingular(contentType)}`
    : `/${pluralName || uidToPlural(contentType)}/${documentId}`;
  const params = new URLSearchParams();
  if (locale) params.set('locale', locale);
  if (draft) params.set('status', 'draft');
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

/** Normalisiert das 4. Argument: akzeptiert sowohl den alten String `kind`
 *  als auch das neue Objekt { kind, pluralName, singularName }. */
function normalizeRouteInfo(routeInfo) {
  if (!routeInfo) return {};
  if (typeof routeInfo === 'string') return { kind: routeInfo };
  return routeInfo;
}

/**
 * @param {string} contentType — Strapi-UID (api::service-detail.service-detail)
 * @param {string} documentId
 * @param {string} locale
 * @param {object|string} [routeInfo] — { kind, pluralName, singularName } oder
 *        nur der String `kind` (Rückwärtskompatibilität). Ohne kind: Auto-Fallback.
 */
export async function getDocument(contentType, documentId, locale, routeInfo) {
  const { kind, pluralName, singularName } = normalizeRouteInfo(routeInfo);
  // Wenn der kind bekannt ist: direkte, korrekte Route.
  if (kind) {
    const data = await strapi('GET', buildPath(contentType, documentId, { kind, locale, draft: true, pluralName, singularName }));
    return data?.data;
  }
  // Fallback ohne kind: erst Collection-Route, bei 404 Single-Type-Route.
  try {
    const data = await strapi('GET', buildPath(contentType, documentId, { kind: 'collectionType', locale, draft: true, pluralName, singularName }));
    return data?.data;
  } catch (err) {
    if (err.status === 404) {
      const data = await strapi('GET', buildPath(contentType, documentId, { kind: 'singleType', locale, draft: true, pluralName, singularName }));
      return data?.data;
    }
    throw err;
  }
}

/**
 * Schreibt ein einzelnes Feld zurück — als Draft (status=draft).
 */
export async function updateFieldAsDraft(contentType, documentId, field, value, locale, routeInfo) {
  const { kind, pluralName, singularName } = normalizeRouteInfo(routeInfo);
  const payload = { data: { [field]: value } };
  if (kind) {
    return strapi('PUT', buildPath(contentType, documentId, { kind, locale, draft: true, pluralName, singularName }), payload);
  }
  // Fallback ohne kind: erst Collection-Route, bei 404 Single-Type-Route.
  try {
    return await strapi('PUT', buildPath(contentType, documentId, { kind: 'collectionType', locale, draft: true, pluralName, singularName }), payload);
  } catch (err) {
    if (err.status === 404) {
      return strapi('PUT', buildPath(contentType, documentId, { kind: 'singleType', locale, draft: true, pluralName, singularName }), payload);
    }
    throw err;
  }
}

export async function createAiLog(entry) {
  return strapi('POST', '/ai-edit-logs', { data: entry });
}

/** api::service-detail.service-detail → service-details */
function uidToPlural(uid) {
  const [, name] = uid.split('::');
  const [singular] = name.split('.');
  // Strapi-Konvention: plural = singular + 's', außer wenn schon plural.
  // Wir leiten konservativ ab.
  if (singular.endsWith('s')) return singular;
  if (singular.endsWith('y')) return singular.slice(0, -1) + 'ies';
  return singular + 's';
}

/** api::kontakt-page.kontakt-page → kontakt-page (Single-Type-Route) */
function uidToSingular(uid) {
  const [, name] = uid.split('::');
  return name.split('.')[0];
}
