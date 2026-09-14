'use strict';

/**
 * smtp-einstellung router.
 *
 * Core-Router registriert find/update für den Single-Type. Diese Routen sind
 * NICHT öffentlich (die Public-Rolle bekommt hierfür per Bootstrap KEINE
 * Permission und wird dort explizit ausgenommen) — Zugriff nur über das
 * Strapi-Admin. Der öffentliche Formular-Endpunkt liest die Einstellung
 * serverseitig über den Document-Service, nicht über diese Route.
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = createCoreRouter('api::smtp-einstellung.smtp-einstellung');
