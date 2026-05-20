# Audit-Bericht — Website Rechts- und Steuerkanzlei Karaoglan

**Kunde:** omerkara (Rechtsanwalt Ömer Karaoglan)
**Projekt:** Statische Multipage-Website (HTML/CSS/Vanilla-JS), DE + TR-Landingpage
**Phase:** 04 — Audit (`projekt-auditor`)
**Audit-Runde:** 2 (Re-Audit)
**Erstellt:** 2026-05-17 (Runde 1) · **Re-Audit:** 2026-05-17 (Runde 2)
**Bezug:** `01-Konzept.md`, `02-Designsystem.md`, `03-Backlog.md`
**Geprüftes Deliverable:** `/Users/yaserozturk/Kundenprojekte/omerkara/website/`

---

## 1. Gesamturteil

> **Nicht abnahmebereit** — knapp. Die Umsetzung ist von hoher Qualität, vollständig
> und sauber strukturiert. Es bestehen jedoch mehrere kleine, aber echte
> Umsetzungsfehler (allen voran ein nicht existierender Sprunganker, der auf **jeder**
> Seite mehrfach verlinkt ist, und eine durchgängig leere `href=""`-Angabe). Diese sind
> mit geringem Aufwand behebbar. Nach Abarbeitung des unten stehenden Audit-Backlogs
> (im Wesentlichen die Punkte „kritisch" und „hoch") ist die Website abnahmebereit.

**Wichtigste positive Befunde:**
- Alle 29 Seiten der Konzept-Sitemap sind vorhanden und liefern HTTP 200; keine toten
  internen Links (außer dem unten genannten fehlenden Anker).
- Die kritische Briefing-Vorgabe ist erfüllt: **kein „Acconsis", kein „Fürstenfeldbruck"**,
  keine sonstigen Fremdtext-Reste — die Karriere-Texte sind sauber auf die Kanzlei
  Karaoglan / Berlin umformuliert.
- Impressum (DDG/BRAO) und Datenschutz (DSGVO) sind vollständige, fachlich orientierte
  Vorlagen; Inhalts-Platzhalter sind durchgängig sauber als solche gekennzeichnet.
- Design-Treue, Barrierefreiheit und SEO-Grundausstattung sind auf gutem Niveau.

---

## 2. Bewertung je Prüfbereich

| Bereich | Ampel | Begründung |
|---|---|---|
| **Funktion** | 🟡 | Alle Seiten erreichbar; Mega-Menü, Akkordeons, Mobil-Nav, Tabs, Sprachumschalter und Consent-Banner funktionieren. Aber: „Termin anfragen"-Buttons zeigen seitenweit auf einen nicht existierenden Anker `#termin`; auf der Kontaktseite selbst schaltet der Button ohne Reload nicht den Tab um. |
| **Vollständigkeit** | 🟢 | Alle Seiten der Konzept-IA umgesetzt (27 DE + 1 TR + 404). Alle Briefing-Leistungslisten inhaltlich vorhanden und korrekt strukturiert. Karriere-Fremdtexte sauber ersetzt. |
| **Design-Treue** | 🟢 | Farb-Tokens, Typografie (Spectral / Source Sans 3, selbst gehostet), Spacing, Komponenten entsprechen exakt dem Design-System. Geringfügige Abweichungen siehe Befunde. |
| **Responsive** | 🟢 | Mobile/Tablet/Desktop sauber; Burger-Nav ab < 1024px, Mega-Menü ab 1024px wie spezifiziert. Kein horizontaler Overflow auf Mobil. Minimaler 3-px-Sub-Pixel-Überstand am 768-px-Breakpoint (kosmetisch). |
| **Performance** | 🟢 | Sehr schlank: CSS ~58 KB, JS ~18 KB, nur SVG-Bilder, Fonts subgesetzt (latin/latin-ext). `defer` auf Skripten, `preload` auf Schlüssel-Fonts, `width/height` an Bildern. |
| **SEO** | 🟡 | Title/Meta je Seite individuell und unique; genau eine H1 pro Seite; saubere Hierarchie; `hreflang`, `canonical`, `sitemap.xml`, `robots.txt`, 404 mit `noindex` vorhanden. Aber: `JobPosting`-Schema ohne `datePosted` ist für Google Jobs ungültig. |
| **Barrierefreiheit** | 🟡 | Skiplink, sichtbare Fokusringe, ARIA an Mega-Menü/Akkordeon/Tabs/Mobil-Nav, Fokus-Falle, `prefers-reduced-motion`, sichtbare Labels, Alt-Texte — gut. Aber: inkonsistente `aria-current`-Werte; minimale Detail-Mängel. |
| **Recht** | 🟢 | Impressum berufsrechtlich vollständig (Kammer, Berufsbezeichnung, Fachanwaltstitel, BRAO/BORA/FAO/RVG/CCBE, Haftpflicht, USt-IdNr., Schlichtung); Datenschutz DSGVO-konform inkl. Bewerberdaten und anwaltlicher Verschwiegenheit; 2-Klick-Maps. Tonalität sachlich (§ 43b BRAO gewahrt). Pflichtangaben-Platzhalter klar markiert — kein Mangel. Kleiner Punkt: kein „Cookie-Einstellungen"-Zugang. |

