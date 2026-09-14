#!/usr/bin/env node
/**
 * diff-html.mjs — vergleicht `website/` und `dist/` und gibt eine
 * kurze Übersicht der Unterschiede aus.
 *
 * Normalisierung tolerant gegenüber Whitespace-, Entity- und
 * Cheerio-Serialisierungs-Unterschieden:
 *
 *   - HTML-Entities `&middot;` `&ndash;` `&mdash;` `&amp;` `&nbsp;` `&laquo;`
 *     `&raquo;` werden in ihre Unicode-Form überführt.
 *   - Self-closing-Tags (`<polyline ... />`) werden auf Long-Form
 *     (`<polyline ...></polyline>`) gebracht — diese Anpassung macht
 *     Cheerio standardmäßig.
 *   - Boolean-Attribute (`crossorigin`) werden auf die `=""`-Form normalisiert.
 *   - `<!DOCTYPE html>\n<html` wird auf `<!DOCTYPE html><html` reduziert
 *     (Cheerio entfernt diesen Whitespace).
 *   - Mehrfache Whitespace-/Zeilenumbrüche werden auf einzelnes Leerzeichen
 *     reduziert.
 *
 * Nur Inhaltsunterschiede führen zu DIFF — bloße Whitespace-/Entity-/
 * Serialisierungs-Unterschiede gelten als OK.
 *
 * Aufruf:
 *   node scripts/diff-html.mjs
 */

import { readdir, readFile, stat } from 'node:fs/promises';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WEBSITE = join(ROOT, 'website');
const DIST = join(ROOT, 'dist');

const VOID_BUT_NOT_REALLY = [
  // SVG-Tags, die im HTML-Mode keine void-Elements sind.
  'polyline', 'path', 'line', 'circle', 'rect', 'polygon', 'ellipse',
  'use', 'g', 'defs', 'mask', 'symbol', 'pattern', 'linearGradient',
  'radialGradient', 'stop', 'clipPath', 'text', 'tspan', 'textPath',
  'foreignObject',
];

async function listHtml(dir) {
  const out = [];
  async function walk(d) {
    const entries = await readdir(d, { withFileTypes: true });
    for (const e of entries) {
      const p = join(d, e.name);
      if (e.isDirectory()) await walk(p);
      else if (e.isFile() && e.name.endsWith('.html')) out.push(p);
    }
  }
  await walk(dir);
  return out;
}

