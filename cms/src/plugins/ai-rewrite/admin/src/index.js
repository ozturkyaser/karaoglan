/**
 * ai-rewrite — Admin-Plugin-Entry (Strapi v5).
 *
 * Registriert:
 *   1) Eine Document-Action „Mit KI umformulieren" im Edit-View jedes
 *      Content-Types. Klick öffnet ein Modal mit 4 Tonalitäten
 *      (sachlicher / einfacher / kürzer / TR-Übersetzung). Der Vorschlag wird
 *      vom cms-ai-Service erzeugt und dort direkt als Draft zurückgeschrieben.
 *   2) Eine eigene Settings-Sektion „KI umformulieren" mit einer Seite zum
 *      Pflegen von Google-API-Key, Modell und cms-ai-URL.
 */

import { Sparkle } from '@strapi/icons';
import pluginPkg from '../../package.json';
import AiRewriteAction from './components/AiRewriteAction.jsx';

const name = pluginPkg.strapi.name;
const pluginId = pluginPkg.strapi.name;

export default {
  register(app) {
    app.registerPlugin({
      id: pluginId,
      name,
      isReady: true,
    });

    // KI-Autor-Wizard als eigener Menüpunkt in der Hauptnavigation.
    app.addMenuLink({
      to: `/plugins/${pluginId}`,
      icon: Sparkle,
      intlLabel: { id: `${pluginId}.menu.label`, defaultMessage: 'KI-Autor' },
      Component: async () => {
        const { default: KiAutorWizard } = await import('./components/KiAutorWizard.jsx');
        return KiAutorWizard;
      },
      permissions: [],
    });

    // Document-Action im Edit-View
    const contentManager = app.getPlugin('content-manager');
    if (contentManager && contentManager.apis && typeof contentManager.apis.addDocumentAction === 'function') {
      contentManager.apis.addDocumentAction((actions) => [
        ...actions,
        AiRewriteAction,
      ]);
    }

    // KI-Co-Autor als Homepage-Widget (Strapi v5 ≥ 5.13 Widget-API).
    if (app.widgets && typeof app.widgets.register === 'function') {
      app.widgets.register({
        id: 'companion',
        pluginId,
        icon: Sparkle,
        title: { id: `${pluginId}.companion.title`, defaultMessage: 'KI-Co-Autor' },
        component: async () => {
          const { default: CompanionWidget } = await import('./components/CompanionWidget.jsx');
          return CompanionWidget;
        },
      });
    }

    // Eigene Settings-Sektion unter Strapi → Settings
    app.createSettingSection(
      {
        id: pluginId,
        intlLabel: { id: `${pluginId}.settings.section`, defaultMessage: 'KI umformulieren' },
      },
      [
        {
          intlLabel: { id: `${pluginId}.settings.link`, defaultMessage: 'Konfiguration' },
          id: 'ai-rewrite-settings',
          to: `/settings/${pluginId}`,
          Component: () => import('./pages/Settings.jsx'),
          permissions: [],
        },
      ]
    );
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
