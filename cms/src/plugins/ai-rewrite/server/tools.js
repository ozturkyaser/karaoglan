'use strict';

/**
 * tools.js — Werkzeug-Registry für den KI-Companion.
 *
 * Stellt die Function-Declarations (Gemini-Format) bereit UND führt sie
 * in-process gegen Strapi aus:
 *   - Inhalte: Document-Service (strapi.documents(uid)) — list/get/create/
 *     update/delete/publish/unpublish.
 *   - Schema:  Content-Type-Builder-Service — createContentType / add_fields.
 *              Nur erlaubt, wenn strapi.config.get('autoReload') === true
 *              (Develop-Modus), sonst sauberer Hinweis statt Fehler.
 *
 * BEWUSST OHNE HARD-BLOCKS (anders als die "KI umformulieren"-Funktion):
 * der Companion darf laut Auftrag des Inhabers alle Felder/Content-Types
 * bearbeiten. Jede Ausführung wird zusätzlich in ai-edit-log protokolliert,
 * sofern dieser Content-Type existiert (best effort, nie blockierend).
 */

const { generateImage } = require('./gemini');
const { uploadBuffer } = require('./media');

const GEMINI_TYPE = {
  STRING: 'STRING',
  BOOLEAN: 'BOOLEAN',
  NUMBER: 'NUMBER',
  OBJECT: 'OBJECT',
  ARRAY: 'ARRAY',
};

/** Nur die projekteigenen Content-Types (api::*) für die KI sichtbar machen. */
function projectContentTypes(strapi) {
  return Object.keys(strapi.contentTypes)
    .filter((uid) => uid.startsWith('api::'))
    .map((uid) => strapi.contentTypes[uid]);
}

function summarizeAttributes(attributes = {}) {
  const out = {};
  for (const [name, def] of Object.entries(attributes)) {
    if (!def || typeof def !== 'object') continue;
    let t = def.type;
    if (t === 'relation') t = `relation(${def.relation} → ${def.target || '?'})`;
    if (t === 'component') t = `component(${def.component})`;
    out[name] = t + (def.required ? ' *' : '');
  }
  return out;
}

function describeContentType(ct) {
  return {
    uid: ct.uid,
    kind: ct.kind, // 'singleType' | 'collectionType'
    displayName: ct.info?.displayName,
    singularName: ct.info?.singularName,
    pluralName: ct.info?.pluralName,
    draftAndPublish: Boolean(ct.options?.draftAndPublish),
    i18n: Boolean(ct.pluginOptions?.i18n?.localized),
    attributes: summarizeAttributes(ct.attributes),
  };
}

function isSingle(ct) {
  return ct?.kind === 'singleType';
}

/** Kürzt lange String-Werte für Listen-Ausgaben (Token-schonend). */
function truncateForList(doc, max = 300) {
  if (!doc || typeof doc !== 'object') return doc;
  const out = {};
  for (const [k, v] of Object.entries(doc)) {
    if (typeof v === 'string' && v.length > max) {
      out[k] = v.slice(0, max) + `… [${v.length} Zeichen gekürzt]`;
    } else if (v && typeof v === 'object') {
      out[k] = Array.isArray(v) ? `[${v.length} Elemente]` : '{…}';
    } else {
      out[k] = v;
    }
  }
  return out;
}

function parseJsonArg(raw, label) {
  if (raw === undefined || raw === null || raw === '') return {};
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch (e) {
    throw new Error(`${label} ist kein gültiges JSON: ${e.message}`);
  }
}

function todayISODate() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Datum-Backstop für NEU angelegte Einträge: füllt leere Datums-/Datetime-Felder
 * mit dem HEUTIGEN Datum. Verhindert, dass die KI ein erfundenes Datum aus ihren
 * Trainingsdaten einträgt (z. B. 2023) — bei „Aktuelles-Artikel" ist das das Feld
 * published_date, das Sortierung, Anzeige und schema.org datePublished steuert.
 * Es werden NUR leere Felder gefüllt; vom Nutzer bewusst gesetzte Daten bleiben.
 */
