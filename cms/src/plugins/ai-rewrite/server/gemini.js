'use strict';

/**
 * gemini.js — dependency-freier Gemini-Client mit Function-Calling-Schleife.
 *
 * Ruft die Google-Generative-Language-REST-API direkt per global fetch (Node 18+)
 * auf — bewusst OHNE das @google/genai-SDK, damit der Strapi-Prozess keine
 * zusätzliche (schwergewichtige) Dependency und kein ESM/CJS-Problem bekommt.
 * Es wird derselbe Google-API-Key wie bei "KI umformulieren" verwendet (aus dem
 * ai-rewrite-Settings-Store, vom Controller übergeben).
 *
 * Ablauf (agentisch):
 *   1. generateContent mit System-Prompt + Verlauf + Tool-Declarations.
 *   2. Liefert das Modell functionCall(s): jeden ausführen, Ergebnisse als
 *      functionResponse anhängen, erneut aufrufen.
 *   3. Liefert das Modell nur Text: das ist die finale Antwort.
 *   4. Hartes Limit über maxSteps gegen Endlosschleifen.
 */

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

/**
 * @param {object} opts
 * @param {string} opts.apiKey
 * @param {string} opts.model            z.B. 'gemini-2.5-flash'
 * @param {string} opts.systemInstruction
 * @param {Array}  opts.history          [{ role:'user'|'model', text }]
 * @param {string} opts.message          neue Nutzer-Nachricht
 * @param {Array}  opts.declarations     Gemini-Function-Declarations
 * @param {(name:string,args:object)=>Promise<object>} opts.execute
 * @param {number} [opts.maxSteps=8]
 * @returns {Promise<{ reply:string, actions:Array, steps:number, usage:object }>}
 */
async function runAgent(opts) {
  const {
    apiKey,
    model = 'gemini-2.5-flash',
    systemInstruction,
    history = [],
    message,
    declarations = [],
    execute,
    maxSteps = 8,
  } = opts;

  if (!apiKey) throw new Error('Kein Google-API-Key konfiguriert (Settings → KI umformulieren).');

  // Verlauf in Gemini-contents übersetzen (nur sichtbarer Text).
  const contents = [];
  for (const m of history) {
    const role = m.role === 'assistant' || m.role === 'model' ? 'model' : 'user';
    const text = (m.text || '').trim();
    if (text) contents.push({ role, parts: [{ text }] });
  }
  contents.push({ role: 'user', parts: [{ text: String(message || '') }] });

  const tools = declarations.length ? [{ functionDeclarations: declarations }] : undefined;
  const actions = [];
  const usage = { promptTokenCount: 0, candidatesTokenCount: 0, totalTokenCount: 0 };

  let reply = '';
  let steps = 0;

  for (steps = 1; steps <= maxSteps; steps += 1) {
    const data = await callGemini({ apiKey, model, systemInstruction, contents, tools });

    const um = data.usageMetadata || {};
    usage.promptTokenCount += um.promptTokenCount || 0;
    usage.candidatesTokenCount += um.candidatesTokenCount || 0;
    usage.totalTokenCount += um.totalTokenCount || 0;

    const cand = data.candidates && data.candidates[0];
    const parts = (cand && cand.content && cand.content.parts) || [];
    const calls = parts.filter((p) => p.functionCall).map((p) => p.functionCall);
    const textParts = parts.filter((p) => typeof p.text === 'string').map((p) => p.text);

    // Modell-Turn im Verlauf festhalten (inkl. functionCalls), damit das Modell
    // im nächsten Schritt den Kontext seiner eigenen Aufrufe kennt.
    contents.push({ role: 'model', parts });

    if (!calls.length) {
      reply = textParts.join('\n').trim();
      // Falls das Modell wegen maxOutputTokens/Filter leer endet:
      if (!reply && cand?.finishReason && cand.finishReason !== 'STOP') {
        reply = `Die KI hat keine Textantwort geliefert (Grund: ${cand.finishReason}).`;
      }
      break;
    }

    // Alle FunctionCalls dieses Turns ausführen und Antworten anhängen.
    const responseParts = [];
    for (const call of calls) {
      const name = call.name;
      const args = call.args || {};
      let result;
      try {
        result = await execute(name, args);
      } catch (err) {
        result = { ok: false, error: err.message };
      }
      actions.push({
        name,
        args,
        ok: result?.ok !== false,
        documentId: result?.documentId || result?.published || undefined,
        uid: args?.uid || undefined,
        published: name === 'publish_entry' && result?.ok !== false,
      });
      responseParts.push({ functionResponse: { name, response: clampResponse(result) } });
    }
    contents.push({ role: 'user', parts: responseParts });

    if (steps === maxSteps) {
      reply =
        'Ich habe mehrere Schritte ausgeführt, aber das Schritt-Limit erreicht, bevor ich eine ' +
        'abschließende Antwort formulieren konnte. Bitte schau im Content-Manager nach dem aktuellen ' +
        'Stand und sag mir, ob ich weitermachen soll.';
    }
  }

  return { reply, actions, steps, usage };
}

