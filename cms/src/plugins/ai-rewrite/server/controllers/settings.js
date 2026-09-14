'use strict';

/**
 * Settings-Controller — GET/PUT /ai-rewrite/settings (admin-only).
 *
 * GET liefert ausschließlich die maskierte Sicht (hasApiKey, googleModel,
 * cmsAiUrl). PUT erlaubt das Setzen einzelner Felder; leere/undefined Felder
 * bleiben unverändert.
 */

module.exports = {
  async find(ctx) {
    const svc = strapi.plugin('ai-rewrite').service('settings');
    ctx.body = await svc.getForAdmin();
  },

  async update(ctx) {
    const svc = strapi.plugin('ai-rewrite').service('settings');
    const body = ctx.request.body || {};
    const next = await svc.update({
      googleApiKey: body.googleApiKey,
      googleModel: body.googleModel,
      cmsAiUrl: body.cmsAiUrl,
    });
    ctx.body = next;
  },
};
