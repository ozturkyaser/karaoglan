#!/usr/bin/env node
/**
 * Seed-Skript — extrahiert Inhalte aus website/*.html mit Cheerio und
 * schreibt sie über die Strapi-REST-API in die CMS-Datenbank.
 *
 * Stand 2026-05-27 (Lauf 2): vollständig befüllt jetzt alle Schemas
 *   - Service-Areas (Title, Subtitle, Section-Headline, Card-Text, CTA-Band, SEO)
 *   - Service-Details (Hero, Intro, Akkordeon-Gruppen, Closing, Related, CTA, SEO)
 *   - Job-Postings (Hero, Description, Tasks/Profile/Reasons, Application, CTA, SEO)
 *   - External-Links (Title, URL, Description, Link-Label, Kategorie, Order)
 *   - Nav-Items (Header, Mega-Menü, Footer-Spalten, Mobile)
 *   - Home/Kanzlei/Kontakt/Karriere/Links/TR-Landing — alle Sektionen
 *   - Global-Settings (Marke, Adresse, Tagline, Footer-Intro, Geo, Bürozeiten)
 *   - Legal-Impressum, Legal-Datenschutz (mit „BITTE PFLEGEN"-Markierungen
 *     für Hard-Block-Felder gemäß Plan §4.3)
 *   - SEO-Komponente pro Seite (Title, Description, OG-Image-Bezug)
 *   - Upload des OG-Bilds und Favicons in die Media-Library
 *
 * Voraussetzungen:
 *   - Strapi läuft auf STRAPI_URL (Default: http://127.0.0.1:1337)
 *   - STRAPI_SEED_TOKEN gesetzt (Full-Access-API-Token)
 *   - Locales 'de' und 'tr' sind in Strapi i18n aktiviert
 *
 * Aufruf:
 *   cd cms
 *   STRAPI_URL=http://127.0.0.1:1337 STRAPI_SEED_TOKEN=xxx node scripts/seed.mjs
 *
 * Hinweise:
 *   - HART-GESPERRTE Felder (Telefon, Adresse, Impressum-Pflichtangaben,
 *     Datenschutz-Body, Bürozeiten, Anfahrt) werden mit der real im HTML
 *     vorhandenen Platzhalter-Information gefüllt — also dem, was heute
 *     ohnehin live ist. Der Kunde überschreibt nur, wo er konkrete Werte
 *     hat. Das ist transparenter als leere Felder.
 *   - Idempotent: External-Links per URL-Upsert, Collection-Types per
 *     Slug-Upsert, Single-Types per PUT.
 */

import { readFile } from 'node:fs/promises';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const WEBSITE = join(__dirname, '..', '..', 'website');

const STRAPI_URL = process.env.STRAPI_URL || 'http://127.0.0.1:1337';
const TOKEN = process.env.STRAPI_SEED_TOKEN;

if (!TOKEN) {
  console.error('Fehler: STRAPI_SEED_TOKEN nicht gesetzt.');
  console.error('Lege in Strapi-Admin einen Token mit Full Access an und exportiere ihn als STRAPI_SEED_TOKEN.');
  process.exit(1);
}

// -------------------------------------------------------------------------
// HTTP-Helfer
// -------------------------------------------------------------------------