/** Begrenzt die Größe der Tool-Antwort, die ans Modell zurückgeht (Token-Schutz). */
function clampResponse(result) {
  const MAX = 12000;
  let json;
  try {
    json = JSON.stringify(result);
  } catch {
    return { ok: false, error: 'Antwort nicht serialisierbar.' };
  }
  if (json.length <= MAX) return result;
  return {
    ok: result?.ok !== false,
    note: 'Antwort gekürzt (zu groß für den Kontext).',
    preview: json.slice(0, MAX),
  };
}

async function callGemini({ apiKey, model, systemInstruction, contents, tools }) {
  const body = {
    contents,
    generationConfig: { temperature: 0.3, maxOutputTokens: 2048 },
  };
  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }
  if (tools) body.tools = tools;

  const url = `${API_BASE}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (err) {
    throw new Error(`Gemini-API nicht erreichbar: ${err.message}`);
  }

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Gemini-API lieferte kein JSON (HTTP ${res.status}).`);
  }
  if (!res.ok) {
    const msg = data?.error?.message || text.slice(0, 300);
    throw new Error(`Gemini-API-Fehler (HTTP ${res.status}): ${msg}`);
  }
  return data;
}

/**
 * planIntent — strukturierte Vor-Analyse für den KI-Autor-Wizard.
 *
 * Ruft das Text-Modell OHNE Werkzeuge auf und erzwingt eine JSON-Antwort
 * (responseMimeType application/json + responseSchema). Das Modell entscheidet
 * aus dem natürlichsprachigen Auftrag:
 *   - intent:   'create' | 'edit' | 'unclear'
 *   - targetUid: bei 'create' der best passende Content-Type aus der Liste,
 *                bei 'edit' der Content-Type des zu ändernden Eintrags (best guess)
 *   - title/slug: Vorschlag für den neuen Eintrag (nur bei 'create')
 *   - editTarget: menschenlesbare Beschreibung des Ziel-Eintrags (nur bei 'edit')
 *   - imageRecommended / imagePrompt: ob ein Bild sinnvoll ist + Bild-Prompt
 *   - summary: 1–2 Sätze, was geschehen wird
 *
 * @param {object} opts
 * @param {string} opts.apiKey
 * @param {string} opts.model
 * @param {string} opts.message                natürlichsprachiger Auftrag
 * @param {Array}  opts.contentTypes           [{ uid, label, kind, hint }]
 * @returns {Promise<{ plan:object, usage:object }>}
 */
