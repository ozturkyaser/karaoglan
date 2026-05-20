# Backlog — Website Rechts- und Steuerkanzlei Karaoglan

**Kunde:** omerkara (Rechtsanwalt Ömer Karaoglan)
**Phase:** 03 — Umsetzung (`projekt-entwickler`)
**Erstellt:** 2026-05-17
**Bezug:** `01-Konzept.md`, `02-Designsystem.md`, `_briefing.md`

Status-Legende: `[ ]` offen · `[~]` in Arbeit · `[x]` erledigt

---

## Technische Umsetzungsentscheidung

Das Konzept empfiehlt WordPress. Auf Vorgabe des Orchestrators wird die Website als
**statische Multipage-Site** mit semantischem HTML5, CSS und Vanilla-JavaScript gebaut —
ohne Server-Setup direkt im Browser lauffähig, alle Assets relativ verlinkt.

Struktur ist bewusst modular, damit ein späterer WordPress-Übertrag einfach ist
(siehe Abschnitt "WordPress-Übertrag" am Ende).

---

## Phase 1 — Setup & Grundgerüst

- [x] 1.1 Verzeichnisstruktur `website/` anlegen (assets/css, assets/js, assets/fonts, assets/img)
- [x] 1.2 Webfonts Spectral (400/500/600) + Source Sans 3 (400/600/700) selbst hosten, `@font-face` einbinden
- [x] 1.3 `tokens.css` — alle Design-Tokens aus Design-System Abschnitt 11
- [x] 1.4 `base.css` — Reset, Typografie-Skala, Grundelemente, Utility-Klassen, Skiplink, sr-only
- [x] 1.5 `components.css` — Header, Footer, Buttons, Karten, Hero, Akkordeon, Formulare, CTA-Band, Breadcrumb, Hinweisboxen
- [x] 1.6 `layout.css` / Seiten-spezifisches CSS — Grid, Container, Responsive
- [x] 1.7 Wortmarken-Logo als SVG/CSS (hell + dunkle Variante), Favicon
- [x] 1.8 `main.js` — Navigation, Mega-Menü, Mobil-Menü, Akkordeon, Sticky-Header, Scroll-Reveal
- [x] 1.9 `forms.js` — Client-Validierung Kontakt/Termin/Bewerbung, Honeypot
- [x] 1.10 `consent.js` — Cookie-/Consent-Banner + 2-Klick-Maps
- [x] 1.11 SVG-Platzhalter-Bildsprache (Architektur-Linienmotive, Portrait-Platzhalter ÖK)
- [x] 1.12 `robots.txt`, `sitemap.xml`, 404-Seite

## Phase 2 — Wiederkehrende Komponenten (Partials-Logik)

- [x] 2.1 Header mit Hauptnavigation + Mega-Menü Leistungen + Sprachumschalter DE/TR
- [x] 2.2 Mobile Navigation (Vollflächen-Overlay, Leistungen-Akkordeon, Termin-Button)
- [x] 2.3 Footer (4 Spalten, Rechtslinks, Sprachumschalter)
- [x] 2.4 CTA-Band (dunkel, wiederverwendbar)
- [x] 2.5 Unterseiten-Hero (Marineblau-Band mit Breadcrumb + H1)
- [x] 2.6 Konsistente `<head>`-Struktur je Seite (Title, Meta-Description, Schema.org)

## Phase 3 — Seiten Deutsch

