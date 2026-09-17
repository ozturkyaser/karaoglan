#!/usr/bin/env node
/**
 * Build-Skript — erzeugt aus Strapi-Inhalten den statischen `dist/`-Output.
 *
 * Strategie (überarbeitet 2026-05-29, "Build als Strapi-Renderer", Plan §18):
 *
 *   Strapi ist die PRIMÄRE Inhaltsquelle. Für JEDE Seite wird das statische
 *   `website/`-HTML als Template (und als Fallback) geladen und mit Cheerio
 *   geparst. An exakt denselben Selektoren, die `cms/scripts/seed.mjs` zum
 *   *Extrahieren* nutzt, werden die CMS-Werte wieder *injiziert*. Der Build
 *   ist damit die Inverse des Seeds.
 *
 *   Fallback-Semantik (explizit):
 *     - Ist ein CMS-Feld vorhanden und nicht leer  → der CMS-Wert wird gerendert.
 *     - Ist ein CMS-Feld leer / fehlend / 404      → der statische Originaltext
 *       aus `website/` bleibt unverändert stehen.
 *   So bleibt `website/` ein echter, vollständiger Fallback und der Kunde sieht
 *   im CMS-leeren Zustand exakt die heutige Seite.
 *
 *   Warum Cheerio statt String-Marker-Patching?
 *     Byte-exaktes Marker-Patching für hunderte Felder über 30+ Seiten ist nicht
 *     wartbar und nicht vollständig erreichbar. Der diff-html.mjs-Harness
 *     toleriert Cheerio-Serialisierung (Self-closing-Tags, Entity-Re-Encoding,
 *     Whitespace zwischen Tags). Damit bleibt der Build bei CMS == Seed == Static
 *     diff-sauber, und echte CMS-Änderungen schlagen an genau einer Stelle durch.
 *
 *   Header-Navigation, Mega-Menü und Footer-Spalten werden auf ALLEN Seiten
 *   aus `nav-item` + `global-setting` gerendert (konsistent, eine Quelle).
 *
 * Voraussetzungen:
 *   - Strapi läuft auf STRAPI_URL
 *   - STRAPI_PUBLIC_READ_TOKEN (Read-Token) — lokal i.d.R. der Seed-Token,
 *     weil die Single-Types im Dev nicht öffentlich lesbar sind.
 *   - `website/` enthält die Referenz-HTML
 *
 * Aufruf:
 *   STRAPI_URL=http://127.0.0.1:3000 STRAPI_PUBLIC_READ_TOKEN=xxx \
 *     node scripts/build-from-strapi.mjs
 */

import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const __filename = fileURLToPath(import.meta.url);
const ROOT = join(dirname(__filename), '..');
const WEBSITE = join(ROOT, 'website');
const DIST = join(ROOT, 'dist');

const STRAPI_URL = process.env.STRAPI_URL || 'http://127.0.0.1:1337';
const TOKEN = process.env.STRAPI_PUBLIC_READ_TOKEN || process.env.STRAPI_SEED_TOKEN || '';
// Öffentliche Basis-URL der fertigen Website (für absolute OG-/JSON-LD-Bild-URLs).
const SITE_URL = (process.env.SITE_URL || 'https://www.ra-karaoglan.de').replace(/\/+$/, '');
// Strapi-Media-Dateien (relative /uploads/…-Pfade), die in dist/ mitkopiert werden
// müssen, damit sie von der eigenen Domain (statt vom internen Strapi-Host) ausgeliefert werden.
const MEDIA_FILES = new Set();

let STATS = { pages: 0, fieldsInjected: 0, fieldsFallback: 0 };

// Modulweite Referenz auf die geladenen Shared-Daten. Wird in main() gesetzt und
// erlaubt dem generischen writeDist()-Post-Pass, platzierte Verweise (related-cta)
// auf JEDER geschriebenen Seite einzufügen, ohne jeden buildX-Block anzufassen.
let SHARED = null;

// -------------------------------------------------------------------------
// Strapi-Fetch
// -------------------------------------------------------------------------

async function fetchStrapi(path) {
  try {
    const url = new URL(`/api${path}`, STRAPI_URL);
    const headers = TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {};
    const res = await fetch(url, { headers });
    if (!res.ok) {
      console.warn(`  ! Strapi GET ${path} → ${res.status} (Fallback: statisch)`);
      return { data: null };
    }
    return res.json();
  } catch (err) {
    console.warn(`  ! Strapi GET ${path} fehlgeschlagen: ${err.message} (Fallback: statisch)`);
    return { data: null };
  }
}

// -------------------------------------------------------------------------
// Cheerio-Lade-/Speicher-Helfer
// -------------------------------------------------------------------------

async function loadCheerio(file) {
  const html = await readFile(join(WEBSITE, file), 'utf8');
  // decodeEntities:false → behält Entities (&middot; etc.) so weit wie möglich;
  // der diff-Harness normalisiert Entities ohnehin.
  return cheerio.load(html, { decodeEntities: false });
}

async function writeDist(file, content) {
  // Generischer Post-Pass: platzierte Verweise (related-cta) für genau diese
  // Seite einfügen. Greift für ALLE Seiten (Bestands- + eigene Seiten), ohne
  // die einzelnen buildX-Funktionen anzufassen. Nur aktiv, wenn es passende
  // Einträge gibt — sonst bleibt die Seite unangetastet (kein Re-Parse).
  content = injectRelatedCtasIntoHtml(file, content);
  const target = join(DIST, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, content, 'utf8');
  console.log(`  ✓ dist/${file}`);
}

/**
 * Fügt für eine fertig gerenderte Seite die zu ihrem host_slug passenden
 * related-cta-Einträge ein — als dezentes, CI-konformes Hinweis-Element direkt
 * VOR dem globalen Abschluss-CTA-Band (bzw. vor dem Footer, falls keins da ist).
 *
 * Der host_slug ist der Dateiname ohne .html (z. B. „index", „kanzlei",
 * „recht-arbeitsrecht"). So bestimmt der Kunde per Eingabe, auf welcher
 * Bestandsseite der Button auf seine neue Seite erscheint.
 */
function injectRelatedCtasIntoHtml(file, content) {
  if (!SHARED || !Array.isArray(SHARED.relatedCtas) || SHARED.relatedCtas.length === 0) return content;
  // Nur Root-Level-HTML-Seiten (keine tr/-Seiten, keine Nicht-HTML-Dateien).
  if (!file.endsWith('.html') || file.includes('/')) return content;
  const hostSlug = file.replace(/\.html$/, '');
  const ctas = SHARED.relatedCtas
    .filter((c) => hasValue(c.host_slug) && String(c.host_slug).trim() === hostSlug
      && hasValue(c.target_slug) && hasValue(c.button_text))
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  if (ctas.length === 0) return content;

  const $ = cheerio.load(content, { decodeEntities: false });
  const wrap = $('<div class="related-cta-group container container--content reveal mb-lg"></div>');
  for (const c of ctas) {
    const href = slugToHref(String(c.target_slug).trim());
    const card = $('<aside class="related-cta"></aside>');
    if (hasValue(c.headline)) {
      card.append($('<p class="related-cta__headline"></p>').text(String(c.headline)));
    }
    const link = $('<a class="btn btn--secondary"></a>').attr('href', href).text(String(c.button_text));
    card.append(link);
    wrap.append(card);
  }
  // Bevorzugt vor dem globalen Abschluss-CTA-Band einsetzen, sonst vor dem Footer.
  const ctaBand = $('main .cta-band').last();
  if (ctaBand.length) ctaBand.before(wrap);
  else $('.site-footer').first().before(wrap);
  STATS.fieldsInjected++;
  return $.html();
}

// -------------------------------------------------------------------------
// Injektions-Helfer  (Fallback-Semantik eingebaut)
// -------------------------------------------------------------------------

const hasValue = (v) => v !== null && v !== undefined && String(v).trim() !== '';

/**
 * Ein CMS-Wert gilt als „noch nicht gepflegt", wenn er leer ist ODER noch den
 * Seed-Platzhalter trägt (`BITTE PFLEGEN …`). Solche Werte werden NICHT
 * gerendert — stattdessen bleibt der (oft inhaltlich reichere) statische
 * Originaltext aus `website/` stehen, inkl. der gelben Platzhalter-Notiz und
 * des „Hinweis für den Kunden"-Banners. Erst wenn der Inhaber im Strapi-Admin
 * einen echten Wert einträgt, schlägt er auf der Seite durch.
 */
function isPending(v) {
  if (!hasValue(v)) return true;
  const t = String(v).replace(/<[^>]*>/g, '').trim().toUpperCase();
  return t.startsWith('BITTE PFLEGEN');
}

/** Liefert den CMS-Wert nur, wenn er echt gepflegt ist, sonst null. */
const liveVal = (v) => (isPending(v) ? null : v);

function track(injected) {
  if (injected) STATS.fieldsInjected++;
  else STATS.fieldsFallback++;
}

/**
 * Setzt den Textinhalt eines Elements (erstes Match), ohne nachfolgende
 * Kind-Elemente (z. B. Icon-<span>, <svg>) zu entfernen: nur Text-Knoten
 * werden ersetzt. Bei leerem CMS-Wert bleibt der statische Text stehen.
 */
function setText($, sel, value, { keepChildren = false } = {}) {
  const el = $(sel).first();
  if (!el.length) return;
  if (!hasValue(value)) { track(false); return; }
  if (keepChildren) {
    // Nur die direkten Text-Knoten ersetzen, Kind-Elemente (Icons/SVG) erhalten.
    // Führende/abschließende Whitespaces des ersten Text-Knotens werden
    // bewahrt, damit die Serialisierung exakt zum statischen Original passt
    // (z. B. `<svg/> Fachanwalt …` mit Leerzeichen nach dem Icon).
    const node = el.get(0);
    let replaced = false;
    for (const child of node.children) {
      if (child.type === 'text') {
        if (!replaced && child.data.trim() !== '') {
          const lead = (child.data.match(/^\s*/) || [''])[0];
          const trail = (child.data.match(/\s*$/) || [''])[0];
          child.data = lead + String(value) + trail;
          replaced = true;
        } else {
          // weitere reine-Whitespace-/Text-Knoten unangetastet lassen
        }
      }
    }
    if (!replaced) {
      // Kein Text-Knoten vorhanden → vorne einfügen
      el.prepend(String(value));
    }
  } else {
    el.text(String(value));
  }
  track(true);
}

/** Setzt innerHTML eines Containers (für richtext / HTML-Fragmente). */
function setHtml($, sel, value) {
  const el = $(sel).first();
  if (!el.length) return;
  if (!hasValue(value)) { track(false); return; }
  el.html(String(value));
  track(true);
}

/** Setzt ein Attribut. */
function setAttr($, sel, attr, value) {
  const el = $(sel).first();
  if (!el.length) return;
  if (!hasValue(value)) { track(false); return; }
  el.attr(attr, String(value));
  track(true);
}

/**
 * Befüllt eine Liste von Elementen (sel) mit Werten aus einem Array.
 * getValue(item) → string. Nur so viele Elemente wie Werte vorhanden;
 * fehlende Werte → statisch belassen. Mehr Werte als Elemente → ignoriert
 * (kein Layout-Bruch).
 */
