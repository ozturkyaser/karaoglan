#!/usr/bin/env node
/**
 * sync-f11-to-cms.mjs — zieht die CMS-Inhalte auf die Kundenfassung 11.
 *
 * HINTERGRUND
 * -----------
 * `scripts/build-from-strapi.mjs` ist ein „Strapi-Renderer": er lädt das
 * statische `website/`-HTML als Template und injiziert an festen Selektoren die
 * CMS-Werte. Ist ein CMS-Feld gepflegt, GEWINNT es gegen den statischen Text.
 * Nach der Texterneuerung (Kundenfassung 11) stand im CMS noch die alte Fassung
 * → der nächste Rebuild hätte die gesamte neue Fassung überschrieben.
 *
 * Dieses Skript ist die **Inverse des Builds**: für jede Injektionsstelle des
 * Builds liest es den Wert an GENAU demselben Selektor aus `website/` und
 * schreibt ihn ins CMS zurück. Danach gilt: Build-Ausgabe == `website/`.
 *
 * REGELN DER EXTRAKTION
 * ---------------------
 *   - Zielelement existiert und enthält NUR Text  → Wert wird übernommen.
 *   - Zielelement enthält Kind-Elemente (svg, <a>, <br>) und der Build würde
 *     `.text()` setzen (= Kinder vernichten)      → Feld wird GELEERT, damit der
 *     Build es überspringt und das statische Markup stehen bleibt.
 *   - Zielelement existiert nicht                 → Feld ist wirkungslos; es
 *     wird NICHT angefasst (siehe `--report-inert`).
 *   - `keepChildren`-Injektionen (Icon + Text)    → nur der erste Textknoten.
 *
 * NICHT ANGEFASST: news-article, custom-page, related-cta, Medien, Benutzer,
 * Rollen, Berechtigungen. Das Depublizieren der Aktuelles-Beiträge erledigt
 * `depublish-news.mjs`, die Rechtstexte-Prosa `migrate-legal-to-cms.mjs`.
 *
 * Aufruf:
 *   STRAPI_URL=https://cms.omer.ventureyoungs.de STRAPI_SEED_TOKEN=xxx \
 *     node cms/scripts/sync-f11-to-cms.mjs --dry      # nur anzeigen
 *   … ohne --dry → schreibt
 */

import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const __dirname = dirname(fileURLToPath(import.meta.url));
const WEBSITE = join(__dirname, '..', '..', 'website');

const STRAPI_URL = process.env.STRAPI_URL || 'http://127.0.0.1:1337';
const TOKEN = process.env.STRAPI_SEED_TOKEN || process.env.SEED_API_TOKEN;
const DRY = process.argv.includes('--dry');

if (!TOKEN) {
  console.error('Fehler: STRAPI_SEED_TOKEN nicht gesetzt.');
  process.exit(1);
}

// -------------------------------------------------------------------------
// HTTP
// -------------------------------------------------------------------------

