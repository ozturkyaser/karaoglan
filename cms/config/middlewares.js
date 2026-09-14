'use strict';

module.exports = [
  'strapi::logger',
  'strapi::errors',
  'strapi::security',
  {
    name: 'strapi::cors',
    config: {
      // Erlaubte Herkünfte für den öffentlichen Anfrage-Endpunkt (POST /api/anfragen).
      origin: [
        'https://ra-karaoglan.de',
        'https://www.ra-karaoglan.de',
        // Demo-Frontend (Agentur-Server) — von dort kommen Kontakt-, Termin-
        // und Bewerbungsformulare, solange die Seite noch nicht auf der
        // Kundendomain liegt. Ohne diesen Eintrag lehnt der Browser den
        // POST auf /api/anfragen mit einem CORS-Fehler ab.
        'https://omer.ventureyoungs.de',
        'https://cms.omer.ventureyoungs.de',
        'http://127.0.0.1:8080',
        'http://localhost:8080',
      ],
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
    },
  },
  'strapi::poweredBy',
  'strapi::query',
  // Muss VOR strapi::body laufen: lehnt zu große Formular-Anfragen ab,
  // bevor sie überhaupt auf die Platte geschrieben werden.
  'global::anfrage-upload-guard',
  {
    name: 'strapi::body',
    config: {
      // Obergrenze für Datei-Uploads auf Transportebene. Strapi/koa-body würde
      // sonst bis 200 MB entgegennehmen und erst danach ablehnen — das ist bei
      // einem öffentlich erreichbaren Upload-Feld (POST /api/anfragen) unnötig
      // riskant. 30 MB reichen für die Medienbibliothek; die Formular-Anhänge
      // sind zusätzlich im Controller auf 10 MB je Datei begrenzt.
      formidable: {
        maxFileSize: 30 * 1024 * 1024,
      },
    },
  },
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];
