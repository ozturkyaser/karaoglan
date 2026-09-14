'use strict';

/**
 * anfrage controller
 *
 * Öffentlicher create-Handler für die Website-Formulare:
 *   - Kontaktformular      (art = kontakt)   — kontakt.html
 *   - Terminanfrage        (art = termin)    — kontakt.html
 *   - Bewerbungsformulare  (art = bewerbung) — karriere-*.html
 *
 * Vertrag (öffentlich, siehe routes/anfrage.js):
 *   POST /api/anfragen
 *   a) application/json      { data: { … } }  — Anfrage ohne Dateien
 *   b) multipart/form-data   Felder wie unten + Dateien im Feld `anhaenge`
 *
 *   Felder: name*, email*, nachricht* (bei Bewerbungen alternativ
 *   `anschreiben`), art, telefon, anliegen, kontaktweg, rueckruf, stelle,
 *   wunschtermin1_datum, wunschtermin1_zeit, wunschtermin2_datum,
 *   wunschtermin2_zeit, quelle, website (Honeypot — muss leer sein)
 *
 *   Antwort 200: { ok: true }
 *   Antwort 400: { error: { message } }  — Validierungsfehler (auch Dateien)
 *   Antwort 429: { error: { message } }  — zu viele Anfragen
 *
 * Schutzmechanismen:
 *   - Honeypot-Spamschutz (`website`-Feld) — still „erfolgreich" abbrechen
 *   - einfaches Rate-Limit pro Absender (In-Memory) + globale Upload-Bremse
 *   - serverseitige Pflichtfeld-/Format-Validierung, Längenlimit Nachricht
 *   - Datei-Prüfung (Typ, Signatur, Größe, Anzahl) im Service `anhaenge`
 *   - anschließend (best effort) SMTP-Benachrichtigung an Admin + Kunde
 *     (Mailfehler dürfen das Speichern NICHT scheitern lassen)
 */

const { createCoreController } = require('@strapi/strapi').factories;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NACHRICHT_MAX = 5000;
const ARTEN = ['kontakt', 'termin', 'bewerbung'];

// --- Rate-Limit (In-Memory, pro Strapi-Prozess) -----------------------------
// Bewusst schlicht gehalten: kein Redis, keine Persistenz. Es geht darum,
// massenhaftes Absenden (und damit das Vollschreiben der Dateiablage) zu
// bremsen, nicht um einen DDoS-Schutz — der gehört vor den Reverse-Proxy.
const RL_WINDOW_MS = 10 * 60 * 1000; // 10 Minuten
const RL_MAX_PER_KEY = 5; // Anfragen je Absender im Fenster
const RL_UPLOAD_WINDOW_MS = 60 * 60 * 1000; // 1 Stunde
const RL_MAX_UPLOADS_GLOBAL = 60; // Anfragen MIT Dateien insgesamt pro Stunde

const rlHits = new Map(); // key -> number[] (Zeitstempel)
let rlUploadHits = [];

function prune(list, windowMs, now) {
  return list.filter((t) => now - t < windowMs);
}

/**
 * Absender-Schlüssel. Live steht Caddy davor, deshalb zählt der erste
 * Eintrag aus X-Forwarded-For; ohne Proxy die Socket-IP. Der Header ist
 * fälschbar — das Limit ist eine Bremse, kein Wall.
 */
function clientKey(ctx) {
  const xff = ctx.request.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) return xff.split(',')[0].trim().slice(0, 64);
  return String(ctx.request.ip || ctx.ip || 'unbekannt').slice(0, 64);
}

/** true = darf durch; false = Limit erreicht. */
function checkRateLimit(ctx, hasFiles) {
  const now = Date.now();
  const key = clientKey(ctx);

  // Speicher klein halten: abgelaufene Schlüssel entfernen.
  if (rlHits.size > 5000) {
    for (const [k, list] of rlHits) {
      const kept = prune(list, RL_WINDOW_MS, now);
      if (kept.length === 0) rlHits.delete(k);
      else rlHits.set(k, kept);
    }
  }

  const hits = prune(rlHits.get(key) || [], RL_WINDOW_MS, now);
  if (hits.length >= RL_MAX_PER_KEY) {
    rlHits.set(key, hits);
    return false;
  }

  if (hasFiles) {
    rlUploadHits = prune(rlUploadHits, RL_UPLOAD_WINDOW_MS, now);
    if (rlUploadHits.length >= RL_MAX_UPLOADS_GLOBAL) return false;
    rlUploadHits.push(now);
  }

  hits.push(now);
  rlHits.set(key, hits);
  return true;
}

function str(v) {
  return v === undefined || v === null ? '' : String(v);
}

function truthy(v) {
  return v === true || v === 'true' || v === 'on' || v === 1 || v === '1';
}

/** Leerer String -> null, sonst getrimmter/gekürzter Wert. */
function clean(v, max) {
  const s = str(v).trim();
  if (!s) return null;
  return max ? s.slice(0, max) : s;
}

