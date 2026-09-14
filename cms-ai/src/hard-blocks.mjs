/**
 * Hard-Block-Liste — der KI-Editor darf diese Content-Types und Felder
 * NIE schreiben (Plan §4.3). 403 bei Versuch, Eintrag in ai-edit-log.
 */

export const BLOCKED_CONTENT_TYPES = new Set([
  'api::legal-impressum.legal-impressum',
  'api::legal-datenschutz.legal-datenschutz',
  'api::ai-edit-log.ai-edit-log',
]);

export const BLOCKED_FIELDS = new Set([
  'phone',
  'fax',
  'email',
  'email_info',
  'email_application',
  'street',
  'postal_code',
  'city',
  'country_code',
  'address',
  'tax_id',
  'bar_chamber',
  'insurance_name',
  'insurance_address',
  'insurance_scope',
  'professional_title',
  'title_granting_state',
  'represented_by',
  'provider_name',
  'geo_lat',
  'geo_lng',
]);

// Für global-setting gilt: gar keine Felder dürfen via KI geändert werden
// (Adresse/Telefon sind hier verankert).
export const BLOCKED_GLOBAL_SETTING = true;

/**
 * @returns {string | null} Grund der Blockierung oder null wenn erlaubt.
 */
export function checkBlock(contentType, field) {
  if (BLOCKED_CONTENT_TYPES.has(contentType)) {
    return `content_type_${contentType}_blocked`;
  }
  if (contentType === 'api::global-setting.global-setting' && BLOCKED_GLOBAL_SETTING) {
    return 'global_setting_fully_blocked';
  }
  if (BLOCKED_FIELDS.has(field)) {
    return `field_${field}_blocked`;
  }
  return null;
}
