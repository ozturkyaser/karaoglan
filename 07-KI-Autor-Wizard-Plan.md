# 07 — KI-Autor-Wizard (BUHA-Angleichung) — Plan & Umsetzung

**Auftrag des Inhabers:** Den KI-Autor in diesem Strapi-CMS so umgestalten, dass er
wie der KI-Autor im BUHA-Projekt ist:

1. Ein **Wizard**, der den Nutzer durch den ganzen Prozess begleitet.
2. Die KI entnimmt **aus dem Prompt**, ob **bearbeitet** oder **neu angelegt** werden soll.
3. Die KI entscheidet **aus dem Prompt**, in welchen **Collection-Type** ein neuer
   Eintrag kommt (z. B. „Erstelle einen neuen Artikel über die Steuerfreiheit"
   → `Aktuelles-Artikel` / `api::news-article`, Slug automatisch).
4. Der Nutzer kann wählen, ob ein **passendes Bild** erzeugt werden soll
   (Googles „Nano Banana" = `gemini-2.5-flash-image`).
5. **Kein Datenverlust.**

---

## 1. Ausgangslage (Ist-Zustand)

**omerkara** hat bereits einen agentischen KI-Co-Autor als Strapi-Plugin
`cms/src/plugins/ai-rewrite`:

- Homepage-Widget `CompanionWidget.jsx` (freier Chat).
- Server-seitige agentische Gemini-Schleife (`gemini.js`, Function-Calling) mit
  Werkzeugen (`tools.js`): Content-Types lesen, Einträge anlegen/ändern/publizieren,
  custom-page-Baukasten, Schema-Tools (nur Develop-Modus).
- Modell `gemini-2.5-flash`, Google-API-Key im Plugin-Settings-Store.
- `news-article` („Aktuelles-Artikel") hat bereits ein `cover_image`-Media-Feld,
  das im Build (`_aktuelles-detail.html`, Slot `data-news-cover`) gerendert wird.

**BUHA** hat: eine eigene Wizard-Seite (3 Modi), OpenRouter-Anbindung, Bild-Erzeugung
über `google/gemini-2.5-flash-image`, Media-Upload in die Library, Entwurf statt
Publish.

**Der entscheidende Unterschied zum reinen BUHA-Nachbau:** BUHA lässt den Nutzer
Modus **und** Content-Type **manuell per Dropdown** wählen — es gibt **keine**
KI-Intent-Erkennung. Der Inhaber will hier aber genau das Gegenteil: die KI soll
selbst aus dem Prompt entscheiden. Diese Fähigkeit hat der omerkara-Companion
bereits (agentisches Routing). Deshalb wird **nicht** BUHAs Dropdown-Logik kopiert,
sondern die vorhandene Engine um eine geführte Oberfläche + Bild-Erzeugung erweitert.

---

## 2. Zielbild

Ein neuer, geführter **„KI-Autor"-Menüpunkt** im Strapi-Admin mit einem Wizard:

- **Schritt 1 — Auftrag & Bild-Wunsch:** Nutzer tippt in natürlicher Sprache, was
  er will. Checkbox „Passendes Bild automatisch erzeugen (Nano Banana)".
- **Schritt 2 — Plan/Analyse (KI):** Die KI analysiert den Prompt und schlägt vor:
  bearbeiten **oder** neu anlegen; bei „neu" den best passenden Content-Type,
  Titel und Slug; ob ein Bild sinnvoll ist. Der Nutzer sieht diesen Plan, kann
  Titel/Slug und den Bild-Wunsch anpassen und bestätigt.
- **Schritt 3 — Ausführung (KI, agentisch):** Die bestätigte Absicht wird als klar
  strukturierter Auftrag an die bestehende agentische Engine übergeben. Sie erzeugt
  (falls gewünscht) das Bild, legt den Eintrag an bzw. bearbeitet ihn — als Entwurf.
- **Schritt 4 — Ergebnis:** Zusammenfassung, Direktlink in den Content-Manager,
  „Veröffentlichen"-Button.

Das bestehende Chat-Widget bleibt unberührt erhalten (Schnellzugriff, kein Datenverlust).

---

## 3. Umbau-Umfang (alles additiv)

### 3.1 Server-Engine (`cms/src/plugins/ai-rewrite/server`)
- `services/settings.js` — neues Feld `googleImageModel` (Default `gemini-2.5-flash-image`).
- `gemini.js` — zwei neue Funktionen: `planIntent()` (strukturierte JSON-Analyse:
  Intent + Ziel-Content-Type + Titel/Slug + Bild-Empfehlung) und `generateImage()`
  (Nano-Banana-Aufruf → Bild-Buffer).
- `media.js` (**neu**) — `uploadBuffer()`: Bild-Buffer in die Strapi-Media-Library
  hochladen (Core-Upload-Service).
- `tools.js` — neues Werkzeug `generate_image` (erzeugt Bild, lädt hoch, liefert
  `fileId`); Aktionen tragen jetzt `documentId`/`published` für den Deep-Link.
- `companion-prompt.js` — erklärt das Bild-Werkzeug und die Media-Felder
  (`cover_image` bei news-article, `hero_image` bei custom-page).
- `controllers/companion.js` — neue Endpoints `plan` (Analyse) und `execute`
  (geführte Ausführung); `context` liefert zusätzlich das Bildmodell.
- `strapi-server.js` — Routen `POST /companion/plan`, `POST /companion/execute`.

### 3.2 Admin-UI (`cms/src/plugins/ai-rewrite/admin`)
- `components/KiAutorWizard.jsx` (**neu**) — der 4-Schritt-Wizard.
- `index.js` — Menüpunkt „KI-Autor" (`addMenuLink`) zur Wizard-Seite.
- `pages/Settings.jsx` — Feld „Bildmodell (Nano Banana)".
- `translations/de.json` — Labels.

### 3.3 Bild für eigene Seiten (custom-page) — additiv
- `custom-page/schema.json` — neue optionale Felder `hero_image` (media) +
  `hero_image_alt` (string). **Additiv → keine Datenmigration, kein Datenverlust.**
- `website/_custom-page.html` — dezenter Cover-Slot unter dem Hero.
- `scripts/build-from-strapi.mjs` — Cover für custom-page populaten + rendern +
  `og:image` setzen (spiegelt das news-article-Cover-Muster).

news-article-Bilder funktionieren ohne Template-Änderung (Slot existiert bereits).

---

## 4. Datenverlust-Schutz
- **Nur additive Änderungen:** neue Endpoints, neue Werkzeuge, neue UI-Seite, neues
  Settings-Feld, neue **optionale** Schema-Felder. Kein bestehendes Feld wird entfernt
  oder umbenannt, keine Daten überschrieben.
- KI-Aktionen bleiben **Entwurf**, bis der Nutzer ausdrücklich veröffentlicht.
- Der reservierte-Slug-Schutz (`checkCustomPageSlugGuard`) bleibt aktiv.
- Bestehendes Chat-Widget bleibt bestehen.

## 5. Live-Rollout (durch den Inhaber ausgelöst)
Da Admin-JSX-Änderungen einen Admin-Rebuild und die neuen Schema-Felder einen
Neustart brauchen: Code deployen → `npm run build` (mit `NODE_OPTIONS=--max-old-space-space`
gegen OOM, siehe Memory) → `systemctl restart`. Reine Inhalte laufen danach wie
gewohnt über „Publish in Strapi".

---

## 6. Iteration / gelöste Probleme
- **Problem: BUHA nutzt OpenRouter, omerkara Google direkt.** → Wir bleiben bei
  Google direkt (Nano Banana **ist** ein Google-Modell, Key ist schon da) — kein
  neuer Anbieter, weniger Risiko.
- **Problem: „KI soll Intent/Collection selbst wählen" ≠ BUHAs Dropdowns.** → Wir
  nutzen die vorhandene agentische Engine + eine strukturierte `plan`-Analyse statt
  fester Dropdowns.
- **Problem: custom-page hat keinen Bild-Slot.** → additive Media-Felder + Template-
  Slot ergänzt; news-article braucht nichts.
- **Problem: Nano-Banana-`responseModalities` variieren je Modellversion.** →
  `generateImage()` versucht `['IMAGE']`, fällt bei Bedarf auf `['TEXT','IMAGE']` zurück.
- **Problem: Deep-Link zum neuen Eintrag.** → Aktionen tragen jetzt `documentId` + `uid`
  (Controller ermittelt daraus das Deep-Link-Ziel, Single-/Collection-Type-bewusst).

---

## 7. Umsetzungs-Status (erledigt)

Alle Dateien sind implementiert und syntaktisch geprüft (node --check + esbuild):

**Server-Engine** — `services/settings.js` (Bildmodell), `gemini.js`
(`planIntent` + `generateImage` mit Modalitäten-Fallback), `media.js` (Upload),
`tools.js` (`generate_image`-Werkzeug + documentId/uid in Aktionen),
`companion-prompt.js` (Bild-/Wizard-Hinweise), `controllers/companion.js`
(`plan`/`execute` + Katalog + Deep-Link-Ermittlung), `strapi-server.js` (Routen).

**Admin-UI** — `components/KiAutorWizard.jsx` (4-Schritt-Wizard, neu),
`index.js` (Menüpunkt „KI-Autor"), `pages/Settings.jsx` (Bildmodell-Feld),
`translations/de.json`.

**Bild für eigene Seiten** — `custom-page/schema.json` (+`hero_image`/`hero_image_alt`,
additiv), `website/_custom-page.html` (Cover-Slot), `build-from-strapi.mjs`
(Populate + Render + og:image).

### Live-Rollout (durch den Inhaber, in dieser Reihenfolge — wichtig)
1. Code auf den Server deployen (rsync nach bekanntem Muster).
2. Admin neu bauen: `NODE_OPTIONS=--max-old-space-size=2048 npm run build` (gegen OOM,
   siehe Memory) im `cms`-Ordner.
3. `systemctl restart` der Strapi-Unit → lädt das neue Schema (legt die Spalten
   `hero_image`/`hero_image_alt` additiv an — **kein** Datenverlust).
4. Erst **danach** Frontend-Rebuild (der Build populatet `hero_image`; würde er vor
   dem Neustart laufen, käme ein 400 auf dem noch fehlenden Feld). Der bestehende
   rebuild-listener macht das nach dem Neustart automatisch.
5. Kurztest: Strapi-Admin → Menüpunkt „KI-Autor" → „Erstelle einen neuen Artikel
   über die Steuerfreiheit von Sanierungsgewinnen" + Bild-Haken → Plan prüfen →
   Ausführen → im Content-Manager öffnen → veröffentlichen.

Der bisherige Chat-Companion (Homepage-Widget) bleibt unverändert erhalten.
