'use strict';

/**
 * Settings-Service — speichert die KI-Konfiguration (Google API-Key, Modell,
 * cms-ai-URL) im Strapi-Core-Store (Plugin-Scope).
 *
 * API-Key wird nie maskiert zurückgegeben, sondern beim Lesen aus der UI
 * nur als boolescher "hasApiKey"-Flag — siehe sanitize().
 */

const STORE_KEY = 'config';

const DEFAULT_CONFIG = {
  googleApiKey: '',
  googleModel: 'gemini-2.5-flash',
  // Bildmodell für den KI-Autor-Wizard (Google „Nano Banana").
  googleImageModel: 'gemini-2.5-flash-image',
  cmsAiUrl: 'http://127.0.0.1:1338',
};

function store(strapi) {
  return strapi.store({ type: 'plugin', name: 'ai-rewrite' });
}

module.exports = ({ strapi }) => ({
  /** Vollständige Config inkl. Klartext-API-Key (nur für den Proxy). */
  async getFull() {
    const persisted = (await store(strapi).get({ key: STORE_KEY })) || {};
    return { ...DEFAULT_CONFIG, ...persisted };
  },

  /** Für die Admin-UI: API-Key wird NIE im Klartext zurückgegeben. */
  async getForAdmin() {
    const cfg = await this.getFull();
    return sanitize(cfg);
  },

  /**
   * Update-Patch. Leere/undefined Werte werden ignoriert, ein bestehender
   * Key bleibt also erhalten, wenn das Feld in der UI leer gelassen wird.
   * `googleApiKey: null` setzt den Key explizit zurück.
   */
  async update(patch = {}) {
    const current = await this.getFull();
    const next = { ...current };

    if (patch.googleApiKey === null) {
      next.googleApiKey = '';
    } else if (typeof patch.googleApiKey === 'string' && patch.googleApiKey.trim()) {
      next.googleApiKey = patch.googleApiKey.trim();
    }

    if (typeof patch.googleModel === 'string' && patch.googleModel.trim()) {
      next.googleModel = patch.googleModel.trim();
    }

    if (typeof patch.googleImageModel === 'string' && patch.googleImageModel.trim()) {
      next.googleImageModel = patch.googleImageModel.trim();
    }

    if (typeof patch.cmsAiUrl === 'string' && patch.cmsAiUrl.trim()) {
      next.cmsAiUrl = patch.cmsAiUrl.trim();
    }

    await store(strapi).set({ key: STORE_KEY, value: next });
    return sanitize(next);
  },
});

function sanitize(cfg) {
  return {
    hasApiKey: Boolean(cfg.googleApiKey),
    googleModel: cfg.googleModel,
    googleImageModel: cfg.googleImageModel,
    cmsAiUrl: cfg.cmsAiUrl,
  };
}