async function planIntent(opts) {
  const { apiKey, model = 'gemini-2.5-flash', message, contentTypes = [] } = opts;
  if (!apiKey) throw new Error('Kein Google-API-Key konfiguriert (Settings → KI umformulieren).');

  const catalog = contentTypes
    .map((c) => `- ${c.uid} · "${c.label}" · ${c.kind}${c.hint ? ` · ${c.hint}` : ''}`)
    .join('\n');

  const systemInstruction =
    'Du bist der Analyse-/Routing-Kopf des KI-Autors im Strapi-Admin einer deutschen ' +
    'Rechts- und Steuerkanzlei. Du entscheidest NUR, WAS zu tun ist — du führst nichts aus. ' +
    'Analysiere den Auftrag des Nutzers und entscheide:\n' +
    '1) intent: "create" (etwas Neues anlegen) oder "edit" (Bestehendes ändern) oder ' +
    '"unclear" (nicht eindeutig).\n' +
    '2) Bei "create": Wähle aus der Liste der Content-Types den inhaltlich best passenden ' +
    'aus (targetUid). Beispiel: ein „Artikel"/„Beitrag"/„News"/„Aktuelles" gehört in ' +
    'api::news-article.news-article; eine allgemeine neue Unterseite in ' +
    'api::custom-page.custom-page; eine Stellenanzeige in api::job-posting.job-posting. ' +
    'Schlage einen prägnanten deutschen title und einen kebab-case slug (klein, nur a-z 0-9 ' +
    'und Bindestriche, Umlaute als ae/oe/ue/ss) vor.\n' +
    '3) Bei "edit": Setze targetUid auf den vermuteten Content-Type und editTarget auf eine ' +
    'kurze Beschreibung des gemeinten Eintrags (z. B. „Startseite", „Kontaktseite").\n' +
    '4) imageRecommended: true, wenn ein Titelbild sinnvoll ist (bei Artikeln/Seiten meist ja). ' +
    'imagePrompt: ein seriöser, sachlicher deutscher Bild-Prompt (kein Text im Bild, keine ' +
    'Logos, kanzlei-/themengerecht).\n' +
    '5) summary: ein bis zwei ruhige deutsche Sätze, was du tun würdest.\n\n' +
    'Verfügbare Content-Types:\n' + catalog;

  const responseSchema = {
    type: 'OBJECT',
    properties: {
      intent: { type: 'STRING', description: 'genau einer von: create, edit, unclear' },
      targetUid: { type: 'STRING' },
      title: { type: 'STRING' },
      slug: { type: 'STRING' },
      editTarget: { type: 'STRING' },
      imageRecommended: { type: 'BOOLEAN' },
      imagePrompt: { type: 'STRING' },
      summary: { type: 'STRING' },
    },
    required: ['intent', 'summary'],
  };

  const body = {
    contents: [{ role: 'user', parts: [{ text: String(message || '') }] }],
    systemInstruction: { parts: [{ text: systemInstruction }] },
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 1024,
      responseMimeType: 'application/json',
      responseSchema,
    },
  };

  const url = `${API_BASE}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Gemini-API lieferte kein JSON (HTTP ${res.status}).`);
  }
  if (!res.ok) {
    const msg = data?.error?.message || text.slice(0, 300);
    throw new Error(`Gemini-API-Fehler (HTTP ${res.status}): ${msg}`);
  }

  const parts = data?.candidates?.[0]?.content?.parts || [];
  const jsonText = parts.map((p) => p.text).filter(Boolean).join('').trim();
  let plan;
  try {
    plan = JSON.parse(jsonText);
  } catch {
    // Fallback: das Modell hat trotz responseSchema kein reines JSON geliefert.
    plan = { intent: 'unclear', summary: jsonText || 'Konnte den Auftrag nicht eindeutig einordnen.' };
  }
  // Intent defensiv normalisieren.
  const intent = String(plan.intent || '').toLowerCase().trim();
  plan.intent = ['create', 'edit', 'unclear'].includes(intent) ? intent : 'unclear';
  return { plan, usage: data.usageMetadata || {} };
}

/**
 * generateImage — erzeugt ein Bild mit Googles „Nano Banana"
 * (gemini-2.5-flash-image) und liefert es als Buffer zurück.
 *
 * Die unterstützten responseModalities unterscheiden sich je Modellversion,
 * deshalb wird zuerst ['IMAGE'] versucht und bei Bedarf auf ['TEXT','IMAGE']
 * zurückgefallen.
 *
 * @param {object} opts
 * @param {string} opts.apiKey
 * @param {string} opts.model   z. B. 'gemini-2.5-flash-image'
 * @param {string} opts.prompt
 * @returns {Promise<{ buffer:Buffer, mime:string, ext:string }>}
 */
async function generateImage(opts) {
  const { apiKey, model = 'gemini-2.5-flash-image', prompt } = opts;
  if (!apiKey) throw new Error('Kein Google-API-Key konfiguriert (Settings → KI umformulieren).');
  if (!prompt || !String(prompt).trim()) throw new Error('Bild-Prompt ist leer.');

  const url = `${API_BASE}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  async function attempt(modalities) {
    const body = {
      contents: [{ role: 'user', parts: [{ text: String(prompt) }] }],
      generationConfig: { responseModalities: modalities },
    };
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const raw = await res.text();
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error(`Bild-API lieferte kein JSON (HTTP ${res.status}).`);
    }
    if (!res.ok) {
      const msg = data?.error?.message || raw.slice(0, 300);
      const err = new Error(`Bild-API-Fehler (HTTP ${res.status}): ${msg}`);
      err.retryable = /modal/i.test(msg);
      throw err;
    }
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const img = parts.find((p) => p.inlineData && p.inlineData.data);
    if (!img) {
      const err = new Error('Die Bild-KI hat kein Bild zurückgeliefert.');
      err.retryable = true;
      throw err;
    }
    const mime = img.inlineData.mimeType || 'image/png';
    const buffer = Buffer.from(img.inlineData.data, 'base64');
    const ext = mime.includes('jpeg') ? 'jpg' : mime.includes('webp') ? 'webp' : 'png';
    return { buffer, mime, ext };
  }

  try {
    return await attempt(['IMAGE']);
  } catch (err) {
    if (err.retryable) return await attempt(['TEXT', 'IMAGE']);
    throw err;
  }
}

module.exports = { runAgent, planIntent, generateImage };
