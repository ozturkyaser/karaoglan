#!/usr/bin/env node
/**
 * Einmal-Migration RELAUNCH Etappe 1 (Boutique-Luxe).
 * Rollt über ALLE DE-Seiten (website/*.html) aus:
 *   - theme-color  #15233B → #123A2C
 *   - Text-Wortmarke → echtes Bild-Logo (Header/Mobile: dunkel, Footer: hell)
 *   - vereinfachte Top-Navigation (Briefing §3): Kanzlei · Leistungen ·
 *     Steuerrecht · Deutsch-Türkischer Wirtschaftsverkehr · Aktuelles · Kontakt
 *     + Primär-CTA „Anliegen schildern" → kontakt.html
 *   - Mobile-Menü entsprechend aufgeräumt (Karriere/Links raus)
 *   - Footer-Schnelllinks an neue Struktur angepasst
 * Idempotent: bereits migrierte Blöcke werden erkannt/übersprungen.
 */
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WEBSITE = join(ROOT, 'website');

// --- Mega-Menü-Innenleben (identisch auf allen Seiten) -----------------
const MEGA = `
            <div class="mega-menu">
              <div>
                <a class="mega-menu__col-title" href="recht.html">Recht</a>
                <ul class="mega-menu__list">
                  <li><a class="mega-menu__link" href="recht-handels-gesellschaftsrecht.html">Handels- &amp; Gesellschaftsrecht</a></li>
                  <li><a class="mega-menu__link" href="recht-arbeitsrecht.html">Arbeitsrecht</a></li>
                  <li><a class="mega-menu__link" href="recht-zivilrecht.html">Allgemeines Zivilrecht</a></li>
                  <li><a class="mega-menu__link" href="recht-strafrecht.html">Strafrecht</a></li>
                </ul>
              </div>
              <div>
                <a class="mega-menu__col-title" href="steuern.html">Steuern</a>
                <ul class="mega-menu__list">
                  <li><a class="mega-menu__link" href="steuern-allgemeines-steuerrecht.html">Allgemeines Steuerrecht</a></li>
                  <li><a class="mega-menu__link" href="steuern-verfahren-streit.html">Steuerverfahren &amp; Steuerstreit</a></li>
                  <li><a class="mega-menu__link" href="steuern-erbschaft-schenkung.html">Erbschaft- &amp; Schenkungsteuer</a></li>
                  <li><a class="mega-menu__link" href="steuern-steuerstrafrecht.html">Steuerstrafrecht</a></li>
                </ul>
              </div>
              <div>
                <a class="mega-menu__col-title" href="steuerberatung.html">Steuerberatung</a>
                <ul class="mega-menu__list">
                  <li><a class="mega-menu__link" href="steuerberatung-lohnbuchfuehrung.html">Lohnbuchführung</a></li>
                  <li><a class="mega-menu__link" href="steuerberatung-finanzbuchfuehrung.html">Finanzbuchführung</a></li>
                  <li><a class="mega-menu__link" href="steuerberatung-jahresabschluss.html">Jahresabschluss</a></li>
                  <li><a class="mega-menu__link" href="steuerberatung-steuererklaerung.html">Steuererklärung</a></li>
                </ul>
              </div>
              <div class="mega-menu__feature">
                <a class="mega-menu__col-title" href="tuerkisches-recht.html">Deutsch-Türkisch</a>
                <p>Deutsch-türkischer Wirtschafts- und Rechtsverkehr – ein Schwerpunkt der Kanzlei.</p>
                <a class="link-arrow" href="tuerkisches-recht.html">
                  Mehr erfahren
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                </a>
              </div>
            </div>`;

const CARET = `
              <svg class="main-nav__caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`;

// Aktiv-Zustand aus Dateiname ableiten -----------------------------------
function activeKey(file) {
  const f = basename(file);
  if (f === 'kanzlei.html') return 'kanzlei';
  if (f === 'steuern.html') return 'steuerrecht';
  if (f === 'tuerkisches-recht.html') return 'detr';
  if (f === 'aktuelles.html' || f.startsWith('aktuelles-') || f === '_aktuelles-detail.html') return 'aktuelles';
  if (f === 'kontakt.html') return 'kontakt';
  if (f.startsWith('recht') || f.startsWith('steuern-') || f.startsWith('steuerberatung')) return 'leistungen';
  return '';
}