- [x] 3.1 Startseite (`index.html`) — Hero, USP-Block, Verzahnung, Leistungskacheln, Kanzlei-Teaser, Karriere-Teaser, CTA
- [x] 3.2 Kanzlei / Rechtsanwalt Ömer Karaoglan (`kanzlei.html`)
- [x] 3.3 Leistungen Recht — Übersicht (`recht.html`)
- [x] 3.4 Recht-Detail: Handels- & Gesellschaftsrecht (`recht-handels-gesellschaftsrecht.html`)
- [x] 3.5 Recht-Detail: Arbeitsrecht (`recht-arbeitsrecht.html`)
- [x] 3.6 Recht-Detail: Allgemeines Zivilrecht (`recht-zivilrecht.html`)
- [x] 3.7 Recht-Detail: Strafrecht (`recht-strafrecht.html`)
- [x] 3.8 Türkisches Recht (`tuerkisches-recht.html`) — USP-Seite
- [x] 3.9 Leistungen Steuern — Übersicht (`steuern.html`)
- [x] 3.10 Steuern-Detail: Allgemeines Steuerrecht (`steuern-allgemeines-steuerrecht.html`)
- [x] 3.11 Steuern-Detail: Steuerverfahren & Steuerstreit (`steuern-verfahren-streit.html`)
- [x] 3.12 Steuern-Detail: Erbschaft- & Schenkungsteuerrecht (`steuern-erbschaft-schenkung.html`)
- [x] 3.13 Steuern-Detail: Steuerstrafrecht (`steuern-steuerstrafrecht.html`)
- [x] 3.14 Steuerberatung — Übersicht (`steuerberatung.html`)
- [x] 3.15 Steuerberatung-Detail: Lohnbuchführung (`steuerberatung-lohnbuchfuehrung.html`)
- [x] 3.16 Steuerberatung-Detail: Finanzbuchführung (`steuerberatung-finanzbuchfuehrung.html`)
- [x] 3.17 Steuerberatung-Detail: Jahresabschluss (`steuerberatung-jahresabschluss.html`)
- [x] 3.18 Steuerberatung-Detail: Steuererklärung (`steuerberatung-steuererklaerung.html`)
- [x] 3.19 Karriere — Übersicht (`karriere.html`)
- [x] 3.20 Stelle: Kaufmann/-frau für Büromanagement (`karriere-bueromanagement.html`)
- [x] 3.21 Stelle: Steuerfachangestellte/r (`karriere-steuerfachangestellte.html`)
- [x] 3.22 Stelle: Rechtsanwaltsfachangestellte/r (`karriere-rechtsanwaltsfachangestellte.html`)
- [x] 3.23 Stelle: Werkstudent/in (`karriere-werkstudent.html`)
- [x] 3.24 Links (`links.html`)
- [x] 3.25 Kontakt (`kontakt.html`) — Kontakt- + Terminanfrage-Formular, Karte, Bürozeiten
- [x] 3.26 Impressum (`impressum.html`) — DDG/BRAO-konform, Platzhalter markiert
- [x] 3.27 Datenschutzerklärung (`datenschutz.html`) — DSGVO-konform, Platzhalter markiert

## Phase 4 — Türkische Landingpage

- [x] 4.1 Türkische Übersichts-Landingpage (`tr/index.html`) — Hero, Kanzlei, Schwerpunkt, Leistungen, Kontakt/Terminanfrage, `lang="tr"`

## Phase 5 — Inhalte einpflegen

- [x] 5.1 Alle Recht-/Steuer-/Steuerberatungs-Leistungslisten aus Briefing strukturiert einpflegen
- [x] 5.2 Karriere-Texte sauber umformulieren — KEIN "Acconsis", KEIN "Fürstenfeldbruck"
- [x] 5.3 Linksammlung mit Beschreibungstexten + Extern-Icon
- [x] 5.4 Kanzlei-/Anwalt-Text aus Briefing

## Phase 6 — SEO, Barrierefreiheit, Performance

- [x] 6.1 Title + Meta-Description je Seite individuell
- [x] 6.2 Strukturierte Daten: LegalService/Attorney, BreadcrumbList, JobPosting
- [x] 6.3 Überschriften-Hierarchie geprüft (genau 1x H1)
- [x] 6.4 ARIA, Fokus-States, Tastaturbedienung, Alt-Texte, hreflang
- [x] 6.5 Responsive Mobile/Tablet/Desktop geprüft
- [x] 6.6 `prefers-reduced-motion` respektiert

## Phase 7 — Test & Übergabe

- [x] 7.1 Alle Seiten lokal im Browser geöffnet, Navigation durchgeklickt
- [x] 7.2 Formular-Validierung getestet
- [x] 7.3 Mobil-/Desktop-Ansicht geprüft
- [x] 7.4 HTML auf grobe Fehler geprüft, alle relativen Links geprüft