function setList($, sel, items, getValue, opts = {}) {
  if (!Array.isArray(items) || items.length === 0) { track(false); return; }
  const els = $(sel);
  els.each((i, node) => {
    if (i >= items.length) return;
    const v = getValue(items[i]);
    if (!hasValue(v)) return;
    if (opts.keepChildren) {
      setText($, $(node), v, { keepChildren: true });
    } else {
      $(node).text(String(v));
    }
  });
  track(true);
}

/**
 * Generischer `data-cms`-Injektor (für die Legal- und Kontakt-Seiten).
 *
 * Jedes Element mit `data-cms="feld"` erhält den CMS-Textwert, jedes mit
 * `data-cms-html="feld"` den CMS-Richtext (innerHTML). Quelle ist das
 * Strapi-Record `data`. Ist das Feld noch nicht gepflegt (leer oder
 * „BITTE PFLEGEN …"), bleibt der statische Inhalt stehen.
 *
 * Sonderfall Platzhalter-Notiz: Trägt das Ziel die Klasse `placeholder-note`
 * (gelbe „Bitte ergänzen"-Markierung), wird diese beim Einsetzen eines echten
 * Werts entfernt — aus dem gelben Platzhalter wird normaler Fließtext.
 */
function injectByDataCms($, data) {
  if (!data) return;
  const apply = (el, raw, asHtml) => {
    const $el = $(el);
    const val = liveVal(raw);
    if (val === null) { track(false); return; }
    if (asHtml) $el.html(String(val));
    // Text-Ziele (oft Inline-<span>): evtl. Richtext-Tags zu Klartext glätten.
    else $el.text(String(val).replace(/<[^>]*>/g, '').trim());
    if ($el.hasClass('placeholder-note')) {
      $el.removeClass('placeholder-note');
      if (!$el.attr('class')) $el.removeAttr('class');
    }
    track(true);
  };
  $('[data-cms]').each((_, el) => apply(el, data[$(el).attr('data-cms')], false));
  $('[data-cms-html]').each((_, el) => apply(el, data[$(el).attr('data-cms-html')], true));
}

/**
 * Steuert das „Hinweis für den Kunden"-Banner (Agentur-Übergabe-Notiz) einer
 * Legal-Seite aus dem CMS:
 *   - `show_handoff_notice === false`  → Banner wird entfernt (Seite ist
 *     freigegeben / kundenfertig).
 *   - `handoff_notice` (Richtext) gepflegt → ersetzt den Hinweis-Text.
 *   - sonst → statischer Hinweis bleibt sichtbar.
 * Damit ist der Hinweis jetzt im Strapi-Admin sicht- und abschaltbar.
 */
function renderHandoffNotice($, data) {
  const banner = $('.notice--warning').filter((_, el) =>
    $(el).find('.notice__title').first().text().includes('Hinweis für den Kunden')).first();
  if (!banner.length) return;
  if (data && data.show_handoff_notice === false) { banner.remove(); track(true); return; }
  const txt = data ? liveVal(data.handoff_notice) : null;
  if (txt) {
    const body = banner.find('p').not('.notice__title').first();
    if (body.length) { body.html(String(txt)); track(true); return; }
  }
  track(false);
}

// -------------------------------------------------------------------------
// Foto-Hero-Panel + content-figure-Bildblöcke  (2026-07 Design-Angleichung)
// -------------------------------------------------------------------------

/**
 * Injiziert das rechte Hero-Foto-Panel (`.page-hero__media img`, auf der
 * Startseite `.home-hero__media img`, auf der TR-Seite `.hero__media-frame img`)
 * aus einem Strapi-Media-Feld. Zusätzlich wird der Alt-Text gesetzt.
 *
 * Fallback: Ist kein Bild gepflegt, bleibt das statische Foto inkl. `srcset`
 * unverändert stehen. Wird ein CMS-Bild gepflegt, ersetzt es die Quelle und das
 * statische `srcset`/`sizes` wird entfernt (das einzelne CMS-Bild gilt für alle
 * Größen) — analog zum additiven `hero_image` der eigenen Seiten.
 */
function injectHeroMedia($, sel, media, alt) {
  const img = $(sel).first();
  if (!img.length) return;
  const url = mediaUrl(media);
  if (url) {
    img.attr('src', url).removeAttr('srcset').removeAttr('sizes');
    if (hasValue(alt)) img.attr('alt', String(alt));
    track(true);
  } else if (hasValue(alt)) {
    // Kein neues Bild, aber gepflegter Alt-Text → nur den Alt-Text auffrischen.
    img.attr('alt', String(alt));
    track(true);
  } else {
    track(false);
  }
}

/**
 * Injiziert die `content-figure`-Bildblöcke einer Seite aus dem repeatable
 * Component-Feld `content_figures`. Die Einträge werden POSITIONELL den im HTML
 * vorhandenen `.content-figure`-Figuren zugeordnet (Listen-Reihenfolge =
 * Reihenfolge auf der Seite, von oben nach unten).
 *
 * Pro Eintrag:
 *   - `image` (media)  → ersetzt das `<img src>` (srcset/sizes entfernt), Alt.
 *   - `image_alt`      → Alt-Text (auch ohne neues Bild wirksam).
 *   - `caption`        → optionale Bildunterschrift, wird als
 *     `<figcaption class="content-figure__caption">` ergänzt (additiv).
 *
 * `heading`/`body` des Components werden hier bewusst NICHT injiziert: der
 * zugehörige Text steht im umgebenden `.split__body` und wird über die
 * Seiten-Textfelder gepflegt. Fehlt ein Eintrag/Feld, bleibt das statische Bild
 * stehen (Fallback). Damit ändert sich das Live-Aussehen nur, wenn wirklich ein
 * Bild oder eine Bildunterschrift gepflegt wurde.
 */
function injectContentFigures($, figures) {
  if (!Array.isArray(figures) || figures.length === 0) { track(false); return; }
  $('.content-figure').each((i, node) => {
    const data = figures[i];
    if (!data) return;
    const fig = $(node);
    const img = fig.find('img').first();
    const url = mediaUrl(data.image);
    if (img.length && url) {
      img.attr('src', url).removeAttr('srcset').removeAttr('sizes');
      img.attr('alt', hasValue(data.image_alt) ? String(data.image_alt) : (img.attr('alt') || ''));
      track(true);
    } else if (img.length && hasValue(data.image_alt)) {
      img.attr('alt', String(data.image_alt));
      track(true);
    }
    if (hasValue(data.caption)) {
      let cap = fig.find('figcaption.content-figure__caption').first();
      if (!cap.length) {
        cap = $('<figcaption class="content-figure__caption"></figcaption>');
        fig.append(cap);
      }
      cap.text(String(data.caption));
      track(true);
    }
  });
}

/**
 * Lädt für einen Single-Type die `content_figures` mit tief-populiertem Bild
 * nach (populate=* geht in Strapi v5 nicht in verschachtelte Component-Medien)
 * und hängt sie an das bereits geladene `data`-Objekt. Kein Treffer / Strapi
 * down → `data` bleibt unverändert (Fallback greift).
 */
async function attachContentFigures(singleType, data) {
  if (!data) return;
  const res = await fetchStrapi(`/${singleType}?locale=de&populate[content_figures][populate]=*`);
  if (res.data && Array.isArray(res.data.content_figures) && res.data.content_figures.length) {
    data.content_figures = res.data.content_figures;
  }
}

// -------------------------------------------------------------------------
// SEO / <head>  (auf jeder Seite)
// -------------------------------------------------------------------------

function injectSeo($, seo) {
  if (!seo) return;
  if (hasValue(seo.title)) {
    $('head > title').text(String(seo.title));
    // OG/Twitter-Title spiegeln, falls vorhanden
    $('head meta[property="og:title"]').attr('content', String(seo.title));
    $('head meta[name="twitter:title"]').attr('content', String(seo.title));
    track(true);
  } else track(false);
  if (hasValue(seo.description)) {
    $('head meta[name="description"]').attr('content', String(seo.description));
    $('head meta[property="og:description"]').attr('content', String(seo.description));
    $('head meta[name="twitter:description"]').attr('content', String(seo.description));
    track(true);
  } else track(false);
}

// -------------------------------------------------------------------------
// Header / Mega-Menü / Footer  (aus nav-item + global-setting)
// -------------------------------------------------------------------------

/**
 * Reservierte Slugs: bestehende, kuratierte Seiten dürfen NICHT von einer
 * eigenen Seite (custom-page) überschrieben werden. Exakt-Match für die festen
 * Dateinamen, Präfix-Match für die Leistungs-Familien (recht*, steuer*).
 * Spiegelt die Guard im Companion (tools.js) — bewusst doppelt, damit weder der
 * Companion noch der Build je eine Bestandsseite überbauen.
 */
const RESERVED_SLUGS_EXACT = new Set([
  'index', 'kanzlei', 'kontakt', 'karriere', 'links', 'impressum', 'datenschutz',
  'sitemap', 'robots', '404', 'aktuelles', 'tuerkisches-recht',
]);
function RESERVED_SLUGS_RUNTIME(slug) {
  const s = String(slug || '').trim().toLowerCase();
  if (!s) return true;
  if (RESERVED_SLUGS_EXACT.has(s)) return true;
  if (s.startsWith('recht') || s.startsWith('steuer')) return true; // recht*, steuern*, steuerberatung*
  if (s.startsWith('aktuelles-')) return true; // News-Detailseiten
  if (s.startsWith('karriere-')) return true;  // Job-Detailseiten
  return false;
}

const slugToHref = (slug) => {
  if (!slug) return '#';
  // interne Slugs → .html-Dateien (Konvention der statischen Seite)
  const map = {
    kanzlei: 'kanzlei.html', karriere: 'karriere.html', links: 'links.html',
    aktuelles: 'aktuelles.html',
    kontakt: 'kontakt.html', recht: 'recht.html', steuern: 'steuern.html',
    steuerberatung: 'steuerberatung.html', 'tuerkisches-recht': 'tuerkisches-recht.html',
    impressum: 'impressum.html', datenschutz: 'datenschutz.html',
  };
  return map[slug] || `${slug}.html`;
};

/**
 * Globale Partials. Wir rendern Header-Top-Level-Links, Footer-Spalten und
 * den Footer-Kontaktblock aus den CMS-Daten. Die DOM-Struktur (Icons, SVGs,
 * Mega-Menü-Spalten) bleibt erhalten — wir setzen nur die Labels/Texte.
 *
 * pathPrefix: '' für Root-Seiten, '../' für tr/ — derzeit nur DE-Seiten.
 */