**Empfehlung:** Nacharbeit nötig — siehe Abschnitt 4.

---

## 3. Befunde im Detail

### 3.1 Funktion

- **F-1 (kritisch):** Der „Termin anfragen"-Button verweist auf allen 29 Seiten (Header,
  Mobil-Menü, CTA-Bänder) auf `kontakt.html#termin`. Auf `kontakt.html` existiert
  **kein Element mit `id="termin"`** — die vorhandenen IDs sind `tab-termin` /
  `panel-termin`. Folge: Der Browser springt nicht zum Terminanfrage-Formular; der
  Nutzer landet oben auf der Kontaktseite. Das JS aktiviert zwar bei `#termin` den
  Terminanfrage-Tab, aber ohne Sprung zur Formular-Sektion ist die Nutzerführung
  fehlerhaft. Betrifft die zentrale Lead-Conversion-Aktion der Website.

- **F-2 (hoch):** Befindet sich der Nutzer bereits auf `kontakt.html` und klickt dort
  „Termin anfragen" (CTA-Band, Header), ändert sich nur der URL-Hash. Es gibt **keinen
  `hashchange`-Listener** in `main.js` — der Terminanfrage-Tab wird nicht umgeschaltet,
  solange die Seite nicht neu geladen wird. Der Button wirkt funktionslos.

- **F-3 (hoch):** Der Sprachumschalter im Footer enthält auf **26 von 27 DE-Seiten** für
  den aktiven DE-Link ein leeres `href=""` (z. B. `recht-strafrecht.html:300`). Ein
  leeres `href` lädt zwar die aktuelle Seite neu, ist aber inkonsistent (nur
  `index.html` setzt korrekt `href="index.html"`) und kein sauberes Markup. Erwartet:
  Selbstreferenz auf die jeweils eigene Seite (wie im Header-Sprachumschalter bereits
  korrekt umgesetzt).

### 3.2 SEO

- **S-1 (hoch):** Das `JobPosting`-Schema auf allen vier Karriere-Detailseiten
  (`karriere-bueromanagement.html`, `-steuerfachangestellte.html`,
  `-rechtsanwaltsfachangestellte.html`, `-werkstudent.html`) enthält **keine
  `datePosted`-Eigenschaft**. `datePosted` ist eine von Google geforderte
  Pflichtangabe für JobPosting-Rich-Results / Google Jobs. Ohne sie sind die
  Stellenanzeigen für die Google-Jobs-Sichtbarkeit ungültig — genau dieses Ziel nennt
  Konzept 10.1 ausdrücklich. (Empfohlen zusätzlich: `validThrough`.)

- **S-2 (niedrig):** Keine Open-Graph-/Twitter-Card-Meta-Tags. Vom Konzept nicht
  zwingend gefordert, aber für Linkvorschauen beim Teilen (Mandanten-Empfehlungen,
  Messenger) empfehlenswert.

### 3.3 Barrierefreiheit

