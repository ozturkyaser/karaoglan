'use strict';

/**
 * anfrage service — SMTP-Benachrichtigung zur Laufzeit.
 *
 * Der Transport wird bei jedem Versand FRISCH aus dem Single-Type
 * `smtp-einstellung` gebaut (kein globaler Email-Provider), damit der
 * Inhaber Host/Zugangsdaten jederzeit im Admin ändern kann, ohne Strapi
 * neu zu starten. Ist die Einstellung inaktiv oder unvollständig, wird
 * ohne Fehler übersprungen — die Anfrage ist dann bereits gespeichert.
 */

const { createCoreService } = require('@strapi/strapi').factories;
const nodemailer = require('nodemailer');

function v(x) {
  return x === undefined || x === null ? '' : String(x);
}

function fmtDatum(d) {
  const s = v(d).trim();
  if (!s) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : s;
}

/** Lesbare Größenangabe für die Anhang-Liste in der Mail. */
function fmtBytes(bytes) {
  const n = Number(bytes || 0);
  if (!n) return '';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

/** "2 Dateien: bescheid.pdf (1,2 MB), foto.jpg (300 KB)" */
function anhaengeSummary(anhaenge) {
  const list = Array.isArray(anhaenge) ? anhaenge : [];
  if (list.length === 0) return '';
  const namen = list
    .map((a) => {
      const size = fmtBytes(a && a.groesse_bytes);
      return `${v(a && a.dateiname) || 'Datei'}${size ? ` (${size})` : ''}`;
    })
    .join(', ');
  return `${list.length} ${list.length === 1 ? 'Datei' : 'Dateien'}: ${namen}`;
}

function escapeHtml(x) {
  return v(x)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Liste der befüllten Felder als [label, wert]-Paare (für Admin-Mail). */
function fieldPairs(data) {
  const artLabel =
    data.art === 'termin' ? 'Terminanfrage' : data.art === 'bewerbung' ? 'Bewerbung' : 'Kontaktanfrage';
  const pairs = [
    ['Art', artLabel],
    ['Name', data.name],
    ['E-Mail', data.email],
    ['Telefon', data.telefon],
    ['Anliegen / Rechtsgebiet', data.anliegen],
    ['Beworben auf', data.stelle],
    ['Bevorzugter Kontaktweg', data.kontaktweg],
    ['Rückruf erwünscht', data.rueckruf ? 'Ja' : ''],
    ['Wunschtermin 1', [fmtDatum(data.wunschtermin1_datum), v(data.wunschtermin1_zeit)].filter(Boolean).join(' · ')],
    ['Wunschtermin 2', [fmtDatum(data.wunschtermin2_datum), v(data.wunschtermin2_zeit)].filter(Boolean).join(' · ')],
    ['Anhänge', anhaengeSummary(data.anhaenge)],
    ['Quelle', data.quelle],
  ];
  return pairs.filter(([, val]) => v(val).trim() !== '');
}

function buildAdminText(data, anhaengeMitgesendet) {
  const lines = fieldPairs(data).map(([k, val]) => `${k}: ${v(val)}`);
  lines.push('');
  lines.push('Nachricht:');
  lines.push(v(data.nachricht));
  const anzahl = Array.isArray(data.anhaenge) ? data.anhaenge.length : 0;
  if (anzahl > 0) {
    lines.push('');
    lines.push(
      anhaengeMitgesendet
        ? 'Die Dateien hängen an dieser E-Mail an. Sie liegen zusätzlich vertraulich im Strapi-Admin unter „Anfragen (Kontakt & Termin)“ → Eintrag öffnen → Aktion „Anhänge (vertraulich)“.'
        : 'Die hochgeladenen Dateien wurden aus Vertraulichkeitsgründen NICHT per E-Mail mitgesendet. Sie liegen im Strapi-Admin unter „Anfragen (Kontakt & Termin)“ → Eintrag öffnen → Aktion „Anhänge (vertraulich)“ zum Herunterladen bereit.'
    );
  }
  return lines.join('\n');
}

function buildAdminHtml(data, anhaengeMitgesendet) {
  const rows = fieldPairs(data)
    .map(([k, val]) => `<tr><td style="padding:4px 12px 4px 0;color:#123A2C;font-weight:600;vertical-align:top;white-space:nowrap">${escapeHtml(k)}</td><td style="padding:4px 0">${escapeHtml(val)}</td></tr>`)
    .join('');
  const anzahl = Array.isArray(data.anhaenge) ? data.anhaenge.length : 0;
  const anhangHinweis = anzahl === 0
    ? ''
    : `<p style="margin:16px 0 0;padding:12px;background:#f5f5f0;border-left:3px solid #123A2C;border-radius:4px">${
        anhaengeMitgesendet
          ? 'Die Dateien hängen an dieser E-Mail an. Sie liegen zusätzlich vertraulich im Strapi-Admin unter <strong>Anfragen (Kontakt &amp; Termin)</strong> → Eintrag öffnen → Aktion <strong>Anhänge (vertraulich)</strong>.'
          : 'Die hochgeladenen Dateien wurden aus Vertraulichkeitsgründen <strong>nicht</strong> per E-Mail mitgesendet. Sie liegen im Strapi-Admin unter <strong>Anfragen (Kontakt &amp; Termin)</strong> → Eintrag öffnen → Aktion <strong>Anhänge (vertraulich)</strong> zum Herunterladen bereit.'
      }</p>`;
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#1a1a1a">
    <h2 style="color:#123A2C;margin:0 0 12px">Neue Anfrage über die Website</h2>
    <table style="border-collapse:collapse;margin-bottom:16px">${rows}</table>
    <p style="margin:0 0 4px;color:#123A2C;font-weight:600">Nachricht:</p>
    <p style="white-space:pre-wrap;margin:0;padding:12px;background:#f5f5f0;border-radius:6px">${escapeHtml(data.nachricht)}</p>
    ${anhangHinweis}
  </div>`;
}

function buildKundeText(data, intro) {
  const lines = [`Guten Tag ${v(data.name)},`, '', v(intro), '', '— Ihre Angaben —'];
  fieldPairs(data)
    .filter(([k]) => k !== 'Quelle')
    .forEach(([k, val]) => lines.push(`${k}: ${v(val)}`));
  lines.push('');
  lines.push('Ihre Nachricht:');
  lines.push(v(data.nachricht));
  lines.push('');
  lines.push('Mit freundlichen Grüßen');
  lines.push('Rechts- und Steuerkanzlei Karaoglan');
  return lines.join('\n');
}

function buildKundeHtml(data, intro) {
  const rows = fieldPairs(data)
    .filter(([k]) => k !== 'Quelle')
    .map(([k, val]) => `<tr><td style="padding:4px 12px 4px 0;color:#123A2C;font-weight:600;vertical-align:top;white-space:nowrap">${escapeHtml(k)}</td><td style="padding:4px 0">${escapeHtml(val)}</td></tr>`)
    .join('');
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#1a1a1a">
    <p>Guten Tag ${escapeHtml(data.name)},</p>
    <p style="white-space:pre-wrap">${escapeHtml(intro)}</p>
    <h3 style="color:#123A2C;margin:20px 0 8px">Ihre Angaben</h3>
    <table style="border-collapse:collapse;margin-bottom:12px">${rows}</table>
    <p style="margin:0 0 4px;color:#123A2C;font-weight:600">Ihre Nachricht:</p>
    <p style="white-space:pre-wrap;margin:0 0 20px;padding:12px;background:#f5f5f0;border-radius:6px">${escapeHtml(data.nachricht)}</p>
    <p style="margin:0">Mit freundlichen Grüßen<br><strong>Rechts- und Steuerkanzlei Karaoglan</strong></p>
  </div>`;
}

module.exports = createCoreService('api::anfrage.anfrage', ({ strapi }) => ({
  /** Aktuelle SMTP-Einstellung (Single-Type) laden. */
  async loadSmtpConfig() {
    return strapi.documents('api::smtp-einstellung.smtp-einstellung').findFirst();
  },

  /**
   * Verschickt Admin-Benachrichtigung + optionale Kundenbestätigung.
   * Wirft NICHT bei inaktiver/unvollständiger Konfiguration, sondern
   * überspringt sauber. Echte Transportfehler werden geworfen und vom
   * Controller abgefangen (Anfrage bleibt gespeichert).
   */
  async sendNotifications(data) {
    const cfg = await this.loadSmtpConfig();

    if (!cfg || !cfg.aktiv) {
      strapi.log.info('[anfrage] SMTP inaktiv oder nicht konfiguriert — kein Mailversand (Anfrage ist gespeichert).');
      return { sent: false, reason: 'smtp-inactive' };
    }
    if (!v(cfg.host).trim() || !v(cfg.absender_email).trim() || !v(cfg.empfaenger_admin).trim()) {
      strapi.log.warn('[anfrage] SMTP ist aktiv, aber host/absender_email/empfaenger_admin unvollständig — kein Versand.');
      return { sent: false, reason: 'smtp-incomplete' };
    }

    const transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port || 587,
      secure: !!cfg.secure,
      auth: v(cfg.benutzer).trim() ? { user: cfg.benutzer, pass: v(cfg.passwort) } : undefined,
    });

    const from = v(cfg.absender_name).trim()
      ? `"${cfg.absender_name}" <${cfg.absender_email}>`
      : cfg.absender_email;

    // (a) Admin-Benachrichtigung
    const adminBetreff = v(cfg.betreff_admin).trim() || 'Neue Anfrage über die Website';
    const artLabel =
      data.art === 'termin' ? 'Terminanfrage' : data.art === 'bewerbung' ? 'Bewerbung' : 'Kontakt';

    // Anhänge: standardmäßig NICHT mitsenden. Mandats- und Bewerbungs-
    // unterlagen sollen das System nicht unverschlüsselt über SMTP verlassen.
    // Der Inhaber kann das im Admin unter „SMTP / E-Mail-Versand" bewusst
    // einschalten (Feld `anhaenge_mitsenden`) — dann gehen die Dateien nur an
    // die Admin-Adresse, niemals an die anfragende Person.
    const anhaengeListe = Array.isArray(data.anhaenge) ? data.anhaenge : [];
    const mitsenden = !!cfg.anhaenge_mitsenden && anhaengeListe.length > 0;
    let attachments;
    if (mitsenden) {
      const anhaengeService = strapi.service('api::anfrage.anhaenge');
      attachments = anhaengeListe
        .map((a) => {
          const abs = anhaengeService.resolve(a && a.ablage);
          if (!abs) return null;
          return { filename: v(a.dateiname) || 'anhang', path: abs, contentType: v(a.typ) || undefined };
        })
        .filter(Boolean);
      if (attachments.length === 0) attachments = undefined;
    }

    await transporter.sendMail({
      from,
      to: cfg.empfaenger_admin,
      replyTo: data.email,
      subject: `${adminBetreff} (${artLabel})`,
      text: buildAdminText(data, mitsenden),
      html: buildAdminHtml(data, mitsenden),
      attachments,
    });

    // (b) Kundenbestätigung (optional)
    if (cfg.kunde_bestaetigung_senden) {
      const kundeBetreff = v(cfg.betreff_kunde).trim() || 'Ihre Anfrage bei der Kanzlei Karaoglan';
      const intro = v(cfg.text_kunde).trim()
        || 'vielen Dank für Ihre Nachricht. Wir haben Ihre Anfrage erhalten und melden uns zeitnah bei Ihnen. Bitte beachten Sie, dass mit dieser Bestätigung noch kein Mandatsverhältnis begründet wird.';
      await transporter.sendMail({
        from,
        to: data.email,
        replyTo: cfg.empfaenger_admin,
        subject: kundeBetreff,
        text: buildKundeText(data, intro),
        html: buildKundeHtml(data, intro),
      });
    }

    strapi.log.info(`[anfrage] Benachrichtigungen versendet (Admin${cfg.kunde_bestaetigung_senden ? ' + Kunde' : ''}).`);
    return { sent: true };
  },
}));
