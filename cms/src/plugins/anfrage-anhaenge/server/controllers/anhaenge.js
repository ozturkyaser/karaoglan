'use strict';

/**
 * anfrage-anhaenge — Server-Controller.
 *
 * Beide Routen laufen über den Admin-Router mit der Policy
 * `admin::isAuthenticatedAdmin`: ohne gültigen Admin-Login gibt es weder
 * die Liste noch die Datei. Die Dateien selbst liegen in
 * `<cms>/.private-uploads/anfragen/…` — außerhalb von `public/`, also ohne
 * jede öffentliche URL.
 */

const fs = require('node:fs');
const fsp = require('node:fs/promises');

const ANFRAGE_UID = 'api::anfrage.anfrage';

function v(x) {
  return x === undefined || x === null ? '' : String(x);
}

/** Dateiname für den Content-Disposition-Header (ASCII-Fallback + UTF-8). */
function contentDisposition(name) {
  const safe = v(name).replace(/["\\\r\n]/g, '_') || 'anhang';
  const ascii = safe.replace(/[^\x20-\x7e]/g, '_');
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(safe)}`;
}

async function loadAnfrage(strapi, documentId) {
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(v(documentId))) return null;
  return strapi.documents(ANFRAGE_UID).findOne({
    documentId,
    populate: { anhaenge: true },
  });
}

module.exports = ({ strapi }) => ({
  /**
   * GET /anfrage-anhaenge/:documentId
   * -> { anhaenge: [{ index, dateiname, typ, groesse_bytes, vorhanden }] }
   */
  async list(ctx) {
    const anfrage = await loadAnfrage(strapi, ctx.params.documentId);
    if (!anfrage) return ctx.notFound('Anfrage nicht gefunden.');

    const service = strapi.service('api::anfrage.anhaenge');
    const liste = Array.isArray(anfrage.anhaenge) ? anfrage.anhaenge : [];

    const anhaenge = [];
    for (let index = 0; index < liste.length; index += 1) {
      const a = liste[index] || {};
      anhaenge.push({
        index,
        dateiname: v(a.dateiname) || `Anhang ${index + 1}`,
        typ: v(a.typ),
        groesse_bytes: Number(a.groesse_bytes || 0),
        vorhanden: await service.exists(a.ablage),
      });
    }

    ctx.body = { anhaenge };
  },

  /**
   * GET /anfrage-anhaenge/:documentId/:index
   * -> Datei als Download (Content-Disposition: attachment)
   */
  async download(ctx) {
    const index = Number.parseInt(ctx.params.index, 10);
    if (!Number.isInteger(index) || index < 0) return ctx.badRequest('Ungültiger Index.');

    const anfrage = await loadAnfrage(strapi, ctx.params.documentId);
    if (!anfrage) return ctx.notFound('Anfrage nicht gefunden.');

    const liste = Array.isArray(anfrage.anhaenge) ? anfrage.anhaenge : [];
    const anhang = liste[index];
    if (!anhang) return ctx.notFound('Anhang nicht gefunden.');

    const abs = strapi.service('api::anfrage.anhaenge').resolve(anhang.ablage);
    if (!abs) {
      strapi.log.warn('[anfrage-anhaenge] Ungültiger Ablagepfad in der Datenbank — Download abgelehnt.');
      return ctx.notFound('Anhang nicht gefunden.');
    }

    let stat;
    try {
      stat = await fsp.stat(abs);
    } catch {
      return ctx.notFound('Die Datei ist nicht mehr vorhanden.');
    }

    // Zugriff protokollieren (ohne Dateinamen — der kann Mandantennamen enthalten).
    const adminUser = ctx.state && ctx.state.user;
    strapi.log.info(
      `[anfrage-anhaenge] Download Anhang #${index} der Anfrage ${ctx.params.documentId} durch Admin-ID ${adminUser ? adminUser.id : '?'}.`
    );

    ctx.set('Content-Disposition', contentDisposition(anhang.dateiname));
    ctx.set('X-Content-Type-Options', 'nosniff');
    ctx.set('X-Robots-Tag', 'noindex, nofollow');
    ctx.set('Cache-Control', 'no-store, private');
    ctx.length = stat.size;
    // Bewusst octet-stream: der Browser soll die Datei speichern und nicht
    // im CMS-Kontext rendern (kein XSS über hochgeladene Inhalte).
    ctx.type = 'application/octet-stream';
    ctx.body = fs.createReadStream(abs);
  },
});