function buildTopNav(active) {
  const cls = (k) => `main-nav__item${active === k ? ' is-active' : ''}`;
  const cur = (k) => (active === k ? ' aria-current="page"' : '');
  return `<ul class="main-nav__list">
          <li class="${cls('kanzlei')}"><a class="main-nav__link" href="kanzlei.html"${cur('kanzlei')}>Kanzlei</a></li>
          <li class="${cls('leistungen')} main-nav__item--mega">
            <button class="main-nav__link main-nav__trigger" type="button" aria-expanded="false" aria-haspopup="true">
              Leistungen${CARET}
            </button>${MEGA}
          </li>
          <li class="${cls('steuerrecht')}"><a class="main-nav__link" href="steuern.html"${cur('steuerrecht')}>Steuerrecht</a></li>
          <li class="${cls('detr')}"><a class="main-nav__link" href="tuerkisches-recht.html"${cur('detr')}>Deutsch-Türkischer Wirtschaftsverkehr</a></li>
          <li class="${cls('aktuelles')}"><a class="main-nav__link" href="aktuelles.html"${cur('aktuelles')}>Aktuelles</a></li>
          <li class="${cls('kontakt')}"><a class="main-nav__link" href="kontakt.html"${cur('kontakt')}>Kontakt</a></li>
        </ul>`;
}

const MOBILE_LEISTUNGEN = `<li>
          <button class="mobile-nav__sub-toggle" type="button" aria-expanded="false" aria-controls="m-leistungen">
            Leistungen
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
          <ul class="mobile-nav__sub" id="m-leistungen">
            <li class="mobile-nav__sub-group">Recht</li>
            <li><a href="recht.html">Recht – Übersicht</a></li>
            <li><a href="recht-handels-gesellschaftsrecht.html">Handels- &amp; Gesellschaftsrecht</a></li>
            <li><a href="recht-arbeitsrecht.html">Arbeitsrecht</a></li>
            <li><a href="recht-zivilrecht.html">Allgemeines Zivilrecht</a></li>
            <li><a href="recht-strafrecht.html">Strafrecht</a></li>
            <li class="mobile-nav__sub-group">Steuerberatung</li>
            <li><a href="steuerberatung.html">Steuerberatung – Übersicht</a></li>
            <li><a href="steuerberatung-lohnbuchfuehrung.html">Lohnbuchführung</a></li>
            <li><a href="steuerberatung-finanzbuchfuehrung.html">Finanzbuchführung</a></li>
            <li><a href="steuerberatung-jahresabschluss.html">Jahresabschluss</a></li>
            <li><a href="steuerberatung-steuererklaerung.html">Steuererklärung</a></li>
          </ul>
        </li>`;

function buildMobileNav() {
  return `<ul class="mobile-nav__list">
        <li><a class="mobile-nav__link" href="kanzlei.html">Kanzlei</a></li>
        ${MOBILE_LEISTUNGEN}
        <li><a class="mobile-nav__link" href="steuern.html">Steuerrecht</a></li>
        <li><a class="mobile-nav__link" href="tuerkisches-recht.html">Deutsch-Türkischer Wirtschaftsverkehr</a></li>
        <li><a class="mobile-nav__link" href="aktuelles.html">Aktuelles</a></li>
        <li><a class="mobile-nav__link" href="kontakt.html">Kontakt</a></li>
      </ul>`;
}

const FOOTER_COLS = `<div class="footer-col">
          <h2 class="footer-col__title">Leistungen</h2>
          <ul>
            <li><a href="recht.html">Recht</a></li>
            <li><a href="steuern.html">Steuerrecht</a></li>
            <li><a href="steuerberatung.html">Steuerberatung</a></li>
            <li><a href="tuerkisches-recht.html">Deutsch-Türkischer Wirtschaftsverkehr</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h2 class="footer-col__title">Kanzlei</h2>
          <ul>
            <li><a href="kanzlei.html">Über die Kanzlei</a></li>
            <li><a href="karriere.html">Karriere</a></li>
            <li><a href="aktuelles.html">Aktuelles</a></li>
            <li><a href="kontakt.html">Kontakt</a></li>
          </ul>
        </div>`;