- **A-1 (mittel):** Die Sprachumschalter-Links nutzen durchgängig
  `aria-current="true"` (87 Vorkommen), während der Rest der Website korrekt
  `aria-current="page"` verwendet (27 Vorkommen). `true` ist zwar ein zulässiger Wert,
  aber für die aktive Seite/Sprache ist `page` der semantisch korrekte und konsistente
  Wert. Vereinheitlichen.

- **A-2 (niedrig):** Der Consent-Banner (`<aside class="consent" role="region">`) ist
  als Region ausgezeichnet. Da er beim Erscheinen den Fokus nicht erhält und unten
  „schwebt", sollte geprüft werden, ob er in der Tab-Reihenfolge früh genug erreichbar
  ist; eine sachliche Lösung wäre ein Fokussprung auf den Banner beim Einblenden.

### 3.4 Recht / Consent

- **R-1 (mittel):** Weder Footer noch sonst ein dauerhaft erreichbares Element bieten
  einen Zugang „Cookie-Einstellungen". Design-System 5.2 listet im Footer ausdrücklich
  `Impressum · Datenschutz · Cookie-Einstellungen`, 5.12 nennt zudem eine
  „Einstellungen"-Option im Banner. Nach einmaligem Schließen des Banners kann der
  Nutzer seine Entscheidung (insb. die in `localStorage` gespeicherte Maps-Freigabe)
  nicht mehr ändern/widerrufen. Da die Seite keine Tracking-Cookies setzt und die
  Karte zusätzlich eine eigene 2-Klick-Freigabe hat, ist das kein harter
  DSGVO-Verstoß, aber eine klare Design-Vorgabe-Abweichung und gute Praxis verlangt
  einen einfachen Widerrufsweg (Art. 7 Abs. 3 DSGVO). Hinweis: Der Consent-Banner
  bietet außerdem nur zwei statt der im Design-System (5.12) genannten drei Optionen
  („Akzeptieren / Nur notwendige / Einstellungen") — Designer-Klärung nötig (siehe D-1).

### 3.5 Design-Treue

- **D-1 (mittel — Designer-Klärung):** Der Consent-Banner hat zwei Buttons („Nur
  notwendige", „Akzeptieren"). Das Design-System 5.12 beschreibt drei gleichwertige
  Optionen inkl. „Einstellungen". Da die statische Site faktisch nur technisch
  notwendige Speicherung + optionale Karte nutzt, ist ein Zwei-Knopf-Banner inhaltlich
  vertretbar — es widerspricht aber der schriftlichen Designvorgabe. Der Designer muss
  entscheiden: Design-System an die schlanke Realität anpassen (zwei Optionen + ein
  dauerhafter „Cookie-Einstellungen"-Link, siehe R-1) **oder** die dritte Option
  nachrüsten. Erst danach Umsetzung.

- **D-2 (niedrig):** Die Schriftschnitt-Vorgabe „Spectral 400/500/600" ist eingebunden,
  Schnitt **500 wird jedoch in keiner CSS-Regel verwendet** (`font-weight: 500` kommt
  nur in den `@font-face`-Deklarationen selbst vor). Kein Funktionsfehler (der Browser
  lädt ungenutzte `@font-face`-Schnitte nicht), aber überflüssige Konfiguration —
  entweder 500 sinnvoll einsetzen oder die `@font-face`-Blöcke und Font-Dateien
  entfernen.

- **D-3 (niedrig):** Beim Tablet-Breakpoint (768px) ragen Consent-Banner und
  Leistungs-/Stellen-Karten ~3px über die Viewport-Breite hinaus (`scrollWidth` 771
  bei `clientWidth` 768). Rein kosmetisch, visuell nicht auffällig, aber sauber zu
  beheben (Box-Sizing/Gutter am 768-px-Punkt).

### 3.6 Inhaltliche Platzhalter (KEIN Mangel — nur zur Klarstellung)

Folgende Punkte sind bewusste, klar als `placeholder-note` bzw. in Hinweisboxen
markierte Inhalts-Platzhalter und werden ausdrücklich **nicht** als Umsetzungsfehler
gewertet. Sie sind vom Kunden zu liefern (vgl. Konzept 9 / Backlog „Offene Punkte"):

- Telefon-/Faxnummer (überall `+49XXXXXXXX` / „+49 (0)30 – XXXXXXX").
- Porträtfoto Ömer Karaoglan (würdiger Initialen-Platzhalter „ÖK" eingesetzt).
- Impressum: Anschrift/Kontakt der RAK Berlin, Berufshaftpflichtversicherung,
  USt-IdNr., Klärung Steuerberatungs-Berufsrecht.
- Datenschutz: Hosting-Anbieter, Speicher-/Löschfristen, Aufsichtsbehörde, Kartenanbieter.
- Kontakt: konkrete Bürozeiten, ÖPNV-Anfahrt, exakte Geokoordinaten der Karte.
- Türkische Texte: noch durch professionelle Fachübersetzung gegenzuprüfen.

---

## 4. Audit-Backlog (Runde 1) — Übertrag nach `03-Backlog.md`

Priorisierte Mängelliste. Behebung der Punkte **kritisch** und **hoch** ist
Voraussetzung für die Abnahme.

| ID | Prio | Zuständig | Mangel |
|---|---|---|---|
| F-1 | kritisch | ENTWICKLER | Fehlender Sprunganker `#termin` auf der Kontaktseite |
| F-2 | hoch | ENTWICKLER | „Termin anfragen" schaltet auf der Kontaktseite ohne Reload nicht den Tab um |
| F-3 | hoch | ENTWICKLER | Leeres `href=""` im Footer-Sprachumschalter auf 26 Seiten |
| S-1 | hoch | ENTWICKLER | `JobPosting`-Schema ohne `datePosted` (Google-Jobs-untauglich) |
| D-1 | mittel | DESIGNER | Consent-Banner: 2 statt 3 Optionen — Design-System angleichen oder Option ergänzen |
| R-1 | mittel | ENTWICKLER | Kein dauerhafter „Cookie-Einstellungen"-/Widerrufs-Zugang (nach D-1) |
| A-1 | mittel | ENTWICKLER | `aria-current="true"` statt `="page"` am Sprachumschalter |
| A-2 | niedrig | ENTWICKLER | Consent-Banner: Fokus-/Tab-Reihenfolge beim Einblenden prüfen |
| D-2 | niedrig | ENTWICKLER | Spectral-Schnitt 500 geladen, aber ungenutzt — einsetzen oder entfernen |
| D-3 | niedrig | ENTWICKLER | ~3px horizontaler Sub-Pixel-Überstand am 768-px-Breakpoint |
| S-2 | niedrig | ENTWICKLER | Keine Open-Graph-/Twitter-Meta-Tags (optionale SEO-/Sharing-Verbesserung) |

**Reihenfolge der Abarbeitung:** Zuerst klärt der `projekt-designer` Punkt **D-1**
(Consent-Konzept). Anschließend setzt der `projekt-entwickler` alle übrigen Punkte um —
**R-1** hängt am Ergebnis von D-1.

---

## 5. Prüfumfang — was geprüft wurde / was nicht testbar war

**Geprüft:**
- Alle 29 HTML-Seiten + alle Assets über lokalen HTTP-Server (alle HTTP 200).
- Vollständige interne Verlinkung (href/src), DE + TR, inkl. Anker-Auflösung.
- Seitenstruktur gegen Konzept-Sitemap (7.1) und Inhalte gegen Briefing-Listen (7.2).
- Karriere-Texte auf Fremdtext-Reste („Acconsis", „Fürstenfeldbruck", München-Bezüge) — sauber.
- Design-Tokens (Farben, Typografie, Spacing, Radien) gegen Design-System Abschnitt 11.
- Heading-Hierarchie (genau 1× H1 je Seite, keine Sprünge), ARIA, Fokus-States,
  `prefers-reduced-motion`, Skiplink, Alt-Texte, `lang`-Attribute.
- SEO: Title/Meta je Seite (Unique-Prüfung), `canonical`, `hreflang`, JSON-LD
  (Syntax-Validierung aller Blöcke, Typprüfung), `sitemap.xml`, `robots.txt`, 404.
- Responsive-Verhalten via Chrome-Geräteemulation (390 px Mobil, 768 px Tablet,
  1440 px Desktop) inkl. Overflow-Messung; visuelle Sichtung von Start-, Kontakt-,
  Leistungs-Detail-, Karriere- und TR-Seite.
- Formular-Logik in `forms.js` (Pflichtfeld-/E-Mail-/Telefon-/Datei-Validierung,
  Honeypot, Erfolgsmeldung), Consent-Logik in `consent.js`, Interaktionen in `main.js`.
- Impressum/Datenschutz gegen DDG/BRAO/DSGVO-Anforderungen aus Konzept 10.3.

**Nicht testbar in dieser Umgebung:**
- Echter Formular-Versand (kein Backend — bewusst, statische Auslieferung; Versand ist
  vor Launch an ein DSGVO-konformes Backend/Plugin anzubinden).
- Cross-Browser-Verhalten außerhalb von Chromium (Firefox, Safari, echte Mobilgeräte).
- Live-Hosting, HTTPS, reale Core-Web-Vitals-Messung unter Last.
- Inhaltliche/sprachliche Korrektheit der türkischen Texte (Fachübersetzer-Prüfung
  liegt beim Kunden).
- Finale juristische Prüfung von Impressum/Datenschutz (laut Konzept 10.3 durch den
  Kunden bzw. eine fachkundige Stelle).

---

*Nächster Schritt: `projekt-designer` klärt D-1, anschließend `projekt-entwickler`
arbeitet das Audit-Backlog Runde 1 ab. Danach Re-Audit (Runde 2).*

---

# Re-Audit — Runde 2

**Datum:** 2026-05-17
**Bezug:** Audit Runde 1 (oben), `03-Backlog.md` (Abschnitt „Audit-Korrektur Runde 1"),
aktualisiertes `02-Designsystem.md` (Abschnitt 5.2 / 5.12 — Stand 2026-05-17).
**Geprüftes Deliverable:** `/Users/yaserozturk/Kundenprojekte/omerkara/website/`
**Prüfgegenstand:** Verifikation aller 11 Befunde aus Runde 1 am realen Code, plus
gesamthafte Regressionsprüfung.

---

## R2.1 Gesamturteil Re-Audit

> **Abnahmebereit.** Alle 11 Befunde aus Runde 1 — inklusive aller als „kritisch"
> und „hoch" eingestuften Punkte — sind real, korrekt und site-weit konsistent
> behoben. Die Korrekturen wurden gegen das aktualisierte Design-System (5.2 / 5.12,
> verbindliches Zwei-Knopf-Modell) geprüft und decken sich mit der Designvorgabe.
> Die Regressionsprüfung zeigt keine neuen funktionalen Fehler: keine toten internen
> Links, alle 29 Seiten + Assets liefern HTTP 200, alle JSON-LD-Blöcke sind gültig,
> die entfernten Spectral-500-Fonts werden nirgends mehr referenziert.
>
> Es verbleiben zwei **geringfügige** neue Befunde (beide Priorität „niedrig",
> kosmetisch/optional) — sie sind **keine Abnahme-Voraussetzung** und können im
> laufenden Betrieb oder bei der WordPress-Überführung nachgezogen werden. Die
> Inhalts-Platzhalter (Telefon, Foto, Impressum-Pflichtangaben, TR-Fachübersetzung)
> bleiben wie in Runde 1 ausdrücklich kein Mangel und sind vom Kunden zu liefern.

---

## R2.2 Status der 11 Befunde aus Runde 1

| ID | Prio (R1) | Status R2 | Verifikation |
|---|---|---|---|
| **F-1** | kritisch | ✅ behoben | `kontakt.html` Zeile 209: `<section class="section" id="termin">` umschließt den Tab-Bereich; genau **eine** `id="termin"` (keine Dubletten). `pages.css:217` `[id] { scroll-margin-top: calc(var(--header-h) + var(--space-md)); }` verhindert die Verdeckung durch den Sticky-Header. Die 28 site-weiten Links `kontakt.html#termin` lösen damit korrekt auf. |
| **F-2** | hoch | ✅ behoben | `main.js` Block 7 (Zeile 236–263): `hashchange`-Listener vorhanden — bei `#termin` aktiviert `openTerminTab(true)` den Terminanfrage-Tab und scrollt zur Sektion (`scrollIntoView`, respektiert `prefers-reduced-motion`). Der initiale `#termin`-Aufruf beim Seitenladen (Zeile 254, `openTerminTab(false)`) bleibt erhalten. Korrekt umgesetzt. |
| **F-3** | hoch | ✅ behoben | Site-weite Prüfung: **0×** `href=""` im gesamten `website/`. Stichproben auf 8 Seiten (`index`, `kanzlei`, `kontakt`, `karriere-werkstudent`, `steuerberatung-jahresabschluss`, `tuerkisches-recht`, `impressum`, `404`): der aktive DE-Link im Footer-Sprachumschalter trägt durchgängig die korrekte Selbstreferenz (`href="<eigene-datei>"`). |
| **S-1** | hoch | ✅ behoben | Alle vier `JobPosting`-Schemas (`karriere-bueromanagement/-steuerfachangestellte/-rechtsanwaltsfachangestellte/-werkstudent`) enthalten `datePosted` (2026-05-17) und `validThrough` (2026-11-17). Pflichtfelder `title`, `description`, `hiringOrganization`, `jobLocation`, `employmentType` ebenfalls vorhanden; JSON-LD syntaktisch gültig. Schema damit Google-Jobs-tauglich. Hinweis (unverändert): Beide Daten sind vom Kunden bei Veröffentlichung/Verlängerung der Stellen aktuell zu halten. |
| **D-1** | mittel (Designer) | ✅ behoben | Design-System 5.12 wurde überarbeitet — das Drei-Knopf-Modell ist offiziell verworfen, verbindlich ist das **Zwei-Knopf-Modell** mit zwei gleichwertigen Buttons. Die Umsetzung folgt dem: Zustand A hat „Nur notwendige" + „Alle akzeptieren", beide mit Klasse `consent__btn` (identische Maße, beide Marineblau `--color-primary`, kein Bronze-Primärbutton — `components.css:1274–1285`). Dark-Pattern-Verbot 5.12.4 erfüllt. |
| **R-1** | mittel | ✅ behoben | Footer-Button `<button type="button" class="footer-cookie-settings" data-consent-open>Cookie-Einstellungen</button>` auf **allen 30 HTML-Seiten** (29 DE + TR; keine Datei ohne `data-consent-open`). `consent.js` (Zeile 170–184): Klick öffnet den Banner in Zustand B mit per `getStore` vorbelegtem Maps-Toggle; `returnFocusTo` gibt den Fokus beim Schließen auf den auslösenden Button zurück. Dauerhafter Widerrufsweg nach Art. 7 Abs. 3 DSGVO ist gegeben. TR-Seite: „Çerez ayarları". |
| **A-1** | mittel | ✅ behoben | Site-weit: **0×** `aria-current="true"`, **118×** `aria-current="page"`. Der Sprachumschalter (Header + Footer, DE + TR) verwendet durchgängig den semantisch korrekten Wert `page`. |
| **A-2** | niedrig | ✅ behoben | `consent.js` `showBanner()` setzt den Tastatur-Fokus beim Einblenden auf den Banner-Titel (`.consent__title`, `tabindex="-1"`, sichtbarer Fokusring `components.css:1258`). Banner-Markup: `role="dialog"` `aria-modal="false"` `aria-labelledby` (statt vormals `role="region"`). Fokus-Rückgabe via `returnFocusTo`; ESC schließt nur Zustand B, Zustand A erzwingt eine Button-Entscheidung. |
| **D-2** | niedrig | ✅ behoben | Beide Spectral-500-`@font-face`-Blöcke aus `fonts.css` entfernt (verbleibend: nur 400 + 600); ein erläuternder Audit-Kommentar steht an der Stelle. Die Dateien `spectral-500-latin.woff2` / `-latin-ext.woff2` sind gelöscht (HTTP 404 über den Testserver, nirgends mehr referenziert). |
| **D-3** | niedrig | ✅ behoben | `.consent` hat `box-sizing: border-box` (`components.css:1205`); ab 600px „schwebt" der Banner mit `left/right: 16px` statt `0`. Zusätzlich `overflow-x: clip` auf `html` (`base.css:20`) als Sicherheitsnetz, `*{box-sizing:border-box}` global (`base.css:7`). Der Hauptverursacher des 768-px-Überstands ist damit behoben. |
| **S-2** | niedrig | ✅ behoben | Open-Graph- und Twitter-Card-Meta-Tags auf allen 29 HTML-Seiten (inkl. 404 und TR-Landingpage). Social-Sharing-Bild `assets/img/og-image.svg` neu angelegt und referenziert. (Einschränkung → siehe neuer Befund N-1.) |

**Ergebnis:** 11 von 11 Befunden vollständig behoben. Kein Befund „nicht behoben",
kein Befund „teilweise". Alle „kritisch"/„hoch"-Punkte erledigt.

---

## R2.3 Regressionsprüfung

Geprüft, ob die Korrekturen neue Fehler verursacht haben — **keine funktionalen
Regressionen festgestellt**:

- **Tote Links:** Automatische Auflösung aller internen `href`/`src`-Ziele
  (`.html/.css/.js/.svg/.woff2/.xml/.txt`) über alle 29 Seiten — **0 fehlende Ziele**.
- **HTTP-Status:** Alle 29 Seiten + geprüfte Assets (CSS, JS, og-image, sitemap,
  robots) liefern HTTP 200. Die bewusst entfernten Spectral-500-Fonts liefern 404
  und werden nirgends mehr eingebunden — sauber.
- **JSON-LD:** Alle `application/ld+json`-Blöcke aller Seiten neu auf Syntax geprüft
  — alle gültig. Der nachträglich ergänzte `datePosted`/`validThrough`-Block bricht
  kein Schema.
- **`#termin`-Anker:** genau **eine** `id="termin"` auf `kontakt.html` — keine
  ID-Dublette mit `tab-termin`/`panel-termin`.
- **Consent-Banner:** `consent.js` und das Banner-Markup (DE + TR) sind konsistent;
  Zustand A/B, Toggle, Footer-Trigger, Fokus-Logik greifen ineinander. Der
  TR-Banner nutzt dieselben IDs/`data-`-Attribute → dieselbe JS-Logik, türkische
  Texte. Asset-Pfade der TR-Seite korrekt mit `../`-Präfix.
- **`aria-modal`:** Auf den Seiten existiert je ein `aria-modal="true"`
  (Mobile-Nav-Dialog — korrekt) und ein `aria-modal="false"` (Consent-Banner —
  korrekt, da nicht seitensperrend). Keine Verwechslung.

---

## R2.4 Neue Befunde (Runde 2)

Beide neu, beide Priorität **niedrig** — **keine** Abnahme-Voraussetzung.

- **N-1 (niedrig — ENTWICKLER):** Das OG-/Twitter-Sharing-Bild ist als **SVG**
  hinterlegt (`assets/img/og-image.svg`, referenziert in `og:image` und
  `twitter:image` auf allen Seiten). Facebook, LinkedIn, WhatsApp und X/Twitter
  rendern SVG als OG-Bild **nicht zuverlässig** — sie erwarten ein Rasterbild
  (JPG/PNG, idealerweise 1200×630). In der Praxis bleibt die Linkvorschau dadurch
  bildlos. Soll: das Sharing-Bild zusätzlich/ersatzweise als PNG oder JPG
  bereitstellen und `og:image`/`twitter:image` darauf umstellen (`og:image:type`
  und `og:image:width/height` empfohlen). Da S-2 selbst nur eine optionale
  Verbesserung war, ist dies ein geringfügiger Folgepunkt.

- **N-2 (niedrig — ENTWICKLER):** Im Consent-Banner **Zustand B** trägt der Button
  „Auswahl speichern" im Markup die Klasse `consent__btn--primary`
  (`<button class="btn consent__btn consent__btn--primary" …>`), für die es jedoch
  **keine CSS-Regel** gibt (weder `.consent__btn--primary` noch `.btn--primary` am
  Element). Der Button erbt damit nur `.consent__btn` und ist optisch identisch zu
  „Alle akzeptieren". Design-System 5.12.3 sieht für Zustand B ausdrücklich
  „Auswahl speichern" als **Primär**-Button und „Alle akzeptieren" als Sekundär vor
  — eine optische Unterscheidung ist hier (anders als in Zustand A) gewollt und
  zulässig, da das Gleichwertigkeitsgebot 5.12.4 nur die erste Bannerebene
  „Nur notwendige/Akzeptieren" betrifft. Soll: für `.consent__btn--primary` eine
  Bronze-Primär-Regel ergänzen (analog `.btn--primary`) **oder** — falls bewusst
  beide gleich aussehen sollen — die tote Klasse `consent__btn--primary` aus dem
  Markup entfernen und das Design-System 5.12.3 entsprechend angleichen. Reiner
  Kosmetik-/Konsistenzpunkt, kein Funktionsfehler (der Button funktioniert).

---

## R2.5 Backlog Re-Audit (Runde 2) — Übertrag nach `03-Backlog.md`

| ID | Prio | Zuständig | Mangel |
|---|---|---|---|
| N-1 | niedrig | ENTWICKLER | OG-/Twitter-Bild als SVG — von Social-Plattformen nicht gerendert; als PNG/JPG (1200×630) bereitstellen |
| N-2 | niedrig | ENTWICKLER | `consent__btn--primary` (Zustand B „Auswahl speichern") ohne CSS-Regel — Primär-Stil ergänzen oder tote Klasse entfernen |

Beide Punkte sind **nicht abnahmekritisch**. Empfehlung: vor dem späteren
WordPress-Übertrag bzw. im Zuge des Go-Live mit erledigen.

---

## R2.6 Prüfumfang Re-Audit — was geprüft wurde / was nicht testbar war

**Geprüft (Runde 2):**
- Reale Verifikation aller 11 Befunde aus Runde 1 an den konkret betroffenen
  Dateien/Funktionen (`kontakt.html`, `main.js`, `consent.js`, `components.css`,
  `fonts.css`, `pages.css`, `base.css`, alle vier Karriere-Detailseiten, Footer
  aller Seiten, TR-Landingpage).
- Site-weite Zählungen: `aria-current`-Werte, `href=""`, `data-consent-open`,
  `footer-cookie-settings`, `datePosted`/`validThrough`, OG-/Twitter-Tags.
- Abgleich der Consent-Umsetzung gegen das aktualisierte Design-System 5.2 / 5.12.
- Regressionsprüfung: HTTP-Status aller 29 Seiten + Assets über lokalen
  HTTP-Server; vollständige interne Link-Auflösung; JSON-LD-Syntax aller Blöcke;
  ID-Eindeutigkeit `#termin`; Konsistenz des Banner-Markups DE/TR.

**Nicht testbar in dieser Umgebung (unverändert zu Runde 1):**
- Echter Formular-Versand (kein Backend — bewusst, statische Auslieferung).
- Cross-Browser außerhalb Chromium; reale Mobilgeräte; Live-Hosting/HTTPS.
- Reales Laden der Google-Maps-Karte ohne Netz.
- Tatsächliches Rendering der OG-Vorschau in den Social-Plattformen (Grund für N-1
  ist die bekannte SVG-Inkompatibilität, nicht eine Messung).
- Inhaltliche Korrektheit der türkischen Texte (Fachübersetzer-Prüfung beim Kunden).
- Finale juristische Prüfung von Impressum/Datenschutz (laut Konzept 10.3 Kunde).

---

*Ergebnis Runde 2: **abnahmebereit**. Die zwei verbleibenden Befunde N-1/N-2
(beide „niedrig") sind ins Backlog übertragen und können ohne Abnahmehindernis
nachgezogen werden.*