### Test-Protokoll (Phase 7)

Getestet mit lokalem Python-HTTP-Server und headless Chrome:
- Alle 29 HTML-Seiten + alle Assets liefern HTTP 200.
- Keine toten internen Links (href/src vollständig geprüft, DE + TR).
- Genau eine `<h1>` pro Seite; `<main>`/`<header>`/`<footer>` balanciert; `<div>`/`<section>` balanciert.
- Alle 5 CSS-Dateien mit balancierten Klammern; alle JSON-LD-Blöcke syntaktisch gültig.
- Interaktion verifiziert: Akkordeon (Toggle + `aria-expanded`), Mobile-Nav (öffnen/schließen),
  Mega-Menü, Skiplink, Sprachumschalter (Desktop/Mobil korrekt sichtbar/versteckt).
- Formular-Validierung verifiziert: Pflichtfeld-Fehler, E-Mail-Format, Erfolgsmeldung,
  Erfolgsbox bei Fehler versteckt, Honeypot vorhanden.
- Visuell geprüft (Screenshots): Startseite Desktop+Mobil, Kontaktseite, Leistungs-Detailseite,
  TR-Landingpage, Mega-Menü. Türkische Sonderzeichen korrekt (latin-ext-Subset).

Behobene Punkte während des Tests:
- `[hidden]`-Attribut global mit `!important` erzwungen (wurde von `.notice{display:flex}` überschrieben).
- `overflow-wrap`/`hyphens` für Überschriften, `min-width:0` für Hero-Content.
- Spezifität der `.mobile-lang`-Versteck-Regel erhöht (doppelter Sprachumschalter auf Desktop).
- Eigene `.contact-address`-Klasse statt zweckentfremdeter `.footer-contact` auf Kontakt-/TR-Seite.

Nicht testbar in dieser Umgebung: echter Formular-Versand (kein Backend – bewusst,
siehe Vorgabe), Cross-Browser außer Chromium, reale Mobilgeräte, Live-Hosting/HTTPS.

### Offene Punkte / Platzhalter (vom Kunden zu liefern)

- Telefonnummer (überall als `+49XXXXXXXX` / „+49 (0)30 – XXXXXXX“ markiert).
- Professionelles Porträtfoto Ömer Karaoglan (würdiger Initialen-Platzhalter „ÖK“ eingesetzt).
- Impressum: Kammer-Kontaktdaten, Berufshaftpflichtversicherung, USt-IdNr.,
  Klärung Steuerberatungs-Berufsrecht (alle als `placeholder-note` markiert).
- Datenschutz: Hosting-Anbieter, Speicher-/Löschfristen, Aufsichtsbehörde, Kartenanbieter.
- Kontaktseite: konkrete Bürozeiten, ÖPNV-Anfahrt, exakte Geokoordinaten für die Karte.
- Türkische Texte: durch professionelle Fachübersetzung gegenprüfen lassen.
- Formular-Versand: vor Launch an Backend/Plugin anbinden (Hinweise in `forms.js` + HTML-Kommentaren).

---

## Audit-Backlog (Runde 1)

Befüllt vom `projekt-auditor` am 2026-05-17. Bezug: `04-Audit.md`.
Gesamturteil: **nicht abnahmebereit** — Behebung von „kritisch" + „hoch" ist
Abnahme-Voraussetzung. Reihenfolge: zuerst Designer (D-1), dann Entwickler.

### Designer-Klärung (zuerst)

