/**
 * AiRewriteAction — Document-Action für den Strapi-v5-Edit-View.
 *
 * Rendert sich als zusätzlicher Header-/Panel-Button „Mit KI umformulieren"
 * und öffnet beim Klick ein Modal:
 *   - 4 Tonalitäten als Buttons (sachlicher / einfacher / kürzer / TR)
 *   - Textfeld für den Feldnamen (Default: das in `_DEFAULT_FIELDS` für den
 *     jeweiligen Content-Type hinterlegte Feld)
 *   - Anzeige des KI-Vorschlags nach Aufruf
 *
 * Hinweis: Der Vorschlag wird vom cms-ai-Service direkt als Draft in Strapi
 * gespeichert. Wir refreshen hier NICHT das Form — der Nutzer lädt die Seite
 * im Anschluss neu (Strapi v5 zeigt den Draft dann an). Das hält die
 * Plugin-Logik klein und unabhängig vom Form-State.
 */

import * as React from 'react';
import { useFetchClient, useNotification } from '@strapi/strapi/admin';
import { Box, Button, Field, Flex, Loader, Textarea, Typography } from '@strapi/design-system';
import { Sparkle } from '@strapi/icons';

const TONALITIES = [
  { id: 'sachlicher', label: 'Sachlicher', endpoint: '/ai-rewrite/proxy/rewrite' },
  { id: 'einfacher', label: 'Einfacher', endpoint: '/ai-rewrite/proxy/rewrite' },
  { id: 'kuerzer', label: 'Kürzer', endpoint: '/ai-rewrite/proxy/rewrite' },
  { id: 'tr', label: 'Nach TR übersetzen', endpoint: '/ai-rewrite/proxy/translate-tr' },
];

// Sinnvolle Feld-Defaults pro Content-Type — bewusst klein gehalten, damit
// die Plugin-UI nicht das ganze Schema kennen muss. Der Nutzer kann den
// Feldnamen jederzeit überschreiben.
// Felder bewusst gegen die echten Schemata geprüft — ein falscher Default
// führt sonst zu „feld leer" und wirkt wie ein Bug. Nur Content-Types, die
// nicht per Hard-Block gesperrt sind (legal-*, global-setting, ai-edit-log).
const _DEFAULT_FIELDS = {
  'api::service-detail.service-detail': 'intro_body',
  'api::service-area.service-area': 'intro',
  'api::job-posting.job-posting': 'description',
  'api::home-page.home-page': 'hero_lead',
  'api::kanzlei-page.kanzlei-page': 'intro_body',
  'api::kontakt-page.kontakt-page': 'intro_body',
  'api::karriere-page.karriere-page': 'intro_body',
  'api::links-page.links-page': 'intro_body',
  'api::tr-landing-page.tr-landing-page': 'hero_lead',
};

