'use strict';

/**
 * Strapi v5 — Plugin-Konfiguration
 *
 * - i18n: Default-Locale DE, Sekundär TR (laut Plan §3).
 * - GraphQL: optional aktivierbar (npm i @strapi/plugin-graphql).
 * - users-permissions: Standard.
 * - documentation: optional (npm i @strapi/plugin-documentation).
 */

module.exports = ({ env }) => ({
  // Hinweis: i18n ist in Strapi v5 Teil des Cores — kein separates Plugin mehr.
  // Default-Locale und Sekundär-Locale (TR) werden in der DB / im Admin gepflegt
  // bzw. per Bootstrap (src/index.js) initialisiert.
  graphql: {
    enabled: true,
    config: {
      endpoint: '/graphql',
      shadowCRUD: true,
      playgroundAlways: false,
      depthLimit: 7,
      amountLimit: 100,
      apolloServer: {
        tracing: false,
      },
    },
  },
  'users-permissions': {
    enabled: true,
  },
  // ai-rewrite — eigenes Admin-Plugin für den „Mit KI umformulieren"-Button
  // im Edit-View. Proxied an den lokalen cms-ai-Service (Google Gemini).
  // Google-API-Key und Modell werden im Strapi-Admin unter
  // Settings → KI umformulieren gepflegt (Plugin-Core-Store).
  'ai-rewrite': {
    enabled: true,
    resolve: './src/plugins/ai-rewrite',
  },
  // anfrage-anhaenge — Admin-Plugin für die vertraulichen Datei-Anhänge der
  // Website-Formulare. Zeigt im Edit-View einer Anfrage die hochgeladenen
  // Dateien und liefert sie über eine admin-authentifizierte Route aus.
  // Die Dateien liegen in cms/.private-uploads/ — NICHT in public/uploads,
  // also ohne öffentliche URL.
  'anfrage-anhaenge': {
    enabled: true,
    resolve: './src/plugins/anfrage-anhaenge',
  },
});