function fillEmptyDateFields(ct, data) {
  if (!ct || !data || typeof data !== 'object') return;
  for (const [name, def] of Object.entries(ct.attributes || {})) {
    if (!def || typeof def !== 'object') continue;
    const empty = data[name] === undefined || data[name] === null || data[name] === '';
    if (!empty) continue;
    if (def.type === 'date') data[name] = todayISODate();
    else if (def.type === 'datetime') data[name] = new Date().toISOString();
  }
}

/**
 * Reservierte Slugs für eigene Seiten (api::custom-page.custom-page):
 * der Companion darf KEINE eigene Seite mit dem Slug einer bestehenden,
 * kuratierten Seite anlegen/umbenennen — sonst würde beim Build eine
 * Bestandsseite (<slug>.html) überbaut. Exakt-Match für die festen Dateinamen,
 * Präfix-Match für die Leistungs-Familien (recht*, steuer*) und die generierten
 * Detailseiten (aktuelles-*, karriere-*). Spiegelt RESERVED_SLUGS_RUNTIME im
 * Build-Skript (scripts/build-from-strapi.mjs).
 */
const RESERVED_CUSTOM_PAGE_SLUGS = new Set([
  'index', 'kanzlei', 'kontakt', 'karriere', 'links', 'impressum', 'datenschutz',
  'sitemap', 'robots', '404', 'aktuelles', 'tuerkisches-recht',
]);

function isReservedCustomPageSlug(slug) {
  const s = String(slug || '').trim().toLowerCase();
  if (!s) return false; // leerer Slug ist kein Reserviert-Treffer (Strapi-uid validiert selbst)
  if (RESERVED_CUSTOM_PAGE_SLUGS.has(s)) return true;
  if (s.startsWith('recht') || s.startsWith('steuer')) return true;
  if (s.startsWith('aktuelles-') || s.startsWith('karriere-')) return true;
  return false;
}

/**
 * Guard: nur für den Content-Type custom-page. Wenn die zu schreibenden Daten
 * einen reservierten Slug enthalten, wird die Aktion mit ok:false abgelehnt.
 * Andere Content-Types und andere Felder bleiben bewusst ungesperrt (§ tools.js-Header).
 */
function checkCustomPageSlugGuard(ct, data) {
  if (!ct || ct.uid !== 'api::custom-page.custom-page') return null;
  if (!data || typeof data !== 'object' || data.slug === undefined) return null;
  if (isReservedCustomPageSlug(data.slug)) {
    return {
      ok: false,
      error:
        `Der Slug "${String(data.slug).trim()}" ist reserviert: dort liegt bereits eine bestehende, ` +
        `kuratierte Seite, die nicht überschrieben werden darf. Bitte einen anderen, eindeutigen Slug ` +
        `wählen (z. B. "errungenschaften", "mandate", "ratgeber-xyz"). Reserviert sind u. a. index, ` +
        `kanzlei, kontakt, karriere, links, impressum, datenschutz, aktuelles, tuerkisches-recht sowie ` +
        `alle Slugs, die mit "recht" oder "steuer" beginnen.`,
    };
  }
  return null;
}

/**
 * Liefert die an den Document-Service durchzureichende Locale — ABER nur bei
 * lokalisierten Content-Types. Bei nicht-i18n-Typen (z. B. external-link,
 * nav-item) darf KEINE Locale übergeben werden, sonst filtert Strapi v5 nach
 * einer Locale, die es an diesen Einträgen gar nicht gibt, und liefert `null`
 * zurück (der Eintrag „verschwindet"). Deshalb: nur bei localized:true die
 * gewünschte Locale, sonst undefined.
 */
function localeFor(ct, requested) {
  const localized = Boolean(ct?.pluginOptions?.i18n?.localized);
  if (!localized) return undefined;
  return requested || 'de';
}

