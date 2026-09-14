/**
 * KiAutorWizard — geführter KI-Autor (Wizard) als eigene Admin-Seite.
 *
 * Vier Schritte:
 *   1) Auftrag  — natürlichsprachiger Wunsch + Bild-Option.
 *   2) Plan     — die KI analysiert (POST /companion/plan): bearbeiten oder neu
 *                 anlegen, welcher Content-Type, Titel/Slug, Bild-Empfehlung.
 *                 Der Nutzer kann Titel/Slug + Bild-Wunsch anpassen.
 *   3) Ausführung — die bestätigte Absicht geht an die agentische Engine
 *                 (POST /companion/execute), die alles als Entwurf umsetzt.
 *   4) Ergebnis — Zusammenfassung, Direktlink in den Content-Manager,
 *                 optional „Veröffentlichen".
 *
 * Die Intelligenz (Intent- und Content-Type-Erkennung aus dem Prompt) liegt im
 * Server; der Wizard führt nur durch und bestätigt.
 */

import * as React from 'react';
import { useFetchClient } from '@strapi/strapi/admin';
import {
  Box, Button, Checkbox, Field, Flex, Loader, Main, Typography, Badge, Divider,
} from '@strapi/design-system';
import { Sparkle, ArrowRight, ArrowLeft, Check, ExternalLink } from '@strapi/icons';

const CONTEXT_URL = '/ai-rewrite/companion/context';
const PLAN_URL = '/ai-rewrite/companion/plan';
const EXECUTE_URL = '/ai-rewrite/companion/execute';
const PUBLISH_URL = '/ai-rewrite/companion/publish';

// Basis-Pfad des Strapi-Admin (i. d. R. „/admin"). Aus dem aktuellen Pfad
// abgeleitet, damit der Deep-Link in den Content-Manager auf JEDER Instanz
// stimmt — ohne Basis landet der Link bei „/content-manager/…" und liefert
// eine JSON-Fehlerseite statt der Admin-Oberfläche.
function adminBasePath() {
  const p = window.location.pathname;
  const i = p.indexOf('/admin');
  return i >= 0 ? p.slice(0, i + '/admin'.length) : '/admin';
}

const INTENT_LABEL = {
  create: 'Neu anlegen',
  edit: 'Bestehendes bearbeiten',
  unclear: 'Nicht eindeutig',
};

function ActionBadges({ actions }) {
  if (!Array.isArray(actions) || !actions.length) return null;
  return (
    <Flex gap={1} wrap="wrap" paddingTop={2}>
      {actions.map((a, i) => (
        <Badge key={i} backgroundColor={a.ok ? 'success100' : 'danger100'} textColor={a.ok ? 'success700' : 'danger700'}>
          {a.ok ? '✓' : '✕'} {a.name}
        </Badge>
      ))}
    </Flex>
  );
}

