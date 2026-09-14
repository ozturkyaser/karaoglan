#!/usr/bin/env node
/**
 * unpublish-f11.mjs — depubliziert (löscht NICHT) einzelne Datensätze.
 *
 * Kundenfassung 11:
 *   • news-article „Steuerfreiheit in der Türkei nach neuem Gesetz"
 *   • news-article „Vermögensauskunft für deutsche Steuerpflichtige …"
 *   • news-article „Abgabefristen für die Steuererklärung 2025 …"
 *   • nav-item „Links" (Header + Footer-Spalte Kanzlei)
 *
 * Die öffentliche REST-API kennt kein „unpublish" (nur DELETE = löschen),
 * deshalb läuft das über die Admin-API — genau derselbe Aufruf, den der
 * „Depublizieren"-Knopf im Strapi-Admin auslöst. Die Datensätze bleiben als
 * Entwurf erhalten und lassen sich jederzeit wieder veröffentlichen.
 *
 * Aufruf:
 *   STRAPI_URL=https://cms.omer.ventureyoungs.de \
 *   STRAPI_ADMIN_EMAIL=… STRAPI_ADMIN_PASSWORD=… \
 *     node cms/scripts/unpublish-f11.mjs [--dry]
 */

const STRAPI_URL = process.env.STRAPI_URL || 'http://127.0.0.1:1337';
const EMAIL = process.env.STRAPI_ADMIN_EMAIL;
const PASSWORD = process.env.STRAPI_ADMIN_PASSWORD;
const DRY = process.argv.includes('--dry');

if (!EMAIL || !PASSWORD) {
  console.error('Fehler: STRAPI_ADMIN_EMAIL / STRAPI_ADMIN_PASSWORD nicht gesetzt.');
  process.exit(1);
}

/** Genau diese Datensätze — identifiziert über fachliche Merkmale, nicht über IDs. */
const TARGETS = [
  { uid: 'api::news-article.news-article', match: (e) => e.slug === 'steuerfreiheit-tuerkei-neues-gesetz' },
  { uid: 'api::news-article.news-article', match: (e) => e.slug === 'vermoegensauskunft-fuer-deutsche-steuerpflichtige-mit-vermoegen-in-der-tuerkei' },
  { uid: 'api::news-article.news-article', match: (e) => e.slug === 'fristen-steuererklaerung-2025' },
  { uid: 'api::nav-item.nav-item', match: (e) => e.area === 'header' && e.target_slug === 'links' },
  { uid: 'api::nav-item.nav-item', match: (e) => e.area === 'footer-kanzlei' && e.target_slug === 'links' },
];

let JWT = null;

async function admin(method, path, body) {
  const res = await fetch(new URL(path, STRAPI_URL), {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(JWT ? { Authorization: `Bearer ${JWT}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}

async function main() {
  console.log(`Depublizieren → ${STRAPI_URL}${DRY ? '   [DRY-RUN]' : ''}`);
  const login = await admin('POST', '/admin/login', { email: EMAIL, password: PASSWORD });
  JWT = login.data.token;

  const cache = new Map();
  const listOf = async (uid) => {
    if (!cache.has(uid)) {
      const res = await admin('GET', `/content-manager/collection-types/${uid}?page=1&pageSize=200`);
      cache.set(uid, res.results || []);
    }
    return cache.get(uid);
  };

  for (const t of TARGETS) {
    const rows = await listOf(t.uid);
    const hits = rows.filter(t.match);
    if (hits.length === 0) { console.log(`  ! ${t.uid}: kein Treffer`); continue; }
    for (const e of hits) {
      const label = e.title || e.label || e.slug || e.documentId;
      // Die Content-Manager-Liste liefert den Entwurf (publishedAt: null); den
      // Veröffentlichungszustand trägt `status` ('published' | 'draft' | 'modified').
      if (e.status === 'draft') { console.log(`  = ${t.uid} „${label}" ist bereits depubliziert`); continue; }
      console.log(`  → ${t.uid} „${label}" (${e.documentId}) depublizieren`);
      if (DRY) continue;
      await admin('POST', `/content-manager/collection-types/${t.uid}/${e.documentId}/actions/unpublish`, {});
    }
  }
  console.log('\nFertig. Die Datensätze bleiben als Entwurf erhalten.');
}

main().catch((e) => { console.error('\nFehlgeschlagen:', e.message); process.exit(1); });
