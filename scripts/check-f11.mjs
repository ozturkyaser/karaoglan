#!/usr/bin/env node
// Endkontrolle Kundenfassung 11: sucht Resttreffer verbotener/veralteter Formulierungen.
// Nutzung: node scripts/check-f11.mjs
import fs from 'node:fs';
import path from 'node:path';

const W = 'website';
const files = [
  ...fs.readdirSync(W).filter(f => f.endsWith('.html')).map(f => path.join(W, f)),
  path.join(W, 'tr', 'index.html'),
];

const RULES = [
  ['Fachanwalt',                        /Fachanwalt|Fachanwaltl|Fachanwaltsordnung|FAO\b/i],
  ['Alte Firmierung',                   /Rechts- und Steuerkanzlei/],
  ['Label "Türkisches Recht"',          /Türkisches Recht|Türkischen Recht/],
  ['Werbesatz Steuervorteile',          /Maximieren Sie Ihre Steuervorteile/i],
  ['Tippfehler "bleibt Ihnen den"',     /bleibt Ihnen den Rücken frei/i],
  ['Platzhalter-Text',                  /Gestalteter Platzhalter|Portrait folgt|Platzhalterbild|Lorem ipsum/i],
  ['Hinweis-Kasten für den Kunden',     /Hinweis für den Kunden/],
  ['EU-Streitschlichtung',              /EU-Streitschlichtung|ec\.europa\.eu\/consumers\/odr/],
  ['Einwilligungs-Checkbox',            /name="datenschutz"[^>]*required|willige in die Verarbeitung ein/i],
  ['Notfall-Mobilnummer',               /0176\s?70235142|017670235142/],
  ['Steuerberater-Anmutung',            /Steuerberatungsgesellschaft|unsere Steuerberater|als Ihr Steuerberater|bestellter Steuerberater/i],
  ['"Links" noch in Navigation',        /(main-nav__link|mobile-nav__link)"[^>]*href="links\.html"/],
  ['tr: alte Bürobezeichnung',          /Hukuk ve Vergi Bürosu/],
  ['tr: "mandan"',                      /\bmandan(?:lar)?(?:ımız|ınız|ı|a|ın)?\b/],
  ['tr: "Uzman Avukatı"',               /Uzman Avukat/],
];

let total = 0;
for (const file of files) {
  if (!fs.existsSync(file)) continue;
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const hits = [];
  lines.forEach((l, i) => {
    for (const [label, re] of RULES) {
      if (re.test(l)) hits.push(`  ${String(i + 1).padStart(4)}  [${label}] ${l.trim().slice(0, 130)}`);
    }
  });
  if (hits.length) { total += hits.length; console.log(`\n${file}`); console.log(hits.join('\n')); }
}

// Pflicht-Elemente, die auf JEDER deutschen Seite vorhanden sein müssen
console.log('\n--- Pflichtprüfung (BGH-Firmierungsauflage) ---');
const de = files.filter(f => !f.includes('/tr/'));
const missSub = de.filter(f => !fs.readFileSync(f, 'utf8').includes('Rechtsanwälte Karaoglan und Kuzu'));
const missFoot = de.filter(f => !fs.readFileSync(f, 'utf8').includes('Rechtsanwalt Ömer Karaoglan | Rechtsanwalt Onur Kuzu'));
console.log(missSub.length  ? `FEHLT Logo-Subline:   ${missSub.join(', ')}`   : 'OK  Logo-Subline auf allen ' + de.length + ' Seiten');
console.log(missFoot.length ? `FEHLT Footer-Zeile:   ${missFoot.join(', ')}` : 'OK  Footer-Berufsträgerzeile auf allen ' + de.length + ' Seiten');

console.log(`\nResttreffer gesamt: ${total}`);
process.exit(0);
