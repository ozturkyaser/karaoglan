/**
 * Settings-Seite für das ai-rewrite-Plugin.
 *
 * Liegt unter /admin/settings/ai-rewrite und erlaubt dem Admin, den
 * Google-API-Key, das Gemini-Modell und die cms-ai-URL zu pflegen.
 *
 * Wichtig: Der API-Key wird per GET NIE im Klartext zurückgeliefert
 * (Server liefert nur `hasApiKey: true/false`). Das Eingabefeld ist deshalb
 * standardmäßig leer; ein bestehender Key bleibt erhalten, wenn das Feld
 * leer gespeichert wird. Der „Key entfernen"-Button setzt ihn explizit auf
 * null zurück.
 */

import * as React from 'react';
import { useFetchClient, useNotification } from '@strapi/strapi/admin';
import {
  Box,
  Button,
  Field,
  Flex,
  Loader,
  Main,
  SingleSelect,
  SingleSelectOption,
  Typography,
} from '@strapi/design-system';
import { Check, Sparkle, Trash } from '@strapi/icons';

const MODEL_OPTIONS = [
  { value: 'gemini-2.5-flash', label: 'gemini-2.5-flash — schnell, günstig (Default)' },
  { value: 'gemini-2.5-flash-lite', label: 'gemini-2.5-flash-lite — sehr günstig' },
  { value: 'gemini-2.5-pro', label: 'gemini-2.5-pro — höchste Qualität, langsamer' },
];

const IMAGE_MODEL_OPTIONS = [
  { value: 'gemini-2.5-flash-image', label: 'gemini-2.5-flash-image — „Nano Banana" (Default)' },
  { value: 'gemini-2.0-flash-preview-image-generation', label: 'gemini-2.0-flash-preview-image-generation — Fallback' },
];

const SETTINGS_URL = '/ai-rewrite/settings';

