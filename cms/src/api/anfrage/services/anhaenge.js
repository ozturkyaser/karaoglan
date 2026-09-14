'use strict';

/**
 * anhaenge service — private Dateiablage für Formular-Uploads.
 *
 * WARUM NICHT die Medienbibliothek / das Upload-Plugin?
 * Strapi legt hochgeladene Dateien im Upload-Plugin unter `public/uploads/`
 * ab. Dieser Ordner wird von der `strapi::public`-Middleware STATISCH und
 * OHNE Authentifizierung ausgeliefert (live: https://cms.…/uploads/…). Der
 * einzige Schutz wäre der zufällige Namensanteil (10 Hex-Zeichen). Für
 * Mandatsunterlagen und Bewerbungsunterlagen einer Kanzlei ist das zu wenig:
 * Wer die URL kennt (Weiterleitung, Proxy-Log, Verlauf), kommt an die Datei.
 *
 * Deshalb schreiben wir Anhänge bewusst NEBEN das Upload-Plugin:
 *   <cms>/.private-uploads/anfragen/<JAHR>/<MONAT>/<32-hex>.<ext>
 * Dieser Pfad liegt außerhalb von `public/`, wird von keiner Middleware
 * ausgeliefert und ist damit über HTTP überhaupt nicht erreichbar.
 * Heruntergeladen wird ausschließlich über die Admin-Route des Plugins
 * `anfrage-anhaenge` (Policy `admin::isAuthenticatedAdmin`).
 *
 * Serverseitige Grenzen (NICHT auf das `accept`-Attribut im HTML verlassen):
 *   - erlaubte Typen: PDF, JPG/JPEG, PNG, DOC, DOCX
 *   - je Datei max. 10 MB, max. 5 Dateien, zusammen max. 25 MB
 *   - Endung UND MIME-Typ UND Datei-Signatur (Magic Bytes) müssen passen
 */

const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB je Datei
const MAX_FILES = 5;
const MAX_TOTAL_BYTES = 25 * 1024 * 1024; // 25 MB je Anfrage
const DISPLAY_NAME_MAX = 120;

/**
 * Erlaubte Dateitypen. `magic` sind mögliche Anfangs-Signaturen (Hex),
 * die in den ersten Bytes der Datei stehen müssen.
 */
const ALLOWED_TYPES = [
  {
    ext: '.pdf',
    mimes: ['application/pdf', 'application/x-pdf'],
    magic: ['25504446'], // %PDF
    label: 'PDF',
  },
  {
    ext: '.jpg',
    mimes: ['image/jpeg', 'image/jpg', 'image/pjpeg'],
    magic: ['ffd8ff'],
    label: 'JPG',
  },
  {
    ext: '.jpeg',
    mimes: ['image/jpeg', 'image/jpg', 'image/pjpeg'],
    magic: ['ffd8ff'],
    label: 'JPG',
  },
  {
    ext: '.png',
    mimes: ['image/png'],
    magic: ['89504e470d0a1a0a'],
    label: 'PNG',
  },
  {
    ext: '.doc',
    mimes: ['application/msword', 'application/vnd.ms-office', 'application/x-cfb'],
    magic: ['d0cf11e0a1b11ae1'], // OLE2 Compound File
    label: 'DOC',
  },
  {
    ext: '.docx',
    mimes: [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/zip', // manche Browser/Clients melden nur den ZIP-Container
    ],
    magic: ['504b0304', '504b0506', '504b0708'], // ZIP-Container
    label: 'DOCX',
  },
];

const ALLOWED_EXT_LABELS = 'PDF, JPG, PNG, DOC oder DOCX';

/** Pfadform in der DB: 2026/09/<32 hex>.<ext> — alles andere wird abgelehnt. */
const ABLAGE_RE = /^[0-9]{4}\/[0-9]{2}\/[0-9a-f]{32}\.[a-z0-9]{2,5}$/;

function str(v) {
  return v === undefined || v === null ? '' : String(v);
}