async function apiRequest(method, path, body, locale, extraParams) {
  const url = new URL(`/api${path}`, STRAPI_URL);
  if (locale) url.searchParams.set('locale', locale);
  if (extraParams) {
    for (const [k, v] of Object.entries(extraParams)) url.searchParams.set(k, v);
  }

  const res = await fetch(url, {
    method,
    headers: {
      'Authorization': `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${method} ${path} → ${res.status}: ${text}`);
  }
  return res.json();
}

async function publishDoc(uid, documentId, locale) {
  // Strapi v5: explizit publizieren via POST /content-manager/.../actions/publish
  // ist nur über Admin-API möglich. Über die public REST-API geht es, indem
  // wir denselben PUT mit status=published wiederholen — Strapi v5 erkennt das.
  // Hier nutzen wir den Trick: nochmal PUT mit minimalem Payload + status=published.
  try {
    await apiRequest('PUT', `/${uid}/${documentId}`, { data: {} }, locale, { status: 'published' });
  } catch (e) {
    // ignore — manche Single-Types brauchen das nicht
  }
}

async function putSingle(uid, data, locale = 'de') {
  // status=published direkt beim Schreiben — Strapi v5 publiziert dann automatisch
  console.log(`  → PUT /api/${uid} (${locale}, published)`);
  return apiRequest('PUT', `/${uid}`, { data }, locale, { status: 'published' });
}

async function findBySlug(uid, slug, locale = 'de') {
  // Wir suchen sowohl Draft als auch Published
  const url = new URL(`/api/${uid}`, STRAPI_URL);
  url.searchParams.set('filters[slug][$eq]', slug);
  url.searchParams.set('locale', locale);
  url.searchParams.set('status', 'draft'); // zeigt sowohl draft als auch published
  const res = await fetch(url, {
    headers: { 'Authorization': `Bearer ${TOKEN}` },
  });
  if (!res.ok) return null;
  const { data } = await res.json();
  return Array.isArray(data) && data.length ? data[0] : null;
}

async function upsertBySlug(uid, slug, payload, locale = 'de') {
  const existing = await findBySlug(uid, slug, locale);
  if (existing) {
    console.log(`  → PUT /api/${uid}/${existing.documentId} (${locale}, published)`);
    return apiRequest('PUT', `/${uid}/${existing.documentId}`, { data: payload }, locale, { status: 'published' });
  }
  console.log(`  → POST /api/${uid} (${locale}, published)`);
  const res = await apiRequest('POST', `/${uid}`, { data: { ...payload, slug } }, locale, { status: 'published' });
  return res;
}

// -------------------------------------------------------------------------
// Media-Upload (Multipart) — direkt gegen Strapi /api/upload
// -------------------------------------------------------------------------

async function uploadFile(absPath, displayName) {
  const fileBuffer = await readFile(absPath);
  const name = basename(absPath);
  const ext = name.split('.').pop().toLowerCase();
  const mime = ext === 'svg' ? 'image/svg+xml' : ext === 'png' ? 'image/png' : 'application/octet-stream';

  // Schon vorhanden?
  const listRes = await fetch(new URL(`/api/upload/files?filters[name][$eq]=${encodeURIComponent(name)}`, STRAPI_URL), {
    headers: { 'Authorization': `Bearer ${TOKEN}` },
  });
  if (listRes.ok) {
    const arr = await listRes.json();
    if (Array.isArray(arr) && arr.length) {
      console.log(`  → Media bereits vorhanden: ${name} (id=${arr[0].id})`);
      return arr[0];
    }
  }

  const form = new FormData();
  const blob = new Blob([fileBuffer], { type: mime });
  form.append('files', blob, name);
  form.append('fileInfo', JSON.stringify({ name: displayName || name, alternativeText: displayName || name }));

  const res = await fetch(new URL('/api/upload', STRAPI_URL), {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${TOKEN}` },
    body: form,
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Upload ${name} → ${res.status}: ${txt}`);
  }
  const arr = await res.json();
  const f = Array.isArray(arr) ? arr[0] : arr;
  console.log(`  → Upload: ${name} (id=${f.id})`);
  return f;
}

// -------------------------------------------------------------------------
// Cheerio-Helfer
// -------------------------------------------------------------------------

async function loadHtml(file) {
  const html = await readFile(join(WEBSITE, file), 'utf8');
  return cheerio.load(html);
}

function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function pageMeta($) {
  return {
    title: clean($('head > title').text()),
    description: clean($('head meta[name="description"]').attr('content') || ''),
    canonical: clean($('head link[rel="canonical"]').attr('href') || ''),
  };
}

/**
 * Alt-Text des rechten Hero-Foto-Panels aus dem statischen HTML.
 * Deckt page-hero__media (Unterseiten), home-hero__media (Startseite) und
 * hero__media-frame (TR-Seite) ab. Das Bild selbst kann der Seed nicht hochladen
 * — es bleibt über den statischen Fallback sichtbar; nur der Alt-Text wird
 * vorbelegt (identisch zum Statik-Wert → keine visuelle Änderung beim Build).
 */
function heroMediaAlt($) {
  for (const s of ['.page-hero__media img', '.home-hero__media img', '.hero__media-frame img']) {
    const alt = clean($(s).first().attr('alt'));
    if (alt) return alt;
  }
  return undefined;
}

/**
 * Extrahiert die content-figure-Bildblöcke einer Seite (Reihenfolge = DOM-
 * Reihenfolge). image_alt, layout und — falls im HTML vorhanden — die vorhandene
 * Bildunterschrift (figcaption) werden vorbelegt; das Bild selbst bleibt statisch
 * (kein Upload im Seed). Eine caption wird nur übernommen, wenn statisch bereits
 * eine existiert (dann setzt der Build denselben Text = No-op, macht ihn aber
 * editierbar); ist keine da, bleibt caption leer, damit der Build keine hinzufügt.
 * heading und body bleiben leer und können bei Bedarf im Admin gepflegt werden.
 */
function contentFiguresFrom($) {
  const out = [];
  $('.content-figure').each((_, node) => {
    const $fig = $(node);
    const alt = clean($fig.find('img').first().attr('alt'));
    const caption = clean($fig.find('figcaption.content-figure__caption').first().text());
    const split = $fig.closest('.split');
    out.push({
      image_alt: alt || undefined,
      caption: caption || undefined,
      layout: split.hasClass('split--reverse') ? 'image-left' : 'image-right',
    });
  });
  return out;
}

function seoFor(meta, ogImageId) {
  // KEINE Trunkierung: die SEO-Felder müssen die statischen <title>/<meta>
  // exakt spiegeln, sonst weicht der gerenderte Build vom Original ab.
  const seo = {
    title: meta.title || undefined,
    description: meta.description || undefined,
    canonical: meta.canonical || undefined,
    no_index: false,
  };
  if (ogImageId) seo.og_image = ogImageId;
  return seo;
}

/**
 * Liest das untere CTA-Band (.cta-band) exakt aus dem statischen HTML.
 * So spiegelt das CMS den realen Seitentext, statt generische Platzhalter
 * zu setzen (Vorgabe: Inhalte genauestens überführen).
 */
function ctaBandFrom($) {
  const band = $('.cta-band').first();
  if (!band.length) return {};
  return {
    cta_overline: clean(band.find('.overline').first().text()) || undefined,
    cta_headline: clean(band.find('h2').first().text()) || undefined,
    cta_body: clean(band.find('p').first().text()) || undefined,
  };
}

// -------------------------------------------------------------------------
// SEED — Media (OG-Bild, Favicon, Architektur-SVG)
// -------------------------------------------------------------------------

let MEDIA = {};

async function seedMedia() {
  console.log('\n— Media Library —');
  MEDIA.og = await uploadFile(join(WEBSITE, 'assets', 'img', 'og-image.png'),
    'Social-Sharing-Bild (Wortmarke Karaoglan, 1200x630)');
  MEDIA.favicon = await uploadFile(join(WEBSITE, 'assets', 'img', 'favicon.svg'),
    'Favicon der Kanzlei-Website');
  MEDIA.architektur = await uploadFile(join(WEBSITE, 'assets', 'img', 'placeholder-architektur.svg'),
    'Architektur-Linienmotiv (Hero-Platzhalter)');
}

// -------------------------------------------------------------------------
// SEED — Service Areas
// -------------------------------------------------------------------------

const SERVICE_AREAS = [
  {
    slug: 'recht', file: 'recht.html', area_color: 'recht', order: 1,
    card_title: 'Recht',
    section_overline: 'Recht',
    section_headline: 'Vier Rechtsgebiete, ein Ansprechpartner',
    cta_overline: 'Kontakt',
    cta_headline: 'Sie haben ein rechtliches Anliegen?',
    cta_body: 'Schildern Sie uns Ihren Sachverhalt – wir prüfen Ihre Optionen und beraten Sie persönlich.',
  },
  {
    slug: 'steuern', file: 'steuern.html', area_color: 'steuern', order: 2,
    card_title: 'Steuern',
    section_overline: 'Steuern',
    section_headline: 'Steuerrecht und Steuerverfahren in einer Hand',
    cta_overline: 'Kontakt',
    cta_headline: 'Steuerliche Frage oder Verfahren angekündigt?',
    cta_body: 'Sprechen Sie uns frühzeitig an – im Steuerrecht zählen Fristen und die saubere Aktenlage.',
  },
  {
    slug: 'steuerberatung', file: 'steuerberatung.html', area_color: 'steuerberatung', order: 3,
    card_title: 'Steuerberatung',
    section_overline: 'Steuerberatung',
    section_headline: 'Laufende steuerliche Betreuung für Unternehmer und Privatpersonen',
    cta_overline: 'Kontakt',
    cta_headline: 'Unterstützung bei Buchhaltung oder Jahresabschluss?',
    cta_body: 'Wir übernehmen die laufende steuerliche Betreuung – persönlich und zuverlässig.',
  },
  {
    slug: 'tuerkisches-recht', file: 'tuerkisches-recht.html', area_color: 'tuerkisch', order: 4,
    card_title: 'Türkisches Recht',
    section_overline: 'Spezialgebiet',
    section_headline: 'Deutsch-türkischer Rechts- und Wirtschaftsverkehr',
    feature_text: 'Deutsch-türkischer Wirtschafts- und Rechtsverkehr – das Spezialgebiet der Kanzlei.',
    cta_overline: 'Kontakt',
    cta_headline: 'Türkei-Bezug in Ihrem Vorgang?',
    cta_body: 'Wir koordinieren mit türkischen Anwälten und Behörden – auf Deutsch und auf Türkisch.',
  },
];

async function seedServiceAreas() {
  console.log('\n— Service Areas —');
  for (const area of SERVICE_AREAS) {
    const $ = await loadHtml(area.file);
    const meta = pageMeta($);
    const title = clean($('.page-hero__title').first().text());
    const subtitle = clean($('.page-hero__sub').first().text());
    const intro = $('.detail-intro').first().html() || $('section.section').first().find('.container').first().html();

    const payload = {
      title,
      subtitle,
      hero_media_image_alt: heroMediaAlt($),
      content_figures: contentFiguresFrom($),
      section_overline: area.section_overline,
      section_headline: area.section_headline,
      intro: intro ? `<div>${intro}</div>` : null,
      card_title: area.card_title,
      card_text: subtitle,
      feature_text: area.feature_text || null,
      // CTA-Band exakt aus dem statischen HTML (Fallback: kuratierte Defaults)
      ...(() => {
        const c = ctaBandFrom($);
        return {
          cta_overline: c.cta_overline || area.cta_overline,
          cta_headline: c.cta_headline || area.cta_headline,
          cta_body: c.cta_body || area.cta_body,
        };
      })(),
      order: area.order,
      area_color: area.area_color,
      seo: seoFor(meta, MEDIA.og?.id),
    };

    await upsertBySlug('service-areas', area.slug, payload, 'de');
  }
}

// -------------------------------------------------------------------------
// SEED — Service Details (12 Detailseiten)
// -------------------------------------------------------------------------

const SERVICE_DETAILS = [
  { slug: 'arbeitsrecht', file: 'recht-arbeitsrecht.html', area: 'recht', order: 2, related: ['handels-gesellschaftsrecht', 'zivilrecht'] },
  { slug: 'handels-gesellschaftsrecht', file: 'recht-handels-gesellschaftsrecht.html', area: 'recht', order: 1, related: ['arbeitsrecht', 'zivilrecht'] },
  { slug: 'zivilrecht', file: 'recht-zivilrecht.html', area: 'recht', order: 3, related: ['arbeitsrecht', 'strafrecht'] },
  { slug: 'strafrecht', file: 'recht-strafrecht.html', area: 'recht', order: 4, related: ['steuerstrafrecht', 'zivilrecht'] },
  { slug: 'allgemeines-steuerrecht', file: 'steuern-allgemeines-steuerrecht.html', area: 'steuern', order: 1, related: ['verfahren-streit', 'erbschaft-schenkung'] },
  { slug: 'verfahren-streit', file: 'steuern-verfahren-streit.html', area: 'steuern', order: 2, related: ['allgemeines-steuerrecht', 'steuerstrafrecht'] },
  { slug: 'erbschaft-schenkung', file: 'steuern-erbschaft-schenkung.html', area: 'steuern', order: 3, related: ['allgemeines-steuerrecht'] },
  { slug: 'steuerstrafrecht', file: 'steuern-steuerstrafrecht.html', area: 'steuern', order: 4, related: ['verfahren-streit', 'strafrecht'] },
  { slug: 'lohnbuchfuehrung', file: 'steuerberatung-lohnbuchfuehrung.html', area: 'steuerberatung', order: 1, related: ['finanzbuchfuehrung', 'jahresabschluss'] },
  { slug: 'finanzbuchfuehrung', file: 'steuerberatung-finanzbuchfuehrung.html', area: 'steuerberatung', order: 2, related: ['lohnbuchfuehrung', 'jahresabschluss'] },
  { slug: 'jahresabschluss', file: 'steuerberatung-jahresabschluss.html', area: 'steuerberatung', order: 3, related: ['finanzbuchfuehrung', 'steuererklaerung'] },
  { slug: 'steuererklaerung', file: 'steuerberatung-steuererklaerung.html', area: 'steuerberatung', order: 4, related: ['jahresabschluss', 'allgemeines-steuerrecht'] },
];

async function seedServiceDetails() {
  console.log('\n— Service Details —');

  const areasRes = await apiRequest('GET', '/service-areas?locale=de', null);
  const areaMap = {};
  for (const a of areasRes.data || []) {
    areaMap[a.slug] = a.documentId;
  }

  for (const det of SERVICE_DETAILS) {
    const $ = await loadHtml(det.file);
    const meta = pageMeta($);
    const title = clean($('.page-hero__title').first().text());
    const hero_overline = clean($('.page-hero .overline').first().text()) || null;
    const intro = $('.detail-intro').first();
    const hero_lead = clean(intro.find('.lead').first().text()) || null;
    const intro_body_p = intro.find('p').not('.lead').map((_, p) => `<p>${clean($(p).text())}</p>`).get().join('\n');

    // Akkordeons → accordion_groups
    const accordion_groups = [];
    $('.accordion .accordion__item').each((_, item) => {
      const group_title = clean($(item).find('.accordion__trigger').first().text());
      const items = $(item).find('.check-list li').map((_, li) => ({ text: clean($(li).text()) })).get();
      if (group_title) accordion_groups.push({ group_title, items });
    });
    if (accordion_groups.length === 0) {
      $('.list-group').each((_, group) => {
        const group_title = clean($(group).find('.list-group__title').first().text());
        const items = $(group).find('.check-list li').map((_, li) => ({ text: clean($(li).text()) })).get();
        if (group_title && items.length) accordion_groups.push({ group_title, items });
      });
    }

    // Closing-Block: zweite/dritte .section mit „Wichtig | Was bringt | Hinweis | Praxis"
    const closingSection = $('section.section').filter((_, s) => {
      const $s = $(s);
      return $s.find('.overline').text().match(/Wichtig|Was bringt|Hinweis|Praxis/i);
    }).first();
    const closing_overline = closingSection.length ? clean(closingSection.find('.overline').first().text()) : null;
    const closing_headline = closingSection.length ? clean(closingSection.find('h2').first().text()) : null;
    const closing_body = closingSection.length ? closingSection.find('.container').first().html() : null;

    const payload = {
      title,
      hero_overline,
      hero_headline: title,
      hero_lead,
      hero_media_image_alt: heroMediaAlt($),
      content_figures: contentFiguresFrom($),
      intro_body: intro_body_p || null,
      card_title: title,
      card_text: hero_lead,
      accordion_groups,
      closing_overline,
      closing_headline,
      closing_body: closing_body ? `<div>${closing_body}</div>` : null,
      related_overline: 'Verwandte Themen',
      related_headline: 'Verwandte Leistungen',
      related_slugs: det.related,
      // CTA-Band exakt aus dem statischen HTML
      ...(() => {
        const c = ctaBandFrom($);
        return {
          cta_overline: c.cta_overline || 'Kontakt',
          cta_headline: c.cta_headline || `Frage zum Thema „${title}"?`,
          cta_body: c.cta_body || 'Schildern Sie uns Ihren Sachverhalt – wir prüfen Ihre Optionen.',
        };
      })(),
      order: det.order,
      service_area: areaMap[det.area] || null,
      seo: seoFor(meta, MEDIA.og?.id),
    };

    await upsertBySlug('service-details', det.slug, payload, 'de');
  }
}

// -------------------------------------------------------------------------
// SEED — Job-Postings (4 Stellen)
// -------------------------------------------------------------------------

const JOB_POSTINGS = [
  { slug: 'bueromanagement', file: 'karriere-bueromanagement.html', employment_type: 'FULL_TIME', order: 1 },
  { slug: 'rechtsanwaltsfachangestellte', file: 'karriere-rechtsanwaltsfachangestellte.html', employment_type: 'FULL_TIME', order: 2 },
  { slug: 'steuerfachangestellte', file: 'karriere-steuerfachangestellte.html', employment_type: 'FULL_TIME', order: 3 },
  { slug: 'werkstudent', file: 'karriere-werkstudent.html', employment_type: 'PART_TIME', order: 4 },
];

async function seedJobs() {
  console.log('\n— Job Postings —');
  const today = new Date().toISOString().slice(0, 10);
  const validThrough = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  for (const job of JOB_POSTINGS) {
    const $ = await loadHtml(job.file);
    const meta = pageMeta($);
    const title = clean($('.page-hero__title').first().text());
    const hero_overline = clean($('.page-hero .overline').first().text()) || null;
    const description_p = $('section.section').first().find('p').map((_, p) => `<p>${clean($(p).text())}</p>`).get().join('\n');
    const lead = clean($('section.section').first().find('.lead').first().text()) || null;

    const groups = {};
    $('.list-group').each((_, g) => {
      const gt = clean($(g).find('.list-group__title').first().text());
      const items = $(g).find('.check-list li').map((_, li) => ({ text: clean($(li).text()) })).get();
      if (gt) groups[gt] = items;
    });

    const payload = {
      title,
      hero_overline,
      hero_headline: title,
      hero_lead: lead,
      hero_media_image_alt: heroMediaAlt($),
      content_figures: contentFiguresFrom($),
      card_headline: title,
      card_text: lead,
      description: description_p || null,
      tasks_headline: 'Ihre Aufgaben',
      tasks: groups['Ihre Aufgaben'] || [],
      profile_headline: 'Ihr Profil',
      profile: groups['Ihr Profil'] || [],
      reasons_headline: 'Warum bei uns',
      reasons: groups['Warum bei uns'] || [],
      application_headline: 'So bewerben Sie sich',
      application_body: '<p>Bewerbung per E-Mail an <a href="mailto:bewerbung@ra-karaoglan.de">bewerbung@ra-karaoglan.de</a> – wir freuen uns auf Lebenslauf, kurzes Anschreiben und ggf. Zeugnisse.</p>',
      // CTA-Band exakt aus dem statischen HTML
      ...(() => {
        const c = ctaBandFrom($);
        return {
          cta_overline: c.cta_overline || 'Kontakt',
          cta_headline: c.cta_headline || 'Interesse an dieser Stelle?',
          cta_body: c.cta_body || 'Schreiben Sie uns kurz – ein formloser Erstkontakt reicht.',
        };
      })(),
      date_posted: today,
      valid_through: validThrough,
      employment_type: job.employment_type,
      order: job.order,
      seo: seoFor(meta, MEDIA.og?.id),
    };

    await upsertBySlug('job-postings', job.slug, payload, 'de');
  }
}

// -------------------------------------------------------------------------
// SEED — Aktuelles (News-Beiträge, 2 Beispiel-Artikel)
// -------------------------------------------------------------------------

const NEWS_ARTICLES = [
  {
    slug: 'willkommen',
    title: 'Unser neuer Bereich „Aktuelles“ ist online',
    hero_overline: 'Aktuelles',
    category: 'kanzlei',
    published_date: '2026-06-01',
    author: 'Kanzlei Karaoglan',
    excerpt: 'Ab sofort finden Sie hier regelmäßig Neuigkeiten und praxisnahe Hinweise aus Recht, Steuern und Steuerberatung – kompakt aufbereitet von der Kanzlei Karaoglan.',
    body: '<p>Wir freuen uns, Ihnen unseren neuen Bereich <strong>Aktuelles</strong> vorzustellen. Hier informieren wir Sie künftig über Neuerungen in Recht und Steuern, über Fristen und Entwicklungen, die für Mandantinnen und Mandanten praktisch relevant sind, sowie über Neuigkeiten aus unserer Kanzlei.</p>'
      + '<p>Unser Anspruch: verständlich, sachlich und auf den Punkt. Die Beiträge ersetzen keine individuelle Beratung – sie sollen Ihnen aber eine erste Orientierung geben und zeigen, womit wir uns beschäftigen.</p>'
      + '<p>Haben Sie ein Thema, das Sie interessiert, oder eine konkrete Frage? Sprechen Sie uns gern an – wir beraten Sie persönlich.</p>',
    cta_overline: 'Kontakt',
    cta_headline: 'Sie haben eine konkrete Frage?',
    cta_body: 'Statt nur zu lesen: Schildern Sie uns Ihr Anliegen direkt – wir beraten Sie persönlich.',
  },
  {
    slug: 'fristen-steuererklaerung-2025',
    title: 'Abgabefristen für die Steuererklärung 2025 im Blick behalten',
    hero_overline: 'Aktuelles',
    category: 'steuern',
    published_date: '2026-05-20',
    author: 'Kanzlei Karaoglan',
    excerpt: 'Für die Steuererklärung gelten gestaffelte Abgabefristen – wer steuerlich beraten wird, hat in der Regel länger Zeit. Wir behalten Ihre Fristen für Sie im Blick.',
    body: '<p>Die Abgabefristen für die Einkommensteuererklärung sind in den vergangenen Jahren mehrfach angepasst worden. Für steuerlich beratene Steuerpflichtige gelten dabei regelmäßig verlängerte Fristen gegenüber der nicht beratenen Abgabe.</p>'
      + '<p>Wir empfehlen, die für Ihren Fall maßgebliche Frist frühzeitig zu klären und die erforderlichen Unterlagen rechtzeitig zusammenzustellen. So lassen sich Verspätungszuschläge vermeiden und Rückfragen des Finanzamts zügig beantworten.</p>'
      + '<p>Gern übernehmen wir die Erstellung Ihrer Steuererklärung und behalten die einschlägigen Fristen für Sie im Blick. Sprechen Sie uns an – am besten, bevor es eilt.</p>',
    cta_overline: 'Kontakt',
    cta_headline: 'Steuerliche Frage oder Frist im Blick?',
    cta_body: 'Sprechen Sie uns frühzeitig an – im Steuerrecht zählen Fristen und die saubere Aktenlage.',
  },
];

async function seedNews() {
  console.log('\n— Aktuelles (News-Beiträge) —');
  for (const art of NEWS_ARTICLES) {
    const payload = {
      title: art.title,
      hero_overline: art.hero_overline,
      // Alt-Text des statischen Hero-Foto-Panels (hero-aktuelles.jpg); identisch
      // zum Statik-Wert → keine visuelle Änderung. Bild bleibt statisch (kein Upload).
      hero_media_image_alt: 'Schreibtisch mit Zeitung und Unterlagen – Aktuelles aus der Kanzlei',
      category: art.category,
      published_date: art.published_date,
      author: art.author,
      excerpt: art.excerpt,
      body: art.body,
      order: 0,
      cta_overline: art.cta_overline,
      cta_headline: art.cta_headline,
      cta_body: art.cta_body,
      seo: seoFor({
        title: `${art.title} | Kanzlei Karaoglan`,
        description: art.excerpt,
        canonical: `https://www.ra-karaoglan.de/aktuelles-${art.slug}.html`,
      }, MEDIA.og?.id),
    };
    await upsertBySlug('news-articles', art.slug, payload, 'de');
  }
  console.log(`  → ${NEWS_ARTICLES.length} News-Beiträge angelegt/aktualisiert`);
}

// -------------------------------------------------------------------------
// SEED — External Links (mit Kategorie + Link-Label)
// -------------------------------------------------------------------------

function urlToLabel(url) {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, '');
  } catch { return url; }
}