function injectGlobals($, { navItems = [], global = null }) {
  // --- Header-Top-Level-Links (nach Reihenfolge) ---
  const headerLinks = navItems
    .filter((n) => n.area === 'header')
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  // Header-Links liegen als <a class="main-nav__link"> bzw. als Trigger-Button.
  // Wir matchen über target_slug/href, um robust zu bleiben.
  for (const n of headerLinks) {
    const href = n.external_url || slugToHref(n.target_slug);
    // direkter Link
    const a = $(`.main-nav__list a.main-nav__link[href="${href}"]`).first();
    if (a.length && hasValue(n.label)) { a.text(String(n.label)); track(true); }
  }

  // --- Mega-Menü-Links ---
  const megaLinks = navItems.filter((n) => n.area === 'mega-menu');
  for (const n of megaLinks) {
    const href = n.external_url || slugToHref(n.target_slug);
    const a = $(`.mega-menu a.mega-menu__link[href="${href}"]`).first();
    if (a.length && hasValue(n.label)) { a.text(String(n.label)); track(true); }
    // Feature-Spalte (Türkisches Recht) ggf. mit Feature-Text
    if (n.mega_column === 'tuerkisch' && hasValue(n.mega_feature_text)) {
      const p = $('.mega-menu__feature p').first();
      if (p.length) { p.text(String(n.mega_feature_text)); track(true); }
    }
  }

  // --- Footer-Spalten (Leistungen / Kanzlei / Rechtliches) ---
  const footerCol = (area) => navItems
    .filter((n) => n.area === area)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  // Footer-Links matchen ebenfalls über href.
  for (const area of ['footer-leistungen', 'footer-kanzlei', 'footer-rechtliches']) {
    for (const n of footerCol(area)) {
      const href = n.external_url || slugToHref(n.target_slug);
      const a = $(`.site-footer a[href="${href}"]`).filter((_, el) => !$(el).hasClass('logo')).first();
      if (a.length && hasValue(n.label)) { a.text(String(n.label)); track(true); }
    }
  }

  // --- Eigene Seiten (custom-page) als zusätzliche Nav-Einträge ANHÄNGEN ---
  // Diese Links existieren statisch noch nicht im Markup, daher werden sie neu
  // erzeugt. Header-Eintrag = neues <li> in der Hauptnavigation + Mobile-Menü;
  // Footer-Eintrag = neues <li> in der passenden Footer-Spalte.
  const footerColIndex = { 'footer-leistungen': 0, 'footer-kanzlei': 1, 'footer-rechtliches': 2 };
  const customNav = navItems
    .filter((n) => n.__fromCustomPage && hasValue(n.label) && hasValue(n.target_slug))
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  for (const n of customNav) {
    const href = slugToHref(n.target_slug);
    const label = String(n.label);
    if (n.area === 'header') {
      // Vor dem letzten Header-Punkt („Kontakt") einsortieren, sonst ans Ende.
      const list = $('.main-nav__list').first();
      if (list.length && list.find(`a[href="${href}"]`).length === 0) {
        const li = `<li class="main-nav__item"><a class="main-nav__link" href="${href}">${label}</a></li>`;
        const kontakt = list.find('a.main-nav__link[href="kontakt.html"]').first().closest('li');
        if (kontakt.length) kontakt.before(li); else list.append(li);
        track(true);
      }
      // Mobile-Menü spiegeln.
      const mlist = $('.mobile-nav__list').first();
      if (mlist.length && mlist.find(`a[href="${href}"]`).length === 0) {
        const mli = `<li><a class="mobile-nav__link" href="${href}">${label}</a></li>`;
        const mKontakt = mlist.find('a.mobile-nav__link[href="kontakt.html"]').first().closest('li');
        if (mKontakt.length) mKontakt.before(mli); else mlist.append(mli);
      }
    } else if (footerColIndex[n.area] !== undefined) {
      const col = $('.site-footer .footer-col').eq(footerColIndex[n.area]);
      const ul = col.find('ul').first();
      if (ul.length && ul.find(`a[href="${href}"]`).length === 0) {
        ul.append(`<li><a href="${href}">${label}</a></li>`);
        track(true);
      }
    }
  }

  // --- Globale Marke / Footer-Kontakt aus global-setting ---
  if (global) {
    // Logo-Sub (z. B. "Recht · Steuern") überall
    if (hasValue(global.site_brand_short)) {
      $('.logo .logo__name').each((_, el) => $(el).text(String(global.site_brand_short)));
    }
    if (hasValue(global.site_brand_sub)) {
      $('.logo .logo__sub').each((_, el) => $(el).text(String(global.site_brand_sub)));
    }
    if (hasValue(global.site_footer_intro)) {
      const intro = $('.site-footer__intro').first();
      if (intro.length) { intro.text(String(global.site_footer_intro)); track(true); }
    }
    // Footer-Kontaktblock
    const addr = $('.footer-contact');
    if (addr.length) {
      if (hasValue(global.site_name)) addr.find('p strong').first().text(String(global.site_name));
      // Adresszeile: "<street><br>plz city"
      // Ziel ist das erste <p> OHNE <strong>/<a> und ohne die Berufsträger-Klasse.
      // (Fassung 11 hat zwischen Kanzleinamen und Anschrift eine zusätzliche
      // Berufsträgerzeile eingefügt — ein starres `.eq(1)` hätte diese mit der
      // Anschrift überschrieben.)
      if (hasValue(global.street) && hasValue(global.postal_code) && hasValue(global.city)) {
        const addrP = addr.find('p').filter((_, el) => {
          const $p = $(el);
          return !$p.find('strong, a').length && !$p.hasClass('footer-contact__traeger');
        }).first();
        if (addrP.length) {
          addrP.empty();
          addrP.append(String(global.street));
          addrP.append('<br>');
          addrP.append(`${global.postal_code} ${global.city}`);
        }
      }
      if (hasValue(global.email_info)) {
        addr.find('a[href^="mailto:"]').first()
          .attr('href', `mailto:${global.email_info}`).text(String(global.email_info));
      }
      if (hasValue(global.phone_label)) {
        addr.find('a[href^="tel:"]').first().text(String(global.phone_label));
      }
      if (hasValue(global.office_hours)) {
        // letzte <p> der Adresse = Bürozeiten-Kurzform
        addr.find('p').last().text(String(global.office_hours));
      }
    }
  }
}

// -------------------------------------------------------------------------
// Daten laden (einmalig, für Globals + Collections)
// -------------------------------------------------------------------------

async function loadShared() {
  // Populate für custom-page: `blocks` ist eine Dynamic Zone (polymorph).
  // Strapi v5 verlangt innerhalb polymorpher Strukturen Wildcard-Populate
  // (`populate[blocks][populate]=*`) — feldspezifisches Nesting wie
  // `populate[blocks][populate][cards]=true` quittiert die API mit HTTP 400
  // ValidationError, wodurch keine eigene Seite gebaut würde.
  const customPagesPopulate = [
    'populate[blocks][populate]=*',
    'populate[seo]=true',
    'populate[hero_image]=true',
    'populate[hero_media_image]=true',
  ].join('&');
  const [navRes, globalRes, areasRes, detailsRes, jobsRes, linksRes, newsRes, customRes, ctaRes] =
    await Promise.all([
      fetchStrapi('/nav-items?locale=de&pagination[pageSize]=200'),
      fetchStrapi('/global-setting?locale=de&populate=*'),
      fetchStrapi('/service-areas?locale=de&populate=*&pagination[pageSize]=100'),
      fetchStrapi('/service-details?locale=de&populate[accordion_groups][populate][items]=true&populate[seo]=true&populate[hero_media_image]=true&pagination[pageSize]=100'),
      fetchStrapi('/job-postings?locale=de&populate=*&pagination[pageSize]=100'),
      fetchStrapi('/external-links?sort=order:asc&pagination[pageSize]=200'),
      fetchStrapi('/news-articles?locale=de&populate=*&sort=published_date:desc&pagination[pageSize]=200'),
      fetchStrapi(`/custom-pages?locale=de&${customPagesPopulate}&sort=createdAt:asc&pagination[pageSize]=200`),
      fetchStrapi('/related-ctas?locale=de&sort=order:asc&pagination[pageSize]=200'),
    ]);

  const customPages = customRes.data || [];
  const navItems = navRes.data || [];

  // --- Custom-Pages mit nav_label als zusätzliche Nav-Einträge einspeisen ---
  // So erscheint der Link site-weit auf JEDER bereits gebauten Bestandsseite
  // (injectGlobals rendert über die zusammengeführte navItems-Liste).
  const customNavItems = customPages
    .filter((p) => hasValue(p.nav_label) && hasValue(p.nav_area) && hasValue(p.slug))
    .map((p) => ({
      label: p.nav_label,
      target_slug: p.slug,
      external_url: null,
      area: p.nav_area,
      order: typeof p.nav_order === 'number' ? p.nav_order : 100,
      __fromCustomPage: true, // Marker: Link existiert noch nicht statisch → muss angehängt werden
    }));

  return {
    navItems: navItems.concat(customNavItems),
    global: globalRes.data || null,
    serviceAreas: areasRes.data || [],
    serviceDetails: detailsRes.data || [],
    jobs: jobsRes.data || [],
    externalLinks: linksRes.data || [],
    news: newsRes.data || [],
    customPages,
    relatedCtas: ctaRes.data || [],
  };
}

// -------------------------------------------------------------------------
// Page-Builder
// -------------------------------------------------------------------------

