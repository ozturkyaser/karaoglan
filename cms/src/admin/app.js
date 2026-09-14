/**
 * Admin-UI-Konfiguration (Strapi v5).
 * ESM-Default-Export, da der Rollup-Build des Strapi-Admins
 * `import customisations from "../../src/admin/app.js"` erwartet.
 */

const config = {
  locales: ['de', 'tr', 'en'],
  translations: {
    de: {
      'app.components.LeftMenu.navbrand.title': 'Karaoglan CMS',
      'app.components.LeftMenu.navbrand.workplace': 'Kanzlei-Verwaltung',
    },
  },
};

const bootstrap = (app) => {
  // app.registerPlugin(...) wird beim Bauen vom Plugin-Loader übernommen.
};

export default {
  config,
  bootstrap,
};