/** Findet den Content-Type (akzeptiert UID, singularName, pluralName, displayName). */
function resolveContentType(strapi, idOrName) {
  if (!idOrName) return null;
  if (strapi.contentTypes[idOrName]) return strapi.contentTypes[idOrName];
  const cts = projectContentTypes(strapi);
  const needle = String(idOrName).toLowerCase();
  return (
    cts.find((ct) => ct.uid.toLowerCase() === needle) ||
    cts.find((ct) => ct.info?.singularName?.toLowerCase() === needle) ||
    cts.find((ct) => ct.info?.pluralName?.toLowerCase() === needle) ||
    cts.find((ct) => ct.info?.displayName?.toLowerCase() === needle) ||
    null
  );
}

/** Single-Type: documentId per findFirst auflösen, falls nicht übergeben. */
async function resolveDocumentId(strapi, ct, documentId, locale, status) {
  if (documentId) return documentId;
  if (isSingle(ct)) {
    const existing = await strapi.documents(ct.uid).findFirst({ locale, status });
    return existing?.documentId || null;
  }
  return null;
}

async function safeAiLog(strapi, entry) {
  try {
    if (strapi.contentTypes['api::ai-edit-log.ai-edit-log']) {
      await strapi.documents('api::ai-edit-log.ai-edit-log').create({ data: entry });
    }
  } catch (e) {
    strapi.log?.warn(`[ai-companion] ai-edit-log fehlgeschlagen: ${e.message}`);
  }
}

/**
 * Schreibt die während eines Chat-Turns gesammelten Audit-Einträge in
 * ai-edit-log und stempelt dabei die erst am Turn-Ende bekannten Werte:
 *   - model       — tatsächlich genutztes Gemini-Modell
 *   - prompt_used  — die Nutzer-Nachricht dieses Turns
 *   - input/output_tokens — Token-Verbrauch des GESAMTEN Turns.
 *
 * Hinweis zur Token-Zuordnung: Gemini liefert den Verbrauch pro Request, der
 * agentische Loop macht aber mehrere Requests, und ein Turn kann mehrere
 * Änderungen bewirken. Der Verbrauch ist deshalb eine Turn-Eigenschaft, keine
 * Einzelaktion. Wir stempeln die Turn-Summe auf JEDEN Eintrag des Turns —
 * so zeigt jede Zeile reale Zahlen; bei mehreren Änderungen pro Turn steht
 * dieselbe Turn-Summe mehrfach (nicht aufsummieren).
 */
async function persistAuditTrail(strapi, auditTrail, meta = {}) {
  if (!Array.isArray(auditTrail) || !auditTrail.length) return;
  const { model, promptUsed, usage, errorMessage } = meta;
  for (const entry of auditTrail) {
    if (model) entry.model = model;
    if (promptUsed && !entry.prompt_used) entry.prompt_used = promptUsed;
    if (usage) {
      entry.input_tokens = usage.promptTokenCount || 0;
      entry.output_tokens = usage.candidatesTokenCount || 0;
    }
    if (errorMessage && !entry.error_message) entry.error_message = errorMessage;
    await safeAiLog(strapi, entry);
  }
}

/**
 * Baut Declarations (für Gemini) + execute(name, args) (Ausführung).
 * @param {object} strapi
 * @param {{ canEditSchema: boolean }} env
 */