async function api(method, path, body, params) {
  const url = new URL(`/api${path}`, STRAPI_URL);
  if (params) for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${url.pathname}${url.search} → ${res.status}: ${text.slice(0, 400)}`);
  return text ? JSON.parse(text) : null;
}

// -------------------------------------------------------------------------
// Extraktions-Helfer (spiegeln setText/setHtml/setAttr/setList des Builds)
// -------------------------------------------------------------------------

const INERT = [];   // Felder ohne Zielelement (wirkungslos)
const CLEARED = []; // Felder, die geleert werden mussten (Markup-Schutz)

const clean = (t) => (t || '').replace(/\s+/g, ' ').trim();

/** Spiegelt `setText(sel, v)` ohne keepChildren. */
function txt($, sel, label) {
  const el = typeof sel === 'string' ? $(sel).first() : sel.first();
  if (!el.length) { INERT.push(label); return undefined; }
  if (el.children().length > 0) {
    CLEARED.push(`${label} (Zielelement enthält Markup)`);
    return '';
  }
  return clean(el.text());
}

/** Spiegelt `setText(sel, v, {keepChildren:true})`. */
function txtKeep($, sel, label) {
  const el = typeof sel === 'string' ? $(sel).first() : sel.first();
  if (!el.length) { INERT.push(label); return undefined; }
  const node = el.get(0);
  for (const child of node.children || []) {
    if (child.type === 'text' && child.data.trim() !== '') return clean(child.data);
  }
  return clean(el.text());
}

/** Spiegelt `setAttr(sel, attr, v)`. */
function attr($, sel, name, label) {
  const el = $(sel).first();
  if (!el.length) { INERT.push(label); return undefined; }
  const v = el.attr(name);
  return v === undefined ? undefined : clean(v);
}

/** Spiegelt `setList(sel, items, get, {keepChildren})`. */
function list($, sel, label, map, { keepChildren = false } = {}) {
  const els = $(sel);
  if (!els.length) { INERT.push(label); return undefined; }
  const out = [];
  els.each((_, node) => out.push(map($(node), keepChildren ? txtKeep : txt)));
  return out;
}

/**
 * SEO-Komponente: title/description exakt aus dem <head>.
 *
 * Die Komponente `seo.seo-meta` begrenzt `description` auf 200 Zeichen. Zwei
 * Seiten der Fassung 11 liegen darüber (index.html, recht.html). Statt zu
 * kürzen — was die Seite verändern würde — lassen wir das Feld dort LEER: der
 * Build fällt dann auf die statische Meta-Description zurück, die Seite bleibt
 * unverändert. Nach dem Anheben des Limits (Schema + Strapi-Neustart) liefert
 * ein erneuter Lauf auch diese beiden Texte ins CMS.
 */
const SEO_DESC_MAX = Number(process.env.SEO_DESC_MAX || 200);
const SEO_TOO_LONG = [];

function seoOf($) {
  const title = clean($('head > title').text());
  let description = clean($('head meta[name="description"]').attr('content'));
  if (description.length > SEO_DESC_MAX) {
    SEO_TOO_LONG.push(`${clean($('head link[rel="canonical"]').attr('href')) || title} (${description.length} Zeichen)`);
    description = '';
  }
  return {
    title: title || undefined,
    description: description || undefined,
    canonical: clean($('head link[rel="canonical"]').attr('href')) || undefined,
    no_index: false,
  };
}

/** Spiegelt `injectByDataCms` — liest alle data-cms/-html-Anker einer Seite. */
function dataCmsOf($, label) {
  const out = {};
  $('[data-cms]').each((_, el) => {
    const key = $(el).attr('data-cms');
    // Build setzt hier .text(stripped) → Kind-Elemente gingen verloren.
    if ($(el).children().length > 0) { CLEARED.push(`${label}.${key} (Markup im Anker)`); out[key] = ''; return; }
    out[key] = clean($(el).text());
  });
  $('[data-cms-html]').each((_, el) => {
    const key = $(el).attr('data-cms-html');
    out[key] = ($(el).html() || '').trim();
  });
  return out;
}

async function load(file) {
  return cheerio.load(await readFile(join(WEBSITE, file), 'utf8'), { decodeEntities: false });
}

/** undefined-Werte entfernen (die bleiben im CMS unangetastet). */
function compact(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) if (v !== undefined) out[k] = v;
  return out;
}

// -------------------------------------------------------------------------
// Schreiben
// -------------------------------------------------------------------------

const CHANGES = [];

async function putSingle(uid, data, locale = 'de') {
  const payload = compact(data);
  CHANGES.push({ uid, keys: Object.keys(payload) });
  console.log(`\n• ${uid} (${Object.keys(payload).length} Felder)`);
  for (const [k, v] of Object.entries(payload)) {
    const s = typeof v === 'string' ? v : JSON.stringify(v);
    console.log(`    ${k} = ${s === '' ? '«geleert»' : String(s).slice(0, 110)}`);
  }
  if (DRY) return;
  await api('PUT', `/${uid}`, { data: payload }, { locale, status: 'published' });
}

async function putBySlug(uid, slug, data, locale = 'de') {
  const payload = compact(data);
  const found = await api('GET', `/${uid}`, null, {
    'filters[slug][$eq]': slug, locale, status: 'draft', 'pagination[pageSize]': '1',
  });
  const doc = Array.isArray(found.data) && found.data[0];
  if (!doc) { console.log(`  ! ${uid}/${slug}: kein Datensatz — übersprungen`); return; }
  CHANGES.push({ uid: `${uid}/${slug}`, keys: Object.keys(payload) });
  console.log(`\n• ${uid}/${slug} (${Object.keys(payload).length} Felder)`);
  for (const [k, v] of Object.entries(payload)) {
    const s = typeof v === 'string' ? v : JSON.stringify(v);
    console.log(`    ${k} = ${s === '' ? '«geleert»' : String(s).slice(0, 110)}`);
  }
  if (DRY) return;
  await api('PUT', `/${uid}/${doc.documentId}`, { data: payload }, { locale, status: 'published' });
}

// =========================================================================
// 1 · GLOBAL-SETTING  (injectGlobals)
// =========================================================================

async function syncGlobal() {
  const $ = await load('index.html');
  const addr = $('.footer-contact');
  // Adress-<p>: das erste <p> ohne <strong>/<a> und ohne Berufsträger-Klasse.
  const addrP = addr.find('p').filter((_, el) => {
    const $p = $(el);
    return !$p.find('strong, a').length && !$p.hasClass('footer-contact__traeger');
  }).first();
  const addrLines = (addrP.html() || '').split(/<br\s*\/?>/i).map(clean);
  const plzCity = (addrLines[1] || '').match(/^(\d{4,5})\s+(.*)$/);

  const brandSub = txt($, '.logo .logo__sub', 'global-setting.site_brand_sub');
  const seo = seoOf($);

  await putSingle('global-setting', {
    site_name: clean(addr.find('p strong').first().text()) || undefined,
    site_brand_sub: brandSub,
    site_footer_intro: txt($, '.site-footer__intro', 'global-setting.site_footer_intro'),
    street: addrLines[0] || undefined,
    postal_code: plzCity ? plzCity[1] : undefined,
    city: plzCity ? plzCity[2] : undefined,
    email_info: clean(addr.find('a[href^="mailto:"]').first().text()) || undefined,
    phone_label: clean(addr.find('a[href^="tel:"]').first().text()) || undefined,
    phone: clean(addr.find('a[href^="tel:"]').first().text()) || undefined,
    office_hours: clean(addr.find('p').last().text()) || undefined,
    site_tagline: 'Recht und Steuern aus einer Hand',
    default_seo: { title: seo.title, description: seo.description, canonical: seo.canonical, no_index: false },
  });
}

// =========================================================================
// 2 · NAV-ITEMS  (gezielte Label-Korrekturen + stillegen)
// =========================================================================

const NAV_FIXES = [
  { area: 'mega-menu', column: 'recht', slug: 'recht-strafrecht', label: 'Strafrecht & Bußgeldsachen' },
  {
    area: 'mega-menu', column: 'tuerkisch', slug: 'tuerkisches-recht', label: 'Türkei-Bezug',
    mega_feature_text: 'Deutsch-türkischer Wirtschafts- und Rechtsverkehr. Ein Schwerpunkt der Kanzlei.',
  },
  { area: 'footer-leistungen', slug: 'tuerkisches-recht', label: 'Türkei-Bezug' },
];
// „Links" ist in Fassung 11 aus Navigation und Footer entfernt.
// Das Depublizieren erledigt `unpublish-f11.mjs` über die Admin-API — die
// öffentliche REST-API kennt kein „unpublish", nur DELETE (= löschen).

async function syncNav() {
  const res = await api('GET', '/nav-items', null, { locale: 'de', 'pagination[pageSize]': '200', status: 'draft' });
  const items = res.data || [];
  const find = (f) => items.find((n) => n.area === f.area
    && (f.column ? n.mega_column === f.column : true)
    && n.target_slug === f.slug);

  for (const f of NAV_FIXES) {
    const n = find(f);
    if (!n) { console.log(`  ! nav-item ${f.area}/${f.slug} nicht gefunden`); continue; }
    const data = { label: f.label };
    if (f.mega_feature_text) data.mega_feature_text = f.mega_feature_text;
    console.log(`\n• nav-item ${n.id} ${f.area}/${f.slug}: „${n.label}" → „${f.label}"`);
    CHANGES.push({ uid: `nav-item/${n.id}`, keys: Object.keys(data) });
    if (!DRY) await api('PUT', `/nav-items/${n.documentId}`, { data }, { locale: 'de', status: 'published' });
  }
}

// =========================================================================
// 3 · SEITEN (Single Types)
// =========================================================================

async function syncHome() {
  const $ = await load('index.html');
  const tiles = $('.section--alt').eq(1);
  const prof = $('.profile');
  const career = $('.split--reverse');
  await putSingle('home-page', {
    seo: seoOf($),
    hero_headline: txt($, '.home-hero__title', 'home-page.hero_headline'),
    hero_lead: txt($, '.home-hero__lead', 'home-page.hero_lead'),
    hero_primary_cta_label: txt($, '.home-hero .btn--gold', 'home-page.hero_primary_cta_label'),
    hero_secondary_cta_label: txt($, '.home-hero .btn--ghost-light', 'home-page.hero_secondary_cta_label'),
    hero_image_alt: attr($, '.home-hero__media img', 'alt', 'home-page.hero_image_alt'),
    hero_trust_items: list($, '.trust-strip__item', 'home-page.hero_trust_items',
      (el, get) => ({ text: get($, el, 'trust-item') }), { keepChildren: true }),
    usp_overline: txt($, '.section--alt .section__head--center .overline', 'home-page.usp_overline'),
    usp_headline: txt($, '.section--alt .section__head--center h2', 'home-page.usp_headline'),
    usp_lead: txt($, '.section--alt .section__head--center p', 'home-page.usp_lead'),
    usp_items: list($, '.usp-grid .feature', 'home-page.usp_items', (el) => ({
      text: txt($, el.find('h3'), 'usp.text'),
      detail: txt($, el.find('.feature__text'), 'usp.detail'),
    })),
    interlock_overline: txt($, '.split .split__body .overline', 'home-page.interlock_overline'),
    interlock_headline: txt($, '.split .split__body h2', 'home-page.interlock_headline'),
    // Der Build ersetzt mit `interlock_body` ALLE <p> im .split__body und hängt
    // jedem <p> die Klasse `mt-md` an — nicht verlustfrei rückführbar
    // (das erste <p> ist `lead mt-sm`). Deshalb leeren → statischer Text bleibt.
    interlock_body: '',
    interlock_cta_label: txtKeep($, '.split .split__body .link-arrow', 'home-page.interlock_cta_label'),
    tiles_overline: txt($, tiles.find('.section__head .overline'), 'home-page.tiles_overline'),
    tiles_headline: txt($, tiles.find('.section__head h2'), 'home-page.tiles_headline'),
    tiles_lead: txt($, tiles.find('.section__head p'), 'home-page.tiles_lead'),
    profile_overline: txt($, prof.find('.overline'), 'home-page.profile_overline'),
    profile_headline: txt($, prof.find('h2'), 'home-page.profile_headline'),
    profile_subtitle: txt($, prof.find('.lead'), 'home-page.profile_subtitle'),
    profile_cta_label: txtKeep($, prof.find('.link-arrow'), 'home-page.profile_cta_label'),
    career_overline: txt($, career.find('.overline'), 'home-page.career_overline'),
    career_headline: txt($, career.find('h2'), 'home-page.career_headline'),
    career_body: txt($, career.find('.split__body p').first(), 'home-page.career_body'),
    career_cta_label: txt($, career.find('.btn--secondary'), 'home-page.career_cta_label'),
    career_facts: list($, '.facts .fact', 'home-page.career_facts', (el) => ({
      text: txt($, el.find('.fact__num'), 'fact.num'),
      detail: txt($, el.find('.fact__label'), 'fact.label'),
    })),
    cta_overline: txt($, '.cta-band .overline', 'home-page.cta_overline'),
    cta_headline: txt($, '.cta-band h2', 'home-page.cta_headline'),
    cta_body: txt($, '.cta-band p', 'home-page.cta_body'),
    cta_primary_label: txt($, '.cta-band .btn--primary', 'home-page.cta_primary_label'),
    cta_secondary_label: txt($, '.cta-band .btn--ghost-light', 'home-page.cta_secondary_label'),
  });
}

/** Gemeinsamer Kopf-/CTA-Block der Unterseiten. */
function pageCommon($, uid, { overline = true, sub = true } = {}) {
  return {
    seo: seoOf($),
    ...(overline ? { hero_overline: txt($, '.page-hero .overline', `${uid}.hero_overline`) } : {}),
    hero_headline: txt($, '.page-hero__title', `${uid}.hero_headline`),
    ...(sub ? { hero_lead: txt($, '.page-hero__sub', `${uid}.hero_lead`) } : {}),
    hero_media_image_alt: attr($, '.page-hero__media img', 'alt', `${uid}.hero_media_image_alt`),
    cta_overline: txt($, '.cta-band .overline', `${uid}.cta_overline`),
    cta_headline: txt($, '.cta-band h2', `${uid}.cta_headline`),
    cta_body: txt($, '.cta-band p', `${uid}.cta_body`),
  };
}

async function syncKanzlei() {
  const $ = await load('kanzlei.html');
  const intro = $('main section.section').first();
  const philo = $('main section.section').eq(1);
  await putSingle('kanzlei-page', {
    ...pageCommon($, 'kanzlei-page'),
    intro_overline: txt($, intro.find('.overline').first(), 'kanzlei-page.intro_overline'),
    intro_headline: txt($, intro.find('h2').first(), 'kanzlei-page.intro_headline'),
    portrait_alt: attr($, '.profile__media img', 'alt', 'kanzlei-page.portrait_alt'),
    profile_overline: txt($, '.profile__body .overline', 'kanzlei-page.profile_overline'),
    profile_headline: txt($, '.profile__body h2', 'kanzlei-page.profile_headline'),
    profile_subtitle: txt($, '.profile__body .lead', 'kanzlei-page.profile_subtitle'),
    philosophy_overline: txt($, philo.find('.overline').first(), 'kanzlei-page.philosophy_overline'),
    philosophy_headline: txt($, philo.find('h2').first(), 'kanzlei-page.philosophy_headline'),
  });
}

async function syncKontakt() {
  const $ = await load('kontakt.html');
  await putSingle('kontakt-page', {
    ...pageCommon($, 'kontakt-page'),
    ...dataCmsOf($, 'kontakt-page'),
    // Bürozeiten-Tabelle spiegeln (im Build nicht injiziert, im Admin aber die
    // sichtbare Quelle — Fassung 11 nennt echte Zeiten statt „nach Vereinbarung").
    office_hours_rows: $('.data-table tbody tr').map((_, tr) => ({
      text: clean($(tr).find('td').eq(0).text()),
      detail: clean($(tr).find('td').eq(1).text()),
    })).get(),
    office_hours_hint: clean($('.data-table').first().parent().find('.field__hint').first().text()) || undefined,
  });
}

async function syncKarriere() {
  const $ = await load('karriere.html');
  await putSingle('karriere-page', pageCommon($, 'karriere-page'));
}

async function syncLinksPage() {
  const $ = await load('links.html');
  await putSingle('links-page', pageCommon($, 'links-page', { overline: false }));
}

async function syncTrLanding() {
  const $ = await load('tr/index.html');
  await putSingle('tr-landing-page', {
    seo: seoOf($),
    hero_overline: txt($, '.hero .overline', 'tr-landing-page.hero_overline'),
    hero_headline: txt($, '.hero__headline', 'tr-landing-page.hero_headline'),
    hero_lead: txt($, '.hero__lead', 'tr-landing-page.hero_lead'),
    hero_image_alt: attr($, '.hero__media-frame img', 'alt', 'tr-landing-page.hero_image_alt'),
    cta_overline: txt($, '.cta-band .overline', 'tr-landing-page.cta_overline'),
    cta_headline: txt($, '.cta-band h2', 'tr-landing-page.cta_headline'),
    cta_body: txt($, '.cta-band p', 'tr-landing-page.cta_body'),
  });
}

// =========================================================================
// 4 · COLLECTIONS
// =========================================================================

const AREAS = {
  recht: 'recht.html', steuern: 'steuern.html',
  steuerberatung: 'steuerberatung.html', 'tuerkisches-recht': 'tuerkisches-recht.html',
};

async function syncAreas() {
  for (const [slug, file] of Object.entries(AREAS)) {
    const $ = await load(file);
    await putBySlug('service-areas', slug, {
      seo: seoOf($),
      title: txt($, '.page-hero__title', `service-area/${slug}.title`),
      subtitle: txt($, '.page-hero__sub', `service-area/${slug}.subtitle`),
      hero_media_image_alt: attr($, '.page-hero__media img', 'alt', `service-area/${slug}.hero_media_image_alt`),
      cta_overline: txt($, '.cta-band .overline', `service-area/${slug}.cta_overline`),
      cta_headline: txt($, '.cta-band h2', `service-area/${slug}.cta_headline`),
      cta_body: txt($, '.cta-band p', `service-area/${slug}.cta_body`),
    });
  }
}

const DETAILS = {
  arbeitsrecht: 'recht-arbeitsrecht.html',
  'handels-gesellschaftsrecht': 'recht-handels-gesellschaftsrecht.html',
  zivilrecht: 'recht-zivilrecht.html',
  strafrecht: 'recht-strafrecht.html',
  'allgemeines-steuerrecht': 'steuern-allgemeines-steuerrecht.html',
  'verfahren-streit': 'steuern-verfahren-streit.html',
  'erbschaft-schenkung': 'steuern-erbschaft-schenkung.html',
  steuerstrafrecht: 'steuern-steuerstrafrecht.html',
  lohnbuchfuehrung: 'steuerberatung-lohnbuchfuehrung.html',
  finanzbuchfuehrung: 'steuerberatung-finanzbuchfuehrung.html',
  jahresabschluss: 'steuerberatung-jahresabschluss.html',
  steuererklaerung: 'steuerberatung-steuererklaerung.html',
};

async function syncDetails() {
  for (const [slug, file] of Object.entries(DETAILS)) {
    const $ = await load(file);
    const closing = $('main section.section').filter((_, s) =>
      /Wichtig|Was bringt|Hinweis|Praxis/i.test($(s).find('.overline').text())).first();
    const groups = [];
    $('.accordion .accordion__item').each((_, item) => {
      const g = { group_title: txtKeep($, $(item).find('.accordion__trigger'), `service-detail/${slug}.group_title`) };
      const items = $(item).find('.check-list li').map((_, li) => ({
        text: $(li).children().length ? '' : clean($(li).text()),
      })).get();
      if (items.length) g.items = items;
      groups.push(g);
    });
    await putBySlug('service-details', slug, {
      seo: seoOf($),
      hero_overline: txt($, '.page-hero .overline', `service-detail/${slug}.hero_overline`),
      hero_headline: txt($, '.page-hero__title', `service-detail/${slug}.hero_headline`),
      hero_lead: txt($, '.detail-intro .lead', `service-detail/${slug}.hero_lead`),
      hero_media_image_alt: attr($, '.page-hero__media img', 'alt', `service-detail/${slug}.hero_media_image_alt`),
      accordion_groups: groups.length ? groups : undefined,
      closing_overline: closing.length ? txt($, closing.find('.overline').first(), `service-detail/${slug}.closing_overline`) : undefined,
      closing_headline: closing.length ? txt($, closing.find('h2').first(), `service-detail/${slug}.closing_headline`) : undefined,
      cta_overline: txt($, '.cta-band .overline', `service-detail/${slug}.cta_overline`),
      cta_headline: txt($, '.cta-band h2', `service-detail/${slug}.cta_headline`),
      cta_body: txt($, '.cta-band p', `service-detail/${slug}.cta_body`),
    });
  }
}

const JOBS = {
  bueromanagement: 'karriere-bueromanagement.html',
  rechtsanwaltsfachangestellte: 'karriere-rechtsanwaltsfachangestellte.html',
  steuerfachangestellte: 'karriere-steuerfachangestellte.html',
  werkstudent: 'karriere-werkstudent.html',
};

async function syncJobs() {
  for (const [slug, file] of Object.entries(JOBS)) {
    const $ = await load(file);
    const buckets = { 'Ihre Aufgaben': 'tasks', 'Ihr Profil': 'profile', 'Warum bei uns': 'reasons' };
    const out = {};
    $('.list-group').each((_, g) => {
      const title = clean($(g).find('.list-group__title').first().text());
      const key = buckets[title];
      if (!key) return;
      out[key] = $(g).find('.check-list li').map((_, li) => ({
        text: $(li).children().length ? '' : clean($(li).text()),
      })).get();
    });
    await putBySlug('job-postings', slug, {
      seo: seoOf($),
      hero_overline: txt($, '.page-hero .overline', `job/${slug}.hero_overline`),
      hero_headline: txt($, '.page-hero__title', `job/${slug}.hero_headline`),
      hero_lead: txt($, '.page-hero__sub', `job/${slug}.hero_lead`),
      hero_media_image_alt: attr($, '.page-hero__media img', 'alt', `job/${slug}.hero_media_image_alt`),
      ...out,
      cta_overline: txt($, '.cta-band .overline', `job/${slug}.cta_overline`),
      cta_headline: txt($, '.cta-band h2', `job/${slug}.cta_headline`),
      cta_body: txt($, '.cta-band p', `job/${slug}.cta_body`),
    });
  }
}

async function syncExternalLinks() {
  const $ = await load('links.html');
  const res = await api('GET', '/external-links', null, { 'pagination[pageSize]': '200', status: 'draft' });
  const byUrl = new Map((res.data || []).map((e) => [e.url, e]));
  const cards = $('.ext-link-card').toArray();
  for (const card of cards) {
    const $a = $(card);
    const url = $a.find('.ext-link').first().attr('href') || '';
    const doc = byUrl.get(url);
    if (!doc) { console.log(`  ! external-link ${url}: kein Datensatz — übersprungen`); continue; }
    const $lnk = $a.find('.ext-link').first();
    const data = compact({
      title: txt($, $a.find('.ext-link-card__title'), `external-link ${url}.title`),
      description: txt($, $a.find('.ext-link-card__text'), `external-link ${url}.description`),
      link_label: txtKeep($, $lnk, `external-link ${url}.link_label`),
    });
    console.log(`\n• external-link ${doc.id} (${url})`);
    for (const [k, v] of Object.entries(data)) console.log(`    ${k} = ${String(v).slice(0, 100)}`);
    CHANGES.push({ uid: `external-link/${doc.id}`, keys: Object.keys(data) });
    if (!DRY) await api('PUT', `/external-links/${doc.documentId}`, { data }, { status: 'published' });
  }
}

// =========================================================================
// 5 · RECHTSTEXTE — Einzelfelder (die Prosa macht migrate-legal-to-cms.mjs)
// =========================================================================

async function syncLegal() {
  const $i = await load('impressum.html');
  const anchors = dataCmsOf($i, 'legal-impressum');
  // § 5-DDG-Adressblock: Zeilen aus dem statischen provider_address-Block.
  const addrLines = ($i('[data-cms-block="provider_address"]').first().html() || '')
    .split(/<br\s*\/?>/i).map(clean).filter(Boolean);

  await putSingle('legal-impressum', {
    seo: seoOf($i),
    headline: txt($i, '.page-hero__title', 'legal-impressum.headline'),
    provider_name: addrLines[0] || undefined,
    // Beide Berufsträger — Fassung 11 nennt Ömer Karaoglan (Inhaber) und Onur Kuzu.
    represented_by: addrLines.slice(1, addrLines.length - 2).join('<br>') || undefined,
    street: addrLines[addrLines.length - 2] || undefined,
    postal_code: (addrLines[addrLines.length - 1] || '').split(' ')[0] || undefined,
    city: (addrLines[addrLines.length - 1] || '').split(' ').slice(1).join(' ') || undefined,
    country: '',
    professional_title: 'Rechtsanwalt',
    title_granting_state: 'Bundesrepublik Deutschland',
    professional_rules: `<p>${clean($i('.prose h2').filter((_, h) => /Berufsrechtliche Regelungen/i.test($i(h).text())).first().next('p').html() || '')}</p>`,
    dispute_resolution_note: `<p>${clean($i('.prose h2').filter((_, h) => /Außergerichtliche Streitschlichtung/i.test($i(h).text())).first().next('p').html() || '')}</p>`,
    // EU-Online-Streitbeilegung ist in Fassung 11 ersatzlos gestrichen.
    eu_dispute_note: '',
    liability_content: `<p>${clean($i('.prose h2').filter((_, h) => /Hinweis zu den Inhalten/i.test($i(h).text())).first().next('p').html() || '')}</p>`,
    liability_links: '',
    copyright_note: '',
    show_handoff_notice: false,
    ...anchors,
  });

  const $d = await load('datenschutz.html');
  const respP = $d('.prose h2').filter((_, h) => /1\.\s*Verantwortlicher/i.test($d(h).text()))
    .first().nextAll('p').eq(1);
  const supP = $d('.prose h2').filter((_, h) => /Aufsichtsbehörde/i.test($d(h).text()))
    .first().nextAll('p').eq(1);
  await putSingle('legal-datenschutz', {
    seo: seoOf($d),
    headline: txt($d, '.page-hero__title', 'legal-datenschutz.headline'),
    responsible_block: respP.length ? `<p>${(respP.html() || '').trim()}</p>` : undefined,
    supervisory_authority_block: supP.length ? `<p>${(supP.html() || '').trim()}</p>` : undefined,
    show_handoff_notice: false,
    ...dataCmsOf($d, 'legal-datenschutz'),
  });
}

// =========================================================================
// 6 · SCRUB — Felder ohne Zielelement in Fassung 11
// =========================================================================
//
// Diese Felder werden vom Build NICHT mehr gerendert (das zugehörige Element
// existiert in Fassung 11 nicht mehr). Sie standen aber weiter mit der alten
// Fassung im Admin — inklusive „Fachanwalt", alter Firmierung und „Türkisches
// Recht". Der Kunde hat diese Begriffe ersatzlos gestrichen; deshalb werden sie
// auch dort entfernt, wo sie nur noch im Backend sichtbar sind:
//   · gibt es in Fassung 11 eine eindeutige Entsprechung → sie wird übernommen
//   · sonst wird das Feld geleert (die Seite hat diesen Block nicht mehr)

const paras = ($, nodes) => nodes.map((_, p) => `<p>${clean($(p).text())}</p>`).get().join('\n');

async function scrub() {
  {
    // Startseite: der Anwalts-Profil-Teaser ist in Fassung 11 entfallen.
    await putSingle('home-page', {
      hero_overline: '', profile_overline: '', profile_headline: '',
      profile_subtitle: '', profile_body: '', profile_cta_label: '',
    });
  }
  {
    // Kanzlei: aus einem Anwaltsprofil sind drei Personenprofile geworden —
    // die alten Einzelfelder haben keine Entsprechung mehr.
    const $ = await load('kanzlei.html');
    await putSingle('kanzlei-page', {
      intro_body: paras($, $('main section.section').first().find('p')),
      philosophy_body: '', portrait_alt: '',
      profile_overline: '', profile_headline: '', profile_subtitle: '',
      profile_badge_label: '', profile_body: '',
      career_stations: [],
    });
  }
  {
    // Kontakt: Fassung 11 hat keinen eigenen Intro-Block mehr.
    await putSingle('kontakt-page', { intro_body: '' });
  }
  {
    const $ = await load('index.html');
    const feature = clean($('.mega-menu__feature p').first().text());
    for (const [slug, file] of Object.entries(AREAS)) {
      const $a = await load(file);
      await putBySlug('service-areas', slug, {
        card_title: slug === 'tuerkisches-recht' ? 'Türkei-Bezug' : undefined,
        card_text: clean($a('.page-hero__sub').first().text()) || '',
        intro: '',
        feature_text: slug === 'tuerkisches-recht' ? feature : undefined,
      });
    }
  }
  {
    for (const [slug, file] of Object.entries(JOBS)) {
      const $ = await load(file);
      const first = $('main section.section').first();
      const lead = clean(first.find('.lead').first().text());
      await putBySlug('job-postings', slug, {
        card_headline: clean($('.page-hero__title').first().text()) || undefined,
        card_text: lead || undefined,
        // `.page-hero__sub` gibt es auf den Stellenseiten der Fassung 11 nicht
        // mehr; das Feld ist damit wirkungslos, stand aber noch mit der alten
        // Firmierung im Admin.
        hero_lead: lead || '',
        description: paras($, first.find('p')) || undefined,
      });
    }
  }
}

// =========================================================================
// MAIN
// =========================================================================

const STEPS = {
  global: syncGlobal, nav: syncNav, home: syncHome, kanzlei: syncKanzlei,
  kontakt: syncKontakt, karriere: syncKarriere, 'links-page': syncLinksPage,
  'tr-landing': syncTrLanding, areas: syncAreas, details: syncDetails,
  jobs: syncJobs, links: syncExternalLinks, legal: syncLegal, scrub,
};

async function main() {
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const only = onlyArg ? onlyArg.slice(7).split(',').map((s) => s.trim()) : null;
  console.log(`Sync Fassung 11 → ${STRAPI_URL}${DRY ? '   [DRY-RUN — es wird nichts geschrieben]' : ''}`);
  for (const [name, fn] of Object.entries(STEPS)) {
    if (only && !only.includes(name)) continue;
    console.log(`\n=================== ${name} ===================`);
    await fn();
  }
  console.log(`\n\n===== Zusammenfassung =====`);
  console.log(`Datensätze berührt: ${CHANGES.length}`);
  if (CLEARED.length) {
    console.log(`\nGeleerte Felder (Build würde sonst Markup zerstören) — ${CLEARED.length}:`);
    [...new Set(CLEARED)].forEach((s) => console.log('  · ' + s));
  }
  if (SEO_TOO_LONG.length) {
    console.log(`\nMeta-Description über dem Feld-Limit (${SEO_DESC_MAX}) — nicht ins CMS übernommen, statischer Wert bleibt:`);
    [...new Set(SEO_TOO_LONG)].forEach((s) => console.log('  · ' + s));
  }
  if (INERT.length) {
    console.log(`\nFelder ohne Zielelement in Fassung 11 (wirkungslos, unangetastet) — ${new Set(INERT).size}:`);
    [...new Set(INERT)].forEach((s) => console.log('  · ' + s));
  }
}

main().catch((e) => { console.error('\nFehlgeschlagen:', e.message); process.exit(1); });
