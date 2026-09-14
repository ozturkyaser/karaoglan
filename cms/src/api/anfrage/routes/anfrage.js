'use strict';

/**
 * anfrage router — BEWUSST als Custom-Router (kein createCoreRouter).
 *
 * Öffentlich erreichbar ist AUSSCHLIESSLICH das Anlegen einer Anfrage
 * (POST /api/anfragen). Es werden KEINE find/findOne/update/delete-Routen
 * öffentlich registriert. Das Lesen/Bearbeiten der eingegangenen Anfragen
 * geschieht ausschließlich über das Strapi-Admin (Content-Manager) bzw.
 * authentifizierte Rollen mit passender Permission.
 *
 * Die Route läuft durch die users-permissions-Prüfung: die Public-Rolle
 * erhält per Bootstrap (src/index.js) gezielt nur `api::anfrage.anfrage.create`.
 */

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/anfragen',
      handler: 'api::anfrage.anfrage.create',
      config: {
        // auth-Prüfung durch users-permissions-Plugin (Permission wird per
        // Bootstrap nur für `create` an die Public-Rolle vergeben).
      },
    },
  ],
};