const SettingsPage = () => {
  const { get, put } = useFetchClient();
  const { toggleNotification } = useNotification();

  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [hasApiKey, setHasApiKey] = React.useState(false);
  const [model, setModel] = React.useState('gemini-2.5-flash');
  const [imageModel, setImageModel] = React.useState('gemini-2.5-flash-image');
  const [cmsAiUrl, setCmsAiUrl] = React.useState('');
  const [apiKeyInput, setApiKeyInput] = React.useState('');

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await get(SETTINGS_URL);
      setHasApiKey(Boolean(data?.hasApiKey));
      setModel(data?.googleModel || 'gemini-2.5-flash');
      setImageModel(data?.googleImageModel || 'gemini-2.5-flash-image');
      setCmsAiUrl(data?.cmsAiUrl || '');
    } catch (err) {
      toggleNotification({
        type: 'danger',
        message: `Settings konnten nicht geladen werden: ${err?.message || err}`,
      });
    } finally {
      setLoading(false);
    }
  }, [get, toggleNotification]);

  React.useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        googleModel: model,
        googleImageModel: imageModel,
        cmsAiUrl,
      };
      if (apiKeyInput.trim()) payload.googleApiKey = apiKeyInput.trim();

      const { data } = await put(SETTINGS_URL, payload);
      setHasApiKey(Boolean(data?.hasApiKey));
      setApiKeyInput('');
      toggleNotification({ type: 'success', message: 'Einstellungen gespeichert.' });
    } catch (err) {
      toggleNotification({
        type: 'danger',
        message: `Speichern fehlgeschlagen: ${err?.response?.data?.message || err?.message || err}`,
      });
    } finally {
      setSaving(false);
    }
  };

  const clearKey = async () => {
    if (!hasApiKey) return;
    setSaving(true);
    try {
      const { data } = await put(SETTINGS_URL, { googleApiKey: null });
      setHasApiKey(Boolean(data?.hasApiKey));
      setApiKeyInput('');
      toggleNotification({ type: 'success', message: 'API-Key entfernt.' });
    } catch (err) {
      toggleNotification({
        type: 'danger',
        message: `Entfernen fehlgeschlagen: ${err?.message || err}`,
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Main>
        <Box padding={10}>
          <Flex gap={2} alignItems="center">
            <Loader small>Lade…</Loader>
            <Typography variant="omega">Einstellungen werden geladen…</Typography>
          </Flex>
        </Box>
      </Main>
    );
  }

  return (
    <Main>
      <Box padding={8}>
        <Flex direction="column" alignItems="stretch" gap={6}>
          <Box>
            <Flex gap={3} alignItems="center">
              <Sparkle />
              <Typography variant="alpha">KI umformulieren — Einstellungen</Typography>
            </Flex>
            <Box paddingTop={2}>
              <Typography variant="omega" textColor="neutral700">
                Konfiguration für den KI-Assistenten im Edit-View. Der Service ruft
                Google Gemini auf und schreibt den Vorschlag als Draft in Strapi
                zurück. Der API-Key wird verschlüsselt nirgendwo im Klartext angezeigt;
                lass das Feld leer, um den bestehenden Key zu behalten.
              </Typography>
            </Box>
          </Box>

          <Field.Root name="google-api-key">
            <Field.Label>Google API-Key</Field.Label>
            <Field.Input
              type="password"
              autoComplete="off"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder={hasApiKey ? '••••••••••  (Key ist hinterlegt)' : 'AIza…'}
            />
            <Field.Hint>
              {hasApiKey
                ? 'Ein Key ist hinterlegt. Eingabe nur ändern, wenn du ihn ersetzen willst.'
                : 'Noch kein Key hinterlegt. Hol dir einen unter aistudio.google.com/apikey.'}
            </Field.Hint>
          </Field.Root>

          <Field.Root name="google-model">
            <Field.Label>Gemini-Modell</Field.Label>
            <SingleSelect value={model} onChange={(v) => setModel(String(v))}>
              {MODEL_OPTIONS.map((o) => (
                <SingleSelectOption key={o.value} value={o.value}>
                  {o.label}
                </SingleSelectOption>
              ))}
            </SingleSelect>
            <Field.Hint>
              Empfohlen: gemini-2.5-flash. Für komplexere juristische Texte ggf. pro.
            </Field.Hint>
          </Field.Root>

          <Field.Root name="google-image-model">
            <Field.Label>Bildmodell (KI-Autor)</Field.Label>
            <SingleSelect value={imageModel} onChange={(v) => setImageModel(String(v))}>
              {IMAGE_MODEL_OPTIONS.map((o) => (
                <SingleSelectOption key={o.value} value={o.value}>
                  {o.label}
                </SingleSelectOption>
              ))}
            </SingleSelect>
            <Field.Hint>
              Modell für die Bild-Erzeugung im KI-Autor-Wizard (Googles „Nano Banana").
              Nutzt denselben Google-API-Key.
            </Field.Hint>
          </Field.Root>

          <Field.Root name="cms-ai-url">
            <Field.Label>cms-ai Endpoint</Field.Label>
            <Field.Input
              type="text"
              value={cmsAiUrl}
              onChange={(e) => setCmsAiUrl(e.target.value)}
              placeholder="http://127.0.0.1:1338"
            />
            <Field.Hint>
              URL des cms-ai-Express-Services. Lokal Port 1338, live 127.0.0.1:9016.
            </Field.Hint>
          </Field.Root>

          <Flex gap={3}>
            <Button onClick={save} loading={saving} startIcon={<Check />}>
              Speichern
            </Button>
            {hasApiKey && (
              <Button
                variant="danger-light"
                onClick={clearKey}
                disabled={saving}
                startIcon={<Trash />}
              >
                API-Key entfernen
              </Button>
            )}
          </Flex>
        </Flex>
      </Box>
    </Main>
  );
};

export default SettingsPage;