- [x] **[DESIGNER]** D-1 (mittel): Consent-Banner hat zwei Buttons („Nur notwendige",
  „Akzeptieren"), das Design-System 5.12 beschreibt drei gleichwertige Optionen inkl.
  „Einstellungen". Entscheiden und im Design-System festhalten: entweder die schlanke
  Zwei-Knopf-Lösung offiziell freigeben (plus dauerhafter „Cookie-Einstellungen"-Link,
  siehe R-1) **oder** die dritte Option „Einstellungen" nachrüsten. Soll-Zustand:
  eindeutige, dokumentierte Consent-Vorgabe, an der sich der Entwickler orientieren kann.

### Entwickler-Umsetzung

- [x] **[ENTWICKLER]** F-1 (kritisch): „Termin anfragen" verweist seitenweit auf
  `kontakt.html#termin`, aber auf `kontakt.html` existiert kein Element mit
  `id="termin"`. Soll: Sprunganker `id="termin"` an der Terminanfrage-Sektion/dem
  Tab-Bereich ergänzen, sodass der Browser dorthin scrollt und der Terminanfrage-Tab
  aktiv ist.

- [x] **[ENTWICKLER]** F-2 (hoch): Auf `kontakt.html` selbst schaltet „Termin
  anfragen" ohne Seitenreload nicht den Terminanfrage-Tab um (kein `hashchange`-
  Listener in `main.js`). Soll: `hashchange`-Listener ergänzen, der bei `#termin` den
  Terminanfrage-Tab aktiviert und zur Sektion scrollt.

- [x] **[ENTWICKLER]** F-3 (hoch): Footer-Sprachumschalter — der aktive DE-Link hat
  auf 26 von 27 DE-Seiten ein leeres `href=""` (z. B. `recht-strafrecht.html:300`).
  Soll: korrekte Selbstreferenz auf die jeweils eigene Seite setzen (analog zum bereits
  korrekten Header-Sprachumschalter).

- [x] **[ENTWICKLER]** S-1 (hoch): `JobPosting`-Schema auf allen vier Karriere-
  Detailseiten ohne `datePosted` — für Google-Jobs-Sichtbarkeit ungültig. Soll:
  `datePosted` (und empfohlen `validThrough`) im JSON-LD ergänzen.

- [x] **[ENTWICKLER]** R-1 (mittel): Kein dauerhaft erreichbarer „Cookie-
  Einstellungen"-/Consent-Widerrufs-Zugang. Soll (abhängig vom Ergebnis D-1): einen
  „Cookie-Einstellungen"-Link im Footer ergänzen, der den Consent-Banner erneut öffnet
  und ein Ändern/Widerrufen der Maps-Freigabe ermöglicht (Art. 7 Abs. 3 DSGVO).

- [x] **[ENTWICKLER]** A-1 (mittel): Sprachumschalter nutzt durchgängig
  `aria-current="true"` (87×), der Rest der Site korrekt `aria-current="page"` (27×).
  Soll: am Sprachumschalter auf `aria-current="page"` vereinheitlichen.

- [x] **[ENTWICKLER]** A-2 (niedrig): Consent-Banner — Fokus-/Tab-Reihenfolge beim
  Einblenden prüfen. Soll: sicherstellen, dass der Banner per Tastatur zuverlässig und
  früh erreichbar ist (ggf. Fokussprung auf den Banner beim Einblenden).

- [x] **[ENTWICKLER]** D-2 (niedrig): Spectral-Schnitt 500 ist per `@font-face`
  eingebunden, wird aber in keiner CSS-Regel verwendet. Soll: Schnitt 500 sinnvoll
  einsetzen **oder** `@font-face`-Blöcke und zugehörige Font-Dateien entfernen.

- [x] **[ENTWICKLER]** D-3 (niedrig): ~3px horizontaler Sub-Pixel-Überstand am
  768-px-Breakpoint (Consent-Banner, Karten). Soll: Box-Sizing/Gutter am Tablet-
  Breakpoint korrigieren, sodass `scrollWidth == clientWidth`.

- [x] **[ENTWICKLER]** S-2 (niedrig): Keine Open-Graph-/Twitter-Card-Meta-Tags. Soll
  (optional, empfohlen): `og:title`, `og:description`, `og:image`, `og:url` und
  `twitter:card` je Seite ergänzen für saubere Linkvorschauen.

---

## Audit-Korrektur Runde 1

Umgesetzt vom `projekt-entwickler` am 2026-05-17. Alle 11 Punkte des Audit-Backlogs
(Runde 1) sind abgearbeitet. Tests siehe Abschnitt „Test-Protokoll Audit-Korrektur".

