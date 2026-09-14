#!/usr/bin/env node
// -----------------------------------------------------------------------------
// scripts/deploy/rebuild-listener.mjs
//
// Kleiner, abhängigkeitsfreier HTTP-Listener (nur Node-Builtins), der auf
// 127.0.0.1:<PORT> lauscht und bei einem Strapi-Webhook ("entry.publish" usw.)
// den statischen Frontend-Rebuild auslöst (scripts/deploy/post-deploy.sh).
//
// HINTERGRUND
//   Das Frontend (https://omer.ventureyoungs.de) ist STATISCH aus Strapi gebaut.
//   Ein "Publish" im Strapi-Admin ändert nur die Strapi-DB/-API — die statischen
//   HTML-Dateien bleiben unverändert, bis ein Rebuild läuft. Dieser Dienst macht
//   den Rebuild automatisch: Strapi ruft per Webhook -> wir bauen + spiegeln.
//
// SICHERHEIT
//   - Bindet NUR an 127.0.0.1 (kein öffentlicher Vhost). Strapi läuft auf
//     demselben Host und kann den Webhook serverseitig aufrufen.
//   - Zusätzlich Shared-Secret: Strapi sendet Header  x-rebuild-secret: <SECRET>.
//     Stimmt es nicht (oder fehlt), -> 401, kein Rebuild.
//
// VERHALTEN
//   - Debounce: viele Publish-Events kurz hintereinander (z.B. mehrere Felder)
//     lösen NUR EINEN Rebuild aus (Sammelfenster DEBOUNCE_MS).
//   - Läuft gerade ein Rebuild und kommt ein neues Event rein, wird genau EIN
//     weiterer Rebuild nachgezogen — kein Publish geht verloren.
//
// ENV
//   PORT                      Default 9020
//   HOST                      Default 127.0.0.1
//   REBUILD_SECRET            PFLICHT — Shared-Secret (sonst startet der Dienst nicht)
//   PROJECT_ROOT              z.B. /var/www/omerkara-src   (Repo-Snapshot)
//   WEBROOT                   z.B. /var/www/omerkara       (öffentliches Webroot)
//   STRAPI_URL                Default http://127.0.0.1:9015
//   STRAPI_PUBLIC_READ_TOKEN  optional — an post-deploy.sh durchgereicht
//   DEBOUNCE_MS               Default 8000
//   POST_DEPLOY               Pfad zu post-deploy.sh (Default: neben dieser Datei)
// -----------------------------------------------------------------------------

import http from 'node:http';
import { spawn } from 'node:child_process';
import { timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

const PORT = parseInt(process.env.PORT || '9020', 10);
const HOST = process.env.HOST || '127.0.0.1';
const SECRET = process.env.REBUILD_SECRET || '';
const PROJECT_ROOT = process.env.PROJECT_ROOT || '/var/www/omerkara-src';
const WEBROOT = process.env.WEBROOT || '/var/www/omerkara';
const STRAPI_URL = process.env.STRAPI_URL || 'http://127.0.0.1:9015';
const PUBLIC_READ_TOKEN = process.env.STRAPI_PUBLIC_READ_TOKEN || '';
const DEBOUNCE_MS = parseInt(process.env.DEBOUNCE_MS || '8000', 10);
const POST_DEPLOY = process.env.POST_DEPLOY || join(__dirname, 'post-deploy.sh');

function log(...args) {
  console.log(`[rebuild-listener] ${new Date().toISOString()}`, ...args);
}

if (!SECRET) {
  console.error('[rebuild-listener] FATAL: REBUILD_SECRET ist nicht gesetzt. Abbruch.');
  process.exit(1);
}

// ---- Secret-Vergleich (timing-safe) -----------------------------------------

function secretOk(given) {
  if (typeof given !== 'string' || given.length === 0) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(SECRET);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

// ---- Rebuild-Steuerung (Debounce + Single-Flight + Nachzieher) --------------

let debounceTimer = null;
let running = false;
let rerunPending = false;

function scheduleRebuild(reason) {
  if (running) {
    // Läuft schon -> genau einen Nachlauf vormerken (kein Publish geht verloren).
    rerunPending = true;
    log(`Rebuild läuft bereits — Nachlauf vorgemerkt (Auslöser: ${reason}).`);
    return;
  }
  if (debounceTimer) clearTimeout(debounceTimer);
  log(`Rebuild geplant in ${DEBOUNCE_MS}ms (Auslöser: ${reason}).`);
  debounceTimer = setTimeout(runRebuild, DEBOUNCE_MS);
}

function runRebuild() {
  debounceTimer = null;
  running = true;
  rerunPending = false;
  log(`Starte Rebuild: bash ${POST_DEPLOY}`);

  const child = spawn('bash', [POST_DEPLOY], {
    env: {
      ...process.env,
      PROJECT_ROOT,
      WEBROOT,
      STRAPI_URL,
      STRAPI_PUBLIC_READ_TOKEN: PUBLIC_READ_TOKEN,
    },
    stdio: ['ignore', 'inherit', 'inherit'],
  });

  child.on('close', (code) => {
    running = false;
    if (code === 0) {
      log('Rebuild fertig (exit 0) — Frontend aktualisiert.');
    } else {
      log(`WARN: Rebuild endete mit exit ${code} — Webroot blieb ggf. unverändert.`);
    }
    if (rerunPending) {
      log('Nachlauf wird ausgeführt (es kam ein Publish während des Rebuilds).');
      scheduleRebuild('rerun-pending');
    }
  });

  child.on('error', (err) => {
    running = false;
    log('FEHLER beim Starten des Rebuilds:', err.message);
  });
}

// ---- HTTP-Server -------------------------------------------------------------

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && (req.url === '/health' || req.url === '/')) {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true, running, service: 'omerkara-rebuild-listener' }));
    return;
  }

  // Akzeptiert /rebuild (direkt) UND /internal/rebuild (über Caddy-Vhost geroutet).
  if (req.method === 'POST' && req.url && /(^|\/)rebuild(\/|\?|$)/.test(req.url)) {
    if (!secretOk(req.headers['x-rebuild-secret'])) {
      log(`401 — fehlendes/falsches x-rebuild-secret (von ${req.socket.remoteAddress}).`);
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: 'unauthorized' }));
      return;
    }
    // Body verwerfen (Strapi schickt das Event-JSON; wir brauchen es nicht).
    req.resume();
    req.on('end', () => {
      scheduleRebuild('strapi-webhook');
      res.writeHead(202, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true, queued: true }));
    });
    return;
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ ok: false, error: 'not found' }));
});

server.listen(PORT, HOST, () => {
  log(`lauscht auf http://${HOST}:${PORT}  (POST /rebuild, GET /health)`);
  log(`PROJECT_ROOT=${PROJECT_ROOT}  WEBROOT=${WEBROOT}  STRAPI_URL=${STRAPI_URL}  DEBOUNCE_MS=${DEBOUNCE_MS}`);
});

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    log(`${sig} empfangen — fahre herunter.`);
    server.close(() => process.exit(0));
  });
}
