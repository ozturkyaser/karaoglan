'use strict';

const fs = require('node:fs');
const path = require('node:path');

/**
 * Bootstrap-Helfer:
 *   - Legt beim ersten Start einen Super-Admin an (idempotent).
 *   - Legt einen Full-Access-API-Token an und schreibt den Klartext in
 *     `.env` als SEED_API_TOKEN (nur beim ersten Erzeugen sichtbar —
 *     Strapi speichert intern nur einen Hash).
 *   - Stellt sicher, dass TR als zweite Locale existiert (i18n in v5 Core).
 *
 * Wird beim ersten `npm run develop` einmal voll ausgeführt; bei jedem
 * Folge-Start nur die Checks (alles idempotent).
 */

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@omerkara.local';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'AdminPass!2026';
const ADMIN_FIRST = 'Admin';
const ADMIN_LAST = 'Admin';

const TOKEN_NAME = 'seed-full-access';
const TOKEN_DESCRIPTION = 'Vom Bootstrap-Skript erzeugter Full-Access-Token (Seed + lokaler Build).';

async function ensureSuperAdmin(strapi) {
  const superAdminRole = await strapi.service('admin::role').getSuperAdmin();
  if (!superAdminRole) {
    strapi.log.warn('[bootstrap] Super-Admin-Rolle noch nicht vorhanden — überspringe.');
    return;
  }

  const existing = await strapi.db.query('admin::user').findOne({
    where: { email: ADMIN_EMAIL },
  });
  if (existing) {
    strapi.log.info(`[bootstrap] Super-Admin ${ADMIN_EMAIL} existiert bereits.`);
    return;
  }

  await strapi.service('admin::user').create({
    email: ADMIN_EMAIL,
    firstname: ADMIN_FIRST,
    lastname: ADMIN_LAST,
    password: ADMIN_PASSWORD,
    isActive: true,
    blocked: false,
    registrationToken: null,
    roles: [superAdminRole.id],
  });
  strapi.log.info(`[bootstrap] Super-Admin angelegt: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
}

function updateEnvFile(key, value) {
  // Hinweis: in Production wird .env in der App-Wurzel auf /etc/karaoglan-cms.env
  // ge-symlinkt und systemd hat ProtectSystem=full — d.h. das Schreiben schlägt
  // (gewollt!) fehl. Wir loggen den Wert dann ins Journal als Fallback, damit
  // der Inhaber ihn ggf. aus dem Log holen und manuell in die env eintragen kann.
  // In Dev (lokales Repo) funktioniert der Schreibpfad weiter wie bisher.
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return { written: false, reason: 'no-env-file' };
  try {
    const content = fs.readFileSync(envPath, 'utf8');
    const regex = new RegExp(`^${key}=.*$`, 'm');
    let next;
    if (regex.test(content)) {
      next = content.replace(regex, `${key}=${value}`);
    } else {
      next = content.trimEnd() + `\n${key}=${value}\n`;
    }
    fs.writeFileSync(envPath, next, 'utf8');
    return { written: true };
  } catch (err) {
    return { written: false, reason: err.code || err.message };
  }
}

async function ensureSeedToken(strapi) {
  const tokenService = strapi.service('admin::api-token');
  const existing = await strapi.db.query('admin::api-token').findOne({
    where: { name: TOKEN_NAME },
  });
  if (existing) {
    strapi.log.info(`[bootstrap] API-Token "${TOKEN_NAME}" existiert bereits — Klartext ist nur einmalig sichtbar. Bei Verlust: Token in Strapi-Admin löschen und Server neu starten.`);
    return;
  }

  const token = await tokenService.create({
    name: TOKEN_NAME,
    description: TOKEN_DESCRIPTION,
    type: 'full-access',
    lifespan: null,
  });
  // `accessKey` enthält den Klartext nur direkt nach .create()
  const accessKey = token.accessKey;
  if (!accessKey) {
    strapi.log.error('[bootstrap] API-Token-Erzeugung lieferte keinen accessKey.');
    return;
  }
  const result = updateEnvFile('SEED_API_TOKEN', accessKey);
  if (result.written) {
    strapi.log.info('[bootstrap] API-Token (Full-Access) erzeugt und als SEED_API_TOKEN in cms/.env hinterlegt.');
  } else {
    // Production: env-Datei ist read-only (ProtectSystem=full + Symlink auf /etc/…).
    // Wir logen den Klartext-Token einmalig ins Journal, damit er via journalctl
    // gerettet werden kann. Der Inhaber kann den Token dann manuell in
    // /etc/karaoglan-cms.env als SEED_API_TOKEN= ergänzen, falls er den
    // Full-Access-Token jenseits des post-deploy-Tokens braucht.
    strapi.log.warn(`[bootstrap] API-Token (Full-Access) erzeugt, .env nicht beschreibbar (${result.reason}). Klartext nur EINMAL hier: SEED_API_TOKEN=${accessKey}`);
  }
}

async function ensureLocales(strapi) {
  // i18n ist in v5 Core. Wir prüfen, ob TR existiert; falls nicht, anlegen.
  try {
    const localeService = strapi.plugin('i18n')?.service('locales')
      || strapi.service('plugin::i18n.locales');
    if (!localeService) return;
    const all = await localeService.find();
    const codes = new Set(all.map((l) => l.code));
    if (!codes.has('de')) {
      await localeService.create({ code: 'de', name: 'Deutsch (de)', isDefault: true });
      strapi.log.info('[bootstrap] Locale de angelegt.');
    }
    if (!codes.has('tr')) {
      await localeService.create({ code: 'tr', name: 'Türkçe (tr)', isDefault: false });
      strapi.log.info('[bootstrap] Locale tr angelegt.');
    }
  } catch (err) {
    strapi.log.warn(`[bootstrap] Locales konnten nicht initialisiert werden: ${err.message}`);
  }
}

// Content-Types mit internen/vertraulichen Daten: NICHT öffentlich lesbar.
//  - api::anfrage.anfrage       -> eingegangene Kontakt-/Terminanfragen
//  - api::smtp-einstellung.*    -> SMTP-Zugangsdaten (inkl. Passwort)
const PUBLIC_READ_DENYLIST = new Set([
  'api::anfrage.anfrage',
  'api::smtp-einstellung.smtp-einstellung',
]);

async function setPublicPermissions(strapi) {
  // Macht alle Inhalte für die Public-Rolle lesbar (GET find/findOne) —
  // AUSGENOMMEN interner Content-Types (siehe PUBLIC_READ_DENYLIST).
  // So funktioniert das Build-Skript auch ohne API-Token in dieser Dev-Konfiguration.
  try {
    const publicRole = await strapi.db.query('plugin::users-permissions.role').findOne({
      where: { type: 'public' },
    });
    if (!publicRole) return;

    const contentTypes = Object.keys(strapi.contentTypes)
      .filter((uid) => uid.startsWith('api::'))
      .filter((uid) => !PUBLIC_READ_DENYLIST.has(uid));

    for (const uid of contentTypes) {
      for (const action of ['find', 'findOne']) {
        const actionId = `${uid}.${action}`;
        const existing = await strapi.db.query('plugin::users-permissions.permission').findOne({
          where: { action: actionId, role: publicRole.id },
        });
        if (!existing) {
          await strapi.db.query('plugin::users-permissions.permission').create({
            data: {
              action: actionId,
              role: publicRole.id,
            },
          });
        }
      }
    }
    strapi.log.info('[bootstrap] Public-Lesepermissions gesetzt.');
  } catch (err) {
    strapi.log.warn(`[bootstrap] Public-Permissions konnten nicht gesetzt werden: ${err.message}`);
  }
}

async function ensureAnfrageCreatePublic(strapi) {
  // Gibt der Public-Rolle GEZIELT nur das Anlegen von Anfragen frei
  // (POST /api/anfragen). Lesen/Bearbeiten bleibt intern.
  try {
    const publicRole = await strapi.db.query('plugin::users-permissions.role').findOne({
      where: { type: 'public' },
    });
    if (!publicRole) return;

    const actionId = 'api::anfrage.anfrage.create';
    const existing = await strapi.db.query('plugin::users-permissions.permission').findOne({
      where: { action: actionId, role: publicRole.id },
    });
    if (!existing) {
      await strapi.db.query('plugin::users-permissions.permission').create({
        data: { action: actionId, role: publicRole.id },
      });
      strapi.log.info('[bootstrap] Public-Create-Permission für Anfragen gesetzt (POST /api/anfragen).');
    }
  } catch (err) {
    strapi.log.warn(`[bootstrap] Anfrage-Create-Permission konnte nicht gesetzt werden: ${err.message}`);
  }
}

async function ensureSmtpDefaults(strapi) {
  // Legt den Single-Type SMTP-Einstellung mit sinnvollen Defaults an,
  // aber AKTIV=false — der Inhaber trägt Zugangsdaten selbst ein und
  // schaltet dann scharf. Idempotent: wird nur beim ersten Mal erzeugt.
  try {
    const existing = await strapi.documents('api::smtp-einstellung.smtp-einstellung').findFirst();
    if (existing) return;
    await strapi.documents('api::smtp-einstellung.smtp-einstellung').create({
      data: {
        aktiv: false,
        port: 587,
        secure: false,
        absender_name: 'Kanzlei Karaoglan',
        kunde_bestaetigung_senden: true,
        betreff_admin: 'Neue Anfrage über die Website',
        betreff_kunde: 'Ihre Anfrage bei der Kanzlei Karaoglan',
        text_kunde:
          'vielen Dank für Ihre Nachricht. Wir haben Ihre Anfrage erhalten und melden uns zeitnah bei Ihnen. Bitte beachten Sie, dass mit dieser Bestätigung noch kein Mandatsverhältnis begründet wird.',
      },
    });
    strapi.log.info('[bootstrap] SMTP-Einstellung mit Defaults angelegt (aktiv=false).');
  } catch (err) {
    strapi.log.warn(`[bootstrap] SMTP-Defaults konnten nicht angelegt werden: ${err.message}`);
  }
}

module.exports = {
  register(/* { strapi } */) {},
  async bootstrap({ strapi }) {
    try {
      await ensureSuperAdmin(strapi);
      await ensureSeedToken(strapi);
      await ensureLocales(strapi);
      await setPublicPermissions(strapi);
      await ensureAnfrageCreatePublic(strapi);
      await ensureSmtpDefaults(strapi);
    } catch (err) {
      strapi.log.error(`[bootstrap] Fehler: ${err.message}`);
      strapi.log.error(err.stack);
    }
  },
};