function normalize(input) {
  let s = input.replace(/\r\n/g, '\n');

  // Self-closing → Long-form für die obigen SVG-Tags
  for (const tag of VOID_BUT_NOT_REALLY) {
    const re = new RegExp(`<(${tag})\\b([^>]*?)\\s*/>`, 'g');
    s = s.replace(re, `<$1$2></${tag}>`);
  }

  // Boolean-Attribute auf =""
  const boolAttrs = [
    'crossorigin', 'async', 'defer', 'novalidate', 'hidden', 'required',
    'disabled', 'readonly', 'checked', 'selected', 'multiple', 'autofocus',
    'autoplay', 'loop', 'muted', 'controls', 'open', 'reversed', 'inert',
    'data-validate-form', 'data-form-success', 'data-form-error',
    'data-consent-open', 'data-current-year', 'data-validate-input',
    'data-honeypot', 'data-tabs', 'data-tab', 'data-tab-panel',
    'data-no-js', 'data-mega-trigger', 'data-mobile-toggle',
    'data-faq', 'data-accordion-trigger', 'data-accordion-panel',
    // Valueless data-Attribute, die Cheerio bei der Serialisierung auf
    // `=""` normalisiert (reine Serialisierungs-Artefakte, kein Inhalt):
    'data-form-tabs', 'data-consent-save', 'data-consent-close',
    'data-consent-maps-toggle', 'data-map-load', 'data-table',
    'data-map-consent',
  ];
  for (const attr of boolAttrs) {
    const re = new RegExp(`(\\b${attr.replace(/-/g, '\\-')})(?=[\\s>])(?!=)`, 'g');
    s = s.replace(re, `$1=""`);
  }

  // Häufige HTML-Entities → Unicode
  s = s.replace(/&middot;/g, '·')
       .replace(/&ndash;/g, '–')
       .replace(/&mdash;/g, '—')
       .replace(/&nbsp;/g, ' ')
       .replace(/&laquo;/g, '«')
       .replace(/&raquo;/g, '»')
       .replace(/&rsaquo;/g, '›')
       .replace(/&lsaquo;/g, '‹')
       .replace(/&hellip;/g, '…')
       .replace(/&copy;/g, '©')
       .replace(/&reg;/g, '®')
       .replace(/&trade;/g, '™')
       .replace(/&deg;/g, '°')
       .replace(/&sect;/g, '§')
       .replace(/&para;/g, '¶')
       .replace(/&euro;/g, '€')
       .replace(/&pound;/g, '£')
       .replace(/&times;/g, '×')
       .replace(/&divide;/g, '÷')
       .replace(/&plusmn;/g, '±')
       .replace(/&lsquo;/g, '‘')
       .replace(/&rsquo;/g, '’')
       .replace(/&ldquo;/g, '“')
       .replace(/&rdquo;/g, '”')
       .replace(/&bull;/g, '•')
       .replace(/&quot;/g, '"')
       .replace(/&apos;/g, "'")
       // Deutsche Umlaut-/ß-Entities (im Consent-Banner als &auml; etc. notiert,
       // von Cheerio zu Unicode dekodiert):
       .replace(/&auml;/g, 'ä').replace(/&ouml;/g, 'ö').replace(/&uuml;/g, 'ü')
       .replace(/&Auml;/g, 'Ä').replace(/&Ouml;/g, 'Ö').replace(/&Uuml;/g, 'Ü')
       .replace(/&szlig;/g, 'ß').replace(/&agrave;/g, 'à').replace(/&eacute;/g, 'é');

  // Numerische Entities (dezimal & hex) → Unicode. Cheerio dekodiert solche
  // Referenzen beim Serialisieren; das Original schreibt sie teils als
  // `&#8217;` etc. Reine Serialisierungs-Differenz → angleichen.
  s = s.replace(/&#(\d+);/g, (_, n) => {
    try { return String.fromCodePoint(parseInt(n, 10)); } catch { return _; }
  });
  s = s.replace(/&#x([0-9a-fA-F]+);/g, (_, n) => {
    try { return String.fromCodePoint(parseInt(n, 16)); } catch { return _; }
  });

  // & → &amp; (Cheerio escaped & → &amp; — wir vereinheitlichen auf &amp;)
  // Aber nur "freistehende" & (nicht bereits Teil einer Entity)
  s = s.replace(/&(?![a-zA-Z#0-9]+;)/g, '&amp;');

  // DOCTYPE + html zusammenrücken
  s = s.replace(/(<!DOCTYPE[^>]*>)\s+/i, '$1');

  // Mehrfaches Whitespace zu einzelnem Space; Zeilen-Einrückungen weg
  s = s.replace(/[ \t]+/g, ' ').replace(/\n\s+/g, '\n').replace(/\s*\n+\s*/g, '\n');

  // Whitespace zwischen Tags vollständig entfernen (`>\n<` → `><`),
  // damit Cheerio-Serialisierung (entfernt diesen Whitespace standardmäßig)
  // vs. Original-Datei egal ist.
  s = s.replace(/>\s+</g, '><');

  // Verbleibende Zeilenumbrüche (z. B. zwischen zwei Attributen `attr=""\n attr2`
  // im Original, von Cheerio zu einem Leerzeichen serialisiert) auf ein
  // einzelnes Leerzeichen vereinheitlichen. Wird auf beide Seiten identisch
  // angewandt, daher equality-sicher.
  s = s.replace(/\s+/g, ' ');

  return s.trim();
}

async function main() {
  const websiteFiles = await listHtml(WEBSITE);
  const report = [];
  let ok = 0, diff = 0, missing = 0;
  for (const wf of websiteFiles) {
    const rel = relative(WEBSITE, wf);
    // Unterstrich-Präfixe sind reine Build-Templates (z. B. _aktuelles-detail.html),
    // die NICHT direkt nach dist/ kopiert werden → vom Diff ausnehmen.
    if (rel.split(/[\\/]/).some((seg) => seg.startsWith('_'))) continue;
    const df = join(DIST, rel);
    try {
      await stat(df);
    } catch {
      report.push(`MISSING in dist/: ${rel}`);
      missing++;
      continue;
    }
    const w = normalize(await readFile(wf, 'utf8'));
    const d = normalize(await readFile(df, 'utf8'));
    if (w === d) {
      report.push(`OK   ${rel}`);
      ok++;
    } else {
      // Erste abweichende Stelle finden, um sie zu zeigen
      let i = 0;
      while (i < Math.min(w.length, d.length) && w[i] === d[i]) i++;
      const ctx = (str, pos) => str.slice(Math.max(0, pos - 40), Math.min(str.length, pos + 80)).replace(/\n/g, '\\n');
      report.push(`DIFF ${rel}  at byte=${i}  w="${ctx(w, i)}"  d="${ctx(d, i)}"`);
      diff++;
    }
  }
  console.log(report.join('\n'));
  console.log(`\nSumme: ${ok} OK · ${diff} DIFF · ${missing} MISSING`);
  process.exitCode = diff + missing > 0 ? 1 : 0;
}

main().catch((e) => { console.error(e); process.exit(1); });
