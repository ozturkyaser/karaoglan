/**
 * AnhaengeAction — Document-Action im Edit-View von „Anfragen (Kontakt & Termin)".
 *
 * Zeigt die vertraulichen Datei-Anhänge einer Anfrage und lädt sie über die
 * admin-authentifizierte Route `/anfrage-anhaenge/:documentId/:index`
 * herunter. Der Download läuft als Blob über den Admin-Fetch-Client (also mit
 * Admin-JWT) — es gibt keine öffentliche URL zu diesen Dateien.
 */

import * as React from 'react';
import { useFetchClient } from '@strapi/strapi/admin';
import { Box, Button, Flex, Loader, Typography } from '@strapi/design-system';
import { Paperclip, Download } from '@strapi/icons';

const ANFRAGE_UID = 'api::anfrage.anfrage';

function formatBytes(bytes) {
  const n = Number(bytes || 0);
  if (!n) return '';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

function ModalBody({ documentId }) {
  const { get } = useFetchClient();
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState('');
  const [anhaenge, setAnhaenge] = React.useState([]);
  const [busyIndex, setBusyIndex] = React.useState(null);

  React.useEffect(() => {
    let aktiv = true;
    (async () => {
      try {
        const { data } = await get(`/anfrage-anhaenge/${documentId}`);
        if (!aktiv) return;
        setAnhaenge(Array.isArray(data?.anhaenge) ? data.anhaenge : []);
      } catch (err) {
        if (!aktiv) return;
        setErrorMsg(
          err?.response?.data?.error?.message || err?.message || 'Anhänge konnten nicht geladen werden.'
        );
      } finally {
        if (aktiv) setLoading(false);
      }
    })();
    return () => {
      aktiv = false;
    };
  }, [documentId, get]);

  const download = async (anhang) => {
    setBusyIndex(anhang.index);
    setErrorMsg('');
    try {
      const { data } = await get(`/anfrage-anhaenge/${documentId}/${anhang.index}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = anhang.dateiname || 'anhang';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      // Objekt-URL wieder freigeben, damit die Datei nicht im Speicher bleibt.
      window.setTimeout(() => window.URL.revokeObjectURL(url), 2000);
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.error?.message || err?.message || 'Download fehlgeschlagen.'
      );
    } finally {
      setBusyIndex(null);
    }
  };

  if (loading) {
    return (
      <Flex gap={2} alignItems="center" padding={4}>
        <Loader small>Lade Anhänge…</Loader>
        <Typography variant="omega">Anhänge werden geladen …</Typography>
      </Flex>
    );
  }

  return (
    <Flex direction="column" alignItems="stretch" gap={4}>
      <Typography variant="omega" textColor="neutral700">
        Diese Dateien wurden über das Website-Formular hochgeladen. Sie liegen
        vertraulich außerhalb der Medienbibliothek und sind nur hier — nach
        Admin-Login — abrufbar. Es gibt keine öffentliche Datei-URL.
      </Typography>

      {errorMsg && (
        <Box background="danger100" padding={3} hasRadius>
          <Typography variant="omega" textColor="danger700">
            {errorMsg}
          </Typography>
        </Box>
      )}

      {anhaenge.length === 0 && !errorMsg && (
        <Typography variant="omega">Zu dieser Anfrage wurden keine Dateien hochgeladen.</Typography>
      )}

      {anhaenge.map((anhang) => (
        <Flex
          key={anhang.index}
          justifyContent="space-between"
          alignItems="center"
          gap={3}
          padding={3}
          background="neutral100"
          hasRadius
        >
          <Box>
            <Typography variant="omega" fontWeight="bold">
              {anhang.dateiname}
            </Typography>
            <Box paddingTop={1}>
              <Typography variant="pi" textColor="neutral600">
                {[anhang.typ, formatBytes(anhang.groesse_bytes)].filter(Boolean).join(' · ')}
                {anhang.vorhanden ? '' : ' · Datei nicht mehr vorhanden'}
              </Typography>
            </Box>
          </Box>
          <Button
            variant="secondary"
            startIcon={<Download />}
            disabled={!anhang.vorhanden || busyIndex === anhang.index}
            loading={busyIndex === anhang.index}
            onClick={() => download(anhang)}
          >
            Herunterladen
          </Button>
        </Flex>
      ))}
    </Flex>
  );
}

/**
 * Document-Action-Factory. Wird von Strapi für JEDEN Content-Type aufgerufen —
 * wir zeigen die Aktion nur bei Anfragen und nur bei gespeicherten Einträgen.
 */
const AnhaengeAction = ({ document, documentId, model }) => {
  console.log('[DEBUG anfrage-anhaenge] action aufgerufen, model =', model, 'docId =', documentId);
  if (model !== ANFRAGE_UID) return null;

  const docId = documentId || document?.documentId;
  if (!docId) return null;

  const anzahl = Array.isArray(document?.anhaenge) ? document.anhaenge.length : 0;

  return {
    label: anzahl > 0 ? `Anhänge (vertraulich): ${anzahl}` : 'Anhänge (vertraulich)',
    icon: <Paperclip />,
    variant: 'secondary',
    position: ['panel', 'header'],
    dialog: {
      type: 'modal',
      title: 'Anhänge (vertraulich)',
      content: <ModalBody documentId={docId} />,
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

export default AnhaengeAction;