const LINK_CATEGORIES = {
  'bmf-steuerrechner.de': 'Steuern',
  'unternehmensregister.de': 'Recht',
  'familienportal.de': 'Behörden',
  'insolvenzbekanntmachungen.de': 'Recht',
  'handelsregister.de': 'Recht',
};

async function seedLinks() {
  console.log('\n— External Links —');
  const $ = await loadHtml('links.html');
  const existingRes = await apiRequest('GET', '/external-links?pagination[pageSize]=200', null);
  const byUrl = new Map();
  for (const e of existingRes.data || []) {
    if (e.url) byUrl.set(e.url, e.documentId);
  }
  let order = 0;
  for (const article of $('.ext-link-card').toArray()) {
    const $a = $(article);
    const title = clean($a.find('.ext-link-card__title').first().text());
    const description = clean($a.find('.ext-link-card__text').first().text());
    // Sichtbares Link-Label = Text der .ext-link OHNE den Screenreader-Hinweis
    // (<span class="sr-only">(öffnet in neuem Tab)</span>) und ohne Icon.
    const $extLink = $a.find('.ext-link').first().clone();
    $extLink.find('.sr-only, svg').remove();
    const linkText = clean($extLink.text());
    const url = $a.find('.ext-link').first().attr('href') || '';
    if (!title || !url) continue;
    order += 1;
    const host = urlToLabel(url);
    const payload = {
      title,
      description,
      url,
      link_label: linkText || host,
      category: LINK_CATEGORIES[host] || 'Sonstige',
      order,
    };
    if (byUrl.has(url)) {
      console.log(`  → PUT /api/external-links/${byUrl.get(url)} (published)`);
      await apiRequest('PUT', `/external-links/${byUrl.get(url)}`, { data: payload }, null, { status: 'published' });
    } else {
      console.log(`  → POST /api/external-links (published)`);
      await apiRequest('POST', `/external-links`, { data: payload }, null, { status: 'published' });
    }
  }
}