const KiAutorWizard = () => {
  const { get, post } = useFetchClient();

  const [ctx, setCtx] = React.useState(null);
  const [step, setStep] = React.useState('input'); // input | plan | running | done
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');

  // Schritt 1
  const [message, setMessage] = React.useState('');
  const [wantImage, setWantImage] = React.useState(false);

  // Schritt 2 (Plan, editierbar)
  const [plan, setPlan] = React.useState(null);
  const [title, setTitle] = React.useState('');
  const [slug, setSlug] = React.useState('');
  const [doImage, setDoImage] = React.useState(false);
  const [imagePrompt, setImagePrompt] = React.useState('');

  // Schritt 4
  const [result, setResult] = React.useState(null);

  React.useEffect(() => {
    get(CONTEXT_URL).then(({ data }) => setCtx(data)).catch(() => setCtx({ hasApiKey: false }));
  }, [get]);

  const reset = () => {
    setStep('input'); setMessage(''); setWantImage(false); setPlan(null);
    setTitle(''); setSlug(''); setDoImage(false); setImagePrompt(''); setResult(null); setError('');
  };

  const requestPlan = async () => {
    const text = message.trim();
    if (!text || busy) return;
    setBusy(true); setError('');
    try {
      const { data } = await post(PLAN_URL, { message: text });
      const p = data?.plan || { intent: 'unclear', summary: 'Kein Plan erhalten.' };
      setPlan(p);
      setTitle(p.title || '');
      setSlug(p.slug || '');
      // Bild-Vorbelegung: Nutzerwunsch aus Schritt 1 ODER KI-Empfehlung, aber nur wenn möglich.
      const imgPossible = p.intent === 'edit' || p.hasImageField !== false;
      setDoImage(imgPossible && (wantImage || Boolean(p.imageRecommended)));
      setImagePrompt(p.imagePrompt || text);
      setStep('plan');
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Analyse fehlgeschlagen.');
    } finally {
      setBusy(false);
    }
  };

  const execute = async () => {
    if (busy) return;
    setBusy(true); setError(''); setStep('running');
    // Vom Nutzer angepasste Werte in den Plan zurückschreiben.
    const finalPlan = { ...plan, title: title.trim() || plan.title, slug: slug.trim() || plan.slug };
    try {
      const { data } = await post(EXECUTE_URL, {
        message: message.trim(),
        plan: finalPlan,
        doImage,
        imagePrompt: imagePrompt.trim(),
      });
      setResult(data);
      setStep('done');
    } catch (err) {
      setResult({ reply: err?.response?.data?.reply || err?.message || 'Ausführung fehlgeschlagen.', actions: [] });
      setStep('done');
    } finally {
      setBusy(false);
    }
  };

  const publish = async () => {
    const primary = result?.primary;
    if (!primary || busy) return;
    setBusy(true); setError('');
    try {
      // Deterministischer Publish-Endpunkt (ruft direkt strapi.documents().publish()).
      const { data } = await post(PUBLISH_URL, {
        uid: primary.uid,
        documentId: primary.documentId,
        locale: 'de',
      });
      if (data?.ok) {
        setResult((cur) => ({
          ...cur,
          reply: (cur?.reply || '') + '\n\nVeröffentlicht — die Live-Seite baut sich automatisch neu.',
          actions: [...(cur?.actions || []), { ok: true, name: 'publish_entry' }],
          primary: { ...primary, published: true },
        }));
      } else {
        setError(data?.error || 'Veröffentlichen fehlgeschlagen.');
      }
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'Veröffentlichen fehlgeschlagen.');
    } finally {
      setBusy(false);
    }
  };

  const noKey = ctx && ctx.hasApiKey === false;
  const primary = result?.primary;
  // Deep-Link in den Content-Manager: mit Admin-Basis (/admin) UND Locale-Param,
  // sonst führt der Link ins Leere (JSON-Fehler).
  const localeQuery = 'plugins[i18n][locale]=de';
  const cmUrl = primary
    ? (plan?.targetKind === 'singleType'
        ? `${adminBasePath()}/content-manager/single-types/${primary.uid}?${localeQuery}`
        : `${adminBasePath()}/content-manager/collection-types/${primary.uid}/${primary.documentId}?${localeQuery}`)
    : null;
  const wasPublished = Boolean(result?.actions?.some((a) => a.ok && a.name === 'publish_entry')) || Boolean(primary?.published);

  return (
    <Main>
      <Box padding={8}>
        <Flex direction="column" alignItems="stretch" gap={5}>
          {/* Kopf */}
          <Box>
            <Flex gap={3} alignItems="center" justifyContent="space-between">
              <Flex gap={3} alignItems="center">
                <Sparkle />
                <Typography variant="alpha">KI-Autor</Typography>
              </Flex>
              {ctx && (
                <Typography variant="pi" textColor="neutral500">
                  {ctx.model}{ctx.imageModel ? ` · Bild: ${ctx.imageModel}` : ''}
                </Typography>
              )}
            </Flex>
            <Box paddingTop={2}>
              <Typography variant="omega" textColor="neutral700">
                Sag in eigenen Worten, was du möchtest. Die KI erkennt selbst, ob sie etwas
                Bestehendes bearbeiten oder eine neue Seite/einen neuen Artikel anlegen soll —
                und in welchen Bereich es gehört. Auf Wunsch erzeugt sie ein passendes Bild.
                Alles bleibt Entwurf, bis du veröffentlichst.
              </Typography>
            </Box>
          </Box>

          {noKey && (
            <Box background="danger100" padding={3} hasRadius>
              <Typography variant="omega" textColor="danger700">
                Kein Google-API-Key hinterlegt — bitte unter Settings → KI umformulieren eintragen.
              </Typography>
            </Box>
          )}

          {error && (
            <Box background="danger100" padding={3} hasRadius>
              <Typography variant="omega" textColor="danger700">{error}</Typography>
            </Box>
          )}

          <Divider />

          {/* SCHRITT 1 — Auftrag */}
          {step === 'input' && (
            <Flex direction="column" alignItems="stretch" gap={4}>
              <Typography variant="beta">1 · Was möchtest du tun?</Typography>
              <Field.Root name="wizard-message">
                <Field.Label>Auftrag in eigenen Worten</Field.Label>
                <textarea
                  aria-label="Auftrag"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  placeholder={'z. B. „Erstelle einen neuen Artikel über die Steuerfreiheit von …" oder „Ändere den Hero-Text der Startseite zu …"'}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 4, border: '1px solid #dcdce4', fontFamily: 'inherit', fontSize: 14 }}
                />
                <Field.Hint>
                  Die KI entscheidet aus deinem Text, ob bearbeitet oder neu angelegt wird und wohin.
                </Field.Hint>
              </Field.Root>

              <Checkbox checked={wantImage} onCheckedChange={(v) => setWantImage(Boolean(v))}>
                Passendes Bild automatisch erzeugen (Google „Nano Banana")
              </Checkbox>

              <Flex>
                <Button onClick={requestPlan} loading={busy} disabled={!message.trim() || noKey} endIcon={<ArrowRight />}>
                  Weiter — Plan erstellen
                </Button>
              </Flex>
            </Flex>
          )}

          {/* SCHRITT 2 — Plan */}
          {step === 'plan' && plan && (
            <Flex direction="column" alignItems="stretch" gap={4}>
              <Typography variant="beta">2 · Vorschlag der KI — bitte prüfen</Typography>

              <Box background="neutral100" padding={4} hasRadius>
                <Flex direction="column" gap={2} alignItems="stretch">
                  <Flex gap={2} alignItems="center">
                    <Badge backgroundColor="primary100" textColor="primary700">{INTENT_LABEL[plan.intent] || plan.intent}</Badge>
                    {plan.targetLabel && (
                      <Typography variant="omega" textColor="neutral800">→ {plan.targetLabel}</Typography>
                    )}
                  </Flex>
                  {plan.summary && (
                    <Typography variant="omega" textColor="neutral700">{plan.summary}</Typography>
                  )}
                </Flex>
              </Box>

              {plan.intent === 'create' && (
                <>
                  <Field.Root name="wizard-title">
                    <Field.Label>Titel</Field.Label>
                    <Field.Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titel der neuen Seite / des Artikels" />
                  </Field.Root>
                  <Field.Root name="wizard-slug">
                    <Field.Label>Slug (URL)</Field.Label>
                    <Field.Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="wird-zur-url" />
                    <Field.Hint>Kleinbuchstaben, Bindestriche. Ergibt die Adresse der Seite.</Field.Hint>
                  </Field.Root>
                </>
              )}

              {plan.intent === 'edit' && plan.editTarget && (
                <Box background="neutral0" padding={3} hasRadius borderColor="neutral200" style={{ border: '1px solid' }}>
                  <Typography variant="omega" textColor="neutral700">Zu bearbeiten: <b>{plan.editTarget}</b></Typography>
                </Box>
              )}

              {plan.intent === 'unclear' && (
                <Box background="warning100" padding={3} hasRadius>
                  <Typography variant="omega" textColor="warning700">
                    Der Auftrag war nicht eindeutig. Du kannst trotzdem ausführen — die KI fragt
                    dann ggf. nach — oder mit „Zurück" den Text präzisieren.
                  </Typography>
                </Box>
              )}

              {(plan.intent !== 'create' || plan.hasImageField !== false) && (
                <Flex direction="column" gap={3} alignItems="stretch">
                  <Checkbox checked={doImage} onCheckedChange={(v) => setDoImage(Boolean(v))}>
                    Passendes Bild erzeugen (Nano Banana)
                  </Checkbox>
                  {doImage && (
                    <Field.Root name="wizard-image-prompt">
                      <Field.Label>Bildbeschreibung</Field.Label>
                      <textarea
                        aria-label="Bildbeschreibung"
                        value={imagePrompt}
                        onChange={(e) => setImagePrompt(e.target.value)}
                        rows={2}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 4, border: '1px solid #dcdce4', fontFamily: 'inherit', fontSize: 14 }}
                      />
                      <Field.Hint>Seriös, sachlich, kein Text/Logo im Bild.</Field.Hint>
                    </Field.Root>
                  )}
                </Flex>
              )}
              {plan.intent === 'create' && plan.hasImageField === false && (
                <Typography variant="pi" textColor="neutral500">
                  Dieser Bereich hat kein Bildfeld — es wird kein Bild erzeugt.
                </Typography>
              )}

              <Flex gap={3}>
                <Button variant="tertiary" onClick={() => setStep('input')} startIcon={<ArrowLeft />} disabled={busy}>
                  Zurück
                </Button>
                <Button onClick={execute} loading={busy} endIcon={<Check />}>
                  Ausführen
                </Button>
              </Flex>
            </Flex>
          )}

          {/* SCHRITT 3 — Ausführung */}
          {step === 'running' && (
            <Flex direction="column" gap={3} alignItems="center" padding={8}>
              <Loader>KI arbeitet…</Loader>
              <Typography variant="omega" textColor="neutral600">
                Die KI setzt deinen Auftrag um (kann einige Sekunden dauern — bei Bildern länger).
              </Typography>
            </Flex>
          )}

          {/* SCHRITT 4 — Ergebnis */}
          {step === 'done' && result && (
            <Flex direction="column" alignItems="stretch" gap={4}>
              <Typography variant="beta">3 · Ergebnis</Typography>
              <Box background="neutral100" padding={4} hasRadius>
                <Typography variant="omega" textColor="neutral800" style={{ whiteSpace: 'pre-wrap' }}>
                  {result.reply || 'Fertig.'}
                </Typography>
                <ActionBadges actions={result.actions} />
              </Box>

              <Flex gap={3} wrap="wrap">
                {cmUrl && (
                  <Button variant="secondary" onClick={() => { window.location.href = cmUrl; }} startIcon={<ExternalLink />}>
                    Im Content-Manager öffnen
                  </Button>
                )}
                {primary && !wasPublished && (
                  <Button onClick={publish} loading={busy} startIcon={<Check />}>
                    Jetzt veröffentlichen
                  </Button>
                )}
                <Button variant="tertiary" onClick={reset}>
                  Neuen Auftrag
                </Button>
              </Flex>
              {wasPublished && (
                <Typography variant="pi" textColor="success700">
                  Veröffentlicht — die Live-Seite baut sich automatisch neu (~10–15 s).
                </Typography>
              )}
            </Flex>
          )}
        </Flex>
      </Box>
    </Main>
  );
};

export default KiAutorWizard;
