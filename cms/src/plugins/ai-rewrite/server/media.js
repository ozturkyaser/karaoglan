'use strict';

/**
 * media.js — lädt einen Bild-Buffer (z. B. aus der Nano-Banana-Bildgenerierung)
 * in die Strapi-Media-Library hoch und liefert die Datei-Entität zurück.
 *
 * Nutzt den Core-Upload-Service (strapi.plugin('upload').service('upload')),
 * schreibt den Buffer dafür kurz in eine Temp-Datei (der Upload-Service erwartet
 * eine formidable-artige Datei mit filepath) und räumt sie danach wieder auf.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

/**
 * @param {object} strapi
 * @param {object} file
 * @param {Buffer} file.buffer
 * @param {string} file.mime      z. B. 'image/png'
 * @param {string} file.ext       z. B. 'png'
 * @param {string} [file.name]    Dateiname ohne Endung (wird slug-artig genutzt)
 * @param {string} [file.alt]     Alternativtext
 * @returns {Promise<{ id:number, url:string, name:string }>}
 */
async function uploadBuffer(strapi, { buffer, mime, ext, name, alt } = {}) {
  if (!buffer || !buffer.length) throw new Error('Kein Bild-Buffer zum Hochladen.');
  const uploadService = strapi.plugin('upload')?.service('upload');
  if (!uploadService) throw new Error('Upload-Plugin nicht verfügbar.');

  const safeBase = String(name || 'ki-bild')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'ki-bild';
  // Eindeutigkeit über einen kurzen Zeit-Suffix (kein Date.now-Verbot hier — Server-Kontext).
  const unique = `${safeBase}-${Date.now().toString(36)}`;
  const filename = `${unique}.${ext || 'png'}`;
  const tmpPath = path.join(os.tmpdir(), filename);

  fs.writeFileSync(tmpPath, buffer);
  try {
    const uploaded = await uploadService.upload({
      data: {
        fileInfo: {
          name: filename,
          alternativeText: alt || name || 'KI-generiertes Bild',
          caption: alt || '',
        },
      },
      files: {
        filepath: tmpPath,
        originalFilename: filename,
        mimetype: mime || 'image/png',
        size: buffer.length,
      },
    });
    const entity = Array.isArray(uploaded) ? uploaded[0] : uploaded;
    if (!entity || !entity.id) throw new Error('Upload lieferte keine Datei-ID.');
    return { id: entity.id, url: entity.url, name: entity.name };
  } finally {
    try { fs.unlinkSync(tmpPath); } catch { /* Temp-Datei ggf. schon weg */ }
  }
}

module.exports = { uploadBuffer };
