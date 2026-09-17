#!/usr/bin/env node
// Endkontrolle „Internetseite – Feinschliff 3" (Kundendokument vom 17.09.2026).
// Prüft den Zielzustand der neun Streichungen und der drei Umbauten.
// Nutzung: node scripts/check-f12.mjs   ·   node scripts/check-f12.mjs dist
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.argv[2] || 'website';
const de = fs.readdirSync(ROOT).filter(f => f.endsWith('.html')).map(f => path.join(ROOT, f));
const read = (f) => fs.readFileSync(f, 'utf8');
const head = (html) => html.slice(0, html.indexOf('<footer') === -1 ? html.length : html.indexOf('<footer'));

const results = [];
const check = (label, bad) => results.push([label, bad]);

// --- F12-1  Träger-Subline am Kopf-Logo gestrichen (im Footer bleibt sie) ----
check('F12-1  Kopf-Logo ohne Träger-Subline',
  de.filter(f => head(read(f)).includes('logo__sub--traeger')));
check('F12-1b Footer-Logo trägt die Subline weiter',
  de.filter(f => !read(f).slice(read(f).indexOf('<footer')).includes('Rechtsanwälte Karaoglan und Kuzu')));

// --- F12-3  Mietrecht-Listenpunkt entfällt ----------------------------------
check('F12-3  kein Mietrecht-Leistungspunkt',
  de.filter(f => /<li[^>]*>\s*Mietrecht:/.test(read(f))));

// --- F12-4  Zielgruppen-Kasten wurde nie gebaut und darf nicht kommen -------
check('F12-4  kein Zielgruppen-Kasten',
  de.filter(f => /Für wen ist diese Leistung relevant/.test(read(f))));

// --- F12-5  „Steuerberatung" nicht mehr als Navigations-/Bereichslabel ------
check('F12-5  keine Mega-Menü-Spalte „Steuerberatung"',
  de.filter(f => /mega-menu__col-title[^>]*>\s*Steuerberatung/.test(read(f))));
check('F12-5b keine Mobil-Navigationsgruppe „Steuerberatung"',
  de.filter(f => /mobile-nav__sub-group">Steuerberatung</.test(read(f))));
check('F12-5c kein Footer-Link „Steuerberatung"',
  de.filter(f => /<li><a href="steuerberatung\.html">Steuerberatung<\/a><\/li>/.test(read(f))));
check('F12-5d keine Overline „Steuerberatung"',
  de.filter(f => /class="overline">Steuerberatung</.test(read(f))));
check('F12-5e kein Brotkrümel „Steuerberatung"',
  de.filter(f => /<a href="steuerberatung\.html">Steuerberatung<\/a>/.test(read(f))));

// --- F12-5f  Steuererklärung hängt jetzt unter „Steuern" --------------------
check('F12-5f Steuererklärung im Steuern-Menü',
  de.filter(f => read(f).includes('mega-menu__col-title') &&
                 !read(f).includes('href="steuerberatung-steuererklaerung.html">Steuererklärung')));

// --- F12-6  Steuerstrafrecht: Reihenfolge + freigegebene Mobilnummer --------
{
  const f = path.join(ROOT, 'steuern-steuerstrafrecht.html');
  if (fs.existsSync(f)) {
    const html = read(f);
    // Nur echte <h2> auswerten — die Meta-Description nennt dieselben Begriffe.
    const h2 = [...html.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map(m => m[1].trim());
    const soll = ['Der Vorwurf der Steuerhinterziehung', 'Ermittlungsverfahren', 'Durchsuchung', 'Selbstanzeige'];
    const ist = h2.filter(t => soll.includes(t));
    check('F12-6  H2-Reihenfolge Steuerstrafrecht',
      ist.join('|') === soll.join('|') ? [] : [`${f} → ${ist.join(' · ') || 'keine Treffer'}`]);
    check('F12-6b Mobilnummer auf der Steuerstrafrecht-Seite freigegeben',
      /0176\s?70235142/.test(html) ? [] : [f]);
  }
}

// --- F12-7  Sprachumschalter DE | TR | ENG ----------------------------------
check('F12-7  ENG im Sprachumschalter',
  de.filter(f => !read(f).includes('href="en/index.html"')));
check('F12-7b hreflang="en" gesetzt',
  de.filter(f => !read(f).includes('hreflang="en"')));
check('F12-7c englische Seite vorhanden',
  fs.existsSync(path.join(ROOT, 'en', 'index.html')) ? [] : ['en/index.html fehlt']);

// --- Ausgabe ----------------------------------------------------------------
let fails = 0;
for (const [label, bad] of results) {
  if (bad.length) { fails++; console.log(`FEHLER  ${label}\n        ${bad.join('\n        ')}`); }
  else console.log(`OK      ${label}`);
}
console.log(`\n${results.length - fails}/${results.length} Prüfungen bestanden (Quelle: ${ROOT}/)`);
process.exit(fails ? 1 : 0);
