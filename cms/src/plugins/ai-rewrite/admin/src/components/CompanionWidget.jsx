/**
 * CompanionWidget — KI-Co-Autor als Strapi-Homepage-Widget.
 *
 * Ein Chat-Textfeld mit eigener Scrollbar: zeigt den Gesprächsverlauf und den
 * aktuellen Status (bereit / „KI arbeitet…"). Über den Chat lassen sich Inhalte
 * im Content-Manager ändern oder neu anlegen — und im Develop-Modus auch neue
 * Seiten (Content-Types) erstellen.
 *
 * Der Verlauf wird clientseitig gehalten und bei jeder Runde mitgeschickt; der
 * Server (companion-Controller) führt die eigentliche agentische Schleife aus.
 */

import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { useFetchClient } from '@strapi/strapi/admin';
import { Box, Button, Flex, Typography, Textarea, Loader, Badge } from '@strapi/design-system';
import { Sparkle, PaperPlane, Magic } from '@strapi/icons';

// Route des KI-Autor-Wizards (in index.js via addMenuLink registriert).
const WIZARD_PATH = '/plugins/ai-rewrite';

const CONTEXT_URL = '/ai-rewrite/companion/context';
const CHAT_URL = '/ai-rewrite/companion/chat';

const WELCOME =
  'Hallo! Ich bin dein KI-Co-Autor. Sag mir z.B. „Ändere den Hero-Text der Startseite zu …", ' +
  '„Lege eine neue Stellenanzeige für … an" oder „Veröffentliche die Kontaktseite". Änderungen ' +
  'speichere ich als Entwurf — veröffentlichen tue ich nur, wenn du es ausdrücklich sagst.';

function MessageBubble({ role, text, actions }) {
  const isUser = role === 'user';
  return (
    <Flex justifyContent={isUser ? 'flex-end' : 'flex-start'} paddingBottom={2}>
      <Box
        background={isUser ? 'primary100' : 'neutral0'}
        borderColor={isUser ? 'primary200' : 'neutral200'}
        hasRadius
        padding={3}
        shadow="tableShadow"
        style={{ maxWidth: '85%', border: '1px solid' }}
      >
        <Typography variant="omega" textColor="neutral800" style={{ whiteSpace: 'pre-wrap' }}>
          {text}
        </Typography>
        {Array.isArray(actions) && actions.length > 0 && (
          <Box paddingTop={2}>
            <Flex gap={1} wrap="wrap">
              {actions.map((a, i) => (
                <Badge key={i} backgroundColor={a.ok ? 'success100' : 'danger100'} textColor={a.ok ? 'success700' : 'danger700'}>
                  {a.ok ? '✓' : '✕'} {a.name}
                </Badge>
              ))}
            </Flex>
          </Box>
        )}
      </Box>
    </Flex>
  );
}

const CompanionWidget = () => {
  const { get, post } = useFetchClient();
  const navigate = useNavigate();

  const [messages, setMessages] = React.useState([{ role: 'assistant', text: WELCOME }]);
  const [input, setInput] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [ctx, setCtx] = React.useState(null);
  const scrollRef = React.useRef(null);

  React.useEffect(() => {
    get(CONTEXT_URL)
      .then(({ data }) => setCtx(data))
      .catch(() => setCtx({ hasApiKey: false }));
  }, [get]);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;

    const history = messages.filter((m) => m.role === 'user' || m.role === 'assistant');
    const next = [...messages, { role: 'user', text }];
    setMessages(next);
    setInput('');
    setBusy(true);

    try {
      const { data } = await post(CHAT_URL, { message: text, messages: history });
      const reply = data?.reply || data?.error || 'Keine Antwort erhalten.';
      setMessages((cur) => [
        ...cur,
        { role: 'assistant', text: reply, actions: data?.actions || [] },
      ]);
    } catch (err) {
      const respData = err?.response?.data;
      setMessages((cur) => [
        ...cur,
        {
          role: 'assistant',
          text: respData?.reply || respData?.message || err?.message || 'KI-Aufruf fehlgeschlagen.',
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const onKeyDown = (e) => {
    // Enter sendet, Shift+Enter macht einen Zeilenumbruch.
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const noKey = ctx && ctx.hasApiKey === false;

  return (
    <Flex direction="column" alignItems="stretch" gap={2} height="100%">
      {/* Statuszeile */}
      <Flex justifyContent="space-between" alignItems="center">
        <Flex gap={2} alignItems="center">
          <Sparkle />
          <Typography variant="pi" fontWeight="bold" textColor="neutral800">
            KI-Co-Autor
          </Typography>
          {busy ? (
            <Badge backgroundColor="warning100" textColor="warning700">KI arbeitet…</Badge>
          ) : (
            <Badge backgroundColor="success100" textColor="success700">bereit</Badge>
          )}
        </Flex>
        <Flex gap={2} alignItems="center">
          {ctx && (
            <Typography variant="pi" textColor="neutral500">
              {ctx.model}
              {ctx.canEditSchema ? ' · Schema-Bearbeitung an' : ' · nur Inhalte'}
            </Typography>
          )}
          <Button
            variant="secondary"
            size="S"
            startIcon={<Magic />}
            onClick={() => navigate(WIZARD_PATH)}
          >
            Wizard öffnen
          </Button>
        </Flex>
      </Flex>

      {noKey && (
        <Box background="danger100" padding={2} hasRadius>
          <Typography variant="pi" textColor="danger700">
            Kein Google-API-Key hinterlegt — bitte unter Settings → KI umformulieren eintragen.
          </Typography>
        </Box>
      )}

      {/* Verlauf — eigene Scrollbar */}
      <Box
        ref={scrollRef}
        background="neutral100"
        hasRadius
        padding={3}
        style={{ height: '320px', overflowY: 'auto' }}
      >
        {messages.map((m, i) => (
          <MessageBubble key={i} role={m.role} text={m.text} actions={m.actions} />
        ))}
        {busy && (
          <Flex gap={2} alignItems="center" paddingTop={1}>
            <Loader small>KI arbeitet…</Loader>
            <Typography variant="pi" textColor="neutral600">KI arbeitet… (kann mehrere Schritte dauern)</Typography>
          </Flex>
        )}
      </Box>

      {/* Eingabe */}
      <Flex gap={2} alignItems="flex-end">
        <Box grow={1} style={{ flex: 1 }}>
          <Textarea
            aria-label="Nachricht an den KI-Co-Autor"
            placeholder="Auftrag eingeben… (Enter sendet, Shift+Enter = neue Zeile)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={busy}
            rows={2}
          />
        </Box>
        <Button onClick={send} loading={busy} disabled={!input.trim()} startIcon={<PaperPlane />}>
          Senden
        </Button>
      </Flex>
    </Flex>
  );
};

export default CompanionWidget;
