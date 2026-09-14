'use strict';

/**
 * anfrage-upload-guard — Frühbremse für den öffentlichen Formular-Endpunkt.
 *
 * POST /api/anfragen ist die einzige Route, die ohne Login Dateien annimmt.
 * Ohne diese Prüfung würde Strapi eine übergroße Anfrage erst komplett auf
 * die Platte schreiben und dann verwerfen (und dabei mit einem nackten
 * 500er antworten). Wir schauen vorher auf den Content-Length-Header und
 * antworten mit einem verständlichen 413.
 *
 * Die inhaltliche Prüfung (Typ, Signatur, 10 MB je Datei, max. 5 Dateien)
 * passiert danach im Controller bzw. im Service `anhaenge`.
 */

const MAX_REQUEST_BYTES = 28 * 1024 * 1024; // 25 MB Nutzdaten + Multipart-Overhead

module.exports = () => async (ctx, next) => {
  if (ctx.method === 'POST' && ctx.path === '/api/anfragen') {
    const length = Number(ctx.request.headers['content-length'] || 0);
    if (Number.isFinite(length) && length > MAX_REQUEST_BYTES) {
      ctx.status = 413;
      ctx.body = {
        data: null,
        error: {
          status: 413,
          name: 'PayloadTooLarge',
          message:
            'Die Anfrage ist zu groß. Bitte senden Sie höchstens 5 Dateien mit zusammen 25 MB (je Datei maximal 10 MB).',
        },
      };
      return;
    }
  }
  await next();
};