async function buildHome(shared) {
  console.log('\n— Home (index.html) —');
  const { data } = await fetchStrapi('/home-page?locale=de&populate=*');
  await attachContentFigures('home-page', data);
  await attachBlocks('home-page', data);
  const $ = await loadCheerio('index.html');
  injectGlobals($, shared);

  if (data) {
    injectSeo($, data.seo);
    // Hero (2026-07: umgebautes „home-hero"-Marken-Band + rechtes Foto-Panel)
    setText($, '.home-hero__title', data.hero_headline);
    setText($, '.home-hero__lead', data.hero_lead);
    setText($, '.home-hero .btn--gold', data.hero_primary_cta_label);
    setText($, '.home-hero .btn--ghost-light', data.hero_secondary_cta_label);
    injectHeroMedia($, '.home-hero__media img', data.hero_image, data.hero_image_alt);
    // Vertrauensleiste (früher .hero__trust li, jetzt eigene .trust-strip)
    setList($, '.trust-strip__item', data.hero_trust_items, (it) => it.text, { keepChildren: true });
    // content-figure-Bildblöcke (2× auf der Startseite)
    injectContentFigures($, data.content_figures);
    // USP
    setText($, '.section--alt .section__head--center .overline', data.usp_overline);
    setText($, '.section--alt .section__head--center h2', data.usp_headline);
    setText($, '.section--alt .section__head--center p', data.usp_lead);
    $('.usp-grid .feature').each((i, f) => {
      const item = data.usp_items?.[i];
      if (!item) return;
      setText($, $(f).find('h3'), item.text);
      setText($, $(f).find('.feature__text'), item.detail);
    });
    // Verzahnung (split)
    setText($, '.split .split__body .overline', data.interlock_overline);
    setText($, '.split .split__body h2', data.interlock_headline);
    // interlock_body: richtext mit <p>; ersetzt die beiden <p> im split__body.
    if (hasValue(data.interlock_body)) {
      const body = $('.split').first().find('.split__body');
      // bestehende <p> entfernen, richtext-<p> einsetzen (vor dem link-arrow)
      const link = body.find('.link-arrow').first();
      body.find('p').remove();
      const frag = cheerio.load(String(data.interlock_body), { decodeEntities: false });
      frag('p').each((_, p) => { frag(p).addClass('mt-md'); });
      if (link.length) link.before(frag('body').html() || '');
      else body.append(frag('body').html() || '');
      track(true);
    } else track(false);
    setText($, '.split .split__body .link-arrow', data.interlock_cta_label, { keepChildren: true });
    // Leistungs-Kacheln (Section-Head)
    const tiles = $('.section--alt').eq(1);
    setText($, tiles.find('.section__head .overline'), data.tiles_overline);
    setText($, tiles.find('.section__head h2'), data.tiles_headline);
    setText($, tiles.find('.section__head p'), data.tiles_lead);
    // Profil-Teaser
    const prof = $('.profile');
    setText($, prof.find('.overline'), data.profile_overline);
    setText($, prof.find('h2'), data.profile_headline);
    setText($, prof.find('.lead'), data.profile_subtitle);
    // profile_body: richtext; ersetzt den Fließtext-<p> (nicht .lead, nicht link)
    if (hasValue(data.profile_body)) {
      const frag = cheerio.load(String(data.profile_body), { decodeEntities: false });
      const txt = frag('p').first().text();
      const target = prof.find('.profile__body p').not('.lead').first();
      if (target.length && hasValue(txt)) { target.text(txt); track(true); }
    } else track(false);
    setText($, prof.find('.link-arrow'), data.profile_cta_label, { keepChildren: true });
    // Karriere-Teaser
    const career = $('.split--reverse');
    setText($, career.find('.overline'), data.career_overline);
    setText($, career.find('h2'), data.career_headline);
    setText($, career.find('.split__body p').first(), data.career_body);
    setText($, career.find('.btn--secondary'), data.career_cta_label);
    $('.facts .fact').each((i, f) => {
      const item = data.career_facts?.[i];
      if (!item) return;
      setText($, $(f).find('.fact__num'), item.text);
      setText($, $(f).find('.fact__label'), item.detail);
    });
    // CTA-Band
    setText($, '.cta-band .overline', data.cta_overline);
    setText($, '.cta-band h2', data.cta_headline);
    setText($, '.cta-band p', data.cta_body);
    setText($, '.cta-band .btn--primary', data.cta_primary_label);
    setText($, '.cta-band .btn--ghost-light', data.cta_secondary_label);
    await appendExtraBlocks($, data.blocks);
  }
  STATS.pages++;
  await writeDist('index.html', $.html());
}

async function buildKanzlei(shared) {
  console.log('\n— Kanzlei (kanzlei.html) —');
  const { data } = await fetchStrapi('/kanzlei-page?locale=de&populate=*');
  await attachContentFigures('kanzlei-page', data);
  await attachBlocks('kanzlei-page', data);
  const $ = await loadCheerio('kanzlei.html');
  injectGlobals($, shared);
  if (data) {
    injectSeo($, data.seo);
    setText($, '.page-hero .overline', data.hero_overline);
    setText($, '.page-hero__title', data.hero_headline);
    setText($, '.page-hero__sub', data.hero_lead);
    injectHeroMedia($, '.page-hero__media img', data.hero_media_image, data.hero_media_image_alt);
    injectContentFigures($, data.content_figures);
    // Intro-Sektion
    const intro = $('main section.section').first();
    setText($, intro.find('.overline').first(), data.intro_overline);
    setText($, intro.find('h2').first(), data.intro_headline);
    // portrait_alt nur auf ein echtes Porträt-<img> anwenden (Fallback: der
    // statische Platzhalter-`portrait-ph` mit eigener aria-label bleibt).
    setAttr($, '.profile__media img', 'alt', data.portrait_alt);
    setText($, '.profile__body .overline', data.profile_overline);
    setText($, '.profile__body h2', data.profile_headline);
    setText($, '.profile__body .lead', data.profile_subtitle);
    // Philosophy (zweite Sektion)
    const philo = $('main section.section').eq(1);
    setText($, philo.find('.overline').first(), data.philosophy_overline);
    setText($, philo.find('h2').first(), data.philosophy_headline);
    // CTA
    setText($, '.cta-band .overline', data.cta_overline);
    setText($, '.cta-band h2', data.cta_headline);
    setText($, '.cta-band p', data.cta_body);
    await appendExtraBlocks($, data.blocks);
  }
  STATS.pages++;
  await writeDist('kanzlei.html', $.html());
}

async function buildKontakt(shared) {
  console.log('\n— Kontakt (kontakt.html) —');
  const { data } = await fetchStrapi('/kontakt-page?locale=de&populate=*');
  await attachBlocks('kontakt-page', data);
  const $ = await loadCheerio('kontakt.html');
  injectGlobals($, shared);
  if (data) {
    injectSeo($, data.seo);
    setText($, '.page-hero .overline', data.hero_overline);
    setText($, '.page-hero__title', data.hero_headline);
    setText($, '.page-hero__sub', data.hero_lead);
    injectHeroMedia($, '.page-hero__media img', data.hero_media_image, data.hero_media_image_alt);
    setText($, '.cta-band .overline', data.cta_overline);
    setText($, '.cta-band h2', data.cta_headline);
    setText($, '.cta-band p', data.cta_body);
    // Platzhalter-Notizen (Bürozeiten, ÖPNV-Anfahrt, Karten-Hinweis) aus den
    // gepflegten Kontakt-Feldern befüllen; bleibt der Wert ein „BITTE PFLEGEN"-
    // Stub, bleibt die gelbe Platzhalter-Notiz stehen.
    injectByDataCms($, data);
    await appendExtraBlocks($, data.blocks);
  }
  STATS.pages++;
  await writeDist('kontakt.html', $.html());
}

async function buildKarriere(shared) {
  console.log('\n— Karriere (karriere.html) —');
  const { data } = await fetchStrapi('/karriere-page?locale=de&populate=*');
  await attachContentFigures('karriere-page', data);
  await attachBlocks('karriere-page', data);
  const $ = await loadCheerio('karriere.html');
  injectGlobals($, shared);
  if (data) {
    injectSeo($, data.seo);
    setText($, '.page-hero .overline', data.hero_overline);
    setText($, '.page-hero__title', data.hero_headline);
    setText($, '.page-hero__sub', data.hero_lead);
    injectHeroMedia($, '.page-hero__media img', data.hero_media_image, data.hero_media_image_alt);
    injectContentFigures($, data.content_figures);
    setText($, '.cta-band .overline', data.cta_overline);
    setText($, '.cta-band h2', data.cta_headline);
    setText($, '.cta-band p', data.cta_body);
    await appendExtraBlocks($, data.blocks);
  }
  STATS.pages++;
  await writeDist('karriere.html', $.html());
}

async function buildLinks(shared) {
  console.log('\n— Links (links.html) —');
  const { data } = await fetchStrapi('/links-page?locale=de&populate=*');
  await attachBlocks('links-page', data);
  const $ = await loadCheerio('links.html');
  injectGlobals($, shared);
  if (data) {
    injectSeo($, data.seo);
    setText($, '.page-hero__title', data.hero_headline);
    setText($, '.page-hero__sub', data.hero_lead);
    injectHeroMedia($, '.page-hero__media img', data.hero_media_image, data.hero_media_image_alt);
    setText($, '.cta-band .overline', data.cta_overline);
    setText($, '.cta-band h2', data.cta_headline);
    setText($, '.cta-band p', data.cta_body);
  }
  // External-Link-Karten aus Collection
  const links = shared.externalLinks;
  if (links.length) {
    $('.ext-link-card').each((i, card) => {
      const item = links[i];
      if (!item) return;
      setText($, $(card).find('.ext-link-card__title'), item.title);
      setText($, $(card).find('.ext-link-card__text'), item.description);
      const a = $(card).find('.ext-link').first();
      if (a.length && hasValue(item.url)) a.attr('href', String(item.url));
      if (a.length && hasValue(item.link_label)) setText($, a, item.link_label, { keepChildren: true });
    });
  }
  await appendExtraBlocks($, data && data.blocks);
  STATS.pages++;
  await writeDist('links.html', $.html());
}

async function buildServiceAreas(shared) {
  console.log('\n— Service Areas —');
  // Über die bekannte Dateiliste iterieren (nicht über die CMS-Liste), damit
  // jede Seite auch bei fehlendem CMS-Datensatz statisch ausgegeben wird.
  const areaFiles = {
    recht: 'recht.html', steuern: 'steuern.html',
    steuerberatung: 'steuerberatung.html', 'tuerkisches-recht': 'tuerkisches-recht.html',
  };
  const bySlug = new Map(shared.serviceAreas.map((a) => [a.slug, a]));
  // content_figures (verschachteltes Component-Bild) tief nachladen und je Slug
  // an den Bereich hängen — populate=* aus loadShared reicht dafür nicht.
  {
    const deep = await fetchStrapi('/service-areas?locale=de&populate[content_figures][populate]=*&populate[blocks][populate]=*&pagination[pageSize]=100');
    if (Array.isArray(deep.data)) {
      const figBySlug = new Map(deep.data.map((a) => [a.slug, a.content_figures]));
      const blocksBySlug = new Map(deep.data.map((a) => [a.slug, a.blocks]));
      for (const a of shared.serviceAreas) {
        const figs = figBySlug.get(a.slug);
        if (Array.isArray(figs) && figs.length) a.content_figures = figs;
        const blks = blocksBySlug.get(a.slug);
        if (Array.isArray(blks) && blks.length) a.blocks = blks;
      }
    }
  }
  for (const [slug, file] of Object.entries(areaFiles)) {
    const $ = await loadCheerio(file);
    injectGlobals($, shared);
    const area = bySlug.get(slug);
    if (area) {
      injectSeo($, area.seo);
      setText($, '.page-hero__title', area.title);
      setText($, '.page-hero__sub', area.subtitle);
      injectHeroMedia($, '.page-hero__media img', area.hero_media_image, area.hero_media_image_alt);
      injectContentFigures($, area.content_figures);
      setText($, '.cta-band .overline', area.cta_overline);
      setText($, '.cta-band h2', area.cta_headline);
      setText($, '.cta-band p', area.cta_body);
      await appendExtraBlocks($, area.blocks);
    }
    STATS.pages++;
    await writeDist(file, $.html());
  }
}