// -------------------------------------------------------------------------
// SEED — Nav-Items (Header, Mega-Menü, Footer-Spalten, Mobile)
// -------------------------------------------------------------------------

const NAV_ITEMS = [
  // Header (Top-Level)
  { label: 'Kanzlei', target_slug: 'kanzlei', area: 'header', order: 1, is_header_link: true },
  { label: 'Leistungen', target_slug: 'recht', area: 'header', order: 2, is_header_link: true },
  { label: 'Karriere', target_slug: 'karriere', area: 'header', order: 3, is_header_link: true },
  { label: 'Links', target_slug: 'links', area: 'header', order: 4, is_header_link: true },
  { label: 'Aktuelles', target_slug: 'aktuelles', area: 'header', order: 5, is_header_link: true },
  { label: 'Kontakt', target_slug: 'kontakt', area: 'header', order: 6, is_header_link: true },

  // Mega-Menü — Spalte Recht
  { label: 'Handels- & Gesellschaftsrecht', target_slug: 'recht-handels-gesellschaftsrecht', area: 'mega-menu', mega_column: 'recht', order: 1 },
  { label: 'Arbeitsrecht', target_slug: 'recht-arbeitsrecht', area: 'mega-menu', mega_column: 'recht', order: 2 },
  { label: 'Allgemeines Zivilrecht', target_slug: 'recht-zivilrecht', area: 'mega-menu', mega_column: 'recht', order: 3 },
  { label: 'Strafrecht', target_slug: 'recht-strafrecht', area: 'mega-menu', mega_column: 'recht', order: 4 },
  // Mega-Menü — Spalte Steuern
  { label: 'Allgemeines Steuerrecht', target_slug: 'steuern-allgemeines-steuerrecht', area: 'mega-menu', mega_column: 'steuern', order: 1 },
  { label: 'Steuerverfahren & Steuerstreit', target_slug: 'steuern-verfahren-streit', area: 'mega-menu', mega_column: 'steuern', order: 2 },
  { label: 'Erbschaft- & Schenkungsteuer', target_slug: 'steuern-erbschaft-schenkung', area: 'mega-menu', mega_column: 'steuern', order: 3 },
  { label: 'Steuerstrafrecht', target_slug: 'steuern-steuerstrafrecht', area: 'mega-menu', mega_column: 'steuern', order: 4 },
  // Mega-Menü — Spalte Steuerberatung
  { label: 'Lohnbuchführung', target_slug: 'steuerberatung-lohnbuchfuehrung', area: 'mega-menu', mega_column: 'steuerberatung', order: 1 },
  { label: 'Finanzbuchführung', target_slug: 'steuerberatung-finanzbuchfuehrung', area: 'mega-menu', mega_column: 'steuerberatung', order: 2 },
  { label: 'Jahresabschluss', target_slug: 'steuerberatung-jahresabschluss', area: 'mega-menu', mega_column: 'steuerberatung', order: 3 },
  { label: 'Steuererklärung', target_slug: 'steuerberatung-steuererklaerung', area: 'mega-menu', mega_column: 'steuerberatung', order: 4 },
  // Mega-Menü — Spalte Türkisches Recht (Feature)
  { label: 'Türkisches Recht', target_slug: 'tuerkisches-recht', area: 'mega-menu', mega_column: 'tuerkisch', order: 1,
    mega_feature_text: 'Deutsch-türkischer Wirtschafts- und Rechtsverkehr – das Spezialgebiet der Kanzlei.' },

  // Footer-Spalte Leistungen
  { label: 'Recht', target_slug: 'recht', area: 'footer-leistungen', order: 1 },
  { label: 'Steuern', target_slug: 'steuern', area: 'footer-leistungen', order: 2 },
  { label: 'Steuerberatung', target_slug: 'steuerberatung', area: 'footer-leistungen', order: 3 },
  { label: 'Türkisches Recht', target_slug: 'tuerkisches-recht', area: 'footer-leistungen', order: 4 },
  // Footer-Spalte Kanzlei
  { label: 'Über die Kanzlei', target_slug: 'kanzlei', area: 'footer-kanzlei', order: 1 },
  { label: 'Karriere', target_slug: 'karriere', area: 'footer-kanzlei', order: 2 },
  { label: 'Links', target_slug: 'links', area: 'footer-kanzlei', order: 3 },
  { label: 'Aktuelles', target_slug: 'aktuelles', area: 'footer-kanzlei', order: 4 },
  { label: 'Kontakt', target_slug: 'kontakt', area: 'footer-kanzlei', order: 5 },
  // Footer-Spalte Rechtliches
  { label: 'Impressum', target_slug: 'impressum', area: 'footer-rechtliches', order: 1 },
  { label: 'Datenschutz', target_slug: 'datenschutz', area: 'footer-rechtliches', order: 2 },
];

