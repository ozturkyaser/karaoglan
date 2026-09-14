/**
 * cms-ai — Express-Service, der KI-Schreibanfragen aus Strapi-Admin entgegennimmt.
 *
 * Endpoints:
 *   POST /api/ai/rewrite
 *   POST /api/ai/translate-tr
 *
 * Auth:
 *   - Header X-CMS-AI-Secret === ENV.CMS_AI_SHARED_SECRET
 *   - Optional IP-Whitelist über ENV.ALLOWED_IPS
 *
 * Google-Konfiguration:
 *   - Header X-Google-Api-Key / X-Google-Model (vom Strapi-Proxy gesetzt,
 *     Werte aus den Plugin-Einstellungen)
 *   - Fallback: ENV GOOGLE_API_KEY / GOOGLE_MODEL
 *
 * Hart-Blocks (Plan §4.3) werden vor jedem Modell-Call geprüft.
 */

import express from 'express';
import morgan from 'morgan';
import { checkBlock } from './hard-blocks.mjs';
import { rewrite } from './google.mjs';
import { getDocument, updateFieldAsDraft, createAiLog } from './strapi-client.mjs';

const PORT = parseInt(process.env.PORT || '1338', 10);
const HOST = process.env.HOST || '127.0.0.1';
const SHARED_SECRET = process.env.CMS_AI_SHARED_SECRET || '';
const ALLOWED_IPS = (process.env.ALLOWED_IPS || '').split(',').map((s) => s.trim()).filter(Boolean);

const app = express();
app.use(express.json({ limit: '256kb' }));
app.use(morgan('tiny'));

// Auth-Middleware
app.use((req, res, next) => {
  if (SHARED_SECRET && req.header('X-CMS-AI-Secret') !== SHARED_SECRET) {
    return res.status(401).json({ error: 'invalid shared secret' });
  }
  if (ALLOWED_IPS.length) {
    const ip = (req.ip || req.connection?.remoteAddress || '').replace(/^::ffff:/, '');
    if (!ALLOWED_IPS.includes(ip)) {
      return res.status(403).json({ error: `ip ${ip} not allowed` });
    }
  }
  next();
});

app.get('/health', (req, res) => res.json({ ok: true, ts: Date.now() }));

/**
 * POST /api/ai/rewrite
 * body: { contentType, documentId, field, instruction, locale }
 * headers (optional, vom Strapi-Proxy): X-Google-Api-Key, X-Google-Model
 */
app.post('/api/ai/rewrite', async (req, res) => {
  const { contentType, documentId, field, instruction = 'sachlicher', locale = 'de', kind, pluralName, singularName } = req.body || {};
  const routeInfo = { kind, pluralName, singularName };

  if (!contentType || !documentId || !field) {
    return res.status(400).json({ error: 'contentType, documentId, field sind Pflicht' });
  }

  // Hard-Block prüfen
  const blockReason = checkBlock(contentType, field);
  if (blockReason) {
    await safeLog({
      content_type: contentType, target_document_id: documentId, locale, field,
      instruction, status: blockReason.startsWith('content_type') ? 'blocked_content_type' : 'blocked_field',
      error_message: blockReason,
    });
    return res.status(403).json({ error: 'blocked', reason: blockReason });
  }

  try {
    // 1. Original aus Strapi holen (Draft-Stand, Single-/Collection-Type-bewusst)
    const doc = await getDocument(contentType, documentId, locale, routeInfo);
    const value = extractField(doc, field);
    if (value === undefined || value === null || value === '') {
      return res.status(400).json({ error: 'feld leer' });
    }

    // 2. Gemini-Call (Key/Modell aus Headern, sonst ENV)
    const { suggestion, prompt, usage } = await rewrite(String(value), instruction, googleOpts(req));

    // 3. Als Draft zurückschreiben — NICHT publishen
    await updateFieldAsDraft(contentType, documentId, field, suggestion, locale, routeInfo);

    // 4. Log — model + tatsächlich gesendeter Prompt werden mitprotokolliert.
    await safeLog({
      content_type: contentType, target_document_id: documentId, locale, field,
      instruction, value_before: String(value), value_after: suggestion,
      prompt_used: prompt,
      model: usage.model,
      status: 'draft_written',
      input_tokens: usage.input_tokens, output_tokens: usage.output_tokens,
      cache_read_tokens: usage.cache_read_tokens,
    });

    res.json({ suggestion, usage });
  } catch (err) {
    console.error(err);
    await safeLog({
      content_type: contentType, target_document_id: documentId, locale, field,
      instruction, status: 'api_error', error_message: err.message,
    });
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/ai/translate-tr
 * body: { contentType, documentId, field }
 * Liest DE-Locale-Feld, schreibt ins TR-Locale.
 */
app.post('/api/ai/translate-tr', async (req, res) => {
  const { contentType, documentId, field, kind, pluralName, singularName } = req.body || {};
  const routeInfo = { kind, pluralName, singularName };
  if (!contentType || !documentId || !field) {
    return res.status(400).json({ error: 'contentType, documentId, field sind Pflicht' });
  }

  const blockReason = checkBlock(contentType, field);
  if (blockReason) {
    await safeLog({
      content_type: contentType, target_document_id: documentId, locale: 'tr', field,
      instruction: 'tr', status: blockReason.startsWith('content_type') ? 'blocked_content_type' : 'blocked_field',
      error_message: blockReason,
    });
    return res.status(403).json({ error: 'blocked', reason: blockReason });
  }

  try {
    const doc = await getDocument(contentType, documentId, 'de', routeInfo);
    const value = extractField(doc, field);
    if (!value) return res.status(400).json({ error: 'feld leer' });

    const { suggestion, prompt, usage } = await rewrite(String(value), 'tr', googleOpts(req));
    await updateFieldAsDraft(contentType, documentId, field, suggestion, 'tr', routeInfo);

    await safeLog({
      content_type: contentType, target_document_id: documentId, locale: 'tr', field,
      instruction: 'tr', value_before: String(value), value_after: suggestion,
      prompt_used: prompt, model: usage.model, status: 'draft_written',
      input_tokens: usage.input_tokens, output_tokens: usage.output_tokens,
      cache_read_tokens: usage.cache_read_tokens,
    });

    res.json({ suggestion, usage });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

function extractField(doc, field) {
  if (!doc) return null;
  // Strapi v5: Felder liegen direkt am Document (kein .attributes mehr)
  return doc[field] ?? doc.attributes?.[field];
}

function googleOpts(req) {
  return {
    apiKey: req.header('X-Google-Api-Key') || undefined,
    model: req.header('X-Google-Model') || undefined,
  };
}

async function safeLog(entry) {
  try {
    await createAiLog(entry);
  } catch (e) {
    console.error('AI-Log fehlgeschlagen:', e.message);
  }
}

app.listen(PORT, HOST, () => {
  console.log(`cms-ai läuft auf http://${HOST}:${PORT}`);
});