/** Wurzel der privaten Ablage (außerhalb von public/). */
function privateRoot(strapi) {
  const appRoot =
    (strapi && strapi.dirs && strapi.dirs.app && strapi.dirs.app.root) || process.cwd();
  return path.join(appRoot, '.private-uploads', 'anfragen');
}

/**
 * Dateiname für die Anzeige im Admin bereinigen: kein Pfadanteil, keine
 * Steuerzeichen, keine Zeichen, die in Mail-Headern/HTML Ärger machen.
 */
function sanitizeDisplayName(name, fallbackExt) {
  let base = path.basename(str(name).replace(/\\/g, '/')).trim();
  // Steuerzeichen und typografisch/technisch problematische Zeichen raus
  base = base.replace(/[\u0000-\u001f\u007f]/g, '');
  base = base.replace(/["'`<>|*?:;\\/]/g, '_');
  base = base.replace(/\s+/g, ' ').trim();
  if (!base) base = `anhang${fallbackExt || ''}`;
  if (base.length > DISPLAY_NAME_MAX) {
    const ext = path.extname(base).slice(0, 10);
    base = base.slice(0, DISPLAY_NAME_MAX - ext.length) + ext;
  }
  return base;
}

/** Formidable liefert je nach Anzahl ein Objekt oder ein Array. */
function toArray(value) {
  if (!value) return [];
  return Array.isArray(value) ? value.filter(Boolean) : [value];
}

module.exports = ({ strapi }) => ({
  limits() {
    return {
      maxFileBytes: MAX_FILE_BYTES,
      maxFiles: MAX_FILES,
      maxTotalBytes: MAX_TOTAL_BYTES,
      allowedLabel: ALLOWED_EXT_LABELS,
    };
  },

  /**
   * Sammelt alle hochgeladenen Dateien aus ctx.request.files.
   * Akzeptiert die Feldnamen des Frontends (`anhaenge`) sowie die
   * HTML-Feldnamen `datei` (Kontakt) und `unterlagen` (Bewerbung),
   * falls jemand direkt gegen die API baut.
   */
  collect(files) {
    if (!files || typeof files !== 'object') return [];
    const keys = ['anhaenge', 'anhaenge[]', 'datei', 'datei[]', 'unterlagen', 'unterlagen[]', 'files'];
    const collected = [];
    for (const key of keys) {
      for (const file of toArray(files[key])) collected.push(file);
    }
    return collected;
  },

  /** Temporäre Dateien von formidable wieder wegräumen (immer aufrufen). */
  async cleanupTemp(files) {
    for (const file of files) {
      const tmp = file && (file.filepath || file.path);
      if (!tmp) continue;
      try {
        await fsp.unlink(tmp);
      } catch (err) {
        if (err.code !== 'ENOENT') {
          strapi.log.warn(`[anfrage/anhaenge] Temp-Datei konnte nicht gelöscht werden: ${err.code}`);
        }
      }
    }
  },

  /**
   * Prüft die Dateien und legt sie in der privaten Ablage ab.
   * Rückgabe: { ok: true, anhaenge: [...] } oder { ok: false, message }.
   * Im Fehlerfall werden bereits geschriebene Dateien wieder entfernt.
   */
  async store(files) {
    if (files.length === 0) return { ok: true, anhaenge: [] };
    if (files.length > MAX_FILES) {
      return { ok: false, message: `Es sind höchstens ${MAX_FILES} Dateien je Anfrage möglich.` };
    }

    let total = 0;
    const prepared = [];

    for (const file of files) {
      const originalName = str(file.originalFilename || file.name || file.newFilename);
      const size = Number(file.size || 0);
      const mime = str(file.mimetype || file.type).toLowerCase().split(';')[0].trim();
      const ext = path.extname(originalName).toLowerCase();
      const tmpPath = file.filepath || file.path;

      if (!tmpPath) {
        return { ok: false, message: 'Eine Datei konnte nicht verarbeitet werden. Bitte erneut versuchen.' };
      }
      if (!size) {
        return { ok: false, message: `Die Datei „${sanitizeDisplayName(originalName, ext)}“ ist leer.` };
      }
      if (size > MAX_FILE_BYTES) {
        return { ok: false, message: 'Jede Datei darf höchstens 10 MB groß sein.' };
      }
      total += size;
      if (total > MAX_TOTAL_BYTES) {
        return { ok: false, message: 'Die Dateien sind zusammen zu groß (höchstens 25 MB je Anfrage).' };
      }

      const type = ALLOWED_TYPES.find((t) => t.ext === ext);
      if (!type) {
        return { ok: false, message: `Nur ${ALLOWED_EXT_LABELS} sind als Anhang zulässig.` };
      }
      if (mime && !type.mimes.includes(mime)) {
        return { ok: false, message: `Nur ${ALLOWED_EXT_LABELS} sind als Anhang zulässig.` };
      }

      // Signaturprüfung: der Inhalt muss zur Endung passen (kein umbenanntes Skript).
      let head;
      try {
        const handle = await fsp.open(tmpPath, 'r');
        try {
          const buf = Buffer.alloc(16);
          const { bytesRead } = await handle.read(buf, 0, 16, 0);
          head = buf.subarray(0, bytesRead).toString('hex');
        } finally {
          await handle.close();
        }
      } catch (err) {
        strapi.log.error(`[anfrage/anhaenge] Datei nicht lesbar: ${err.code || err.message}`);
        return { ok: false, message: 'Eine Datei konnte nicht gelesen werden. Bitte erneut versuchen.' };
      }
      if (!type.magic.some((sig) => head.startsWith(sig))) {
        return {
          ok: false,
          message: `Die Datei „${sanitizeDisplayName(originalName, ext)}“ ist keine gültige ${type.label}-Datei.`,
        };
      }

      prepared.push({
        tmpPath,
        size,
        ext,
        mime: mime || type.mimes[0],
        dateiname: sanitizeDisplayName(originalName, ext),
      });
    }

    // --- schreiben ---
    const now = new Date();
    const year = String(now.getFullYear());
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const dir = path.join(privateRoot(strapi), year, month);
    const written = [];

    try {
      await fsp.mkdir(dir, { recursive: true, mode: 0o700 });
      for (const item of prepared) {
        const fileName = `${crypto.randomBytes(16).toString('hex')}${item.ext}`;
        const target = path.join(dir, fileName);
        await fsp.copyFile(item.tmpPath, target);
        await fsp.chmod(target, 0o600);
        written.push({
          dateiname: item.dateiname,
          typ: item.mime,
          groesse_bytes: item.size,
          ablage: `${year}/${month}/${fileName}`,
        });
      }
    } catch (err) {
      strapi.log.error(`[anfrage/anhaenge] Ablage fehlgeschlagen: ${err.code || err.message}`);
      await this.remove(written);
      return { ok: false, message: 'Die Dateien konnten nicht gespeichert werden. Bitte versuchen Sie es später erneut.' };
    }

    return { ok: true, anhaenge: written };
  },

  /** Abgelegte Dateien wieder entfernen (z. B. wenn das Speichern scheitert). */
  async remove(anhaenge) {
    for (const anhang of anhaenge || []) {
      const abs = this.resolve(anhang && anhang.ablage);
      if (!abs) continue;
      try {
        await fsp.unlink(abs);
      } catch (err) {
        if (err.code !== 'ENOENT') {
          strapi.log.warn(`[anfrage/anhaenge] Aufräumen fehlgeschlagen: ${err.code}`);
        }
      }
    }
  },

  /**
   * Wandelt den DB-Pfad in einen absoluten Pfad um.
   * Gibt null zurück, wenn der Wert nicht exakt dem erwarteten Muster
   * entspricht (Schutz gegen Path Traversal).
   */
  resolve(ablage) {
    const value = str(ablage);
    if (!ABLAGE_RE.test(value)) return null;
    const root = privateRoot(strapi);
    const abs = path.resolve(root, value);
    if (abs !== path.normalize(abs) || !abs.startsWith(root + path.sep)) return null;
    return abs;
  },

  /** Existiert die Datei noch? */
  async exists(ablage) {
    const abs = this.resolve(ablage);
    if (!abs) return false;
    try {
      await fsp.access(abs);
      return true;
    } catch {
      return false;
    }
  },
});