async function seedNavItems() {
  console.log('\n— Nav-Items (Header / Mega / Footer) —');
  // wir versuchen, einen Eintrag nicht doppelt zu erzeugen — Identifier: area+label+mega_column
  const existing = await apiRequest('GET', '/nav-items?pagination[pageSize]=200&locale=de', null);
  const key = (n) => `${n.area}|${n.mega_column || ''}|${n.label}`;
  const byKey = new Map();
  for (const e of existing.data || []) byKey.set(key(e), e.documentId);

  for (const n of NAV_ITEMS) {
    const k = key(n);
    if (byKey.has(k)) {
      await apiRequest('PUT', `/nav-items/${byKey.get(k)}`, { data: n }, 'de', { status: 'published' });
    } else {
      await apiRequest('POST', `/nav-items`, { data: n }, 'de', { status: 'published' });
    }
  }
  console.log(`  → ${NAV_ITEMS.length} Nav-Items angelegt/aktualisiert`);
}

// -------------------------------------------------------------------------
// SEED — Single Types
// -------------------------------------------------------------------------

async function seedHomePage() {
  console.log('\n— Home Page —');
  const $ = await loadHtml('index.html');
  const meta = pageMeta($);

  const payload = {
    hero_overline: clean($('.hero .overline').first().text()),
    hero_headline: clean($('.hero__headline').first().text()),
    hero_lead: clean($('.hero__lead').first().text()),
    hero_primary_cta_label: 'Termin anfragen',
    hero_secondary_cta_label: 'Leistungen ansehen',
    hero_image_alt: heroMediaAlt($) || 'Architektur-Linienmotiv der Kanzlei Karaoglan',
    hero_trust_items: $('.hero__trust li, .trust-strip__item').map((_, li) => ({ text: clean($(li).text()) })).get(),
    content_figures: contentFiguresFrom($),

    usp_overline: clean($('.section--alt').first().find('.overline').first().text()),
    usp_headline: clean($('.section--alt').first().find('h2').first().text()),
    usp_lead: clean($('.section--alt').first().find('.section__head p').first().text()),
    usp_items: $('.usp-grid .feature').map((_, f) => ({
      text: clean($(f).find('h3').first().text()),
      detail: clean($(f).find('.feature__text').first().text()),
    })).get(),

    interlock_overline: clean($('.split').first().find('.overline').first().text()),
    interlock_headline: clean($('.split').first().find('h2').first().text()),
    interlock_body: $('.split').first().find('.split__body p').map((_, p) => `<p>${clean($(p).text())}</p>`).get().join('\n'),
    interlock_cta_label: 'Mehr über die Kanzlei',

    // Leistungs-Kachel-Kopf exakt aus dem statischen HTML (2. .section--alt)
    tiles_overline: clean($('.section--alt').eq(1).find('.section__head .overline').first().text()) || 'Leistungen',
    tiles_headline: clean($('.section--alt').eq(1).find('.section__head h2').first().text()) || 'Unsere Beratungsbereiche',
    tiles_lead: clean($('.section--alt').eq(1).find('.section__head p').first().text()) || 'Vier Spezialgebiete, ein Ansprechpartner – Recht und Steuern sauber verzahnt.',

    // Anwalts-Profil-Teaser exakt aus dem statischen .profile-Block
    profile_overline: clean($('.profile .profile__body .overline').first().text()) || 'Die Kanzlei',
    profile_headline: clean($('.profile .profile__body h2').first().text()) || 'Rechtsanwalt Ömer Karaoglan',
    profile_subtitle: clean($('.profile .profile__body .lead').first().text()) || 'Rechtsanwalt, Fachanwalt für Steuerrecht',
    profile_body: $('.profile .profile__body p').not('.lead').map((_, p) => `<p>${clean($(p).text())}</p>`).get().join('\n')
      || '<p>Studium und Referendariat in Berlin. Zulassung als Rechtsanwalt, anschließend Fachanwaltsbezeichnung für Steuerrecht.</p>',
    profile_cta_label: 'Mehr zur Kanzlei',

    career_overline: 'Karriere',
    career_headline: clean($('.split--reverse h2').first().text()),
    career_body: clean($('.split--reverse p').first().text()),
    career_cta_label: 'Offene Stellen ansehen',
    career_facts: $('.fact').map((_, f) => ({
      text: clean($(f).find('.fact__num').first().text()),
      detail: clean($(f).find('.fact__label').first().text()),
    })).get(),

    cta_overline: 'Kontakt',
    cta_headline: clean($('.cta-band h2').first().text()),
    cta_body: clean($('.cta-band p').first().text()),
    cta_primary_label: 'Termin anfragen',
    cta_secondary_label: 'Kontakt aufnehmen',

    seo: seoFor(meta, MEDIA.og?.id),
  };

  await putSingle('home-page', payload, 'de');
}