function ModalBody({ uid, documentId, locale, kind }) {
  const { post } = useFetchClient();
  const { toggleNotification } = useNotification();

  const [field, setField] = React.useState(_DEFAULT_FIELDS[uid] || '');
  const [loading, setLoading] = React.useState(false);
  const [chosen, setChosen] = React.useState(null);
  const [suggestion, setSuggestion] = React.useState('');
  const [errorMsg, setErrorMsg] = React.useState('');

  const requestRewrite = async (tonality) => {
    if (!documentId) {
      setErrorMsg('Bitte den Eintrag zunächst speichern, damit eine documentId existiert.');
      return;
    }
    if (!field) {
      setErrorMsg('Bitte einen Feldnamen angeben (z.B. „intro", „hero_subline").');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    setChosen(tonality.id);
    setSuggestion('');

    try {
      const payload = {
        contentType: uid,
        documentId,
        field,
        instruction: tonality.id,
        locale: locale || 'de',
        kind,
      };
      const { data } = await post(tonality.endpoint, payload);
      if (data && typeof data === 'object') {
        if (data.error) {
          setErrorMsg(data.message || data.error);
        } else if (data.suggestion) {
          setSuggestion(String(data.suggestion));
          toggleNotification({
            type: 'success',
            message: 'KI-Vorschlag erzeugt — Strapi hat den Draft aktualisiert. Bitte Seite neu laden.',
          });
        } else {
          setErrorMsg('Unerwartete Antwort vom KI-Service (kein Vorschlag).');
        }
      }
    } catch (err) {
      const respData = err?.response?.data;
      setErrorMsg(
        respData?.message || respData?.error || err?.message || 'KI-Aufruf fehlgeschlagen.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex direction="column" alignItems="stretch" gap={4}>
      <Typography variant="omega" textColor="neutral700">
        Wählen Sie eine Tonalität. Der Vorschlag wird unten angezeigt und
        gleichzeitig vom KI-Service als Draft in Strapi gespeichert.
        Bitte den Eintrag danach im Browser neu laden.
      </Typography>

      <Field.Root name="ai-rewrite-field">
        <Field.Label>Feldname</Field.Label>
        <Field.Input
          type="text"
          value={field}
          onChange={(e) => setField(e.target.value)}
          placeholder="z.B. intro, hero_subline, description"
        />
        <Field.Hint>
          Der Schlüssel des Felds, das umgeschrieben werden soll
          (Top-Level-String- oder Rich-Text-Feld des aktuellen Content-Types).
        </Field.Hint>
      </Field.Root>

      <Box>
        <Typography variant="pi" fontWeight="bold" textColor="neutral800">
          Tonalität
        </Typography>
        <Box paddingTop={2}>
          <Flex gap={2} wrap="wrap">
            {TONALITIES.map((t) => (
              <Button
                key={t.id}
                variant={chosen === t.id ? 'default' : 'tertiary'}
                disabled={loading}
                onClick={() => requestRewrite(t)}
              >
                {t.label}
              </Button>
            ))}
          </Flex>
        </Box>
      </Box>

      {loading && (
        <Flex gap={2} alignItems="center">
          <Loader small>KI denkt nach…</Loader>
          <Typography variant="omega">KI denkt nach …</Typography>
        </Flex>
      )}

      {errorMsg && (
        <Box background="danger100" padding={3} hasRadius>
          <Typography variant="omega" textColor="danger700">
            {errorMsg}
          </Typography>
        </Box>
      )}

      {suggestion && (
        <Box>
          <Typography variant="pi" fontWeight="bold" textColor="neutral800">
            Vorschlag
          </Typography>
          <Box paddingTop={2}>
            <Textarea
              value={suggestion}
              onChange={(e) => setSuggestion(e.target.value)}
            />
          </Box>
          <Box paddingTop={2}>
            <Typography variant="pi" textColor="neutral600">
              Hinweis: Der Vorschlag wurde bereits als Draft in Strapi
              gespeichert. Reload des Eintrags zeigt den neuen Stand.
            </Typography>
          </Box>
        </Box>
      )}
    </Flex>
  );
}

/**
 * Document-Action-Factory — Strapi v5 ruft diese Funktion pro Edit-View
 * mit dem Kontext (document, model, collectionType, ...) auf.
 */
const AiRewriteAction = ({ document, documentId, model, collectionType }) => {
  // Strapi liefert für Single-Types die documentId auch ohne explizites
  // Speichern; für Collection-Types nur, wenn der Eintrag schon existiert.
  const docId = documentId || document?.documentId;
  const locale = document?.locale || 'de';
  // Strapi v5 übergibt collectionType als 'collection-types' | 'single-types'.
  // Daraus leiten wir den kind ab, damit cms-ai die richtige REST-Route wählt
  // (Single-Types haben keine Route mit documentId).
  const kind = /single/i.test(String(collectionType || '')) ? 'singleType' : 'collectionType';

  return {
    label: 'Mit KI umformulieren',
    icon: <Sparkle />,
    variant: 'secondary',
    position: ['panel', 'header'],
    dialog: {
      type: 'modal',
      title: 'Mit KI umformulieren',
      content: <ModalBody uid={model} documentId={docId} locale={locale} kind={kind} />,
      footer: ({ onClose }) => (
        <Flex justifyContent="flex-end" padding={4} background="neutral100">
          <Button variant="tertiary" onClick={onClose}>
            Schließen
          </Button>
        </Flex>
      ),
    },
  };
};

export default AiRewriteAction;
