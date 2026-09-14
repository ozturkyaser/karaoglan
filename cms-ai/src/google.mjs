/**
 * Google-Gemini-Client für cms-ai.
 *
 * Default-Modell: gemini-2.5-flash (schnell & günstig, gut genug für
 * redaktionelle Umformulierungen). Über die Strapi-Einstellungen oder ENV
 * (GOOGLE_MODEL) änderbar.
 *
 * API-Key und Modell werden pro Request übergeben (vom Strapi-Proxy aus dem
 * Plugin-Store gefüllt). Fehlen sie, fällt der Service auf die ENV-Variablen
 * GOOGLE_API_KEY / GOOGLE_MODEL zurück.
 */

import { GoogleGenAI } from '@google/genai';
import { KANZLEI_SYSTEM_PROMPT } from './system-prompt.mjs';

const DEFAULT_MODEL = 'gemini-2.5-flash';

/**
 * @param {string} originalText
 * @param {string} instruction  — sachlicher / einfacher / kuerzer / tr
 * @param {{ apiKey?: string, model?: string }} opts
 * @returns {Promise<{suggestion:string, usage:object}>}
 */
export async function rewrite(originalText, instruction, opts = {}) {
  const apiKey = opts.apiKey || process.env.GOOGLE_API_KEY;
  const model = opts.model || process.env.GOOGLE_MODEL || DEFAULT_MODEL;

  if (!apiKey) {
    throw new Error(
      'Kein Google-API-Key konfiguriert. Bitte in Strapi unter Settings → KI umformulieren ' +
      'eintragen (oder GOOGLE_API_KEY als ENV setzen).'
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const userPrompt = buildUserPrompt(originalText, instruction);

  const response = await ai.models.generateContent({
    model,
    contents: userPrompt,
    config: {
      systemInstruction: KANZLEI_SYSTEM_PROMPT,
      temperature: 0.4,
      maxOutputTokens: Math.min(4096, Math.max(256, Math.ceil(originalText.length * 1.5))),
    },
  });

  const suggestion = (response.text || '').trim();

  const um = response.usageMetadata || {};
  return {
    suggestion,
    prompt: userPrompt,
    usage: {
      input_tokens: um.promptTokenCount,
      output_tokens: um.candidatesTokenCount,
      cache_read_tokens: um.cachedContentTokenCount,
      model,
    },
  };
}

function buildUserPrompt(text, instruction) {
  const label = {
    sachlicher: 'Schreibe diesen Text sachlicher um.',
    einfacher: 'Schreibe diesen Text in einfacherer Sprache um.',
    kuerzer: 'Schreibe diesen Text kürzer um.',
    tr: 'Übersetze diesen Text ins Türkische.',
  }[instruction] || `Bearbeite diesen Text gemäß Anweisung: "${instruction}".`;

  return `${label}\n\nOriginal:\n"""\n${text}\n"""`;
}