async function seedKanzleiPage() {
  console.log('\n— Kanzlei Page —');
  const $ = await loadHtml('kanzlei.html');
  const meta = pageMeta($);
  const payload = {
    hero_overline: clean($('.page-hero .overline').first().text()) || 'Kanzlei',
    hero_headline: clean($('.page-hero__title').first().text()),
    hero_lead: clean($('.page-hero__sub').first().text()),
    hero_media_image_alt: heroMediaAlt($),
    content_figures: contentFiguresFrom($),
    intro_overline: 'Willkommen',
    intro_headline: 'Recht und Steuern – ganzheitliche Beratung aus einer Hand',
    intro_body: $('section.section').first().find('p').map((_, p) => `<p>${clean($(p).text())}</p>`).get().join('\n'),
    portrait_alt: 'Rechtsanwalt Ömer Karaoglan im Porträt',
    profile_overline: clean($('.profile__body .overline').first().text()) || 'Rechtsanwalt',
    profile_headline: clean($('.profile__body h2').first().text()) || 'Ömer Karaoglan',
    profile_subtitle: clean($('.profile__body .lead').first().text()) || 'Rechtsanwalt · Fachanwalt für Steuerrecht',
    profile_badge_label: 'Fachanwalt für Steuerrecht',
    profile_body: '<p>BITTE PFLEGEN: Werdegang (Studium, Referendariat, Zulassung, Fachanwaltsbezeichnung). Hart-Block-Feld – Pflege ausschließlich manuell.</p>',
    career_stations_overline: 'Werdegang',
    career_stations_headline: 'Stationen',
    career_stations: $('.timeline li, .stations li').map((_, li) => ({ text: clean($(li).text()) })).get(),
    philosophy_overline: clean($('section.section').eq(1).find('.overline').first().text()),
    philosophy_headline: clean($('section.section').eq(1).find('h2').first().text()),
    philosophy_body: $('section.section').eq(1).find('p').map((_, p) => `<p>${clean($(p).text())}</p>`).get().join('\n'),
    ...(() => {
      const c = ctaBandFrom($);
      return {
        cta_overline: c.cta_overline || 'Kontakt',
        cta_headline: c.cta_headline || 'Lernen Sie uns persönlich kennen',
        cta_body: c.cta_body || 'Ein erstes Gespräch ist unverbindlich – wir nehmen uns Zeit für Ihren Vorgang.',
      };
    })(),
    seo: seoFor(meta, MEDIA.og?.id),
  };
  await putSingle('kanzlei-page', payload, 'de');
}

async function seedKontaktPage() {
  console.log('\n— Kontakt Page —');
  const $ = await loadHtml('kontakt.html');
  const meta = pageMeta($);
  const payload = {
    hero_overline: clean($('.page-hero .overline').first().text()) || 'Kontakt',
    hero_headline: clean($('.page-hero__title').first().text()),
    hero_lead: clean($('.page-hero__sub').first().text()),
    hero_media_image_alt: heroMediaAlt($),
    intro_body: $('section.section').first().find('p').map((_, p) => `<p>${clean($(p).text())}</p>`).get().join('\n'),
    form_overline: 'Schreiben Sie uns',
    form_headline: 'Kontakt & Terminanfrage',
    form_intro: 'Schildern Sie uns Ihr Anliegen – wir melden uns zeitnah.',
    form_termin_notice: 'Unverbindliche Terminanfrage – wir bestätigen den Termin per E-Mail oder Telefon.',
    office_hours_headline: 'Bürozeiten',
    office_hours_rows: [
      { text: 'Montag – Donnerstag', detail: 'nach Vereinbarung' },
      { text: 'Freitag', detail: 'nach Vereinbarung' },
      { text: 'Samstag / Sonntag', detail: 'geschlossen' },
    ],
    office_hours_hint: 'Termine vereinbaren wir individuell – auch außerhalb der genannten Zeiten.',
    directions_overline: 'Anfahrt',
    directions_headline: 'So finden Sie uns',
    directions_body: '<p>BITTE PFLEGEN: ÖPNV-Anfahrt (Bus/U-Bahn), Parkmöglichkeiten, Hinweise zum Gebäude. Hart-Block-Feld – Pflege ausschließlich manuell.</p>',
    map_consent_text: 'Bitte stimmen Sie der Karte zu, um die Standortübersicht anzuzeigen.',
    map_address_hint: 'BITTE PFLEGEN: Adresse + Link zum Routenplaner. Hart-Block-Feld.',
    ...(() => {
      const c = ctaBandFrom($);
      return {
        cta_overline: c.cta_overline || 'Kontakt',
        cta_headline: c.cta_headline || 'Lieber direkt einen Termin vereinbaren?',
        cta_body: c.cta_body || 'Rufen Sie uns an oder schreiben Sie uns – wir melden uns zeitnah zurück.',
      };
    })(),
    seo: seoFor(meta, MEDIA.og?.id),
  };
  await putSingle('kontakt-page', payload, 'de');
}

