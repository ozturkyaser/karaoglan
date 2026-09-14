/**
 * anfrage-anhaenge — Admin-Plugin-Entry (Strapi v5).
 *
 * Registriert eine Document-Action „Anhänge (vertraulich)" im Edit-View.
 * Die Aktion blendet sich selbst aus, wenn es nicht um eine Anfrage geht
 * (siehe AnhaengeAction.jsx).
 */

import pluginPkg from '../../package.json';
import AnhaengeAction from './components/AnhaengeAction.jsx';

const pluginId = pluginPkg.strapi.name;

export default {
  register(app) {
    app.registerPlugin({
      id: pluginId,
      name: pluginId,
      isReady: true,
    });

    const contentManager = app.getPlugin('content-manager');
    console.log('[DEBUG anfrage-anhaenge] register, cm =', !!contentManager, typeof contentManager?.apis?.addDocumentAction);
    if (
      contentManager &&
      contentManager.apis &&
      typeof contentManager.apis.addDocumentAction === 'function'
    ) {
      contentManager.apis.addDocumentAction((actions) => [...actions, AnhaengeAction]);
    }
  },

  bootstrap() {},

  async registerTrads({ locales }) {
    return Promise.all(
      locales.map(async (locale) => {
        try {
          const { default: data } = await import(`./translations/${locale}.json`);
          return { data, locale };
        } catch {
          return { data: {}, locale };
        }
      })
    );
  },
};