function buildTools(strapi, env = {}) {
  const canEditSchema = Boolean(env.canEditSchema);
  const apiKey = env.apiKey || '';
  const imageModel = env.imageModel || 'gemini-2.5-flash-image';

  // Audit-Einträge dieses Turns. Werden NICHT sofort geschrieben, sondern erst
  // nach dem Agent-Lauf vom Controller via persistAuditTrail() persistiert,
  // damit model, prompt_used und Token-Verbrauch gestempelt werden können.
  const auditTrail = [];

  // ---- Function-Declarations (Gemini) -------------------------------------
  const declarations = [
    {
      name: 'list_content_types',
      description:
        'Listet alle bearbeitbaren Content-Types (Seiten) mit UID, Art (Single-/Collection-Type), Anzeigename und Feldübersicht. Immer zuerst aufrufen, wenn unklar ist, welcher Content-Type gemeint ist.',
      parameters: { type: GEMINI_TYPE.OBJECT, properties: {} },
    },
    {
      name: 'get_content_type_schema',
      description: 'Gibt das vollständige Feld-Schema eines Content-Types zurück.',
      parameters: {
        type: GEMINI_TYPE.OBJECT,
        properties: { uid: { type: GEMINI_TYPE.STRING, description: 'UID oder Name des Content-Types' } },
        required: ['uid'],
      },
    },
    {
      name: 'list_entries',
      description:
        'Listet Einträge eines Content-Types (gekürzte Feldwerte). Bei Single-Types der eine Datensatz. Nutze get_entry für die vollständigen Werte vor einer Änderung.',
      parameters: {
        type: GEMINI_TYPE.OBJECT,
        properties: {
          uid: { type: GEMINI_TYPE.STRING },
          locale: { type: GEMINI_TYPE.STRING, description: "Sprache, z.B. 'de' oder 'tr'. Default 'de'." },
          status: { type: GEMINI_TYPE.STRING, description: "'draft' oder 'published'. Default 'draft'." },
          limit: { type: GEMINI_TYPE.NUMBER, description: 'Max. Anzahl (Default 20, Max 50).' },
          filtersJson: { type: GEMINI_TYPE.STRING, description: 'Optionaler Strapi-Filter als JSON-String.' },
        },
        required: ['uid'],
      },
    },
    {
      name: 'get_entry',
      description:
        'Liest einen einzelnen Eintrag vollständig. Bei Collection-Types documentId angeben; bei Single-Types optional (wird automatisch aufgelöst).',
      parameters: {
        type: GEMINI_TYPE.OBJECT,
        properties: {
          uid: { type: GEMINI_TYPE.STRING },
          documentId: { type: GEMINI_TYPE.STRING },
          locale: { type: GEMINI_TYPE.STRING },
          status: { type: GEMINI_TYPE.STRING, description: "'draft' (Default) oder 'published'." },
        },
        required: ['uid'],
      },
    },
    {
      name: 'create_entry',
      description:
        'Legt einen neuen Eintrag an (als Entwurf). Nur für Collection-Types sinnvoll. Daten als JSON-String in dataJson.',
      parameters: {
        type: GEMINI_TYPE.OBJECT,
        properties: {
          uid: { type: GEMINI_TYPE.STRING },
          dataJson: { type: GEMINI_TYPE.STRING, description: 'Feldwerte als JSON, z.B. {"title":"…","slug":"…"}' },
          locale: { type: GEMINI_TYPE.STRING },
        },
        required: ['uid', 'dataJson'],
      },
    },
    {
      name: 'update_entry',
      description:
        'Ändert Felder eines Eintrags (als Entwurf — nicht automatisch veröffentlicht). Nur die übergebenen Felder werden geändert. Bei Single-Types documentId optional.',
      parameters: {
        type: GEMINI_TYPE.OBJECT,
        properties: {
          uid: { type: GEMINI_TYPE.STRING },
          documentId: { type: GEMINI_TYPE.STRING },
          dataJson: { type: GEMINI_TYPE.STRING, description: 'Zu ändernde Felder als JSON, z.B. {"hero_lead":"Neuer Text"}' },
          locale: { type: GEMINI_TYPE.STRING },
        },
        required: ['uid', 'dataJson'],
      },
    },
    {
      name: 'delete_entry',
      description: 'Löscht einen Eintrag (Collection-Type). Unwiderruflich — nur auf ausdrücklichen Wunsch.',
      parameters: {
        type: GEMINI_TYPE.OBJECT,
        properties: {
          uid: { type: GEMINI_TYPE.STRING },
          documentId: { type: GEMINI_TYPE.STRING },
          locale: { type: GEMINI_TYPE.STRING },
        },
        required: ['uid', 'documentId'],
      },
    },
    {
      name: 'publish_entry',
      description:
        'Veröffentlicht einen Eintrag (Entwurf → live). Danach baut sich die Live-Seite automatisch neu. Nur auf ausdrücklichen Wunsch.',
      parameters: {
        type: GEMINI_TYPE.OBJECT,
        properties: {
          uid: { type: GEMINI_TYPE.STRING },
          documentId: { type: GEMINI_TYPE.STRING },
          locale: { type: GEMINI_TYPE.STRING },
        },
        required: ['uid'],
      },
    },
    {
      name: 'unpublish_entry',
      description: 'Zieht die Veröffentlichung eines Eintrags zurück (live → nur Entwurf).',
      parameters: {
        type: GEMINI_TYPE.OBJECT,
        properties: {
          uid: { type: GEMINI_TYPE.STRING },
          documentId: { type: GEMINI_TYPE.STRING },
          locale: { type: GEMINI_TYPE.STRING },
        },
        required: ['uid'],
      },
    },
    {
      name: 'generate_image',
      description:
        'Erzeugt mit Googles „Nano Banana" (gemini-2.5-flash-image) ein passendes Bild aus einer ' +
        'textlichen Beschreibung und lädt es in die Media-Library. Liefert eine fileId zurück, die du ' +
        'anschließend einem Media-Feld eines Eintrags zuweisen kannst (z. B. cover_image bei ' +
        'Aktuelles-Artikel, hero_image bei Eigener Seite) — übergib die fileId als Zahl im dataJson, ' +
        'z. B. {"cover_image": 42}. Nur nutzen, wenn der Nutzer ein Bild wünscht.',
      parameters: {
        type: GEMINI_TYPE.OBJECT,
        properties: {
          prompt: { type: GEMINI_TYPE.STRING, description: 'Bildbeschreibung auf Deutsch, seriös/sachlich, ohne Text/Logos im Bild.' },
          name: { type: GEMINI_TYPE.STRING, description: 'Kurzer Dateiname/Titel des Bildes (optional).' },
          alt: { type: GEMINI_TYPE.STRING, description: 'Alternativtext für Barrierefreiheit (optional).' },
        },
        required: ['prompt'],
      },
    },
    {
      name: 'create_content_type',
      description:
        'Legt einen NEUEN Content-Type (= neue Seite/Datensatz-Art) an. Löst einen Strapi-Neustart aus. Nur im Develop-Modus möglich.',
      parameters: {
        type: GEMINI_TYPE.OBJECT,
        properties: {
          displayName: { type: GEMINI_TYPE.STRING, description: 'Anzeigename, z.B. "Blog-Artikel".' },
          singularName: { type: GEMINI_TYPE.STRING, description: 'klein-mit-bindestrich, z.B. "blog-artikel". Optional (aus displayName abgeleitet).' },
          pluralName: { type: GEMINI_TYPE.STRING, description: 'klein-mit-bindestrich, z.B. "blog-artikels". Optional.' },
          kind: { type: GEMINI_TYPE.STRING, description: "'collectionType' (Default) oder 'singleType'." },
          draftAndPublish: { type: GEMINI_TYPE.BOOLEAN, description: 'Entwurf/Veröffentlichen aktiv? Default true.' },
          i18n: { type: GEMINI_TYPE.BOOLEAN, description: 'Mehrsprachig (DE/TR)? Default false.' },
          attributesJson: {
            type: GEMINI_TYPE.STRING,
            description:
              'Felder als JSON-Objekt im Strapi-Schema-Format, z.B. {"title":{"type":"string","required":true},"body":{"type":"richtext"},"slug":{"type":"uid","targetField":"title"}}',
          },
        },
        required: ['displayName', 'attributesJson'],
      },
    },
    {
      name: 'add_fields',
      description:
        'Fügt einem bestehenden Content-Type neue Felder hinzu. Löst einen Strapi-Neustart aus. Nur im Develop-Modus möglich.',
      parameters: {
        type: GEMINI_TYPE.OBJECT,
        properties: {
          uid: { type: GEMINI_TYPE.STRING },
          attributesJson: {
            type: GEMINI_TYPE.STRING,
            description: 'Neue Felder als JSON im Strapi-Schema-Format, z.B. {"untertitel":{"type":"string"}}',
          },
        },
        required: ['uid', 'attributesJson'],
      },
    },
  ];

  // ---- Ausführung ----------------------------------------------------------
  async function execute(name, rawArgs = {}) {
    const args = rawArgs || {};
    try {
      switch (name) {
        case 'list_content_types':
          return { ok: true, contentTypes: projectContentTypes(strapi).map(describeContentType) };

        case 'get_content_type_schema': {
          const ct = resolveContentType(strapi, args.uid);
          if (!ct) return { ok: false, error: `Content-Type "${args.uid}" nicht gefunden.` };
          return { ok: true, schema: describeContentType(ct) };
        }

        case 'list_entries': {
          const ct = resolveContentType(strapi, args.uid);
          if (!ct) return { ok: false, error: `Content-Type "${args.uid}" nicht gefunden.` };
          const locale = localeFor(ct, args.locale);
          const status = args.status === 'published' ? 'published' : 'draft';
          const filters = parseJsonArg(args.filtersJson, 'filtersJson');
          const limit = Math.min(Math.max(parseInt(args.limit, 10) || 20, 1), 50);
          if (isSingle(ct)) {
            const doc = await strapi.documents(ct.uid).findFirst({ locale, status });
            return { ok: true, kind: ct.kind, entries: doc ? [truncateForList(doc)] : [] };
          }
          const docs = await strapi.documents(ct.uid).findMany({
            locale,
            status,
            filters,
            pagination: { limit },
          });
          return {
            ok: true,
            kind: ct.kind,
            count: docs.length,
            entries: (docs || []).map((d) => truncateForList(d)),
          };
        }

        case 'get_entry': {
          const ct = resolveContentType(strapi, args.uid);
          if (!ct) return { ok: false, error: `Content-Type "${args.uid}" nicht gefunden.` };
          const locale = localeFor(ct, args.locale);
          const status = args.status === 'published' ? 'published' : 'draft';
          const documentId = await resolveDocumentId(strapi, ct, args.documentId, locale, status);
          if (!documentId) {
            if (isSingle(ct)) return { ok: false, error: 'Noch kein Datensatz vorhanden (Single-Type ist leer).' };
            return { ok: false, error: 'documentId fehlt (Collection-Type).' };
          }
          const doc = await strapi.documents(ct.uid).findOne({ documentId, locale, status });
          if (!doc) return { ok: false, error: 'Eintrag nicht gefunden.' };
          return { ok: true, entry: doc };
        }

        case 'create_entry': {
          const ct = resolveContentType(strapi, args.uid);
          if (!ct) return { ok: false, error: `Content-Type "${args.uid}" nicht gefunden.` };
          if (isSingle(ct)) {
            return { ok: false, error: 'Single-Types haben genau einen Datensatz — nutze update_entry statt create_entry.' };
          }
          const data = parseJsonArg(args.dataJson, 'dataJson');
          const slugGuard = checkCustomPageSlugGuard(ct, data);
          if (slugGuard) return slugGuard;
          fillEmptyDateFields(ct, data);
          const locale = localeFor(ct, args.locale);
          const created = await strapi.documents(ct.uid).create({ data, locale, status: 'draft' });
          auditTrail.push({
            content_type: ct.uid, target_document_id: created?.documentId, locale,
            field: '(create)', instruction: 'companion:create', status: 'draft_written',
            value_after: JSON.stringify(data).slice(0, 2000),
          });
          return { ok: true, documentId: created?.documentId, entry: truncateForList(created) };
        }

        case 'update_entry': {
          const ct = resolveContentType(strapi, args.uid);
          if (!ct) return { ok: false, error: `Content-Type "${args.uid}" nicht gefunden.` };
          const data = parseJsonArg(args.dataJson, 'dataJson');
          const slugGuard = checkCustomPageSlugGuard(ct, data);
          if (slugGuard) return slugGuard;
          const locale = localeFor(ct, args.locale);
          let documentId = await resolveDocumentId(strapi, ct, args.documentId, locale, 'draft');
          let result;
          if (isSingle(ct) && !documentId) {
            // Single-Type existiert noch nicht → anlegen.
            result = await strapi.documents(ct.uid).create({ data, locale, status: 'draft' });
          } else {
            if (!documentId) return { ok: false, error: 'documentId fehlt (Collection-Type).' };
            // update schreibt per Default auf den Draft (kein status-Param nötig).
            result = await strapi.documents(ct.uid).update({ documentId, data, locale });
          }
          auditTrail.push({
            content_type: ct.uid, target_document_id: result?.documentId, locale,
            field: Object.keys(data).join(','), instruction: 'companion:update', status: 'draft_written',
            value_after: JSON.stringify(data).slice(0, 2000),
          });
          return { ok: true, documentId: result?.documentId, entry: truncateForList(result) };
        }

        case 'delete_entry': {
          const ct = resolveContentType(strapi, args.uid);
          if (!ct) return { ok: false, error: `Content-Type "${args.uid}" nicht gefunden.` };
          if (!args.documentId) return { ok: false, error: 'documentId ist Pflicht zum Löschen.' };
          const locale = localeFor(ct, args.locale);
          await strapi.documents(ct.uid).delete({ documentId: args.documentId, locale });
          auditTrail.push({
            content_type: ct.uid, target_document_id: args.documentId, locale,
            field: '(delete)', instruction: 'companion:delete', status: 'draft_written',
          });
          return { ok: true, deleted: args.documentId };
        }

        case 'publish_entry': {
          const ct = resolveContentType(strapi, args.uid);
          if (!ct) return { ok: false, error: `Content-Type "${args.uid}" nicht gefunden.` };
          const locale = localeFor(ct, args.locale);
          const documentId = await resolveDocumentId(strapi, ct, args.documentId, locale, 'draft');
          if (!documentId) return { ok: false, error: 'Kein Eintrag zum Veröffentlichen gefunden.' };
          await strapi.documents(ct.uid).publish({ documentId, locale });
          auditTrail.push({
            content_type: ct.uid, target_document_id: documentId, locale,
            field: '(publish)', instruction: 'companion:publish', status: 'published',
          });
          return { ok: true, published: documentId, note: 'Live-Seite baut sich automatisch neu (~10-15 s).' };
        }

        case 'unpublish_entry': {
          const ct = resolveContentType(strapi, args.uid);
          if (!ct) return { ok: false, error: `Content-Type "${args.uid}" nicht gefunden.` };
          const locale = localeFor(ct, args.locale);
          const documentId = await resolveDocumentId(strapi, ct, args.documentId, locale, 'published');
          if (!documentId) return { ok: false, error: 'Kein veröffentlichter Eintrag gefunden.' };
          await strapi.documents(ct.uid).unpublish({ documentId, locale });
          return { ok: true, unpublished: documentId };
        }

        case 'generate_image': {
          if (!apiKey) return { ok: false, error: 'Kein Google-API-Key konfiguriert.' };
          if (!args.prompt || !String(args.prompt).trim()) {
            return { ok: false, error: 'prompt ist Pflicht (Bildbeschreibung).' };
          }
          const img = await generateImage({ apiKey, model: imageModel, prompt: String(args.prompt) });
          const file = await uploadBuffer(strapi, {
            buffer: img.buffer, mime: img.mime, ext: img.ext,
            name: args.name || 'ki-bild', alt: args.alt || args.name || '',
          });
          auditTrail.push({
            content_type: 'plugin::upload.file', target_document_id: String(file.id),
            field: '(image)', instruction: 'companion:generate_image', status: 'draft_written',
            value_after: String(args.prompt).slice(0, 500),
          });
          return { ok: true, fileId: file.id, url: file.url, note: `Bild erzeugt (fileId ${file.id}). Weise es einem Media-Feld zu, z. B. {"cover_image": ${file.id}}.` };
        }

        case 'create_content_type':
          return await createContentTypeTool(strapi, canEditSchema, args);

        case 'add_fields':
          return await addFieldsTool(strapi, canEditSchema, args);

        default:
          return { ok: false, error: `Unbekanntes Werkzeug: ${name}` };
      }
    } catch (err) {
      strapi.log?.error(`[ai-companion] Tool ${name} fehlgeschlagen: ${err.message}`);
      return { ok: false, error: err.message };
    }
  }

  return { declarations, execute, auditTrail };
}