- **F-1 (kritisch) — erledigt.** In `kontakt.html` erhält die Sektion mit dem
  Kontakt-/Terminanfrage-Tabbereich `id="termin"`. Der seitenweite Link
  `kontakt.html#termin` springt damit korrekt zur Formular-Sektion. Der vorhandene
  globale `scroll-margin-top` (`pages.css`, `[id]`) verhindert die Verdeckung durch
  den Sticky-Header.

- **F-2 (hoch) — erledigt.** In `main.js` (Block 7, Tabs) wurde ein
  `hashchange`-Listener ergänzt. Wird `#termin` gesetzt, während der Nutzer bereits
  auf `kontakt.html` ist (Klick „Termin anfragen" im Header/CTA-Band), aktiviert das
  Skript den Terminanfrage-Tab und scrollt zur Sektion (`scrollIntoView`, respektiert
  `prefers-reduced-motion`). Der initiale `#termin`-Aufruf beim Seitenladen bleibt
  erhalten.

- **F-3 (hoch) — erledigt.** Das leere `href=""` des aktiven DE-Links im
  Footer-Sprachumschalter wurde auf allen 26 betroffenen DE-Seiten durch die korrekte
  Selbstreferenz auf die jeweils eigene Datei ersetzt (analog zum Header).

- **S-1 (hoch) — erledigt.** In den vier `JobPosting`-Schemas
  (`karriere-bueromanagement/-steuerfachangestellte/-rechtsanwaltsfachangestellte/-werkstudent.html`)
  wurden `datePosted` (2026-05-17) und `validThrough` (2026-11-17) ergänzt. Alle
  JSON-LD-Blöcke wurden auf gültige Syntax geprüft. Hinweis: Beide Daten sind vom
  Kunden bei Veröffentlichung/Verlängerung der Stellen zu aktualisieren.

- **D-1 (mittel, Designer-Klärung) — erledigt.** Der Consent-Banner wurde nach dem
  aktualisierten Design-System 5.12 (Zwei-Knopf-Modell, verbindlich) neu gebaut:
  zwei Banner-Zustände (A = Erstansicht, B = Einstellungen), Reinweiß-Fläche mit
  oberer Bronze-Akzentlinie und oben gerundeten Ecken, `role="dialog"`
  `aria-modal="false"` `aria-labelledby`. Beide Banner-Buttons sind nun optisch
  gleichwertig (beide Variante Sekundär/Marineblau — kein hervorgehobener
  Bronze-Primärbutton, Dark-Pattern-Verbot 5.12.4). Markup auf allen 28 DE-Seiten +
  TR-Landingpage konsistent; TR-Banner mit türkischen Texten (5.12.7). `consent.js`
  komplett neu: Zustandswechsel, Toggle-Schalter, Speicherung
  (`karaoglan_consent`/`_maps`/`_date`), Maps-Event.

- **R-1 (mittel) — erledigt.** In der Footer-Unterzeile jeder Seite (28 DE + TR) wurde
  als dritter Eintrag der Button `<button class="footer-cookie-settings"
  data-consent-open>Cookie-Einstellungen</button>` ergänzt (TR: „Çerez ayarları").
  Klick öffnet den Consent-Banner in Zustand B mit vorbelegtem Maps-Toggle — der
  dauerhafte Widerrufs-/Änderungsweg nach Art. 7 Abs. 3 DSGVO. Der Button ist optisch
  identisch zu den benachbarten Footer-Links gestaltet (Design-System 5.2).

- **A-1 (mittel) — erledigt.** Alle `aria-current="true"` am Sprachumschalter wurden
  site-weit (28 DE-Seiten + TR) auf `aria-current="page"` vereinheitlicht; die
  CSS-Selektoren in `components.css` (`.lang-switch`, `.site-footer__bar .lang-switch`)
  wurden entsprechend angepasst.

- **A-2 (niedrig) — erledigt.** `consent.js` setzt beim Einblenden des Banners den
  Tastatur-Fokus programmatisch auf den Banner-Titel (`tabindex="-1"`). Beim Öffnen
  über den Footer-Button kehrt der Fokus beim Schließen auf diesen Button zurück
  (`returnFocusTo`). ESC schließt nur Zustand B; Zustand A erzwingt eine
  Button-Entscheidung (Dark-Pattern-Verbot).

- **D-2 (niedrig) — erledigt.** Der ungenutzte Spectral-Schnitt 500 wurde entfernt:
  beide `@font-face`-Blöcke aus `fonts.css` gelöscht, die zwei Font-Dateien
  (`spectral-500-latin.woff2`, `spectral-500-latin-ext.woff2`) entfernt. Verwendet
  werden weiterhin Spectral 400 und 600.

- **D-3 (niedrig) — erledigt.** Der neue Consent-Banner hat explizites
  `box-sizing: border-box` und „schwebt" ab 600px mit 16px Abstand vom Rand
  (`left/right: 16px` statt `0`) — der frühere Hauptverursacher des Überstands ist
  damit behoben. Zusätzlich als Sicherheitsnetz gegen Sub-Pixel-Überstände
  `overflow-x: clip` auf `html` (erhält Scroll-Position, bricht keinen
  Sticky-/Fixed-Kontext).

- **S-2 (niedrig) — erledigt.** Auf allen 28 DE-Seiten + TR-Landingpage wurden
  Open-Graph- (`og:type`, `og:site_name`, `og:locale`, `og:title`, `og:description`,
  `og:url`, `og:image`) und Twitter-Card-Meta-Tags (`twitter:card`, `twitter:title`,
  `twitter:description`, `twitter:image`) je Seite mit den vorhandenen
  Title/Description/Canonical-Werten ergänzt. Neu angelegt: markenkonformes
  Social-Sharing-Bild `assets/img/og-image.svg` (1200×630).

### Test-Protokoll Audit-Korrektur

Getestet mit lokalem Python-HTTP-Server und headless Chrome:

- Alle 29 HTML-Seiten + alle Assets liefern HTTP 200; die entfernten Spectral-500-
  Fonts liefern 404 und werden nirgends mehr referenziert.
- Alle JSON-LD-Blöcke aller Seiten erneut auf gültige Syntax geprüft.
- Konsistenz site-weit verifiziert: neuer Consent-Banner (`role="dialog"`, Zustand A
  und B, Toggle), Footer-Button `data-consent-open`, OG-/Twitter-Tags auf allen 29
  Seiten; kein leeres `href`, kein `aria-current="true"` mehr; Tag-Balance geprüft.
- Consent-Banner interaktiv verifiziert: Erstbesuch zeigt Zustand A; „Alle akzeptieren"
  / „Nur notwendige" speichern `consent`/`maps`/`date` korrekt; Footer-Button öffnet
  Zustand B mit vorbelegtem Toggle (auch bei bereits getroffener Entscheidung);
  Toggle schaltbar; „Auswahl speichern" persistiert; ESC schließt Zustand B; bei
  gesetztem `consent` erscheint der Banner nicht erneut (Logik isoliert nachgetestet).
- Kontaktseite: `#termin`-Anker vorhanden; `hashchange` aktiviert den Terminanfrage-
  Tab und macht das Panel sichtbar.
- Visuelle Sichtung (Screenshots Desktop): Startseite, Consent-Banner Zustand A
  (zwei gleichwertige Buttons, Reinweiß, Bronze-Linie) und Zustand B
  (Kategorie-Zeilen, „Immer aktiv"-Pille, Toggle, Schließen-X).

Nicht testbar in dieser Umgebung: echter Formular-Versand (kein Backend), echtes
Laden der Google-/OSM-Karte ohne Netz, Cross-Browser außer Chromium, reale
Mobilgeräte, Live-Hosting/HTTPS, Render der OG-Vorschau in Social-Plattformen.

---

## Audit-Backlog (Runde 2)

Befüllt vom `projekt-auditor` am 2026-05-17. Bezug: `04-Audit.md`, Abschnitt
„Re-Audit — Runde 2".

**Gesamturteil Re-Audit: abnahmebereit.** Alle 11 Befunde aus Runde 1 sind real,
korrekt und site-weit konsistent behoben (inkl. aller „kritisch"/„hoch"-Punkte);
keine funktionalen Regressionen festgestellt. Es verbleiben zwei **geringfügige,
nicht abnahmekritische** neue Befunde (beide Priorität „niedrig"). Empfehlung: im
Zuge des Go-Live bzw. vor dem WordPress-Übertrag miterledigen.

- [x] **[ENTWICKLER]** N-1 (niedrig): OG-/Twitter-Sharing-Bild ist als SVG
  hinterlegt (`assets/img/og-image.svg`, in `og:image`/`twitter:image` aller
  Seiten). Facebook, LinkedIn, WhatsApp und X rendern SVG als OG-Bild nicht
  zuverlässig — die Linkvorschau bleibt in der Praxis bildlos. Soll: das
  Sharing-Bild als Rasterbild (PNG oder JPG, 1200×630) bereitstellen und
  `og:image`/`twitter:image` darauf umstellen; `og:image:type` und
  `og:image:width/height` empfohlen.

- [x] **[ENTWICKLER]** N-2 (niedrig): Im Consent-Banner Zustand B trägt der Button
  „Auswahl speichern" die Klasse `consent__btn--primary`, für die es **keine
  CSS-Regel** gibt — der Button ist dadurch optisch identisch zu „Alle
  akzeptieren". Design-System 5.12.3 sieht für Zustand B „Auswahl speichern" als
  Primär-Button vor (zulässig, da das Gleichwertigkeitsgebot 5.12.4 nur Zustand A
  betrifft). Soll: für `.consent__btn--primary` eine Bronze-Primär-Regel ergänzen
  (analog `.btn--primary`) **oder** — falls bewusst gleich — die tote Klasse aus
  dem Markup entfernen und Design-System 5.12.3 angleichen. Reiner Kosmetik-/
  Konsistenzpunkt, kein Funktionsfehler.

---

## Audit-Korrektur Runde 2

Umgesetzt vom `projekt-entwickler` am 2026-05-17. Beide Befunde des Audit-Backlogs
(Runde 2) sind abgearbeitet.

- **N-1 (niedrig) — erledigt.** Das nicht zuverlässig renderbare SVG-Sharing-Bild
  wurde durch ein echtes Rasterbild ersetzt: `assets/img/og-image.png` (1200×630,
  PNG, ~86 KB). Das Bild ist markenkonform gestaltet (Marineblau-Fläche `#15233B`,
  obere Bronze-Akzentlinie `#A6772E`, Wortmarke „Karaoglan" in Serif, Tagline
  „RECHT · STEUERN", Untertitel „Rechts- und Steuerkanzlei · Berlin" sowie
  „Ganzheitliche Beratung in Recht und Steuern", dezente Architektur-Linienmotive).
  Erzeugt aus einer SVG-Vorlage mit Systemfonts (Georgia/Helvetica), in doppelter
  Auflösung gerendert und via `sips` sauber auf 1200×630 herunterskaliert. Auf
  allen 29 HTML-Seiten (28 DE inkl. 404 + TR-Landingpage) wurden `og:image` und
  `twitter:image` auf das PNG umgestellt und je Seite die empfohlenen Tags
  `og:image:type` (`image/png`), `og:image:width` (`1200`) und `og:image:height`
  (`630`) ergänzt. Die ungenutzte `assets/img/og-image.svg` wurde entfernt; keine
  Referenz auf das SVG verbleibt.

- **N-2 (niedrig) — erledigt.** Für die im Markup bereits vorhandene Klasse
  `consent__btn--primary` (Button „Auswahl speichern" / TR „Seçimi kaydet" in
  Consent-Zustand B) wurde in `components.css` die fehlende CSS-Regel ergänzt.
  Gemäß Design-System 5.12.3 ist „Auswahl speichern" in Zustand B der
  Primär-Button: Bronze-Fläche (`--color-accent` `#A6772E`), weißer Text,
  Bronze-Rahmen; Hover auf `--color-accent-dark` `#855E22` — analog zu
  `.btn--primary`. „Alle akzeptieren" bleibt Sekundär (Marineblau). Das
  Gleichwertigkeitsgebot 5.12.4 betrifft ausschließlich Zustand A und wird durch
  diese Hierarchie in Zustand B nicht verletzt; ein erläuternder Kommentar steht
  an der CSS-Stelle. Die Regel greift identisch für die DE- und die TR-Seite,
  da beide Buttons dieselbe Klasse tragen.

### Test-Protokoll Audit-Korrektur Runde 2

Getestet mit lokalem Python-HTTP-Server und headless Chrome:

- HTTP-Status: `index.html`, `kontakt.html`, `tr/index.html`, `components.css` und
  `assets/img/og-image.png` liefern HTTP 200; die entfernte `og-image.svg` liefert
  erwartungsgemäß 404 und wird nirgends mehr referenziert. Das OG-PNG wird mit
  korrektem Content-Type `image/png` ausgeliefert.
- OG-Tags: auf `index.html`, `kontakt.html`, `tr/index.html` und
  `karriere-werkstudent.html` kontrolliert — `og:image`/`twitter:image` zeigen auf
  das PNG, `og:image:type`/`-width`/`-height` sind gesetzt. Site-weite Prüfung:
  0× verbleibende `og-image.svg`-Referenz, 29× `og:image`/`twitter:image` auf PNG.
- OG-Bild visuell gesichtet: 1200×630, Text scharf gerendert, Marken-Look (Marineblau/
  Bronze, Wortmarke, Untertitel).
- Consent-Banner Zustand B visuell verifiziert (DE + TR): Footer-Button
  „Cookie-Einstellungen" öffnet Zustand B; der Button „Auswahl speichern" hat die
  berechnete Hintergrundfarbe `rgb(166,119,46)` (= `#A6772E` Bronze), weißen Text
  und Bronze-Rahmen — optisch klar als Primär-Button vom Sekundär-Button „Alle
  akzeptieren" (Marineblau) unterschieden.

Nicht testbar in dieser Umgebung (unverändert): tatsächliches Rendering der
OG-Vorschau in den Social-Plattformen, Cross-Browser außer Chromium, reale
Mobilgeräte, Live-Hosting/HTTPS.

---

## WordPress-Übertrag (Hinweis für spätere Phase)

Die statische Site ist so strukturiert, dass die Überführung in ein WordPress-Theme
geradlinig möglich ist:

- **Partials → Theme-Templates:** Header, Footer, CTA-Band und Unterseiten-Hero sind
  in jeder HTML-Datei als klar abgegrenzte, identische Blöcke umgesetzt. Sie werden
  zu `header.php`, `footer.php` und Template-Parts (`template-parts/cta-band.php`,
  `template-parts/page-hero.php`).
- **Seitentypen → Page-Templates:** Startseite = `front-page.php`; Leistungs-Übersicht
  = ein Template; Leistungs-Detailseite = ein Template; Kontakt, Impressum, Datenschutz
  = `page.php`-Varianten.
- **Stellenanzeigen → Custom Post Type:** `karriere-*.html` werden zu CPT `job` mit
  Feldern (Aufgaben, Profil, Gründe). `karriere.html` wird das Archiv-Template, inkl.
  `JobPosting`-Schema je Eintrag.
- **Leistungen → Custom Post Type oder Seiten-Hierarchie:** Die Detailseiten lassen
  sich als Seiten-Hierarchie (Eltern „Recht"/„Steuern") oder CPT abbilden; die
  Akkordeon-/Listengruppen-Blöcke werden zu Gutenberg-Blöcken bzw. ACF-Repeatern.
- **Mehrsprachigkeit:** Die TR-Landingpage wird mit Polylang als eigene Sprache
  `/tr/` angelegt; der Sprachumschalter nutzt dann `pll_the_languages()`.
- **Formulare:** Die client-validierten Formulare werden durch ein DSGVO-konformes
  Formular-Plugin (z. B. Forminator/WPForms) ersetzt; die Feldstruktur ist 1:1
  vorgegeben. Versand-Hinweise stehen in den HTML-Kommentaren der Formulare.
- **Design-Tokens:** `tokens.css` wird zu `theme.json` / CSS-Variablen des Themes —
  Farben, Schriften, Spacing sind bereits als Tokens definiert.
- **Inhalt/Struktur getrennt:** Texte stehen sauber im Markup, keine Texte in JS;
  CSS ist komponentenbasiert und nicht an einzelne Seiten gebunden.
</content>
</invoke>
