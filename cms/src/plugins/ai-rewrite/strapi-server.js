'use strict';

/**
 * ai-rewrite — Server-Teil (Strapi v5).
 *
 * Stellt drei admin-only Routen bereit:
 *   POST /ai-rewrite/proxy/rewrite        — Modal-Klick „umformulieren"
 *   POST /ai-rewrite/proxy/translate-tr   — Modal-Klick „nach TR übersetzen"
 *   GET  /ai-rewrite/settings             — aktuelle Plugin-Settings (maskiert)
 *   PUT  /ai-rewrite/settings             — Settings-Patch
 *
 * Beide Proxy-Routen reichen die Anfrage an den cms-ai-Service durch (Port
 * 1338 lokal, 9016 live). Der Google-API-Key kommt aus dem Plugin-Store
 * (Settings → KI umformulieren).
 */

const proxyController = require('./server/controllers/proxy');
const settingsController = require('./server/controllers/settings');
const companionController = require('./server/controllers/companion');
const mcpController = require('./server/controllers/mcp');
const settingsService = require('./server/services/settings');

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
          method: 'POST',
          path: '/proxy/rewrite',
          handler: 'proxy.rewrite',
          config: {
            policies: ['admin::isAuthenticatedAdmin'],
          },
        },
        {
          method: 'POST',
          path: '/proxy/translate-tr',
          handler: 'proxy.translateTr',
          config: {
            policies: ['admin::isAuthenticatedAdmin'],
          },
        },
        {
          method: 'GET',
          path: '/settings',
          handler: 'settings.find',
          config: {
            policies: ['admin::isAuthenticatedAdmin'],
          },
        },
        {
          method: 'PUT',
          path: '/settings',
          handler: 'settings.update',
          config: {
            policies: ['admin::isAuthenticatedAdmin'],
          },
        },
        // KI-Companion (Homepage-Widget)
        {
          method: 'GET',
          path: '/companion/context',
          handler: 'companion.context',
          config: {
            policies: ['admin::isAuthenticatedAdmin'],
          },
        },
        {
          method: 'POST',
          path: '/companion/chat',
          handler: 'companion.chat',
          config: {
            policies: ['admin::isAuthenticatedAdmin'],
          },
        },
        // KI-Autor-Wizard: strukturierte Analyse + geführte Ausführung
        {
          method: 'POST',
          path: '/companion/plan',
          handler: 'companion.plan',
          config: {
            policies: ['admin::isAuthenticatedAdmin'],
          },
        },
        {
          method: 'POST',
          path: '/companion/execute',
          handler: 'companion.execute',
          config: {
            policies: ['admin::isAuthenticatedAdmin'],
          },
        },
        // KI-Autor-Wizard: deterministisches Veröffentlichen des Ergebnis-Eintrags
        {
          method: 'POST',
          path: '/companion/publish',
          handler: 'companion.publish',
          config: {
            policies: ['admin::isAuthenticatedAdmin'],
          },
        },
      ],
    },
    // Maschinen-Schnittstelle für den externen MCP-Server (cms-ai-mcp).
    // Bewusst als admin-Router registriert (wie die companion-Routen), damit die
    // Pfade verlässlich unter /ai-rewrite/mcp/* liegen — aber OHNE Admin-JWT
    // (auth:false, keine Policy): externe Modell-Clients haben keinen Admin-Login.
    // Absicherung über Bearer-Shared-Secret (CMS_AI_MCP_SECRET), geprüft IM
    // Controller (mcp.js). Fehlt das ENV, ist die Schnittstelle fail-closed
    // komplett gesperrt.
    mcp: {
      type: 'admin',
      routes: [
        {
          method: 'GET',
          path: '/mcp/tools',
          handler: 'mcp.tools',
          config: { auth: false, policies: [] },
        },
        {
          method: 'POST',
          path: '/mcp/execute',
          handler: 'mcp.execute',
          config: { auth: false, policies: [] },
        },
      ],
    },
  },

  controllers: {
    proxy: proxyController,
    settings: settingsController,
    companion: companionController,
    mcp: mcpController,
  },

  services: {
    settings: settingsService,
  },

  contentTypes: {},
  policies: {},
  middlewares: {},
};