// ---- Schema-Tools (Content-Type-Builder) -----------------------------------

function kebab(s) {
  return String(s)
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function ctbService(strapi) {
  const plugin = strapi.plugin('content-type-builder');
  if (!plugin) throw new Error('content-type-builder-Plugin nicht verfügbar.');
  return plugin.service('content-types');
}

async function createContentTypeTool(strapi, canEditSchema, args) {
  if (!canEditSchema) {
    return {
      ok: false,
      error:
        'Schema-Änderungen sind im Produktiv-Modus gesperrt. Für eine neue Seite muss Strapi einmal im Develop-Modus laufen (npm run develop).',
    };
  }
  const attributes = parseJsonArg(args.attributesJson, 'attributesJson');
  if (!attributes || typeof attributes !== 'object' || Array.isArray(attributes) || !Object.keys(attributes).length) {
    return { ok: false, error: 'attributesJson muss ein nicht-leeres Objekt mit Feldern sein.' };
  }
  const displayName = args.displayName;
  const singularName = kebab(args.singularName || displayName);
  const pluralName = kebab(args.pluralName || `${singularName}s`);
  const kind = args.kind === 'singleType' ? 'singleType' : 'collectionType';
  const draftAndPublish = args.draftAndPublish !== false;
  const i18n = Boolean(args.i18n);

  if (singularName === pluralName) {
    return { ok: false, error: 'singularName und pluralName müssen sich unterscheiden.' };
  }

  const finalAttributes = i18n ? markLocalized(attributes) : attributes;

  const contentType = {
    displayName,
    singularName,
    pluralName,
    kind,
    draftAndPublish,
    pluginOptions: i18n ? { i18n: { localized: true } } : {},
    attributes: finalAttributes,
  };

  const created = await ctbService(strapi).createContentType({ contentType, components: [] });
  return {
    ok: true,
    uid: created?.uid,
    note: 'Content-Type angelegt. Strapi startet jetzt neu, um das neue Schema zu laden (ein paar Sekunden). Danach erscheint die neue Seite im Content-Manager.',
    restarting: true,
  };
}

async function addFieldsTool(strapi, canEditSchema, args) {
  if (!canEditSchema) {
    return {
      ok: false,
      error:
        'Schema-Änderungen sind im Produktiv-Modus gesperrt. Zum Hinzufügen von Feldern muss Strapi im Develop-Modus laufen (npm run develop).',
    };
  }
  const ct = strapi.contentTypes[args.uid] || resolveContentType(strapi, args.uid);
  if (!ct) return { ok: false, error: `Content-Type "${args.uid}" nicht gefunden.` };
  const newAttrs = parseJsonArg(args.attributesJson, 'attributesJson');
  if (!newAttrs || typeof newAttrs !== 'object' || Array.isArray(newAttrs) || !Object.keys(newAttrs).length) {
    return { ok: false, error: 'attributesJson muss ein nicht-leeres Objekt mit Feldern sein.' };
  }

  const i18n = Boolean(ct.pluginOptions?.i18n?.localized);
  const mergedAttributes = {
    ...ct.attributes,
    ...(i18n ? markLocalized(newAttrs) : newAttrs),
  };

  const contentType = {
    displayName: ct.info?.displayName,
    singularName: ct.info?.singularName,
    pluralName: ct.info?.pluralName,
    kind: ct.kind,
    draftAndPublish: Boolean(ct.options?.draftAndPublish),
    pluginOptions: ct.pluginOptions || {},
    attributes: mergedAttributes,
  };

  await ctbService(strapi).editContentType(ct.uid, { contentType, components: [] });
  return {
    ok: true,
    uid: ct.uid,
    addedFields: Object.keys(newAttrs),
    note: 'Felder hinzugefügt. Strapi startet jetzt neu, um das geänderte Schema zu laden.',
    restarting: true,
  };
}

function markLocalized(attributes) {
  const out = {};
  for (const [name, def] of Object.entries(attributes)) {
    if (def && typeof def === 'object') {
      out[name] = { ...def, pluginOptions: { ...(def.pluginOptions || {}), i18n: { localized: true } } };
    } else {
      out[name] = def;
    }
  }
  return out;
}

module.exports = { buildTools, persistAuditTrail };