/** Datumsfeld: leerer/ungültiger Wert -> null. */
function cleanDate(v) {
  const s = str(v).trim();
  if (!s) return null;
  // erwartet YYYY-MM-DD (aus <input type="date">)
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

/**
 * Multipart liefert Werte je nach Anzahl als String oder Array —
 * wir nehmen immer den ersten Wert.
 */
function first(v) {
  return Array.isArray(v) ? v[0] : v;
}

module.exports = createCoreController('api::anfrage.anfrage', ({ strapi }) => ({
  async create(ctx) {
    const anhaengeService = strapi.service('api::anfrage.anhaenge');
    const body = (ctx.request && ctx.request.body) || {};
    const source = body.data && typeof body.data === 'object' ? body.data : body;

    // Bei multipart sind alle Werte Strings (oder String-Arrays).
    const raw = new Proxy(source, {
      get(target, prop) {
        return first(target[prop]);
      },
    });

    const uploaded = anhaengeService.collect(ctx.request.files);
    // Ab hier gilt: vor JEDEM return müssen die Temp-Dateien weg
    // (die Strapi-Body-Middleware räumt nur das Feld `files` auf).
    const done = async (fn) => {
      try {
        return await fn();
      } finally {
        await anhaengeService.cleanupTemp(uploaded);
      }
    };

    return done(async () => {
      // --- Rate-Limit ---
      if (!checkRateLimit(ctx, uploaded.length > 0)) {
        strapi.log.warn('[anfrage] Rate-Limit erreicht — Anfrage abgewiesen.');
        ctx.status = 429;
        ctx.body = {
          error: {
            status: 429,
            name: 'TooManyRequests',
            message:
              'Es sind zu viele Anfragen in kurzer Zeit eingegangen. Bitte versuchen Sie es in einigen Minuten erneut oder rufen Sie uns an.',
          },
        };
        return;
      }

      // --- Honeypot: von Bots ausgefülltes verstecktes Feld -> still abbrechen ---
      if (str(raw.website).trim() !== '') {
        ctx.body = { ok: true };
        return;
      }

      // --- Validierung ---
      const name = clean(raw.name, 200);
      const email = clean(raw.email, 200);
      // Bewerbungsformulare senden den Fließtext im Feld `anschreiben`.
      const nachrichtRaw = str(raw.nachricht) || str(raw.anschreiben);
      const nachricht = nachrichtRaw.trim();
      const art = ARTEN.includes(str(raw.art)) ? str(raw.art) : 'kontakt';

      // Hinweis (Kundenfassung 11, 14.09.2026): Die frühere Pflicht-Einwilligungs-Checkbox
      // wurde aus allen Formularen entfernt. Rechtsgrundlage der Verarbeitung ist
      // Art. 6 Abs. 1 lit. b bzw. lit. f DSGVO (Anbahnung/Durchführung eines Mandats),
      // nicht mehr eine Einwilligung nach lit. a. Ein Einwilligungs-Flag wird deshalb
      // nicht mehr verlangt und auch nicht mehr geprüft.
      if (!name || !email || !EMAIL_RE.test(email) || !nachricht) {
        return ctx.badRequest(
          'Ungültige Anfrage: Name, eine gültige E-Mail-Adresse und eine Nachricht sind erforderlich.'
        );
      }
      if (nachrichtRaw.length > NACHRICHT_MAX) {
        return ctx.badRequest(`Die Nachricht ist zu lang (max. ${NACHRICHT_MAX} Zeichen).`);
      }
      // Bewerbungen ohne Unterlagen: das Formular verlangt sie (required),
      // serverseitig bestehen wir bewusst NICHT darauf — eine Bewerbung soll
      // nicht verloren gehen, nur weil der Upload nicht geklappt hat.

      // --- Dateien prüfen und in die private Ablage schreiben ---
      const stored = await anhaengeService.store(uploaded);
      if (!stored.ok) {
        return ctx.badRequest(stored.message);
      }
      const anhaenge = stored.anhaenge;

      const data = {
        art,
        name,
        email,
        telefon: clean(raw.telefon, 80),
        anliegen: clean(raw.anliegen, 200),
        nachricht: nachrichtRaw.slice(0, NACHRICHT_MAX),
        kontaktweg: clean(raw.kontaktweg, 80),
        rueckruf: truthy(raw.rueckruf),
        wunschtermin1_datum: cleanDate(raw.wunschtermin1_datum),
        wunschtermin1_zeit: clean(raw.wunschtermin1_zeit, 80),
        wunschtermin2_datum: cleanDate(raw.wunschtermin2_datum),
        wunschtermin2_zeit: clean(raw.wunschtermin2_zeit, 80),
        stelle: clean(raw.stelle, 200),
        status: 'neu',
        gelesen: false,
        eingegangen_am: new Date(),
        quelle: clean(raw.quelle, 200),
        anhaenge,
      };

      let entry;
      try {
        entry = await strapi.documents('api::anfrage.anfrage').create({ data });
      } catch (err) {
        strapi.log.error(`[anfrage] Speichern fehlgeschlagen: ${err.message}`);
        // Bereits abgelegte Dateien wieder entfernen — sonst bleiben
        // verwaiste Mandatsunterlagen ohne Datensatz liegen.
        await anhaengeService.remove(anhaenge);
        return ctx.internalServerError(
          'Ihre Anfrage konnte nicht gespeichert werden. Bitte versuchen Sie es später erneut.'
        );
      }

      if (anhaenge.length > 0) {
        strapi.log.info(
          `[anfrage] ${anhaenge.length} Anhang/Anhänge vertraulich abgelegt (Anfrage ${entry && entry.documentId}).`
        );
      }

      // --- Mailversand (best effort — darf das Speichern nie scheitern lassen) ---
      try {
        await strapi.service('api::anfrage.anfrage').sendNotifications(data);
      } catch (err) {
        strapi.log.error(
          `[anfrage] Mailversand fehlgeschlagen (Anfrage ${entry && entry.documentId} wurde trotzdem gespeichert): ${err.message}`
        );
      }

      ctx.body = { ok: true };
    });
  },
}));