const HEADER_LOGO = `<a class="logo" href="index.html" aria-label="Kanzlei Karaoglan Anwaltskanzlei – zur Startseite">
        <img class="logo__img" src="assets/img/logo/logo-dunkel.webp" alt="Kanzlei Karaoglan Anwaltskanzlei" width="990" height="349">
      </a>`;
const MOBILE_LOGO = `<a class="logo" href="index.html" aria-label="Kanzlei Karaoglan Anwaltskanzlei – zur Startseite">
        <img class="logo__img" src="assets/img/logo/logo-dunkel.webp" alt="Kanzlei Karaoglan Anwaltskanzlei" width="990" height="349">
      </a>`;
const FOOTER_LOGO = `<a class="logo logo--light" href="index.html" aria-label="Kanzlei Karaoglan Anwaltskanzlei – zur Startseite">
            <img class="logo__img" src="assets/img/logo/logo-hell.webp" alt="Kanzlei Karaoglan Anwaltskanzlei" width="1259" height="410">
          </a>`;

async function migrate(file) {
  const path = join(WEBSITE, file);
  let html = await readFile(path, 'utf8');
  const before = html;

  // 1) theme-color
  html = html.replace(/<meta name="theme-color" content="#15233B">/g,
    '<meta name="theme-color" content="#123A2C">');

  // 2) Header-Logo (mit aria-label, Text-Spans → Bild)
  html = html.replace(
    /<a class="logo" href="index\.html" aria-label="[^"]*">\s*<span class="logo__name">[^<]*<\/span>\s*<span class="logo__sub">[^<]*<\/span>\s*<\/a>/,
    HEADER_LOGO);

  // 3) Mobile-Nav-Logo (ohne aria-label im Original)
  html = html.replace(
    /<a class="logo" href="index\.html">\s*<span class="logo__name">[^<]*<\/span>\s*<span class="logo__sub">[^<]*<\/span>\s*<\/a>/,
    MOBILE_LOGO);

  // 4) Footer-Logo (logo--light)
  html = html.replace(
    /<a class="logo logo--light" href="index\.html">\s*<span class="logo__name">[^<]*<\/span>\s*<span class="logo__sub">[^<]*<\/span>\s*<\/a>/,
    FOOTER_LOGO);

  // 5) Top-Navigation neu aufbauen
  html = html.replace(
    /<ul class="main-nav__list">[\s\S]*?<\/ul>(\s*<\/nav>)/,
    buildTopNav(activeKey(file)) + '$1');

  // 6) Header-CTA → „Anliegen schildern"
  html = html.replace(
    /<a class="btn btn--primary" href="kontakt\.html#termin">Termin anfragen<\/a>(\s*<span class="lang-switch mobile-lang")/,
    '<a class="btn btn--primary" href="kontakt.html">Anliegen schildern</a>$1');

  // 7) Mobile-Navigation neu aufbauen
  html = html.replace(
    /<ul class="mobile-nav__list">[\s\S]*?<\/ul>(\s*<\/div>\s*<div class="mobile-nav__foot">)/,
    buildMobileNav() + '$1');

  // 8) Mobile-Foot-CTA → „Anliegen schildern"
  html = html.replace(
    /<a class="btn btn--primary btn--block" href="kontakt\.html#termin">Termin anfragen<\/a>/,
    '<a class="btn btn--primary btn--block" href="kontakt.html">Anliegen schildern</a>');

  // 9) Footer-Schnelllinks
  html = html.replace(
    /<div class="footer-col">\s*<h2 class="footer-col__title">Leistungen<\/h2>[\s\S]*?<\/div>(\s*<div class="footer-col site-footer__col--contact">)/,
    FOOTER_COLS + '$1');

  if (html !== before) {
    await writeFile(path, html, 'utf8');
    return true;
  }
  return false;
}

const files = (await readdir(WEBSITE)).filter((f) => f.endsWith('.html'));
let changed = 0;
for (const f of files) {
  const ok = await migrate(f);
  console.log(`${ok ? '✓' : '·'} ${f}`);
  if (ok) changed++;
}
console.log(`\n${changed}/${files.length} Dateien migriert.`);