async function buildServiceDetails(shared) {
  console.log('\n— Service Details —');
  const detailFiles = {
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
  const bySlug = new Map(shared.serviceDetails.map((d) => [d.slug, d]));
  // content_figures (verschachteltes Component-Bild) tief nachladen und je Slug
  // an den Detail-Datensatz hängen — der populate=* / hero_media-Fetch aus
  // loadShared reicht dafür nicht (Strapi v5 populatet Component-Medien nicht tief).
  {
    const deep = await fetchStrapi('/service-details?locale=de&populate[content_figures][populate]=*&populate[blocks][populate]=*&pagination[pageSize]=100');
    if (Array.isArray(deep.data)) {
      const figBySlug = new Map(deep.data.map((d) => [d.slug, d.content_figures]));
      const blocksBySlug = new Map(deep.data.map((d) => [d.slug, d.blocks]));
      for (const d of shared.serviceDetails) {
        const figs = figBySlug.get(d.slug);
        if (Array.isArray(figs) && figs.length) d.content_figures = figs;
        const blks = blocksBySlug.get(d.slug);
        if (Array.isArray(blks) && blks.length) d.blocks = blks;
      }
    }
  }
  for (const [slug, file] of Object.entries(detailFiles)) {
    const $ = await loadCheerio(file);
    injectGlobals($, shared);
    const det = bySlug.get(slug);
    if (!det) { STATS.pages++; await writeDist(file, $.html()); continue; }
    injectSeo($, det.seo);
    setText($, '.page-hero .overline', det.hero_overline);
    setText($, '.page-hero__title', det.hero_headline);
    injectHeroMedia($, '.page-hero__media img', det.hero_media_image, det.hero_media_image_alt);
    injectContentFigures($, det.content_figures);
    // hero_lead → erster .lead in detail-intro
    setText($, '.detail-intro .lead', det.hero_lead);
    // Akkordeon-Gruppen: Trigger-Texte + check-list-Items
    const groups = Array.isArray(det.accordion_groups) ? det.accordion_groups : [];
    $('.accordion .accordion__item').each((gi, item) => {
      const g = groups[gi];
      if (!g) return;
      // Trigger-Text (mit Icon-span erhalten)
      setText($, $(item).find('.accordion__trigger'), g.group_title, { keepChildren: true });
      const lis = $(item).find('.check-list li');
      lis.each((li_i, li) => {
        const it = g.items?.[li_i];
        if (it && hasValue(it.text)) $(li).text(String(it.text));
      });
    });
    // Closing-Block
    const closing = $('main section.section').filter((_, s) =>
      /Wichtig|Was bringt|Hinweis|Praxis/i.test($(s).find('.overline').text())).first();
    if (closing.length) {
      setText($, closing.find('.overline').first(), det.closing_overline);
      setText($, closing.find('h2').first(), det.closing_headline);
    }
    // CTA
    setText($, '.cta-band .overline', det.cta_overline);
    setText($, '.cta-band h2', det.cta_headline);
    setText($, '.cta-band p', det.cta_body);
    await appendExtraBlocks($, det.blocks);
    STATS.pages++;
    await writeDist(file, $.html());
  }
}

async function buildJobs(shared) {
  console.log('\n— Job Postings —');
  const jobFiles = {
    bueromanagement: 'karriere-bueromanagement.html',
    rechtsanwaltsfachangestellte: 'karriere-rechtsanwaltsfachangestellte.html',
    steuerfachangestellte: 'karriere-steuerfachangestellte.html',
    werkstudent: 'karriere-werkstudent.html',
  };
  const bySlug = new Map(shared.jobs.map((j) => [j.slug, j]));
  // content_figures tief nachladen (analog zu Service-Details/-Areas).
  {
    const deep = await fetchStrapi('/job-postings?locale=de&populate[content_figures][populate]=*&populate[blocks][populate]=*&pagination[pageSize]=100');
    if (Array.isArray(deep.data)) {
      const figBySlug = new Map(deep.data.map((j) => [j.slug, j.content_figures]));
      const blocksBySlug = new Map(deep.data.map((j) => [j.slug, j.blocks]));
      for (const j of shared.jobs) {
        const figs = figBySlug.get(j.slug);
        if (Array.isArray(figs) && figs.length) j.content_figures = figs;
        const blks = blocksBySlug.get(j.slug);
        if (Array.isArray(blks) && blks.length) j.blocks = blks;
      }
    }
  }
  for (const [slug, file] of Object.entries(jobFiles)) {
    const $ = await loadCheerio(file);
    injectGlobals($, shared);
    const job = bySlug.get(slug);
    if (!job) { STATS.pages++; await writeDist(file, $.html()); continue; }
    injectSeo($, job.seo);
    setText($, '.page-hero .overline', job.hero_overline);
    setText($, '.page-hero__title', job.hero_headline);
    setText($, '.page-hero__sub', job.hero_lead);
    injectHeroMedia($, '.page-hero__media img', job.hero_media_image, job.hero_media_image_alt);
    injectContentFigures($, job.content_figures);
    // Aufgaben / Profil / Gründe → list-groups (Titel + check-list)
    const buckets = {
      'Ihre Aufgaben': job.tasks,
      'Ihr Profil': job.profile,
      'Warum bei uns': job.reasons,
    };
    $('.list-group').each((_, g) => {
      const title = $(g).find('.list-group__title').first().text().replace(/\s+/g, ' ').trim();
      const items = buckets[title];
      if (!Array.isArray(items)) return;
      $(g).find('.check-list li').each((li_i, li) => {
        const it = items[li_i];
        if (it && hasValue(it.text)) $(li).text(String(it.text));
      });
    });
    setText($, '.cta-band .overline', job.cta_overline);
    setText($, '.cta-band h2', job.cta_headline);
    setText($, '.cta-band p', job.cta_body);
    await appendExtraBlocks($, job.blocks);
    STATS.pages++;
    await writeDist(file, $.html());
  }
}

// -------------------------------------------------------------------------
// Aktuelles (News) — Übersicht + Detailseiten
// -------------------------------------------------------------------------

const NEWS_CATEGORY_LABEL = {
  recht: 'Recht',
  steuern: 'Steuern',
  steuerberatung: 'Steuerberatung',
  kanzlei: 'Kanzlei',
  allgemein: 'Allgemein',
};

const NEWS_MONTHS = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
];

/** „2026-06-01" → { iso: '2026-06-01', label: '1. Juni 2026' }. Robust gegen Leerwerte. */
function formatNewsDate(raw) {
  if (!hasValue(raw)) return null;
  const m = String(raw).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return { iso: String(raw), label: String(raw) };
  const [, y, mo, d] = m;
  const monthName = NEWS_MONTHS[parseInt(mo, 10) - 1] || mo;
  return { iso: `${y}-${mo}-${d}`, label: `${parseInt(d, 10)}. ${monthName} ${y}` };
}

/**
 * Strapi-Media → SITE-RELATIVE URL ('/uploads/…').
 *
 * Wichtig: früher wurde hier via STRAPI_URL eine ABSOLUTE URL erzeugt — auf dem
 * Server also `http://127.0.0.1:9015/uploads/…`, die für Besucher nicht
 * erreichbar ist. Stattdessen geben wir jetzt den site-relativen Pfad zurück und
 * merken die Datei zum Mitkopieren nach dist/ vor (copyMedia()). So werden Bilder
 * von der eigenen Domain ausgeliefert — unabhängig davon, ob das interne Strapi
 * gerade erreichbar ist. Echte externe URLs (fremdes CDN) bleiben unverändert.
 */
function mediaUrl(media) {
  if (!media) return null;
  // Strapi v5: media kann direkt das Objekt oder { data: {...} } sein.
  const node = media.data ? media.data : media;
  let url = node?.url || node?.attributes?.url;
  if (!hasValue(url)) return null;
  if (/^https?:\/\//i.test(url)) {
    // Absolute URL: internen Strapi-Host auf relativen Pfad zurückführen,
    // externe CDN-URLs unverändert lassen.
    try {
      const u = new URL(url);
      const strapiHost = (() => { try { return new URL(STRAPI_URL).host; } catch { return ''; } })();
      if (u.host === strapiHost || u.hostname === '127.0.0.1' || u.hostname === 'localhost') {
        url = u.pathname; // → '/uploads/…'
      } else {
        return url; // echtes externes CDN
      }
    } catch { return url; }
  }
  if (url.startsWith('/uploads/')) MEDIA_FILES.add(url);
  return url;
}

