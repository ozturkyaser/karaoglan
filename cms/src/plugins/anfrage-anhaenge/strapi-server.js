'use strict';

/**
 * anfrage-anhaenge — Server-Teil (Strapi v5).
 *
 * Zwei admin-only Routen (Admin-Router, Policy `admin::isAuthenticatedAdmin`):
 *   GET /anfrage-anhaenge/:documentId          — Liste der Anhänge einer Anfrage
 *   GET /anfrage-anhaenge/:documentId/:index   — eine Datei als Download
 *
 * Es gibt bewusst KEINE content-api-Route: die Dateien sollen ohne
 * Admin-Login auf keinem Weg erreichbar sein.
 */

const anhaengeController = require('./server/controllers/anhaenge');

module.exports = {
  register() {},
  bootstrap() {},
  destroy() {},

  config: {
    default: {},
    validator() {},
  },

  routes: {
    admin: {
      type: 'admin',
      routes: [
        {
          method: 'GET',
          path: '/:documentId',
          handler: 'anhaenge.list',
          config: {
            policies: ['admin::isAuthenticatedAdmin'],
          },
        },
        {
          method: 'GET',
          path: '/:documentId/:index',
          handler: 'anhaenge.download',
          config: {
            policies: ['admin::isAuthenticatedAdmin'],
          },
        },
      ],
    },
  },

  controllers: {
    anhaenge: anhaengeController,
  },

  services: {},
  contentTypes: {},
  policies: {},
  middlewares: {},
};