async function seedKarrierePage() {
  console.log('\n— Karriere Page —');
  const $ = await loadHtml('karriere.html');
  const meta = pageMeta($);
  const payload = {
    hero_overline: clean($('.page-hero .overline').first().text()) || 'Karriere',
    hero_headline: clean($('.page-hero__title').first().text()),
    hero_lead: clean($('.page-hero__sub').first().text()),
    hero_media_image_alt: heroMediaAlt($),
    content_figures: contentFiguresFrom($),
    intro_overline: 'Über uns als Arbeitgeber',
    intro_headline: 'Warum Karaoglan als Kanzlei',
    intro_body: $('section.section').first().find('p').map((_, p) => `<p>${clean($(p).text())}</p>`).get().join('\n'),
    reasons_overline: 'Warum bei uns',
    reasons_headline: 'Was Sie bei uns erwartet',
    reasons_items: $('.list-group .check-list li').slice(0, 8).map((_, li) => ({ text: clean($(li).text()) })).get(),
    openings_overline: 'Offene Stellen',
    openings_headline: 'Aktuelle Ausbildungs- und Werkstudenten-Stellen',
    openings_lead: 'Bewerben Sie sich auf eine der offenen Stellen oder schreiben Sie uns initiativ.',
    application_overline: 'Bewerbung',
    application_headline: 'So bewerben Sie sich',
    application_body: '<p>Bewerbung per E-Mail an <a href="mailto:bewerbung@ra-karaoglan.de">bewerbung@ra-karaoglan.de</a> – Lebenslauf, kurzes Anschreiben und ggf. Zeugnisse genügen.</p>',
    ...(() => {
      const c = ctaBandFrom($);
      return {
        cta_overline: c.cta_overline || 'Kontakt',
        cta_headline: c.cta_headline || 'Fragen zur Bewerbung?',
        cta_body: c.cta_body || 'Schreiben Sie uns – ein formloser Erstkontakt reicht.',
      };
    })(),
    seo: seoFor(meta, MEDIA.og?.id),
  };
  await putSingle('karriere-page', payload, 'de');
}

async function seedLinksPage() {
  console.log('\n— Links Page —');
  const $ = await loadHtml('links.html');
  const meta = pageMeta($);
  const payload = {
    hero_overline: 'Service',
    hero_headline: clean($('.page-hero__title').first().text()),
    hero_lead: clean($('.page-hero__sub').first().text()),
    hero_media_image_alt: heroMediaAlt($),
    intro_overline: 'Service',
    intro_headline: 'Nützliche Online-Tools und Behördenlinks',
    intro_body: $('.prose').first().find('p').map((_, p) => `<p>${clean($(p).text())}</p>`).get().join('\n'),
    ...(() => {
      const c = ctaBandFrom($);
      return {
        cta_overline: c.cta_overline || 'Kontakt',
        cta_headline: c.cta_headline || 'Sie brauchen Beratung statt nur Tools?',
        cta_body: c.cta_body || 'Schildern Sie uns Ihr Anliegen – wir prüfen Ihren Fall persönlich.',
      };
    })(),
    seo: seoFor(meta, MEDIA.og?.id),
  };
  await putSingle('links-page', payload, 'de');
}

async function seedTrLandingPage() {
  console.log('\n— TR Landing Page —');
  const $ = await loadHtml('tr/index.html');
  const meta = pageMeta($);
  const payload = {
    hero_overline: clean($('.hero .overline').first().text()),
    hero_headline: clean($('.hero__headline').first().text()),
    hero_lead: clean($('.hero__lead').first().text()),
    hero_primary_cta_label: 'Randevu Talep Et',
    hero_secondary_cta_label: 'Hizmetlere Bak',
    hero_image_alt: 'Karaoglan Hukuk Bürosu – mimari motif',
    hero_trust_items: $('.hero__trust li').map((_, li) => ({ text: clean($(li).text()) })).get(),
    kanzlei_overline: clean($('.split').first().find('.overline').first().text()),
    kanzlei_headline: clean($('.split').first().find('h2').first().text()),
    kanzlei_subtitle: 'Avukat, Vergi Hukuku Uzman Avukatı',
    kanzlei_body: $('.split').first().find('p').map((_, p) => `<p>${clean($(p).text())}</p>`).get().join('\n'),
    portrait_alt: 'Avukat Ömer Karaoglan portresi',
    schwerpunkt_overline: 'Uzmanlık alanımız',
    schwerpunkt_headline: 'Türk-Alman hukuki ve ticari ilişkiler',
    schwerpunkt_body: '<p>Türk müvekkillere ve Türkiye bağlantılı meselelere odaklanmış bir hukuk bürosu olarak, dil ve kültürel açıdan eksiksiz hizmet sunuyoruz.</p>',
    leistungen_overline: 'Hizmetler',
    leistungen_headline: 'Hizmet alanlarımız',
    leistungen_lead: 'Hukuk, vergi hukuku ve vergi danışmanlığı – tek elden.',
    leistungen_items: [
      { text: 'Hukuk', detail: 'Ticaret hukuku, iş hukuku, medeni hukuk, ceza hukuku.' },
      { text: 'Vergi hukuku', detail: 'Vergi süreçleri, miras ve hediye vergisi, vergi ceza hukuku.' },
      { text: 'Vergi danışmanlığı', detail: 'Bordro, finansal muhasebe, yıllık bilanço, vergi beyannamesi.' },
      { text: 'Türk hukuku bağlantısı', detail: 'Türkiye ile ilgili dosyalarda koordinasyon ve danışmanlık.' },
    ],
    leistungen_footnote: 'Detaylar Almanca web sayfamızda bulunmaktadır.',
    form_overline: 'Bize yazın',
    form_headline: 'Randevu talebi',
    form_intro_notice: 'Bağlayıcı olmayan randevu talebi – size en kısa sürede dönüş yapacağız.',
    // CTA-Band exakt aus dem statischen TR-HTML
    ...(() => {
      const c = ctaBandFrom($);
      return {
        cta_overline: c.cta_overline || 'İletişim',
        cta_headline: c.cta_headline || 'Hukuki veya vergisel bir konunuz mu var?',
        cta_body: c.cta_body || 'Kişisel iletişime büyük önem veriyoruz. Talebinizi bize iletin – en kısa sürede sizinle iletişime geçeriz.',
      };
    })(),
    seo: seoFor(meta, MEDIA.og?.id),
  };
  await putSingle('tr-landing-page', payload);
}

async function seedGlobalSettings() {
  console.log('\n— Global Settings —');
  const payload = {
    site_name: 'Rechts- und Steuerkanzlei Karaoglan',
    site_brand_short: 'Karaoglan',
    site_brand_sub: 'Recht · Steuern',
    site_tagline: 'Recht & Steuern aus einer Hand',
    site_footer_intro: 'Rechts- und Steuerkanzlei in Berlin – ganzheitliche Beratung in Recht und Steuern, Schwerpunkt deutsch-türkischer Rechtsverkehr.',
    street: 'Wittelsbacherstraße 18',
    postal_code: '10707',
    city: 'Berlin',
    country_code: 'DE',
    phone: 'BITTE PFLEGEN — manuell eintragen (Hart-Block-Feld)',
    phone_label: '+49 (0)30 – XXXXXXX',
    fax: 'BITTE PFLEGEN — manuell eintragen (Hart-Block-Feld)',
    email_info: 'info@ra-karaoglan.de',
    email_application: 'bewerbung@ra-karaoglan.de',
    office_hours: 'Mo–Fr nach Vereinbarung',
    geo_lat: 52.4925,
    geo_lng: 13.3133,
    favicon: MEDIA.favicon?.id,
    og_default_image: MEDIA.og?.id,
    default_seo: {
      title: 'Rechts- und Steuerkanzlei Karaoglan Berlin',
      description: 'Rechtsanwalt Ömer Karaoglan, Fachanwalt für Steuerrecht. Ganzheitliche Beratung in Recht und Steuern.',
      canonical: 'https://www.ra-karaoglan.de/',
      no_index: false,
      og_image: MEDIA.og?.id,
    },
  };
  await putSingle('global-setting', payload, 'de');
}