/** site-relative URL → absolute URL (über SITE_URL) — für OG-/JSON-LD-Bilder. */
function toAbsolute(url) {
  if (!hasValue(url)) return url;
  if (/^https?:\/\//i.test(url)) return url;
  try { return new URL(url, SITE_URL).href; } catch { return url; }
}

async function buildNews(shared) {
  console.log('\n— Aktuelles (news) —');
  const articles = Array.isArray(shared.news) ? shared.news.slice() : [];
  // nach published_date absteigend, dann order absteigend (Pinnen)
  articles.sort((a, b) => {
    const da = a.published_date || '';
    const db = b.published_date || '';
    if (da !== db) return db.localeCompare(da);
    return (b.order || 0) - (a.order || 0);
  });

  // ---- Übersichtsseite ----
  {
    const $ = await loadCheerio('aktuelles.html');
    injectGlobals($, shared);

    if (articles.length > 0) {
      const grid = $('.news-grid').first();
      const template = grid.find('.news-card').first();
      if (template.length) {
        const generated = [];
        for (const art of articles) {
          const card = template.clone();
          const slug = art.slug;
          const href = `aktuelles-${slug}.html`;
          // Links setzen
          card.find('a[href]').each((_, a) => $(a).attr('href', href));
          // Datum
          const date = formatNewsDate(art.published_date);
          const timeEl = card.find('.news-card__date').first();
          if (date) { timeEl.attr('datetime', date.iso).text(date.label); }
          else { timeEl.remove(); }
          // Kategorie
          const catEl = card.find('.news-card__category').first();
          const catKey = art.category || 'allgemein';
          catEl.attr('data-category', catKey).text(NEWS_CATEGORY_LABEL[catKey] || NEWS_CATEGORY_LABEL.allgemein);
          // Titel
          card.find('.news-card__title a').first().text(String(art.title || 'Beitrag'));
          // Teaser
          if (hasValue(art.excerpt)) card.find('.news-card__text').first().text(String(art.excerpt));
          // Cover-Bild
          const cover = mediaUrl(art.cover_image);
          const media = card.find('.news-card__media').first();
          if (cover) {
            const img = media.find('img').first();
            img.attr('src', cover);
            img.attr('alt', hasValue(art.cover_image_alt) ? String(art.cover_image_alt) : String(art.title || ''));
          }
          // Ohne CMS-Titelbild bleibt das generische Motiv der statischen
          // Karten-Vorlage stehen (Fallback-Semantik wie überall sonst). Früher
          // wurde der Medien-Block entfernt — das wich von `website/` ab und
          // erzeugte auf der Übersicht zwei unterschiedliche Kartenformate.
          generated.push(card);
        }
        // Template entfernen, generierte Karten anhängen
        template.remove();
        for (const c of generated) grid.append(c);
        STATS.fieldsInjected++;
      }
    } else {
      // Strapi leer / down → statische Fallback-Karte bleibt unverändert stehen.
      STATS.fieldsFallback++;
    }
    STATS.pages++;
    await writeDist('aktuelles.html', $.html());
  }

  // ---- Detailseiten (nur bei vorhandenen Artikeln) ----
  for (const art of articles) {
    const slug = art.slug;
    if (!hasValue(slug)) continue;
    const file = `aktuelles-${slug}.html`;
    const $ = await loadCheerio('_aktuelles-detail.html');
    injectGlobals($, shared);

    const title = hasValue(art.title) ? String(art.title) : 'Beitrag';
    const catKey = art.category || 'allgemein';
    const catLabel = NEWS_CATEGORY_LABEL[catKey] || NEWS_CATEGORY_LABEL.allgemein;
    const overline = hasValue(art.hero_overline) ? String(art.hero_overline) : catLabel;
    const date = formatNewsDate(art.published_date);
    const author = hasValue(art.author) ? String(art.author) : 'Kanzlei Karaoglan';
    const articleUrl = `https://www.ra-karaoglan.de/${file}`;

    // Hero
    setText($, '.news-detail__overline', overline);
    setText($, '.news-detail__title', title);
    setText($, '[data-news-breadcrumb-title]', title);
    // Rechtes Hero-Foto-Panel (separat vom Beitrags-Titelbild/cover_image)
    injectHeroMedia($, '.page-hero__media img', art.hero_media_image, art.hero_media_image_alt);
    // Meta (Datum + Autor)
    const timeEl = $('.news-detail__date').first();
    if (date) { timeEl.attr('datetime', date.iso).text(date.label); STATS.fieldsInjected++; }
    else { timeEl.remove(); $('.news-detail__sep').first().remove(); STATS.fieldsFallback++; }
    setText($, '.news-detail__author', author);
    // Lead (excerpt)
    setText($, '.news-detail__lead', art.excerpt);
    // Body (richtext)
    setHtml($, '.news-detail__body', art.body);
    // Cover
    const cover = mediaUrl(art.cover_image);
    const fig = $('[data-news-cover]').first();
    if (cover) {
      const img = fig.find('img').first();
      img.attr('src', cover);
      img.attr('alt', hasValue(art.cover_image_alt) ? String(art.cover_image_alt) : title);
      STATS.fieldsInjected++;
    } else {
      fig.remove();
      STATS.fieldsFallback++;
    }
    // CTA-Band (Fallback: statischer Text)
    setText($, '.cta-band .overline', art.cta_overline);
    setText($, '.cta-band h2', art.cta_headline);
    setText($, '.cta-band p', art.cta_body);

    // <head>: Title + Description + OG/Twitter
    const seoTitle = (art.seo && hasValue(art.seo.title)) ? String(art.seo.title) : `${title} | Kanzlei Karaoglan`;
    const seoDesc = (art.seo && hasValue(art.seo.description)) ? String(art.seo.description)
      : (hasValue(art.excerpt) ? String(art.excerpt) : null);
    $('head > title').text(seoTitle);
    $('head meta[property="og:title"]').attr('content', seoTitle);
    $('head meta[name="twitter:title"]').attr('content', seoTitle);
    if (seoDesc) {
      $('head meta[name="description"]').attr('content', seoDesc);
      $('head meta[property="og:description"]').attr('content', seoDesc);
      $('head meta[name="twitter:description"]').attr('content', seoDesc);
    }
    // Canonical + OG-URL auf die Artikel-URL
    $('head link[rel="canonical"]').attr('href', articleUrl);
    $('head link[rel="alternate"][hreflang="de"]').attr('href', articleUrl);
    $('head link[rel="alternate"][hreflang="x-default"]').attr('href', articleUrl);
    $('head meta[property="og:url"]').attr('content', articleUrl);
    const ogImg = cover ? toAbsolute(cover) : `${SITE_URL}/assets/img/og-image.png`;
    $('head meta[property="og:image"]').attr('content', ogImg);
    $('head meta[name="twitter:image"]').attr('content', ogImg);

    // JSON-LD: BreadcrumbList (3. Eintrag) aktualisieren
    {
      const el = $('script[data-breadcrumb-jsonld]').first();
      if (el.length) {
        try {
          const json = JSON.parse(el.contents().text());
          if (Array.isArray(json.itemListElement) && json.itemListElement[2]) {
            json.itemListElement[2].name = title;
            json.itemListElement[2].item = articleUrl;
          }
          el.text(JSON.stringify(json, null, 2));
        } catch { /* Template-JSON unverändert lassen */ }
      }
    }
    // JSON-LD: Article füllen
    {
      const el = $('script[data-article-jsonld]').first();
      if (el.length) {
        try {
          const json = JSON.parse(el.contents().text());
          json.headline = title;
          if (date) json.datePublished = date.iso;
          json.author = { '@type': 'Organization', name: author };
          json.image = ogImg;
          json.mainEntityOfPage = { '@type': 'WebPage', '@id': articleUrl };
          el.text(JSON.stringify(json, null, 2));
          STATS.fieldsInjected++;
        } catch { /* Template-JSON unverändert lassen */ }
      }
    }

    STATS.pages++;
    await writeDist(file, $.html());
  }

  console.log(`  → ${articles.length} Artikel · ${articles.length} Detailseite(n)`);
}

// -------------------------------------------------------------------------
// Eigene Seiten (custom-page) — generischer Block-Renderer
// -------------------------------------------------------------------------

/** Liefert das (noch unbenutzte) Block-Template aus der Vorlage und klont es. */
function cloneBlockTemplate($, type) {
  const tpl = $(`[data-block-template="${type}"]`).first();
  if (!tpl.length) return null;
  const clone = tpl.clone();
  clone.removeAttr('data-block-template');
  return clone;
}

/** Entfernt das Attribut hidden, wenn ein Wert gesetzt wurde (Element zeigen). */
function showIf(el, value) {
  if (hasValue(value)) { el.removeAttr('hidden'); return true; }
  return false;
}

/** Rendert einen einzelnen Dynamic-Zone-Block in ein fertiges DOM-Fragment. */
function renderCustomBlock($, block, idx) {
  const type = block.__component; // z. B. "blocks.rich-text"
  switch (type) {
    case 'blocks.rich-text': {
      const el = cloneBlockTemplate($, 'rich-text');
      if (!el) return null;
      if (hasValue(block.body)) el.html(String(block.body));
      return el;
    }
    case 'blocks.card-grid': {
      const el = cloneBlockTemplate($, 'card-grid');
      if (!el) return null;
      const head = el.find('[data-cardgrid-head]').first();
      if (showIf(head, block.group_title) || hasValue(block.intro)) head.removeAttr('hidden');
      if (hasValue(block.group_title)) el.find('[data-cardgrid-title]').text(String(block.group_title));
      else el.find('[data-cardgrid-title]').remove();
      const introEl = el.find('[data-cardgrid-intro]').first();
      if (showIf(introEl, block.intro)) introEl.text(String(block.intro)); else introEl.remove();
      const list = el.find('[data-cardgrid-list]').first();
      const cardTpl = list.find('[data-card-template]').first();
      const cards = Array.isArray(block.cards) ? block.cards : [];
      for (const c of cards) {
        if (!hasValue(c.title)) continue;
        const card = cardTpl.clone();
        card.removeAttr('data-card-template');
        card.find('[data-card-title]').text(String(c.title));
        const textEl = card.find('[data-card-text]').first();
        if (hasValue(c.text)) textEl.text(String(c.text)); else textEl.remove();
        const linkEl = card.find('[data-card-link]').first();
        if (hasValue(c.link_label) && hasValue(c.link_slug)) {
          linkEl.attr('href', slugToHref(String(c.link_slug).trim())).removeAttr('hidden');
          // Link-Text (mit Pfeil-Icon erhalten) setzen
          setText($, linkEl, c.link_label, { keepChildren: true });
        } else {
          linkEl.remove();
        }
        list.append(card);
      }
      cardTpl.remove();
      return el;
    }
    case 'blocks.table-block': {
      const el = cloneBlockTemplate($, 'table-block');
      if (!el) return null;
      const cap = el.find('[data-table-caption]').first();
      if (hasValue(block.caption)) cap.text(String(block.caption));
      const rows = Array.isArray(block.rows) ? block.rows : [];
      const cellsOf = (r) => [r.col_a, r.col_b, r.col_c].filter((v) => v !== undefined);
      // Spaltenanzahl = max. befüllte Spalte über alle Zeilen (mind. 1).
      let cols = 1;
      for (const r of rows) {
        if (hasValue(r.col_c)) cols = Math.max(cols, 3);
        else if (hasValue(r.col_b)) cols = Math.max(cols, 2);
      }
      const headEl = el.find('[data-table-head]').first();
      const headRow = el.find('[data-table-headrow]').first();
      const body = el.find('[data-table-body]').first();
      const rowTpl = body.find('[data-table-row-template]').first();
      if (rows.length === 0) {
        // Keine Daten → leeres Tabellengerüst nicht ausgeben.
        return null;
      }
      // Kopfzeile aus der ERSTEN Zeile.
      const headCells = cellsOf(rows[0]);
      headRow.empty();
      for (let i = 0; i < cols; i++) {
        headRow.append(`<th scope="col">${escapeHtml(hasValue(headCells[i]) ? String(headCells[i]) : '')}</th>`);
      }
      // Datenzeilen ab der zweiten Zeile.
      for (let ri = 1; ri < rows.length; ri++) {
        const cells = cellsOf(rows[ri]);
        const tr = $('<tr></tr>');
        for (let i = 0; i < cols; i++) {
          tr.append(`<td>${escapeHtml(hasValue(cells[i]) ? String(cells[i]) : '')}</td>`);
        }
        body.append(tr);
      }
      rowTpl.remove();
      if (!hasValue(block.caption)) cap.remove();
      // headEl bleibt; body enthält jetzt nur die echten Datenzeilen.
      void headEl;
      return el;
    }
    case 'blocks.accordion-group': {
      const el = cloneBlockTemplate($, 'accordion-group');
      if (!el) return null;
      const item = el.find('.accordion__item').first();
      const titleEl = item.find('[data-acc-title]').first();
      if (hasValue(block.group_title)) titleEl.text(String(block.group_title));
      // Eindeutige Panel-id für das Toggle-Verhalten (main.js nutzt aria-controls).
      const panelId = `ac-cp-${idx}`;
      const panel = item.find('.accordion__panel').first();
      panel.attr('id', panelId);
      item.find('.accordion__trigger').first().attr('aria-controls', panelId);
      const introEl = item.find('[data-acc-intro]').first();
      if (hasValue(block.intro)) introEl.text(String(block.intro)).removeAttr('hidden'); else introEl.remove();
      const list = item.find('[data-acc-list]').first();
      const liTpl = list.find('[data-acc-item-template]').first();
      const items = Array.isArray(block.items) ? block.items : [];
      for (const it of items) {
        if (!hasValue(it.text)) continue;
        const li = liTpl.clone();
        li.removeAttr('data-acc-item-template');
        // detail (optional) als nachgestellte Erläuterung anhängen
        if (hasValue(it.detail)) li.text(`${String(it.text)} — ${String(it.detail)}`);
        else li.text(String(it.text));
        list.append(li);
      }
      liTpl.remove();
      return el;
    }
    case 'blocks.feature-list': {
      const el = cloneBlockTemplate($, 'feature-list');
      if (!el) return null;
      const titleEl = el.find('[data-feature-title]').first();
      if (hasValue(block.group_title)) titleEl.text(String(block.group_title)).removeAttr('hidden');
      else titleEl.remove();
      const list = el.find('[data-feature-list]').first();
      const liTpl = list.find('[data-feature-item-template]').first();
      const items = Array.isArray(block.items) ? block.items : [];
      for (const it of items) {
        if (!hasValue(it.text)) continue;
        const li = liTpl.clone();
        li.removeAttr('data-feature-item-template');
        li.find('[data-feature-item-text]').text(String(it.text));
        const detailEl = li.find('[data-feature-item-detail]').first();
        if (hasValue(it.detail)) detailEl.text(` — ${String(it.detail)}`).removeAttr('hidden');
        else detailEl.remove();
        list.append(li);
      }
      liTpl.remove();
      return el;
    }
    case 'blocks.cta-band': {
      const el = cloneBlockTemplate($, 'cta-band');
      if (!el) return null;
      const ovl = el.find('[data-ctablock-overline]').first();
      if (hasValue(block.overline)) ovl.text(String(block.overline)).removeAttr('hidden'); else ovl.remove();
      if (hasValue(block.headline)) el.find('[data-ctablock-headline]').text(String(block.headline));
      const bodyEl = el.find('[data-ctablock-body]').first();
      if (hasValue(block.body)) bodyEl.text(String(block.body)).removeAttr('hidden'); else bodyEl.remove();
      const btnGroup = el.find('[data-ctablock-btngroup]').first();
      const btn = el.find('[data-ctablock-button]').first();
      const btnSlug = hasValue(block.button_slug) ? String(block.button_slug).trim() : 'kontakt';
      const btnText = hasValue(block.button_text) ? String(block.button_text) : 'Termin anfragen';
      btn.attr('href', slugToHref(btnSlug)).text(btnText);
      btnGroup.removeAttr('hidden');
      return el;
    }
    default:
      // Unbekannter Block-Typ → still überspringen (kein Layout-Bruch).
      return null;
  }
}

/** Minimaler HTML-Escaper für Tabellenzellen (verhindert Markup-Injektion). */
function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// -------------------------------------------------------------------------
// Zusätzliche, frei editierbare Block-Zone auf ALLEN Bestandsseiten
// -------------------------------------------------------------------------
// Jede kuratierte Seite (home, kanzlei, kontakt, karriere, links, service-*,
// job-postings, tr-landing, legal-*) besitzt jetzt — wie „Eigene Seite" — ein
// `blocks`-Dynamic-Zone-Feld. Der KI-Co-Autor (und der Admin) kann damit ganze
// neue Abschnitte an eine bestehende Seite anhängen, ohne das kuratierte Design
// anzutasten. Gerendert wird über exakt denselben Baustein-Renderer wie eigene
// Seiten (renderCustomBlock), sodass Optik & Bausteine identisch sind.

/** Deep-populate der `blocks`-Dynamic-Zone eines Single-Types (analog attachContentFigures). */
async function attachBlocks(singleType, data) {
  if (!data) return;
  const res = await fetchStrapi(`/${singleType}?locale=de&populate[blocks][populate]=*`);
  if (res.data && Array.isArray(res.data.blocks) && res.data.blocks.length) {
    data.blocks = res.data.blocks;
  }
}

// Block-Vorlagen (data-block-template) werden einmalig aus _custom-page.html
// gelesen und gecacht. Sie liefern die Kanzlei-CI-Markup-Gerüste für den
// Baustein-Renderer.
let _blockTemplatesHtml = null;
async function getBlockTemplatesHtml() {
  if (_blockTemplatesHtml !== null) return _blockTemplatesHtml;
  try {
    const raw = await readFile(join(WEBSITE, '_custom-page.html'), 'utf8');
    const $t = cheerio.load(raw, { decodeEntities: false });
    const parts = [];
    $t('[data-block-template]').each((_, el) => { parts.push($t.html(el)); });
    _blockTemplatesHtml = parts.join('\n');
  } catch {
    _blockTemplatesHtml = '';
  }
  return _blockTemplatesHtml;
}

/**
 * Rendert die zusätzlichen `blocks` einer Bestandsseite und hängt sie als
 * eigenen Abschnitt ans Ende des Hauptinhalts — direkt VOR das globale
 * Abschluss-CTA-Band (`main > section.cta-band`), sonst ans Ende von `main`.
 * Nutzt denselben Renderer (renderCustomBlock) wie eigene Seiten.
 * Leere/fehlende blocks → kein zusätzliches Markup.
 * @returns {Promise<number>} Anzahl tatsächlich gerenderter Blöcke.
 */
async function appendExtraBlocks($, blocks) {
  const list = Array.isArray(blocks) ? blocks : [];
  if (list.length === 0) return 0;
  const tplHtml = await getBlockTemplatesHtml();
  if (!tplHtml) return 0;
  // Block-Vorlagen temporär (hidden) einhängen, damit cloneBlockTemplate() sie
  // über den Selektor findet. Wird nach dem Rendern wieder entfernt.
  const tplHost = $(`<div data-extra-block-tpls hidden>${tplHtml}</div>`);
  $('body').append(tplHost);
  // Ausgabe-Abschnitt in Kanzlei-CI (gleiche Struktur wie eigene Seiten).
  const section = $('<section class="section" data-extra-blocks-section></section>');
  const inner = $('<div class="container container--content"></div>');
  const container = $('<div class="custom-page__blocks" data-extra-blocks></div>');
  inner.append(container);
  section.append(inner);
  let rendered = 0;
  list.forEach((block, i) => {
    const frag = renderCustomBlock($, block, `x${i}`);
    if (frag) { container.append(frag); rendered++; }
  });
  tplHost.remove();
  if (rendered === 0) return 0;
  // Mount robust wählen: vor dem letzten Abschluss-CTA-Band in <main>,
  // sonst ans Ende von <main>, notfalls an <body>.
  const main = $('#main').first().length ? $('#main').first() : $('main').first();
  const cta = main.length ? main.children('section.cta-band').last() : $();
  if (cta.length) cta.before(section);
  else if (main.length) main.append(section);
  else $('body').append(section);
  return rendered;
}

async function buildCustomPages(shared) {
  console.log('\n— Eigene Seiten (custom-page) —');
  const pages = Array.isArray(shared.customPages) ? shared.customPages : [];
  if (pages.length === 0) {
    // Strapi leer / Tabelle existiert noch nicht → nichts zu tun, keine Brüche.
    console.log('  → keine eigenen Seiten vorhanden (Fallback: nichts gebaut)');
    return;
  }

  let built = 0;
  for (const page of pages) {
    const slug = hasValue(page.slug) ? String(page.slug).trim() : '';
    if (!slug) continue;
    if (RESERVED_SLUGS_RUNTIME(slug)) {
      // Schutz auch im Build: niemals eine kuratierte Bestandsseite überschreiben.
      console.warn(`  ! custom-page "${slug}" trägt einen reservierten Slug → übersprungen.`);
      continue;
    }
    const file = `${slug}.html`;
    const $ = await loadCheerio('_custom-page.html');
    injectGlobals($, shared);

    const title = hasValue(page.title) ? String(page.title) : 'Seite';
    const pageUrl = `https://www.ra-karaoglan.de/${file}`;

    // --- Hero ---
    setText($, '[data-page-title]', title);
    setText($, '[data-page-breadcrumb-title]', title);
    // Rechtes Hero-Foto-Panel (separat vom optionalen Titelbild hero_image)
    injectHeroMedia($, '.page-hero__media img', page.hero_media_image, page.hero_media_image_alt);
    const overlineEl = $('[data-page-overline]').first();
    if (hasValue(page.hero_overline)) overlineEl.text(String(page.hero_overline)).removeAttr('hidden');
    else overlineEl.remove();
    const introEl = $('[data-page-intro]').first();
    if (hasValue(page.intro)) introEl.text(String(page.intro)).removeAttr('hidden');
    else introEl.remove();

    // --- Optionales Titelbild (hero_image) ---
    const coverUrl = mediaUrl(page.hero_image);
    const coverSection = $('[data-page-cover-section]').first();
    if (coverUrl) {
      const img = coverSection.find('[data-page-cover] img').first();
      img.attr('src', coverUrl);
      img.attr('alt', hasValue(page.hero_image_alt) ? String(page.hero_image_alt) : String(title));
      coverSection.removeAttr('hidden');
    } else {
      coverSection.remove();
    }

    // --- Blocks (Dynamic Zone, in Reihenfolge) ---
    const container = $('[data-page-blocks]').first();
    const blocks = Array.isArray(page.blocks) ? page.blocks : [];
    let rendered = 0;
    blocks.forEach((block, i) => {
      const frag = renderCustomBlock($, block, i);
      if (frag) { container.append(frag); rendered++; }
    });
    // Alle übrig gebliebenen, unbenutzten Block-Vorlagen entfernen.
    container.find('[data-block-template]').remove();
    if (rendered === 0) {
      // Keine Blocks → den (jetzt leeren) Inhalts-Abschnitt entfernen, damit
      // keine leere Sektion zwischen Hero und CTA-Band steht.
      container.closest('section.section').remove();
    }

    // --- <head>: Title / Description / OG / Twitter ---
    const seoTitle = (page.seo && hasValue(page.seo.title)) ? String(page.seo.title) : `${title} | Kanzlei Karaoglan`;
    const seoDesc = (page.seo && hasValue(page.seo.description)) ? String(page.seo.description)
      : (hasValue(page.intro) ? String(page.intro) : null);
    $('head > title').text(seoTitle);
    $('head meta[property="og:title"]').attr('content', seoTitle);
    $('head meta[name="twitter:title"]').attr('content', seoTitle);
    if (seoDesc) {
      $('head meta[name="description"]').attr('content', seoDesc);
      $('head meta[property="og:description"]').attr('content', seoDesc);
      $('head meta[name="twitter:description"]').attr('content', seoDesc);
    }
    // Canonical + Sprach-Alternates + OG-URL auf die Seiten-URL.
    $('head link[rel="canonical"]').attr('href', pageUrl);
    $('head link[rel="alternate"][hreflang="de"]').attr('href', pageUrl);
    $('head link[rel="alternate"][hreflang="x-default"]').attr('href', pageUrl);
    $('head meta[property="og:url"]').attr('content', pageUrl);
    if (coverUrl) {
      const ogCover = toAbsolute(coverUrl);
      $('head meta[property="og:image"]').attr('content', ogCover);
      $('head meta[name="twitter:image"]').attr('content', ogCover);
    }
    if (page.seo && page.seo.no_index === true) {
      $('head').append('\n  <meta name="robots" content="noindex,nofollow">');
    }

    // --- JSON-LD: BreadcrumbList (2. Eintrag) + WebPage ---
    {
      const el = $('script[data-breadcrumb-jsonld]').first();
      if (el.length) {
        try {
          const json = JSON.parse(el.contents().text());
          if (Array.isArray(json.itemListElement) && json.itemListElement[1]) {
            json.itemListElement[1].name = title;
            json.itemListElement[1].item = pageUrl;
          }
          el.text(JSON.stringify(json, null, 2));
        } catch { /* Template-JSON unverändert lassen */ }
      }
    }
    {
      const el = $('script[data-webpage-jsonld]').first();
      if (el.length) {
        try {
          const json = JSON.parse(el.contents().text());
          json.name = title;
          json.url = pageUrl;
          if (seoDesc) json.description = seoDesc;
          el.text(JSON.stringify(json, null, 2));
        } catch { /* Template-JSON unverändert lassen */ }
      }
    }

    STATS.pages++;
    await writeDist(file, $.html());
    built++;
  }
  console.log(`  → ${built} eigene Seite(n) gebaut`);
}

async function buildTrLanding(shared) {
  console.log('\n— TR Landing (tr/index.html) —');
  // TR-Landing wird vom Seed unter Default-Locale (de) gespeichert; falls
  // später eine echte tr-Locale gepflegt wird, hat sie Vorrang.
  const tr = (await fetchStrapi('/tr-landing-page?locale=tr&populate=*')).data;
  const fallback = tr || (await fetchStrapi('/tr-landing-page?locale=de&populate=*')).data;
  // Blocks tief nachladen — in der tatsächlich verwendeten Locale (tr, sonst de).
  if (fallback) {
    const blkLocale = tr ? 'tr' : 'de';
    const deep = (await fetchStrapi(`/tr-landing-page?locale=${blkLocale}&populate[blocks][populate]=*`)).data;
    if (deep && Array.isArray(deep.blocks) && deep.blocks.length) fallback.blocks = deep.blocks;
  }
  const $ = await loadCheerio('tr/index.html');
  // TR-Seite hat eigene Navigation (türkisch) — Globals nicht überschreiben,
  // außer Marke/Footer-Intro wären lokalisiert. Wir lassen die TR-Nav statisch.
  if (fallback) {
    injectSeo($, fallback.seo);
    setText($, '.hero .overline', fallback.hero_overline);
    setText($, '.hero__headline', fallback.hero_headline);
    setText($, '.hero__lead', fallback.hero_lead);
    injectHeroMedia($, '.hero__media-frame img', fallback.hero_image, fallback.hero_image_alt);
    setText($, '.cta-band .overline', fallback.cta_overline);
    setText($, '.cta-band h2', fallback.cta_headline);
    setText($, '.cta-band p', fallback.cta_body);
    await appendExtraBlocks($, fallback.blocks);
  }
  STATS.pages++;
  await writeDist('tr/index.html', $.html());
}

async function buildLegal(shared) {
  console.log('\n— Legal (impressum, datenschutz) —');
  // Impressum
  {
    const { data } = await fetchStrapi('/legal-impressum?locale=de&populate=*');
    await attachBlocks('legal-impressum', data);
    const $ = await loadCheerio('impressum.html');
    injectGlobals($, shared);
    if (data) {
      injectSeo($, data.seo);
      setText($, '.page-hero__title', data.headline);
      // Wird der Freitext-Block `content_block` gepflegt, ersetzt er den
      // gesamten Fließtext des Impressums (alle Abschnitte) innerhalb von
      // `.prose` — analog zum `body`-Feld der Datenschutzerklärung. So lässt
      // sich das komplette Impressum aus EINEM Strapi-Richtext-Feld pflegen
      // (Quelle der Wahrheit = CMS). Das „Hinweis für den Kunden"-Banner
      // (.notice) bleibt erhalten. Andernfalls greift die granulare
      // Feld-für-Feld-Injektion über die data-cms-Anker.
      const liveBlock = liveVal(data.content_block);
      const prose = $('.prose').first();
      if (prose.length && liveBlock) {
        // ALLE Knoten entfernen (auch Kommentare und Textknoten), nur das
        // Hinweis-Banner bleibt. `children()` liefert nur Elemente — HTML-
        // Kommentare der statischen Seite wären sonst stehengeblieben und
        // vor den eingesetzten Text gerutscht.
        prose.contents().filter((_, n) => !(n.type === 'tag' && $(n).hasClass('notice'))).remove();
        prose.append(String(liveBlock));
        track(true);
      } else {
        // Diensteanbieter-Adressblock (§5 DDG) aus den Einzelfeldern aufbauen,
        // sobald die Pflichtangaben gepflegt sind.
        const addrEl = $('[data-cms-block="provider_address"]').first();
        if (addrEl.length) {
          const lines = [
            liveVal(data.provider_name),
            liveVal(data.represented_by),
            liveVal(data.street),
            [liveVal(data.postal_code), liveVal(data.city)].filter(Boolean).join(' ') || null,
            liveVal(data.country),
          ].filter(Boolean);
          if (lines.length) { addrEl.html(lines.join('<br>\n')); track(true); }
        }
        // Berufshaftpflichtversicherung (Name + Anschrift) aus zwei Feldern.
        const insEl = $('[data-cms-block="insurer"]').first();
        if (insEl.length) {
          const ins = [liveVal(data.insurance_name), liveVal(data.insurance_address)]
            .filter(Boolean).join('<br>\n');
          if (ins) {
            insEl.html(ins);
            if (insEl.hasClass('placeholder-note')) insEl.removeClass('placeholder-note');
            if (!insEl.attr('class')) insEl.removeAttr('class');
            track(true);
          }
        }
        // E-Mail-Link: Text und mailto-Ziel synchron halten.
        const mail = liveVal(data.email);
        if (mail) { $('a[data-cms="email"]').attr('href', `mailto:${mail}`); }
        // Alle übrigen Felder über data-cms / data-cms-html.
        injectByDataCms($, data);
      }
      await appendExtraBlocks($, data.blocks);
    }
    renderHandoffNotice($, data);
    STATS.pages++;
    await writeDist('impressum.html', $.html());
  }
  // Datenschutz
  {
    const { data } = await fetchStrapi('/legal-datenschutz?locale=de&populate=*');
    await attachBlocks('legal-datenschutz', data);
    const $ = await loadCheerio('datenschutz.html');
    injectGlobals($, shared);
    if (data) {
      injectSeo($, data.seo);
      setText($, '.page-hero__title', data.headline);
      // Wird das große Freitext-Feld `body` gepflegt, ersetzt es den gesamten
      // Fließtext der Datenschutzerklärung (Abschnitte 1–16) innerhalb von
      // `.prose`; das „Hinweis für den Kunden"-Banner bleibt erhalten.
      // Andernfalls bleibt der statische Originaltext stehen.
      const liveBody = liveVal(data.body);
      const prose = $('.prose').first();
      if (prose.length && liveBody) {
        // ALLE Knoten entfernen (auch Kommentare und Textknoten), nur das
        // Hinweis-Banner bleibt. `children()` liefert nur Elemente — HTML-
        // Kommentare der statischen Seite wären sonst stehengeblieben und
        // vor den eingesetzten Text gerutscht.
        prose.contents().filter((_, n) => !(n.type === 'tag' && $(n).hasClass('notice'))).remove();
        prose.append(String(liveBody));
        track(true);
      } else track(false);
      // Einzelne Block-Felder (z. B. Hosting) über data-cms-html, sofern `body`
      // nicht den ganzen Text überschrieben hat.
      if (!liveBody) injectByDataCms($, data);
      await appendExtraBlocks($, data.blocks);
    }
    renderHandoffNotice($, data);
    STATS.pages++;
    await writeDist('datenschutz.html', $.html());
  }
}

// -------------------------------------------------------------------------
// Pass-Through (404, robots, sitemap, assets)
// -------------------------------------------------------------------------

async function buildPassThrough() {
  console.log('\n— Pass-Through (404, robots, sitemap, assets) —');
  // 'en/index.html' ist eine handgepflegte Einzelseite ohne CMS-Anbindung
  // (wie tr/, das aber über buildTrLanding() läuft) — sie muss hier durchgereicht
  // werden, sonst fehlt sie in dist/ und post-deploy.sh löscht sie live weg.
  for (const f of ['404.html', 'en/index.html']) {
    await writeDist(f, await readFile(join(WEBSITE, f), 'utf8'));
  }
  for (const f of ['robots.txt', 'sitemap.xml']) {
    await writeDist(f, await readFile(join(WEBSITE, f), 'utf8'));
  }
  await cp(join(WEBSITE, 'assets'), join(DIST, 'assets'), { recursive: true });
  console.log('  ✓ dist/assets/ (rekursive Kopie)');
}

// -------------------------------------------------------------------------
// Media-Kopie (Strapi /uploads → dist/uploads)
// -------------------------------------------------------------------------

/**
 * Lädt alle in MEDIA_FILES vorgemerkten Strapi-Uploads (z. B. KI-Autor-Bilder)
 * über STRAPI_URL herunter und legt sie unter dist/<pfad> ab, damit sie von der
 * eigenen Domain ausgeliefert werden. /uploads ist in Strapi öffentlich (kein
 * Token nötig). Schlägt ein einzelner Download fehl, bleibt der Build gültig —
 * die restlichen Seiten werden trotzdem geschrieben.
 */
async function copyMedia() {
  const files = [...MEDIA_FILES];
  if (files.length === 0) return;
  console.log(`\n— Media (${files.length} Datei(en) → dist/uploads) —`);
  let ok = 0, fail = 0;
  for (const rel of files) {
    try {
      const src = new URL(rel, STRAPI_URL).href;
      const res = await fetch(src);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      const dest = join(DIST, rel.replace(/^\/+/, ''));
      await mkdir(dirname(dest), { recursive: true });
      await writeFile(dest, buf);
      ok++;
    } catch (err) {
      fail++;
      console.warn(`  ⚠ ${rel}: ${err.message}`);
    }
  }
  console.log(`  ✓ ${ok} kopiert${fail ? ` · ${fail} fehlgeschlagen` : ''}`);
}

// -------------------------------------------------------------------------
// MAIN
// -------------------------------------------------------------------------

async function main() {
  console.log(`Build → ${DIST}`);
  console.log(`Strapi → ${STRAPI_URL} (Token: ${TOKEN ? 'gesetzt' : '–'})`);
  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  const shared = await loadShared();
  SHARED = shared; // für den generischen related-cta-Post-Pass in writeDist()
  console.log(`Shared: ${shared.navItems.length} nav-items, ${shared.serviceAreas.length} areas, ` +
    `${shared.serviceDetails.length} details, ${shared.jobs.length} jobs, ${shared.externalLinks.length} links, ` +
    `${shared.news.length} news, ${shared.customPages.length} eigene Seiten, ${shared.relatedCtas.length} Verweise, ` +
    `global=${shared.global ? 'ja' : 'nein'}`);

  await buildPassThrough();
  await buildHome(shared);
  await buildKanzlei(shared);
  await buildKontakt(shared);
  await buildKarriere(shared);
  await buildLinks(shared);
  await buildServiceAreas(shared);
  await buildServiceDetails(shared);
  await buildJobs(shared);
  await buildNews(shared);
  await buildCustomPages(shared);
  await buildTrLanding(shared);
  await buildLegal(shared);

  // Alle referenzierten Strapi-Uploads in dist/ mitkopieren (nach allen buildX,
  // damit MEDIA_FILES vollständig gefüllt ist).
  await copyMedia();

  console.log(`\nBuild fertig: ${STATS.pages} Seiten · ` +
    `${STATS.fieldsInjected} Felder aus Strapi gerendert · ${STATS.fieldsFallback} Felder via Fallback (statisch).`);
  console.log('Diff prüfen:  npm run diff');
}

main().catch((err) => {
  console.error('Build fehlgeschlagen:', err);
  process.exit(1);
});
