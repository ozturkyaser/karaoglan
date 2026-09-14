#!/usr/bin/env node
/**
 * Gezielte Migration der Rechtstexte in Strapi (Impressum + Datenschutz).
 *
 * Hebt den vollständigen Fließtext (`.prose` OHNE das gelbe „Hinweis für den
 * Kunden"-Banner) aus den statischen Referenzseiten
 *   - website/impressum.html
 *   - website/datenschutz.html
 * und schreibt ihn als EIN Richtext-Feld in die jeweilige Single-Type-Tabelle:
 *   - legal-impressum.content_block  ← komplette Impressum-Prosa
 *   - legal-datenschutz.body         ← komplette Datenschutz-Prosa
 *
 * Danach rendert der statische Build (scripts/build-from-strapi.mjs) beide
 * Seiten aus diesen Feldern (Quelle der Wahrheit = CMS) und sie sind im
 * Strapi-Admin vollständig editierbar. Optik bleibt unverändert — derselbe
 * Text inkl. der gelben Platzhalter-Markierungen, nur jetzt aus dem CMS.
 *
 * WICHTIG: anders als seed.mjs fasst dieses Skript NUR diese zwei Felder an.
 * Alle übrigen (ggf. im Admin gepflegten) Inhalte bleiben unberührt.
 * Idempotent: erneutes Ausführen schreibt denselben Text erneut.
 *
 * Es gibt KEINE Schema-Änderung → KEIN Strapi-Admin-Build (`npm run build`)
 * nötig → kein OOM-Risiko. Nach dem Lauf genügt ein Frontend-Rebuild
 * (im Projekt-Root `npm run build`) bzw. der Auto-Rebuild nach „Veröffentlichen".
 *
 * Aufruf (lokal):
 *   cd cms
 *   STRAPI_URL=http://127.0.0.1:1337 STRAPI_SEED_TOKEN=xxx node scripts/migrate-legal-to-cms.mjs
 * Aufruf (live, auf dem Droplet):
 *   STRAPI_URL=http://127.0.0.1:9015 STRAPI_SEED_TOKEN=<full-access-token> \
 *     node scripts/migrate-legal-to-cms.mjs
 */

import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const __dirname = dirname(fileURLToPath(import.meta.url));
const WEBSITE = join(__dirname, '..', '..', 'website');

const STRAPI_URL = process.env.STRAPI_URL || 'http://127.0.0.1:1337';
const TOKEN = process.env.STRAPI_SEED_TOKEN || process.env.SEED_API_TOKEN;

if (!TOKEN) {
  console.error('Fehler: STRAPI_SEED_TOKEN (oder SEED_API_TOKEN) nicht gesetzt.');
  console.error('Lege in Strapi-Admin einen Full-Access-API-Token an und exportiere ihn.');
  process.exit(1);
}

/**
 * Hebt die Prosa einer Legal-Seite als HTML-String — ohne das
 * „Hinweis für den Kunden"-Banner (.notice), das der Build separat über
 * `renderHandoffNotice()` verwaltet (sonst stünde es nach der Migration
 * doppelt auf der Seite).
 */
async function liftProse(file) {
  const html = await readFile(join(WEBSITE, file), 'utf8');
  const $ = cheerio.load(html, { decodeEntities: false });
  const prose = $('.prose').first();
  if (!prose.length) throw new Error(`${file}: kein .prose-Container gefunden`);
  const clone = prose.clone();
  clone.find('.notice').remove();
  const out = (clone.html() || '').trim();
  if (!out) throw new Error(`${file}: leere Prosa nach Banner-Entfernung`);
  return out;
}

async function putSingle(uid, data) {
  const url = new URL(`/api/${uid}`, STRAPI_URL);
  url.searchParams.set('locale', 'de');
  url.searchParams.set('status', 'published');
  const res = await fetch(url, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ data }),
  });
  if (!res.ok) throw new Error(`PUT /api/${uid} → ${res.status}: ${await res.text()}`);
  console.log(`  ✓ ${uid} aktualisiert (de, published)`);
}

async function main() {
  console.log(`Migration Rechtstexte → ${STRAPI_URL}`);

  const impressum = await liftProse('impressum.html');
  console.log(`  • Impressum-Prosa:    ${impressum.length} Zeichen`);
  await putSingle('legal-impressum', { content_block: impressum });

  const datenschutz = await liftProse('datenschutz.html');
  console.log(`  • Datenschutz-Prosa:  ${datenschutz.length} Zeichen`);
  await putSingle('legal-datenschutz', { body: datenschutz });

  console.log('\nFertig. Inhalte liegen jetzt in Strapi und sind im Admin editierbar.');
  console.log('Nächster Schritt: Frontend-Rebuild (Projekt-Root: npm run build) bzw.');
  console.log('in Strapi einmal „Veröffentlichen" auslösen → Auto-Rebuild übernimmt.');
}

main().catch((e) => {
  console.error('\nMigration fehlgeschlagen:', e.message);
  process.exit(1);
});