async function seedLegalImpressum() {
  console.log('\n— Legal Impressum (Platzhalter, BITTE PFLEGEN) —');
  const payload = {
    headline: 'Impressum',
    provider_name: 'Rechts- und Steuerkanzlei Karaoglan',
    represented_by: 'Rechtsanwalt Ömer Karaoglan',
    street: 'Wittelsbacherstraße 18',
    postal_code: '10707',
    city: 'Berlin',
    country: 'Deutschland',
    phone: 'BITTE PFLEGEN — Telefonnummer (Hart-Block-Feld)',
    fax: 'BITTE PFLEGEN — falls vorhanden (Hart-Block-Feld)',
    email: 'info@ra-karaoglan.de',
    bar_chamber_name: 'BITTE PFLEGEN — zuständige Rechtsanwaltskammer',
    bar_chamber_address: 'BITTE PFLEGEN — Anschrift der Rechtsanwaltskammer (mehrzeilig)',
    professional_title: 'Rechtsanwalt, Fachanwalt für Steuerrecht',
    title_granting_state: 'Bundesrepublik Deutschland',
    professional_rules: '<p>Es gelten insbesondere die folgenden berufsrechtlichen Regelungen: BRAO, BORA, FAO, RVG und CCBE-Berufsregeln. Texte einsehbar unter <a href="https://www.brak.de/" target="_blank" rel="noopener">brak.de</a>.</p>',
    insurance_name: 'BITTE PFLEGEN — Name der Berufshaftpflichtversicherung',
    insurance_address: 'BITTE PFLEGEN — Anschrift der Berufshaftpflichtversicherung',
    insurance_scope: 'BITTE PFLEGEN — Räumlicher Geltungsbereich (z. B. „weltweit" gemäß § 51 BRAO)',
    tax_id: 'BITTE PFLEGEN — Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG',
    tax_consulting_note: '<p>BITTE PFLEGEN — Hinweis zur steuerberatenden Tätigkeit (anwaltlich oder Steuerberaterkammer).</p>',
    dispute_resolution_note: '<p>Wir sind weder bereit noch verpflichtet, an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen (§ 36 VSBG, § 191f BRAO).</p>',
    eu_dispute_note: '<p>Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit: <a href="https://ec.europa.eu/consumers/odr/" target="_blank" rel="noopener">ec.europa.eu/consumers/odr</a>.</p>',
    liability_content: '<p>Die Inhalte dieser Seite wurden mit größter Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann jedoch keine Gewähr übernommen werden.</p>',
    liability_links: '<p>Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Eine Haftung für fremde Inhalte übernehmen wir nicht.</p>',
    copyright_note: '<p>Die durch uns erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht.</p>',
    show_handoff_notice: true,
    handoff_notice: '<p>Dieses Impressum ist eine sorgfältig erstellte, berufsrechtlich orientierte Vorlage. Alle <strong>gelb markierten Platzhalter</strong> müssen vor der Veröffentlichung durch die tatsächlichen Angaben der Kanzlei ersetzt werden. Eine abschließende rechtliche Prüfung sollte durch die Kanzlei selbst bzw. eine fachkundige Stelle erfolgen.</p>',
  };
  await putSingle('legal-impressum', payload);
}

async function seedLegalDatenschutz() {
  console.log('\n— Legal Datenschutz (Platzhalter, BITTE PFLEGEN) —');
  const today = new Date().toISOString().slice(0, 10);
  const payload = {
    headline: 'Datenschutzerklärung',
    version: '1.0',
    valid_from: today,
    body: '<p>BITTE PFLEGEN — vollständige Datenschutzerklärung als Fließtext. Hart-Block-Feld; Pflege ausschließlich manuell (ggf. nach fachkundiger Prüfung).</p>',
    responsible_block: '<p>Verantwortlicher i. S. d. DSGVO ist die Rechts- und Steuerkanzlei Karaoglan, Wittelsbacherstraße 18, 10707 Berlin. E-Mail: info@ra-karaoglan.de.</p>',
    host_provider_block: '<p>BITTE PFLEGEN — Hosting-Anbieter (Name, Anschrift), AV-Vertrag.</p>',
    supervisory_authority_block: '<p>Berliner Beauftragte für Datenschutz und Informationsfreiheit, Friedrichstraße 219, 10969 Berlin.</p>',
    show_handoff_notice: true,
    handoff_notice: '<p>Diese Datenschutzerklärung ist eine sorgfältig erstellte Vorlage, abgestimmt auf den aktuellen Funktionsumfang der Website. Alle <strong>gelb markierten Platzhalter</strong> müssen vor der Veröffentlichung ergänzt werden. Wird der Funktionsumfang erweitert (z. B. echte Karten-Einbindung, Analyse-Tools, Versanddienste), ist die Erklärung entsprechend anzupassen. Eine abschließende rechtliche Prüfung sollte durch die Kanzlei bzw. eine fachkundige Stelle erfolgen.</p>',
  };
  await putSingle('legal-datenschutz', payload);
}

// -------------------------------------------------------------------------
// Main
// -------------------------------------------------------------------------

async function main() {
  // Optionaler Filter: --only=news,nav,media  → seedet nur die genannten Blöcke.
  // Ohne Filter läuft der vollständige Seed (Erst-Befüllung). Der Filter schützt
  // bei Folge-Läufen bereits manuell gepflegte Inhalte (z. B. Impressum/Datenschutz)
  // davor, durch die Seed-Platzhalter überschrieben zu werden.
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const only = onlyArg
    ? onlyArg.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean)
    : null;
  const run = (name) => !only || only.includes(name);
  console.log(`Seed → ${STRAPI_URL}${only ? `  (nur: ${only.join(', ')})` : ''}`);
  try {
    if (run('media')) await seedMedia();
    if (run('service-areas')) await seedServiceAreas();
    if (run('service-details')) await seedServiceDetails();
    if (run('jobs')) await seedJobs();
    if (run('news')) await seedNews();
    if (run('links')) await seedLinks();
    if (run('nav')) await seedNavItems();
    if (run('home')) await seedHomePage();
    if (run('kanzlei')) await seedKanzleiPage();
    if (run('kontakt')) await seedKontaktPage();
    if (run('karriere')) await seedKarrierePage();
    if (run('links-page')) await seedLinksPage();
    if (run('tr-landing')) await seedTrLandingPage();
    if (run('global')) await seedGlobalSettings();
    if (run('impressum')) await seedLegalImpressum();
    if (run('datenschutz')) await seedLegalDatenschutz();
    console.log('\nSeed erfolgreich.');
    console.log('\nManuell im Strapi-Admin nachpflegen (Hard-Block-Felder mit „BITTE PFLEGEN"):');
    console.log('  • global-setting: phone, fax');
    console.log('  • legal-impressum: bar_chamber_name/_address, insurance_*, tax_id, tax_consulting_note');
    console.log('  • legal-datenschutz: body, host_provider_block');
    console.log('  • kanzlei-page: profile_body (Werdegang), portrait_image hochladen');
    console.log('  • kontakt-page: directions_body (ÖPNV/Parken), map_address_hint');
    console.log('  • TR-Locale für service-details / job-postings (manuelle Übersetzung oder per KI-Translate-Endpoint)');
  } catch (err) {
    console.error('\nSeed fehlgeschlagen:', err.message);
    process.exit(1);
  }
}

main();
