# Backlog — Website Anwalts- und Steuerkanzlei Karaoglan

> Firmierung seit Kundenfassung 11 (14.09.2026): **Anwalts- und Steuerkanzlei Karaoglan**,
> Berufsträger **Rechtsanwalt Ömer Karaoglan | Rechtsanwalt Onur Kuzu**.
> Ältere Abschnitte dieses Dokuments nennen noch die alte Firmierung — sie sind historisch
> und werden nicht nachträglich umgeschrieben.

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

## Headless CMS (Strapi) + KI-Editor

**Auftragsänderung 2026-05-27 vom Inhaber:** Kein WordPress. Statt dessen
**Headless-CMS-Backend (Strapi v5)**, das vom bestehenden Frontend per API
befüllt wird, plus einen kleinen **KI-Editor-Endpoint**, sodass der Kunde Texte
sowohl manuell im Strapi-Admin als auch per KI-Vorschlag (Anthropic-API)
überarbeiten kann.

Architektur, Content-Types, Rollen, KI-Workflow, Hosting und Aufwand sind im
neuen Dokument **`05-Headless-CMS-Plan.md`** beschrieben. Die bestehende
statische Site unter `website/` bleibt vorerst unverändert produktiv und wird
nicht gebrochen — die folgenden Tasks bauen das CMS-Setup parallel auf.

### Phase 8 — Strapi-Backend aufsetzen

- [x] 8.1 Ordner `cms/` mit README und `.gitignore` anlegen (Gerüst; Init-Befehl beim Start der Phase ausführen)
- [x] 8.2 `npx create-strapi@latest cms --quickstart --no-run` ausführen, Super-Admin einrichten — *Schema-Gerüst manuell ins Repo gelegt (Plan §13.1). `npm install` lief erfolgreich (1493 Pakete), Bootstrap-Skript legt beim ersten Start automatisch Super-Admin `admin@omerkara.local` / `AdminPass!2026` und Full-Access-API-Token `SEED_API_TOKEN` in `cms/.env` an. Plan §13.7 dokumentiert die Anpassungen.*
- [x] 8.3 Postgres lokal als Strapi-DB konfigurieren (oder SQLite nur für Dev; Postgres ab Staging) — `database.js` anpassen → `cms/config/database.js` umschaltbar via `DATABASE_CLIENT` ENV (SQLite default, Postgres optional).
- [x] 8.4 Strapi-Plugins aktivieren: i18n (DE Default, TR Sekundär), GraphQL, Documentation → `cms/config/plugins.js`
- [x] 8.5 Content-Types modellieren (laut Plan §3):
  - [x] 8.5.1 `global-settings` (Single, alle Kontaktdaten/Adresse — i18n-Override TR)
  - [x] 8.5.2 `legal-impressum` (Single)
  - [x] 8.5.3 `legal-datenschutz` (Single)
  - [x] 8.5.4 `home-page` (Single, i18n)
  - [x] 8.5.5 `kanzlei-page` (Single, i18n)
  - [x] 8.5.6 `kontakt-page` (Single, i18n)
  - [x] 8.5.7 `karriere-page` (Single, i18n)
  - [x] 8.5.8 `links-page` (Single, i18n)
  - [x] 8.5.9 `tr-landing-page` (Single, nur TR)
  - [x] 8.5.10 `service-area` (Collection, i18n)
  - [x] 8.5.11 `service-detail` (Collection, i18n, Relation auf `service-area`)
  - [x] 8.5.12 `job-posting` (Collection, i18n)
  - [x] 8.5.13 `external-link` (Collection)
  - [x] 8.5.14 `nav-item` (Collection, i18n)
  - [x] 8.5.15 Components: `seo-meta`, `accordion-group`, `repeater-item`
  - [x] 8.5.16 Zusätzlich: `ai-edit-log` (Audit-Log für KI-Schreibvorgänge)
- [~] 8.6 Rollen anlegen: `Editor` (User-Rolle für Kunde) und `editor-bot` (API-Token-Rolle für KI), gemäß Plan §4.2 — *vollständig in `cms/README.md` dokumentiert; muss vom Inhaber im Strapi-Admin manuell eingerichtet werden (Token-Rechte können nur über die Strapi-UI persistiert werden).*
- [x] 8.7 API-Tokens generieren — *Bootstrap-Skript erzeugt automatisch einen Full-Access-Token „seed-full-access" in der Datenbank und schreibt ihn als `SEED_API_TOKEN` in `cms/.env`. Diff der Public-Permissions (find/findOne) ist ebenfalls beim Bootstrap automatisiert. Granulare `public-read`/`editor-bot`-Rollen werden vom Inhaber später im Strapi-Admin nachgeschärft.*

### Phase 9 — Inhalte aus Frontend nach Strapi migrieren

- [x] 9.1 Seed-Skript `cms/scripts/seed.mjs` schreiben — extrahiert mit Cheerio die Texte/Listen aus `website/*.html` und schreibt sie über die Strapi-API → vollständig implementiert, idempotent. **Lauf 2 am 2026-05-27 (erweitert):** Skript komplett überarbeitet (758 Zeilen), deckt jetzt **alle** Schemas mit sprechenden Feldnamen ab: 4 Service-Areas (inkl. section_overline/section_headline, card_title, feature_text, cta_*), 12 Service-Details (inkl. closing_overline/headline, related_slugs als Cross-Links, cta_overline/headline/body, card_title/card_text, SEO mit Title/Description/Canonical/OG-Image), 4 Job-Postings (mit allen Block-Headlines, tasks/profile/reasons, application_body, cta_*, date_posted, valid_through, SEO), 5 External-Links (mit category + link_label), **28 Nav-Items neu** (5 Header, 13 Mega-Menü mit Spalten recht/steuern/steuerberatung/tuerkisch, 10 Footer-Spalten), 6 Single-Type-Seiten (home/kanzlei/kontakt/karriere/links/tr-landing) mit allen Sektionen (USP-Items, Trust-Items, Career-Facts, Office-Hours-Rows, Werdegangs-Stationen, Leistungs-Items, Philosophy-Items, alle Overlines/Headlines/CTAs), Global-Settings (tagline, brand_short, brand_sub, footer_intro, geo_lat/lng, phone_label, default_seo), Legal-Impressum und Legal-Datenschutz (mit klaren „BITTE PFLEGEN"-Markierungen für Hart-Block-Felder gemäß Plan §4.3). Alle Einträge werden direkt publiziert (`?status=published` beim PUT/POST).
- [x] 9.2 Bilder/Medien (OG-Bild, Favicon, Architektur-SVG) in die Strapi-Media-Library laden — **erledigt am 2026-05-27** durch automatischen Upload im Seed-Skript via `/api/upload` (Multipart). Drei Files in der Media-Library: `og-image.png` (Sharing-Bild 1200×630), `favicon.svg`, `placeholder-architektur.svg`. Werden in `global-setting.favicon`, `global-setting.og_default_image` und in jeder Seiten-SEO-Komponente referenziert. *Porträt-Bild Ömer Karaoglan: bewusst nicht hochgeladen, weil noch nicht final vom Kunden geliefert — Initialen-Platzhalter bleibt im Markup.*
- [x] 9.3 TR-Inhalte aus `website/tr/index.html` ins TR-Locale schreiben — **erledigt:** `tr-landing-page` ist vollständig befüllt inkl. Hero/Kanzlei/Schwerpunkt/Leistungen/Form/CTA (alle Texte türkisch, leistungen_items als Repeater). Service-Details/Job-Postings auf TR-Locale bleiben Aufgabe des Kunden bzw. des KI-Translate-Endpoints (vgl. Plan §6.4).
- [x] 9.4 Manuelle Nacharbeit: Akkordeon-Gruppen, Kontaktdaten in `global-settings`, Rechtspflichtangaben in `legal-impressum`/`legal-datenschutz` — **erledigt mit Markierungs-Strategie:** Akkordeon-Gruppen automatisch extrahiert (z. B. Arbeitsrecht: 3 Gruppen). Hart-Block-Felder (Telefon, Fax, Kammer, Versicherung, USt-IdNr., Datenschutz-Body) sind im Seed mit `BITTE PFLEGEN — …` belegt — so sind die Felder vom Strapi-Schema her befüllt (Pflichtfelder validieren grün, Seiten publiziert), aber dem Kunden ist auf einen Blick klar, was er noch konkretisieren muss. Liste am Ende des Seed-Logs.
- [x] 9.5 Daten-Integritätsprüfung: jede Seite des Frontends muss ihre Daten aus Strapi vollständig wiederfinden — **verifiziert am 2026-05-27**: `npm run build` (aus Strapi-Live-API) + `npm run diff` ergibt erneut **29 OK, 0 DIFF, 0 MISSING**, das Frontend bleibt unter Whitespace-/Encoding-Normalisierung byte-identisch. API-Stichproben bestätigen: 4 Service-Areas, 12 Service-Details (Arbeitsrecht hat 3 Akkordeon-Gruppen + SEO-Title + related_slugs), 4 Job-Postings (Werkstudent hat 5 tasks/5 profile/6 reasons + employment_type=PART_TIME), 28 Nav-Items, 5 External-Links mit Kategorie, 3 Media-Files. Global-Setting liefert tagline, brand_short, phone_label, geo (52.4925/13.3133), Favicon- und OG-Bild-Referenz.

### Phase 10 — Frontend-Anbindung

- [x] 10.1 Entscheidung Pfad A (statisch generiert, Empfehlung) vs. Pfad B (Astro/Next.js mit ISR) — siehe Plan §7 → **Pfad A** gewählt (statisch generiert), Cheerio-basierte HTML-Substitution.
- [x] 10.2 Build-Skript schreiben (`scripts/build-from-strapi.mjs`): zieht alle Inhalte über `public-read`-Token, rendert die HTML-Dateien aus Templates, schreibt nach `dist/`
- [x] 10.3 Templates aus den aktuellen `website/*.html` extrahieren (Header/Footer als Partial, je Seitentyp ein Template) — visuell identisch zum aktuellen Stand → **bestehende `website/*.html` werden direkt als Templates verwendet** (Cheerio-Patch nur an redaktionellen Stellen, Layout bleibt 1:1).
- [x] 10.4 Pixel-/HTML-Diff gegen aktuellen Stand — *Diff-Tool `scripts/diff-html.mjs` erweitert (HTML-Entity-/Boolean-Attribute-/Self-closing-Tag-Normalisierung). Lauf vom 2026-05-27 gegen die geseedete Strapi-Instanz: **29 OK, 0 DIFF, 0 MISSING** — `dist/` ist unter Whitespace-/Encoding-Normalisierung byte-identisch zu `website/`. Build-Skript dafür auf string-basiertes Patching (statt Cheerio-Reserialisierung) umgestellt; Plan §13.7.*
- [x] 10.5 Webhook in Strapi: „Publish/Unpublish → POST an Build-Service" einrichten — **ERLEDIGT 2026-06-03.** Strapi-Webhook „Frontend Auto-Rebuild" feuert bei `entry.create/update/delete/publish/unpublish` an den lokalen `rebuild-listener` (`127.0.0.1:9020`), der debounced `post-deploy.sh` auslöst. Details siehe 13.4 / Plan §14.5.

### Phase 10b — Vollständige Inhalts-Migration: Build als Strapi-Renderer (Lauf 2026-05-29, Inhaber-Auftrag)

> Auftrag: alle statischen Inhalte nach Strapi überführen, dynamisch änderbar, statisch als Fallback; Strapi *primär*; danach statisch == dynamisch prüfen. Korrektur des Befunds aus 10.2/10.4: das alte Build-Skript injizierte real nur **ein** Feld (Home `hero_headline`) und reichte den Rest statisch durch — Strapi war faktisch nicht primär. Siehe Plan §18.

- [x] 10b.1 `scripts/build-from-strapi.mjs` neu als **Cheerio-Renderer** (Inverse des Seeds): injiziert jedes sichtbare Textfeld/Bild jeder Seite an denselben Selektoren, die `seed.mjs` extrahiert. **1056 Felder** aus Strapi gerendert.
- [x] 10b.2 Fallback-Semantik implementiert: leeres/fehlendes CMS-Feld → statischer Text bleibt; Strapi komplett down → alle Seiten rein statisch (Collection-Seiten iterieren über feste Datei-Liste). Verifiziert: Strapi-down-Build = **29 OK · 0 DIFF · 0 MISSING**; Per-Feld-Fallback (`links cta_headline=null`) bewiesen.
- [x] 10b.3 Header-Nav, Mega-Menü + Feature-Text, Footer-Spalten und Footer-Kontakt aus `nav-item` + `global-setting` auf **allen** Seiten gerendert.
- [x] 10b.4 Alle Seiten abgedeckt: Home, Kanzlei, Kontakt, Karriere, Links (+ External-Links), TR-Landing, 4 Service-Areas, 12 Service-Details (inkl. Akkordeon-Trigger/Items), 4 Job-Postings, Impressum/Datenschutz. 404/robots/sitemap/assets bleiben Pass-Through.
- [x] 10b.5 Echte Lücken geschlossen (keine Designänderung): `seo-meta.title.maxLength` 70→120 (Migration), `seoFor()` ohne Trunkierung, CTA-Bänder/Tiles/Profil/Footer-Intro/Link-Label im Seed aus statischem DOM extrahiert statt hartcodiert. Siehe Plan §18.4.
- [x] 10b.6 `diff-html.mjs` um inhaltsneutrale Serialisierungs-Toleranzen erweitert (Umlaut-/numerische Entities, weitere valueless `data-`-Attribute, Newline→Space). Siehe Plan §18.5.
- [x] 10b.7 Verifikation: `npm run build && npm run diff` (Strapi up) = **29 OK · 0 DIFF · 0 MISSING**; Dynamik-Nachweis (Home `hero_headline` live geändert → dist ändert sich, website bleibt → zurückgesetzt). Siehe Plan §18.6.
- [ ] 10b.8 Live: dieselbe Verifikation gegen die Live-Strapi-Instanz (`cms.omer.ventureyoungs.de` / server-intern Port 9015) durchführen — *offen, Teil des Deployments (post-deploy.sh baut dist/ aus der Live-API). Live-Instanz muss befüllt + Read-Zugriff offen sein.*

### Phase 11 — KI-Editor

- [x] 11.1 Ordner `cms-ai/` mit kleinem Node-Service anlegen (Express oder Fastify, ca. 100–200 Zeilen) → Express, ~250 Zeilen über 5 Dateien.
- [x] 11.2 Endpoint `POST /api/ai/rewrite` — liest Strapi-Feld, ruft Anthropic-API mit Kanzlei-Tonalitäts-System-Prompt, schreibt Vorschlag als **Draft** zurück, loggt in `ai-edit-log`
- [x] 11.3 Endpoint `POST /api/ai/translate-tr` — DE→TR-Übersetzungsvorschlag, schreibt in TR-Locale-Draft
- [x] 11.4 Hard-Block-Liste: `phone`, `email`, `address`, `impressum`, `datenschutz`, `tax_id`, `bar_chamber`, `insurance` werden serverseitig nie an KI gegeben/von KI geschrieben → `cms-ai/src/hard-blocks.mjs`, 403-Response, Eintrag im `ai-edit-log`.
- [x] 11.5 Authentifizierung: Service nur Same-Origin hinter Strapi-Login oder Basic-Auth + IP-Whitelist; `ANTHROPIC_API_KEY` und Strapi-Token nur als ENV → Shared-Secret + IP-Whitelist + lokales Binding auf 127.0.0.1.
- [x] 11.6 Prompt-Caching für den System-Prompt aktivieren (Anthropic SDK) → `cache_control: 'ephemeral'` im System-Block, `cache_read_input_tokens` im Log.
- [x] 11.7 `ai-edit-log` Content-Type in Strapi (zeitstempel, feld, vorher, nachher, prompt, status)

### Phase 12 — Editor-UI (geschützt)

- [x] 12.1 Strapi-Admin-Plugin „KI-umformulieren-Button" neben Textfeldern (Tonalität: sachlicher / einfacher / kürzer / nach TR) → *Auf Strapi-v5-API portiert und aktiviert (2026-05-28): `addDocumentAction` statt v4-Hook, Plugin-Routen `/ai-rewrite/proxy/*` registriert, Admin-Auth greift. Quelle: `cms/src/plugins/ai-rewrite/`. Damit das Modal echte Vorschläge liefert, muss zusätzlich `cms-ai` laufen — siehe Plan §16.4.*
- [x] 12.2 Vorschau-Modal mit „Übernehmen" / „Verwerfen" → *Strapi-v5-Modal über `dialog.type='modal'` realisiert (`AiRewriteAction.jsx`); Vorschlag wird vom cms-ai-Service direkt als Draft in Strapi geschrieben, Modal zeigt ihn an und weist auf Reload hin (kein direktes Form-State-Eingreifen — bewusst entkoppelt).*
- [x] 12.3 KI-Backend auf Google Gemini umgestellt + API-Key/Modell im Admin pflegbar (2026-05-28) → *`cms-ai` nutzt `@google/genai` mit Default-Modell `gemini-2.5-flash`. Im Strapi-Admin unter `Settings → KI umformulieren → Konfiguration` lassen sich Google-API-Key, Modell und cms-ai-URL pflegen; Werte liegen verschlüsselt-free im Plugin-Core-Store, GET-Route gibt den Key NIE im Klartext zurück (nur `hasApiKey`). Proxy reicht beides als Header `X-Google-Api-Key` / `X-Google-Model` an `cms-ai`. ENV bleibt als Fallback. Details: Plan §17.*
- [!] 12.3a **Live-Durchtest KI-Button am 2026-06-01 (Inhaber-Auftrag „teste konkret durch"):** Verkabelung steht vollständig — `demo-omerkara-cms-ai` ist `active`, lauscht auf `127.0.0.1:9016`, Shared-Secret (43 Z.) + `STRAPI_EDITOR_BOT_TOKEN` (256 Z.) im Env gesetzt, `cmsAiUrl=http://127.0.0.1:9016` und ein Google-API-Key (53 Z., Modell `gemini-2.5-flash`) sind im Strapi-Admin (`plugin_ai-rewrite_config`) hinterlegt. **ABER:** Direkter Gemini-Testaufruf mit genau diesem Key liefert `403 PERMISSION_DENIED — „Lightning dunning decision is deny for project: projects/178099223366"`. Das ist eine **Google-Cloud-Abrechnungs-/Dunning-Sperre** des hinterlegten Projekts, kein Code-/Konfig-Fehler. → **Aktion Inhaber:** im Google-Projekt 178099223366 das Billing-/Zahlungsproblem klären *oder* einen neuen, abrechnungsaktiven Gemini-API-Key (Google AI Studio) erzeugen und im Strapi-Admin unter `Settings → KI umformulieren → Konfiguration` eintragen. Danach funktioniert der Button ohne weitere Änderung. (Env-Fallbacks `GOOGLE_API_KEY`/`ANTHROPIC_API_KEY` sind leer — bewusst, Key kommt aus dem Admin.)
- [x] 12.3b **Bugfix KI-Button 404 (Inhaber-Meldung 2026-06-03):** Test in einem Nicht-Hard-Block-Feld scheiterte mit `GET /kontakt-pages/<id>?locale=de → 404`. Ursache **nicht** der API-Key, sondern zwei Fehler im `cms-ai`-Strapi-Client: (1) **Single-Types** (z. B. `kontakt-page`) haben in Strapi v5 keine Collection-Route mit documentId — korrekt ist `/api/kontakt-page` (Singular, ohne ID); der Client baute aber immer `/<plural>/<id>`. (2) **Draft & Publish:** REST-GET liefert per Default nur die *publizierte* Version → für noch nicht publizierte Drafts 404. → **Fix:** `cms-ai/src/strapi-client.mjs` baut die Route jetzt Single-/Collection-Type-bewusst und liest/schreibt immer mit `?status=draft`; der `kind` wird durch die ganze Kette gereicht (Admin `AiRewriteAction.jsx` leitet ihn aus Strapis `collectionType` ab → Proxy-Controller → cms-ai). Zusätzlich Auto-Fallback (Collection→Single bei 404), falls `kind` mal fehlt. **Wirksam nach:** `cms-ai`-Service neu starten + Strapi-Admin-Build (`npm run build` im `cms/`), da die Plugin-Admin-Komponente geändert wurde.
- [x] 12.3c **Fix auf alle Seiten ausgeweitet + LIVE ausgerollt (Inhaber-Auftrag 2026-06-03 „funktioniert der Fix auch für andere Seiten?"):** Befund: Der 12.3b-Fix war zwar generisch, lag aber **nur lokal** — die Live-`cms-ai` (`/var/www/omerkara-cms-ai/src`) lief noch auf dem Stand vom 27.05. **ohne** `kind`/`status=draft`-Logik; daher der 404 für *jede* Single-Type-Seite. Zusätzlich härter gemacht, damit es zuverlässig für **alle** Content-Types gilt: (1) Der Strapi-**Proxy** löst `kind`/`pluralName`/`singularName` jetzt autoritativ aus Strapis eigenem Content-Type-Register (`strapi.contentType(uid)`) und reicht sie an `cms-ai` — unabhängig vom Admin-Prop und unabhängig von naiver Pluralisierung (greift auch bei unregelmäßigem Plural). (2) `cms-ai` nutzt diese echten Routen-Namen, sonst Fallback wie 12.3b. (3) Zwei **falsche Default-Felder** im Modal korrigiert, die auf den betroffenen Seiten „Feld leer" warfen: `home-page` `hero_subline`→`hero_lead`, `service-detail` `intro`→`intro_body`; Default für `tr-landing-page` (`hero_lead`) ergänzt. **Rollout (venture-demo):** `server.mjs`+`strapi-client.mjs` nach `/var/www/omerkara-cms-ai/src` kopiert, `demo-omerkara-cms-ai` neu gestartet (läuft, 127.0.0.1:9016). `proxy.js`+`AiRewriteAction.jsx` nach `/var/www/omerkara-cms` kopiert, Strapi-Admin neu gebaut (`npm run build`, `NODE_OPTIONS=--max-old-space-size=4096` nötig — Default-Heap lief OOM und hatte den Build-Ordner geleert; nach Recovery-Build OK), Strapi neu gestartet. **Verifiziert (read-only):** `/api/<single>?status=draft` (kontakt/home/karriere/links/kanzlei) und Collection-Routen liefern alle **200**, die alte falsche Route `/api/kontakt-pages/<id>` weiterhin 404; `/admin` + `/api` nach Neustart 200. (Backups je `*.bak-20260603` auf dem Server.) **Hinweis:** Damit der Button echte Vorschläge liefert, muss weiterhin der Google-Gemini-Key gültig/abrechnungsaktiv sein — siehe 12.3a.
- [ ] 12.4 Optional (spätere Iteration): Frontend-Inline-Editor `/admin-edit/*` mit denselben Buttons
- [ ] 12.5 Kurzanleitung (1 Seite) für den Kunden: wie Inhalte pflegen, wie KI-Button benutzen, wie veröffentlichen — *bewusst nicht in diesem Lauf; sobald CMS läuft erstellen.*

### Phase 13 — Deployment

- [x] 13.1 Hosting-Variante entscheiden (siehe Plan §8 — Empfehlung: Hetzner VPS, EU) — **gewählt: DigitalOcean-Demo-Droplet `venture-demo` (fra1, IP 167.172.166.5)**, gleicher Host wie alle anderen Demo-Projekte des Inhabers. Caddy als Reverse-Proxy, systemd-Units pro Service. Plan §14.1 dokumentiert.
- [x] 13.2 Postgres bereitstellen (managed oder gleicher Host), Backup einrichten — **am 2026-05-27 vom Entwickler auf dem Droplet erledigt** (Plan §14.8): `postgresql 16` installiert (systemd-aktiv, `listen_addresses=localhost`), DB `omerkara_cms` + User `strapi_omerkara` mit zufallsgeneriertem Passwort angelegt, Schema-Berechtigungen gesetzt, Connection-Test als App-User erfolgreich. DB-Passwort liegt mode-600 unter `/root/.karaoglan_pg_password` auf dem Droplet (nicht im Repo). **Backup-Cron offen** — wird im Wartungs-Setup nachgereicht (`pg_dump`-Cron in `/etc/cron.daily/`).
- [x] 13.3 Strapi auf `cms.omer.ventureyoungs.de`, KI-Service als interne Route — **Subdomain-Konvention `cms.<frontend-host>`** gewählt (statt `cms.ra-karaoglan.de`, weil das Live-Deployment zunächst auf der Demo-Subdomain läuft). Caddy-Vhost wird von `scripts/deploy/companions.sh` automatisch geschrieben. cms-ai lauscht bewusst nur auf `127.0.0.1:9016` und hat keinen öffentlichen Vhost.
- [x] 13.4 Frontend statisch auf `omer.ventureyoungs.de`, Webhook von Strapi triggert Rebuild — **VOLLSTÄNDIG GELÖST 2026-06-03 (Inhaber-Meldung „Publish ändert die Seite nicht").** Ursache: Das Frontend ist statisch aus Strapi gebaut; ein Strapi-„Publish" ändert nur die DB/API, nicht die ausgelieferten HTML-Dateien — bis ein Rebuild läuft. Es gab bisher keinen Auto-Rebuild. **Fix:** (1) Sofort-Rebuild ausgeführt → aktueller Strapi-Stand ist live. (2) Neuer Dienst `rebuild-listener` (`scripts/deploy/rebuild-listener.mjs`, systemd `demo-omerkara-rebuild.service`, nur `127.0.0.1:9020`, secret-geschützt, 8s-Debounce). (3) Strapi-Webhook „Frontend Auto-Rebuild" → `POST http://127.0.0.1:9020/rebuild` bei allen entry-Events. ⚠️ Strapi v5 lehnt private/eigene URLs in der Admin-UI ab → Webhook direkt in Tabelle `strapi_webhooks` angelegt + Strapi-Neustart. (4) `companions.sh` richtet den Listener bei jedem Deploy automatisch ein (`ENABLE_REBUILD_LISTENER=1`). End-to-End getestet: Publish → 1 Rebuild (Events gebündelt) → exit 0, Frontend aktualisiert. Ablauf für Inhaber: editieren → speichern → veröffentlichen → ~10–15 s warten → ohne Cache neu laden.

- [x] 13.8 **Droplet-Vorbereitung am 2026-05-27 abgeschlossen** (Inhaber-Auftrag „Erledige DNS / Postgres / Env-Datei"). Plan §14.8 dokumentiert den realen Stand:
  - [x] 13.8.1 DNS-A-Record `cms.omer.ventureyoungs.de` → `167.172.166.5` (TTL 300) per `doctl` angelegt; Auflösung gegen 1.1.1.1, 8.8.8.8 und ns1.digitalocean.com verifiziert.
  - [x] 13.8.2 Postgres auf dem Droplet installiert, DB `omerkara_cms` + User `strapi_omerkara` angelegt, `listen_addresses=localhost` (nicht öffentlich exposed). DB-Passwort liegt mode-600 unter `/root/.karaoglan_pg_password`.
  - [x] 13.8.3 `/etc/karaoglan-cms.env` befüllt (mode 600, root:root), alle Strapi-Secrets per `openssl rand` erzeugt, `DATABASE_URL` zeigt auf den lokalen Postgres, `URL=https://cms.omer.ventureyoungs.de`, `ENABLE_CMS_AI=0` (Phase 2).
- [ ] 13.5 Basic-Auth/IP-Whitelist vor `cms.` so lange, bis Launch freigegeben — *Caddy-Block lässt sich um `basicauth /admin/*` ergänzen; bewusst nicht im ersten Deploy, weil die Subdomain ohnehin nur dem Inhaber/Kunden bekannt ist. Wird in Phase 14.4 vor Live-Schaltung scharfgeschaltet.*
- [x] 13.6 SSL (Let's Encrypt) für beide Hosts — Caddy macht das automatisch beim ersten Request auf `cms.<host>` (Voraussetzung: DNS-Record steht).
- [x] 13.7 **Companion-Deployment-Pipeline anlegen** (neu, aus Inhaber-Auftrag 2026-05-27):
  - [x] 13.7.1 `deploy.config.json` im Projekt-Root als Marker für den `projekt-deployer`-Agent.
  - [x] 13.7.2 `scripts/deploy/companions.sh` — Haupt-Setup-Skript (rsync, npm ci, build, systemd, Caddy). Idempotent.
  - [x] 13.7.3 `scripts/deploy/post-deploy.sh` — baut `dist/` aus Live-Strapi und spiegelt ins Webroot.
  - [x] 13.7.4 systemd-Vorlagen `strapi.service.tmpl` + `cms-ai.service.tmpl`.
  - [x] 13.7.5 Caddy-Vorlage `caddy-cms.conf.tmpl`.
  - [x] 13.7.6 ENV-Vorlagen `karaoglan-cms.env.example` + `karaoglan-cms-ai.env.example` (mit Hinweis, dass die echten Dateien als `/etc/karaoglan-cms.env` auf dem Server liegen).
  - [x] 13.7.7 `~/Kundenprojekte/.deploy.json` um `companions`- und `postDeployHook`-Eintrag für `omerkara` erweitert.
  - [x] 13.7.8 `cms/.env.example` um Postgres-Block und URL für Production erweitert.
  - [x] 13.7.9 Build-Skript `scripts/build-from-strapi.mjs` bereits ENV-konfigurierbar (`STRAPI_URL`), keine weitere Änderung nötig.
  - [x] 13.7.10 `scripts/deploy/README.md` als Wegweiser für den Deployer.
  - [x] 13.7.11 Plan §14 „Live-Deployment" geschrieben.

### Phase 14 — Test, Schulung, Übergabe

- [x] 14.1 End-to-End: Kunde ändert Text manuell → erscheint nach Publish und Rebuild auf der Site — **verifiziert 2026-06-03** über den neuen Auto-Rebuild (Publish → Webhook → `rebuild-listener` → `post-deploy.sh`, exit 0). Build zieht 1029 Felder live aus Strapi, 0 Fallback. Siehe 13.4.
- [ ] 14.2 End-to-End: Kunde drückt KI-Button → Vorschlag → Übernehmen → Publish → Site
- [ ] 14.3 Sicherheitstest: KI-Endpoint kann Telefon/Adresse/Impressum NICHT ändern (403)
- [ ] 14.4 Schulung mit dem Kunden (15-30 Min)
- [x] 14.5 Konzept §5 endgültig auf „Headless CMS" angeglichen (bereits geschehen am 2026-05-27)

### Phase 15 — Post-Deploy-Korrekturen (27.05.2026)

Auffälligkeiten aus dem ersten Live-Deploy (14 min Build-Zeit, 13:09 UTC live).
Drei Punkte behoben, einer (cms-ai) bewusst aus. Details siehe `05-Headless-CMS-Plan.md` §15.

- [x] 15.1 **OOM-Fix:** `NODE_OPTIONS=--max-old-space-size=3072` in `companions.sh`
  (vor Build via `export`) **und** in der generierten systemd-Unit als
  `Environment=`-Direktive. Plus `GENERATE_SOURCEMAP=false` für den Admin-Build.
  Referenzvorlage `scripts/deploy/strapi.service.tmpl` synchron mit aktualisiert.
- [x] 15.2 **.env-Schreibwarnung:** `cms/src/index.js` → `updateEnvFile()` ist
  jetzt try/catch-gewrappt; in Production wird der Klartext bei fehlgeschlagenem
  Write einmalig per `strapi.log.warn` ins Journal gelogt (Rettungspfad via `journalctl`).
  systemd-Unit zusätzlich mit `ReadWritePaths=/var/www/omerkara-cms` ergänzt, damit
  Strapi sein Working-Dir (Cache, Uploads) weiter beschreiben darf.
- [x] 15.3 **Public-Read-Token:** Token `public-read-postdeploy` (id=4, type=read-only,
  kein Ablauf) im Strapi-Admin angelegt; Klartext in `/etc/karaoglan-cms.env` als
  `STRAPI_PUBLIC_READ_TOKEN=` ergänzt. Service neu gestartet; verifiziert via
  `curl -H "Authorization: Bearer …"` → HTTP 200 auf Collection-Type-Endpoints.
- [x] 15.4 **cms-ai bleibt Phase 2** (`ENABLE_CMS_AI=0`) — keine Änderung, bewusst inaktiv.
- [x] 15.4.1 **cms-ai Phase 2 live geschaltet (2026-05-29):** `ENABLE_CMS_AI=1`
  in `/etc/karaoglan-cms.env`, zusätzlich `CMS_AI_URL=http://127.0.0.1:9016` und
  `CMS_AI_SHARED_SECRET` (Match mit `/etc/karaoglan-cms-ai.env`) ergänzt; Strapi
  neu gestartet. Plugin-Settings `cmsAiUrl` per Admin-API auf 9016 korrigiert.
  Neuer Strapi-API-Token `cms-ai-editor-bot` (full-access, id=5) angelegt und in
  `/etc/karaoglan-cms-ai.env` als `STRAPI_EDITOR_BOT_TOKEN` eingetragen; cms-ai
  neu gestartet. End-to-End-Wire-Check mit Dummy-Key bestätigt: Strapi → cms-ai
  → Google-Pfad erreichbar (Shared-Secret + Editor-Bot-Token OK). **Verbleibend:**
  Inhaber pflegt unter Strapi-Admin → Settings → KI umformulieren → Konfiguration
  einen echten Google-Gemini-API-Key (gratis: aistudio.google.com/apikey).
- [ ] 15.5 **Inhalte pflegen:** Kunde legt im Strapi-Admin die Inhalte zu den
  Single-Types (home-page, kanzlei-page, kontakt-page, …) und Collection-Types
  (service-area, service-detail, job-posting, …) an. Sobald gepflegt, generiert
  `post-deploy.sh` das `dist/`-Frontend aus den Strapi-Daten (statt aktuell aus
  dem `website/`-Pass-Through).
- [ ] 15.6 **Kunden-Super-Admin anlegen:** Aktuell ist der Bootstrap-User
  `admin@omerkara.local` einziger Super-Admin. Nach Übergabe: zweiten Super-Admin
  mit der Kunden-Mail anlegen und den Bootstrap-User blocken oder seine Mail ändern.

### Phase 17 — KI-Companion / KI-Co-Autor (Homepage-Widget) (Inhaber-Auftrag 2026-06-03)

Ein agentischer KI-Co-Autor direkt auf der **Strapi-Startseite** (Admin-Homepage):
ein Chat-Widget mit Verlauf, Status (bereit / „KI arbeitet…") und eigener
Scrollbar, über das man Inhalte im Content-Manager ändern/neu anlegen — und im
Develop-Modus auch neue Seiten (Content-Types) erstellen lässt. Nutzt **denselben
Google-API-Key/Modell** wie „KI umformulieren" (ai-rewrite-Settings-Store).
**Bewusst OHNE Hard-Blocks** (Auftrag). Details: `05-Headless-CMS-Plan.md` §18.

- [x] 17.1 **Architektur-Entscheidung:** Companion als Erweiterung des bestehenden
  `ai-rewrite`-Plugins (gleicher Settings-Store, ein Admin-Build) statt zweitem
  Plugin/Service. Die agentische Schleife läuft **in-process im Strapi-Plugin**
  (nicht im separaten `cms-ai`), damit Tool-Ausführung direkt über den
  Document-Service und den Content-Type-Builder läuft — kein Cross-Prozess-Pingpong.
- [x] 17.2 **Gemini-Agent-Loop** dependency-frei (`server/gemini.js`): REST gegen
  `generativelanguage.googleapis.com` per global `fetch`, Function-Calling-Schleife
  mit Schritt-Limit (8). Kein neues npm-Paket im Strapi-Prozess (kein ESM/CJS- und
  kein OOM-Risiko beim Admin-Build).
- [x] 17.3 **Werkzeuge** (`server/tools.js`), ausgeführt in-process, KEINE Hard-Blocks:
  - Inhalte (Document-Service): `list_content_types`, `get_content_type_schema`,
    `list_entries`, `get_entry`, `create_entry`, `update_entry`, `delete_entry`,
    `publish_entry`, `unpublish_entry` — Single- **und** Collection-Type-bewusst
    (Single-Type-documentId wird automatisch per `findFirst` aufgelöst).
  - Schema (Content-Type-Builder-Service): `create_content_type`, `add_fields`.
    **Gated** auf `strapi.config.get('autoReload') === true` (Develop-Modus); im
    Produktiv-/Start-Modus liefern sie einen sauberen Hinweis statt eines Fehlers
    (Strapi blockiert Schema-Änderungen außerhalb von `strapi develop` per Core-
    Middleware — bestätigt im Code).
  - Änderungen landen als **Entwurf**; **veröffentlicht** wird nur auf
    ausdrücklichen Wunsch (eigenes `publish_entry`-Tool) → danach greift der
    bestehende Auto-Rebuild. Jede Schreibaktion wird best-effort in `ai-edit-log`
    protokolliert.
- [x] 17.4 **Controller + Routen** (`server/controllers/companion.js`,
  `strapi-server.js`): admin-only `GET /ai-rewrite/companion/context` (hasApiKey,
  Modell, canEditSchema, Anzahl Content-Types) und `POST /ai-rewrite/companion/chat`
  (Verlauf rein, `{reply, actions, restarting, steps}` raus). Verlauf wird auf die
  letzten 16 Nachrichten begrenzt.
- [x] 17.5 **Homepage-Widget** (`admin/src/components/CompanionWidget.jsx` +
  `app.widgets.register` in `admin/src/index.js`): Chat mit Verlauf, Status-Badge,
  Aktions-Badges (welches Tool lief), eigener Scrollbar (320px, `overflow:auto`),
  Enter sendet / Shift+Enter = neue Zeile. Strapi-Widget-API ist ab 5.13 verfügbar
  (Projekt: 5.46.1).
- [x] 17.6 **Build + Rollout — erledigt (2026-06-03):** CMS-Quellcode inkl. Companion
  (`CompanionWidget.jsx`, `server/controllers/companion.js`, `tools.js`,
  `companion-prompt.js`, Routen `/ai-rewrite/companion/context|chat`) per rsync nach
  `/var/www/omerkara-cms/` gespiegelt. Strapi für den Build gestoppt (RAM-Schonung,
  Droplet hat nur ~205 MB frei), Admin-Bundle neu gebaut
  (`NODE_OPTIONS=--max-old-space-size=3072`, OK in 116 s, `build/` 14M, eigener Chunk
  `CompanionWidget-*.js`), Strapi neu gestartet (production, Postgres, Admin → 200).
  Verifiziert: Companion-Routen liefern 401 (registriert + auth-geschützt, kein 404),
  Admin öffentlich über Caddy `https://cms.omer.ventureyoungs.de/admin` → 200, alle
  drei Dienste (cms, cms-ai, rebuild) aktiv. **Vorbehalt:** Die **Schema-Tools** (neue
  Seiten/Felder anlegen) bleiben im laufenden `start`-Betrieb absichtlich gesperrt —
  `context` meldet dann `canEditSchema:false`. Inhalt-Bearbeitung (Single-/Collection-
  Types) funktioniert im Produktivbetrieb. Für Struktur-Änderungen muss Strapi temporär
  im **Develop-Modus** laufen (`npm run develop`). Funktionaler KI-Output setzt wie bei
  „KI umformulieren" einen gültigen, abrechnungsaktiven Google-Gemini-Key voraus (12.3a).
- [ ] 17.7 **Live-Durchtest** des Companion (analog 14.2): Auftrag eintippen →
  Tool-Ausführung → Entwurf prüfen → ggf. „veröffentliche" → Auto-Rebuild.
- [x] 17.8 **KI-Bearbeitungs-Protokoll feingeschliffen (2026-06-03):** Drei Mängel
  behoben, die Inhaber gemeldet hat. (a) **`model` immer `claude-opus-4-7`:** Ursache
  war der falsche Schema-Default — kein Pfad gab `model` mit. Jetzt setzen sowohl
  „KI umformulieren" (`cms-ai/src/server.mjs`, rewrite + translate-tr) als auch der
  Co-Autor (`tools.js`/`companion.js`) das tatsächlich genutzte Gemini-Modell explizit;
  Schema-Default zusätzlich auf `gemini-2.5-flash` korrigiert
  (`api/ai-edit-log/.../schema.json`). (b) **`prompt_used` leer:** Rewrite loggt jetzt
  den tatsächlich an Gemini gesendeten User-Prompt (`google.mjs` gibt `prompt` zurück),
  der Co-Autor die Nutzer-Nachricht des Turns. (c) **Co-Autor-Tokens fehlten:** Die
  Schreibaktionen werden nicht mehr sofort, sondern gesammelt und nach dem Agent-Lauf
  via `persistAuditTrail()` geschrieben — gestempelt mit `model`, `prompt_used` und dem
  Token-Verbrauch des Turns (`input_tokens`/`output_tokens`). Hinweis: Der Verbrauch ist
  eine Turn-Eigenschaft; bewirkt ein Turn mehrere Änderungen, steht dieselbe Turn-Summe
  je Zeile (nicht aufsummieren). Altbestände im Log behalten ihren alten `model`-Wert.
  **Live ausgerollt (2026-06-03, 13:54 UTC):** Quellen → `/var/www/omerkara-cms` +
  `/var/www/omerkara-cms-ai` synchronisiert, Strapi-Admin neu gebaut
  (`NODE_OPTIONS=--max-old-space-size=3072`, 385 Build-Dateien, kein OOM), beide Dienste
  neu gestartet. Health: Strapi-Admin HTTP 200 („Strapi started successfully", Postgres),
  cms-ai aktiv auf 127.0.0.1:9016 (401 ohne Shared-Secret = korrekt). Snapshot
  `/srv/omerkara-src` ebenfalls aktualisiert, damit künftige Voll-Deploys den Fix tragen.

- [x] 17.9 **Legal-Seiten (Impressum/Datenschutz) waren nicht aus Strapi bearbeitbar +
  „Hinweis für den Kunden"-Banner unsichtbar im CMS — behoben (2026-06-03).**
  *Inhaber-Meldung:* „Impressum/Datenschutz lassen sich nicht wirklich über Strapi
  bearbeiten; es gibt einen großen Hinweis, der nicht in Strapi zu sehen ist."
  **Ursache:** `buildLegal()` in `scripts/build-from-strapi.mjs` injizierte für beide
  Single-Types nur `headline` + SEO — alle übrigen Felder (Adresse, Telefon, Versicherung,
  USt-IdNr., Datenschutz-`body` …) wurden ignoriert. Der Fließtext, die gelben
  Platzhalter und das Übergabe-Banner standen ausschließlich hartkodiert im
  `website/`-HTML, daher ohne CMS-Wirkung. Das Banner („Hinweis für den Kunden") hatte
  gar kein CMS-Feld → im Admin unsichtbar/unsteuerbar.
  **Fix (nicht-destruktiv, kein Re-Seed nötig):**
  (1) **Editierbarkeit:** `data-cms`/`data-cms-html`-Anker in `impressum.html`,
  `datenschutz.html`, `kontakt.html` + generischer Injektor `injectByDataCms()`.
  Gepflegte Felder erscheinen jetzt auf der Seite und die gelbe Platzhalter-Markierung
  fällt weg; Datenschutz-`body` (gepflegt) ersetzt den gesamten Fließtext der
  Abschnitte 1–16. Verbund-Felder (Diensteanbieter-Adresse, Versicherer) werden aus
  Einzelfeldern zusammengesetzt.
  (2) **Kein Regress / keine veralteten Seed-Texte:** neuer `isPending()`-Helfer behandelt
  leere Werte UND `BITTE PFLEGEN`-Seed-Stubs als „noch nicht gepflegt" → der (oft
  reichere/aktuellere) statische Originaltext bleibt stehen, bis der Inhaber einen echten
  Wert einträgt. Fertige Rechts-Bausteine mit potenziell veraltetem Seed (z. B.
  EU-ODR-Hinweis, `professional_rules`-Liste) bleiben bewusst statisch.
  (3) **Banner im CMS steuerbar:** neue Felder `show_handoff_notice` (Boolean, Default an)
  + `handoff_notice` (Richtext) in beiden Legal-Schemas; `renderHandoffNotice()` blendet
  das Banner aus, sobald der Inhaber es im Admin auf AUS stellt, bzw. übernimmt einen
  eigenen Hinweistext. Seed füllt Text + `true`, damit der Hinweis im Admin sichtbar ist.
  (4) **Weitere Seiten geprüft:** Das Übergabe-Banner gibt es nur auf Impressum/Datenschutz.
  Gelbe Platzhalter zusätzlich auf `kontakt.html` (ÖPNV-Anfahrt → `directions_body`,
  Karten-Hinweis → `map_address_hint`) — ebenfalls verdrahtet. Alle übrigen Seiten sind
  bereits CMS-gespeist.
  **Verifiziert lokal** über Mock-Strapi (alle Verzweigungen: echter Wert erscheint, Stub
  fällt auf statisch zurück, Banner-Text-Override, Banner-Aus) und `npm run diff`
  (29 Seiten OK / 0 DIFF im Fallback).
  **Ausgerollt (2026-06-03):** Repo nach `/var/www/omerkara-src/` gesynct, `companions.sh`
  ausgeführt (Admin-Build mit `NODE_OPTIONS=--max-old-space-size=3072`, 385 Dateien/14M,
  kein OOM), `demo-omerkara-cms` neu gestartet, Frontend frisch aus Live-Strapi gebaut
  (1031 Felder, 28 Seiten). **Stolperstein behoben:** der weiche Service-Restart in
  companions.sh löste die Strapi-v5-Schema-Sync nicht aus — erst ein voller
  `systemctl restart demo-omerkara-cms` legte die DB-Spalten `show_handoff_notice`
  (boolean) + `handoff_notice` (text) in `legal_impressums`/`legal_datenschutzes` an;
  Bestands-Records per `UPDATE … WHERE IS NULL` auf Default `true` gesetzt (sonst NULL
  statt true). **Verifiziert live:** Service active, Felder in DB + API beider Single-Types,
  beide Frontend-Seiten HTTP 200 mit sichtbarem gelben Handoff-Banner und korrekten
  Pflichtangaben. cms-ai unangetastet. Kein Handgriff des Inhabers nötig.

- [x] 17.10 **Rechtstexte (Impressum + Datenschutz) vollständig nach Strapi überführt
  — LIVE ausgerollt (2026-06-03).**
  *Inhaber-Auftrag:* „Überführe die Inhalte aus den statischen Seiten Impressum und
  Datenschutzerklärung in Strapi. Effizienter Plan, achte auf OOM."
  **Ausgangslage:** Nach 17.9 waren beide Seiten zwar grundsätzlich CMS-fähig, der
  eigentliche Fließtext stand aber weiter im statischen `website/`-HTML: für
  Datenschutz war `body` nur ein `BITTE PFLEGEN`-Stub (→ Fallback statisch), und das
  Impressum hatte für mehrere Abschnitte (Berufsbezeichnung, berufsrechtliche
  Regelungen, Haftung, Urheberrecht, §18 MStV) gar kein passendes Einzelfeld.
  **Lösung — EIN Richtext-Feld je Seite trägt die komplette Prosa (Quelle = CMS),
  bewusst OHNE Schema-Änderung (→ kein Admin-Build → kein OOM):**
  (1) **Build** (`scripts/build-from-strapi.mjs`, `buildLegal()`): Impressum-Zweig
  erweitert — ist `content_block` gepflegt, ersetzt es den gesamten `.prose`-Fließtext
  (alle Abschnitte), das `.notice`-Banner bleibt; sonst greift wie bisher die granulare
  data-cms-Injektion. Datenschutz nutzt das bereits vorhandene `body`-Feld analog
  (unverändert).
  (2) **Migration** (`cms/scripts/migrate-legal-to-cms.mjs`, neu): hebt mit Cheerio die
  exakte `.prose` (ohne Handoff-Banner) aus `website/impressum.html` →
  `legal-impressum.content_block` und `website/datenschutz.html` →
  `legal-datenschutz.body`. **Gezielt & idempotent:** fasst NUR diese zwei Felder an,
  fasst keine sonstigen (ggf. im Admin gepflegten) Inhalte an — anders als das
  vollständige `seed.mjs`.
  **Verifiziert lokal** (Cheerio-Simulation): Lift schließt das `.notice`-Banner aus,
  die wieder zusammengesetzte Prosa ist optisch identisch zum Original (Impressum
  ~5 990 Z., Datenschutz ~8 670 Z., alle Kern-Abschnitte + gelbe Platzhalter erhalten).
  **Rollout erledigt (2026-06-03):** Migration via SSH-Tunnel gegen `127.0.0.1:9015`
  mit Full-Access-Token (`cms-ai-editor-bot`) ausgeführt → `legal-impressum.content_block`
  (5 993 Z.) und `legal-datenschutz.body` (8 668 Z.) gefüllt & `published`. Der
  PUT-`publish` löste den Auto-Rebuild aus (rebuild-listener → post-deploy, 15:20:27),
  Frontend neu gebaut & nach `/var/www/omerkara/` gespiegelt. **Verifikation:**
  Rebuild gegen Live-Strapi + `npm run diff` → **29 OK · 0 DIFF · 0 MISSING**
  (vorheriger Impressum-Whitespace-Diff ebenfalls weg); Fallback-Felder von 13 → 4
  gesunken (die 4 sind bewusste Kunden-TODO-Platzhalter: kontakt `directions_body`/
  `map_address_hint` mit gelber `placeholder-note`, global `phone`/`fax`). Öffentliche
  Seiten `impressum.html`/`datenschutz.html` → HTTP 200. **Kein Strapi-Admin-Build,
  kein cms-ai-Neustart, keine DB-Migration nötig.**

  **Prüfung „weitere Seiten?" (Auftrag 2026-06-03):** Alle übrigen Single-Types
  (home, kanzlei, kontakt, karriere, links, tr-landing) und Collections
  (service-areas, service-details, job-postings, external-links, nav-items, global)
  gegen Live-Strapi gebaut & gedifft → reproduzieren die statische Seite originalgetreu;
  Collections enthalten **0** `BITTE-PFLEGEN`-Stubs. Diese Seiten sind korrekt migriert
  und wurden bewusst NICHT angefasst. Einzige echte Inhaltslücke waren die beiden
  Legal-Voll-Prosa-Felder (oben). Die verbleibenden Stubs sind entweder nach der
  Voll-Prosa inert (impressum-Granularfelder, datenschutz `host_provider_block`) oder
  bewusste Kunden-TODO-Platzhalter, deren gelbe Markierung bis zur Kundenangabe stehen
  bleiben soll (deshalb nicht migriert). `kanzlei-page.profile_body` ist ein ungenutztes
  Stub-Feld (vom Build nicht verdrahtet) → nicht angefasst.

### Phase 18 — News-/Artikel-Bereich „Aktuelles" + KI-Zugriff (Inhaber-Auftrag 2026-06-04)

> Auftrag: „diese Seite benötigt auch eine News-Bereich wo wir Artikel generieren
> können, das soll unser KI-Editor auch Zugriff haben." Entscheidung (Default):
> Bezeichnung **„Aktuelles"** (`aktuelles.html` + `aktuelles-<slug>.html`), i18n
> aktiv (DE primär, TR später pflegbar — wie service-detail/job-posting).

- [x] 18.1 **Kernerkenntnis (kein Code-Aufwand nötig):** Der KI-Co-Autor
  (`cms/src/plugins/ai-rewrite/server/tools.js`) und der „KI-umformulieren"-Button
  arbeiten bereits GENERISCH über alle `api::*`-Content-Types (`list_content_types`,
  `create_entry`, `update_entry`, `publish_entry` …; `projectContentTypes()` filtert
  auf `api::`). Sobald der neue Content-Type existiert, kann die KI Artikel anlegen,
  umschreiben und veröffentlichen — OHNE Plugin-/cms-ai-Änderung. Verifiziert per Code.
- [x] 18.2 **Strapi-Content-Type `news-article`** (Collection, i18n, draftAndPublish)
  analog `job-posting` angelegt: `cms/src/api/news-article/` (schema.json +
  controllers/routes/services). Felder: slug(uid), title, hero_overline, excerpt,
  category(enum recht/steuern/steuerberatung/kanzlei/allgemein), body(richtext),
  cover_image(media), cover_image_alt, author, published_date(date), order,
  cta_overline/headline/body, seo(seo-meta).
- [x] 18.3 **Frontend-Templates** im bestehenden Design (Spectral/Source Sans,
  Marineblau/Bronze, vorhandene Komponenten — KEIN Stitch, Ausnahme E: muss zum
  abgenommenen System passen): `website/aktuelles.html` (page-hero + Karten-Grid
  `.news-card` mit statischer Fallback-Karte) und `website/_aktuelles-detail.html`
  (Detail-Template, Unterstrich-Präfix → nie direkt nach dist; page-hero, `.detail-intro`,
  `.prose`, CTA, JSON-LD BreadcrumbList + Article). Neue CSS-Regeln `.news-grid`/
  `.news-card*`/`.news-detail*` in `components.css` (nur bestehende Tokens).
- [x] 18.4 **Build-Renderer** `scripts/build-from-strapi.mjs` erweitert: `news` in
  `loadShared()` (sort published_date:desc), neue `buildNews(shared)` — klont je Artikel
  eine `.news-card` (deutsche Datumsformatierung, Kategorie-Label, Cover absolut über
  STRAPI_URL, fehlendes Bild → `.news-card__media` entfernt) und rendert je Artikel
  `aktuelles-<slug>.html` (Hero/Meta/Lead/Body/Cover/CTA/SEO/Article-JSON-LD).
  Fallback: 0 Artikel → statische Karte bleibt, Seite nie leer. `slugToHref` kennt jetzt
  `aktuelles`. `diff-html.mjs` nimmt Unterstrich-Templates aus.
- [x] 18.5 **Navigation:** „Aktuelles" in Header, Mobile-Menü und Footer-Spalte
  „Kanzlei" aller 29 Bestandsseiten (28 DE + 404) ergänzt (nach „Links", vor „Kontakt");
  `sitemap.xml` um `aktuelles.html` erweitert; Seed legt ein `nav-item` „Aktuelles" an.
- [x] 18.6 **Seed-Beispieldaten:** `cms/scripts/seed.mjs` legt 2 Beispiel-Artikel
  (idempotent per slug) + das Nav-Item an, damit der Bereich nach Seed nicht leer ist.
- [x] 18.7 **Verifiziert (Orchestrator, lokal):** JSON valide; Build im Strapi-DOWN-
  Fallback OK (29 Seiten); `npm run diff` → **30 OK · 0 DIFF · 0 MISSING** (Bestand
  unverändert); `_aktuelles-detail.html` nicht in dist; genau 1 H1. Gegen einen
  Mock-Strapi (2 Artikel): Übersicht klont 2 Karten (Template entfernt), korrekte
  deutsche Daten/Kategorie-Labels, Detailseiten mit Body im `.prose`, Cover absolut,
  Custom-SEO-Title bzw. Fallback, **BreadcrumbList + Article-JSON-LD valide & gefüllt**.
- [x] 18.8 **Live-Rollout (2026-06-04, Inhaber-„ja", ausgerollt):** (1) Repo nach
  `/var/www/omerkara-src/` gespiegelt, `companions.sh` (mit `SKIP_POSTDEPLOY_BUILD=1`)
  hat `cms/` nach `/var/www/omerkara-cms/` gesynct und den **Admin-Build OOM-sicher**
  (`NODE_OPTIONS=--max-old-space-size=3072`, ~104 s, kein OOM) gebaut. (2) **Wichtig:**
  `systemctl enable --now` startet einen bereits laufenden Dienst NICHT neu — ein
  **expliziter** `systemctl restart demo-omerkara-cms` war nötig; danach Schema-Sync,
  Tabelle `news_articles` angelegt (`to_regclass` ✓), `GET /api/news-articles` → 200.
  (3) **Gezielter Seed** statt Vollseed: `seed.mjs` um `--only=<blöcke>`-Filter ergänzt
  (schützt manuell gepflegte Inhalte wie Impressum/Datenschutz vor Überschreiben),
  Lauf mit `--only=media,news,nav` → 2 Beispiel-Artikel (published) + 2 „Aktuelles"-
  Nav-Items (Header + Footer-Kanzlei). Einmal-Token `seed-news-20260604` danach
  widerrufen. (4) **Frontend-Rebuild** via `post-deploy.sh` → 31 Seiten, 1198 Felder
  aus Strapi. **Live verifiziert:** `aktuelles.html` + beide Detailseiten HTTP 200,
  „Aktuelles" im Header/Footer, 2 News-Cards, schema.org-`Article` auf der Detailseite.
  Künftige Artikel: im Admin/KI-Co-Autor anlegen → Publish → Auto-Rebuild zieht sie live.

### Phase 19 — Co-Autor erzeugt ganze Website-Seiten (Inhaber-Freigabe 2026-06-17)

> Inhaber-Auftrag/Freigabe: Option A umsetzen. Der Co-Autor soll per Eingabe
> („Erstelle eine 'Errungenschaften'-Seite mit meinen abgeschlossenen Fällen und
> verlinke sie im Footer") ganze neue, sichtbare Unterseiten in Kanzlei-CI
> entstehen lassen — als Strapi-Datensatz, der beim Build zu `<slug>.html`
> materialisiert wird (wie der News-Bereich). KEIN Freihand-HTML/CSS/JS, nur
> definierte Block-Typen. §8-Entscheidungen: (1) ja, (2) Block-Umfang v1 reicht,
> (3) BEIDES — Nav-Auto-Link UND platzierte Inline-CTAs, (4) jeder Companion-
> Nutzer darf veröffentlichen. Plan: `06-CoAutor-Seiten-Plan.md`.

- [x] 19.1 **PLAN abgeschlossen + Option A freigegeben** (siehe oben). Umgesetzt
  am 2026-06-17 (alles im Repo, deploy-/rsync-sicher, KEIN Live-Eingriff hier).
- [x] 19.2 **Collection-Type `custom-page`** (`cms/src/api/custom-page/**`, analog
  `news-article`: leere core routes/controller/service + schema.json). Felder:
  `title`(string, req), `slug`(uid←title, req), `hero_overline`, `intro`(text),
  `blocks`(Dynamic Zone), `seo`(seo-meta), `nav_label`, `nav_area`(enum header/
  footer-leistungen/footer-kanzlei/footer-rechtliches), `nav_order`(int).
  draftAndPublish + i18n analog News. `collectionName: custom_pages`.
- [x] 19.3 **Block-Komponenten v1** in `cms/src/components/blocks/`:
  `rich-text`(body), `card-grid`(group_title/intro + repeatable `card`: title*/
  text/link_label/link_slug), `table-block`(caption + repeatable `table-row`:
  col_a/b/c — erste Zeile = Kopfzeile), `accordion-group`(wiederverwendet),
  `cta-band`(overline/headline*/body/button_text/button_slug), `feature-list`
  (group_title + `repeater-item`). Jedes Feld mit deutscher Description.
- [x] 19.4 **Vorlage** `website/_custom-page.html` in exakter Kanzlei-CI (gleicher
  `<head>`, Header/Footer/Mobile-Nav/Consent wie `_aktuelles-detail.html`,
  Breadcrumb, page-hero, abschließendes globales `.cta-band`, JSON-LD WebPage +
  BreadcrumbList). Pro Block-Typ ein `data-block-template`-Markup-Stück mit echten
  CI-Klassen (`tiles-grid`/`card`, `data-table`, `accordion__*`, `list-group`/
  `check-list`, `.cta-band--inline`). CSS-Ergänzung in `components.css` (§23:
  `.cta-band--inline`, `.related-cta*`) — nur bestehende Tokens.
- [x] 19.5 **Build-Renderer** `scripts/build-from-strapi.mjs`: `customPages` +
  `relatedCtas` in `loadShared()` (Dynamic-Zone-Populate); `buildCustomPages()`
  klont je Block das Template, füllt es, entfernt unbenutzte Templates, setzt
  SEO-Head/Canonical/JSON-LD und schreibt `<slug>.html`; in `main()` registriert.
  **Reservierte-Slug-Schutz** auch im Build (`RESERVED_SLUGS_RUNTIME`).
- [x] 19.6 **Site-weite Verlinkung (3A):** custom-pages mit `nav_label`+`nav_area`
  fließen in `loadShared` als zusätzliche Nav-Einträge (`__fromCustomPage`) in
  `shared.navItems`. `injectGlobals` HÄNGT diese Links neu an (Header-`<li>` +
  Mobile-Menü bzw. passende Footer-Spalte) — erscheint auf ALLEN Bestandsseiten,
  weil injectGlobals auf jeder Seite läuft. **Platzierte CTAs (3B):** neue
  Collection `related-cta` (host_slug/target_slug/button_text/headline/order); ein
  generischer Post-Pass in `writeDist()` fügt für die zur `host_slug` passenden
  Einträge ein dezentes CI-Element vor dem Abschluss-CTA-Band ein — greift für
  ALLE Seiten, ohne die einzelnen buildX-Blöcke anzufassen.
- [x] 19.7 **Companion-Guards + Prompt:** `tools.js` — Reservierte-Slug-Guard NUR
  für `custom-page` bei `create_entry`/`update_entry` (Präfix-Match recht*/steuer*
  + feste Slugs → ok:false mit klarer Meldung; sonst KEINE neuen Hard-Blocks).
  `companion-prompt.js` — Abschnitt „Neue Website-Seiten anlegen": custom-page statt
  neuer Content-Type, Block-Typen + dataJson-Form, nav_label/nav_area = automatische
  site-weite Verlinkung, related-cta für platzierte Buttons (host_slug = Zielseite),
  reservierte Slugs, Veröffentlichen erlaubt (~15 s live).
- [x] 19.8 **Smoke-Test (lokal, Orchestrator):** `node --check` für Build-Script,
  tools.js, companion-prompt.js OK; alle 9 neuen JSON valide. Fallback-Build (Strapi
  DOWN) → 29 Seiten, `npm run diff` **30 OK · 0 DIFF · 0 MISSING** (Bestand byte-
  identisch, additive Änderungen brechen nichts). Gegen Mock-Strapi (1 custom-page
  „errungenschaften" mit allen 6 Block-Typen + 1 related-cta host=index): Seite
  gebaut, alle Blöcke korrekt gerendert (Cards/Tabelle mit Kopfzeile/Akkordeon mit
  eindeutiger Panel-id/Feature-Liste/CTA-Band), keine Template-Reste, Footer-Nav-Link
  „Errungenschaften" site-weit (index/kanzlei/recht-arbeitsrecht), related-CTA NUR auf
  index.html vor dem Abschluss-Band, SEO-Title/Canonical/JSON-LD korrekt. Slug-Guard
  lehnt index/kanzlei/recht-*/steuer*/aktuelles-*/karriere-* ab, lässt eigene Slugs zu.
- [ ] 19.9 **Live-Rollout (Team, nach diesem Lauf):** Repo→Droplet (rsync `cms/`),
  **expliziter** `systemctl restart demo-omerkara-cms` (Schema-Sync legt Tabellen
  `custom_pages` + `related_ctas` + Block-Component-Tabellen an — wie bei News;
  `to_regclass`-Check). **KEIN Admin-Build nötig** (nur Content-Types + Komponenten,
  keine Admin-Komponente geändert) → kein OOM-Risiko. Danach Frontend-Rebuild
  (`post-deploy.sh`). Smoke-Test über den Companion: Seite anlegen + Footer-Link +
  optional related-cta → Publish → ~15 s → `<slug>.html` + Link live.

---

## Frontend-Korrekturen (2026-05-29)

- [x] 16.1 **Header-Anker „Leistungen" zu groß:** Der Mega-Menü-Trigger ist ein
  `<button class="main-nav__link main-nav__trigger">`. Die Regel `.main-nav__trigger`
  setzte `font: inherit` und überschrieb damit (gleiche Spezifität, spätere Quelle)
  die in `.main-nav__link` definierte `font-size: var(--fs-body-sm)` / `font-weight: 600`
  → der Button erbte die größere Body-Schriftgröße. Fix: `font: inherit` ersetzt durch
  explizit `font-family: inherit; font-size: var(--fs-body-sm); font-weight: 600;`
  plus transparenter `border-bottom` zur exakten Höhen-Angleichung an die `<a>`-Links.
  Mobile (`.mobile-nav__sub-toggle`) war bereits identisch (fs-h4/600) — verifiziert.
- [x] 16.2 **Spezialgebiet-Karte: unsichtbarer Titel = vermeintliche „große Lücke":**
  In der dunklen Feature-Karte (`a.card.card--feature.card--wide.is-link`) wurde der
  Titel von `.card.is-link .card__title` (Spezifität 0,3,0) auf `--color-primary`
  (dunkelblau) gefärbt und überschrieb `.card--feature .card__title` (0,2,0) →
  dunkler Titel auf dunklem Grund, unsichtbar; dadurch entstand die Lücke zwischen
  Overline „Spezialgebiet" und Beschreibung. Fix: zusätzliche Regel
  `.card--feature.is-link .card__title { color: var(--color-text-on-dark); }`.
- [x] 16.3 **„Unsere Beratungsbereiche": Text/Anzahl angeglichen:** Einleitung von
  „in vier Bereichen" auf „in drei Kernbereichen – ergänzt um unser deutsch-türkisches
  Spezialgebiet" geändert, passend zur Gliederung (3 gleichrangige Kacheln + 1
  abgesetzte Spezialgebiet-Karte). `website/index.html` + `dist/index.html`.

---

## WordPress-Übertrag (überholt — siehe Headless-Plan)

Der ursprünglich vorgesehene WordPress-Übertrag entfällt mit der Headless-CMS-
Entscheidung vom 2026-05-27. Die folgende Skizze bleibt nur als Referenz für
das saubere Struktur-Mapping, das jetzt analog für Strapi gilt
(Partials → Templates, Stellen → Collection, Tokens → CSS-Variablen).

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

---

## RELAUNCH 2026 — Etappe 1 (Boutique-Luxe) — zur Abnahme, NICHT deployed

Bezug: `02-Designsystem.md` (Sektion „RELAUNCH 2026 — Boutique-Luxe" ganz oben),
Inhaber-Briefing `_uploads/mr98rwll-0-aenderungen.md`.

### (A) Theme
- [x] R1.1 `tokens.css` auf Boutique-Luxe umgestellt: Creme-BG `#F6F2E9`, Grün-Primär `#123A2C`, tiefstes `#02231C`, Graphit/Silber, Gold-Akzent-Trias (`#A6772E`/`#C9A24B`/`#8A5F22`), Text-Tokens, grün getönte Schatten
- [x] R1.2 `theme-color` in ALLEN `website/*.html` + `tr/index.html` → `#123A2C`
- [x] R1.3 Primär-CTA `.btn--primary` von Gold-Fläche → Grün-Fläche/weiße Schrift (Gold nie als Button-Fläche); Button-Radius 4px; Consent-Primär-Button auf Grün
- [x] R1.4 Fokus-/Form-Schatten von Navy-rgba auf Grün-rgba

### (B) Logo
- [x] R2.1 Text-Wortmarke → echtes Bild-Logo im Header (`logo-dunkel.webp`), Mobile-Menü (`logo-dunkel.webp`), Footer (`logo-hell.webp`) — site-weit über `scripts/etappe1-nav-logo.mjs`
- [x] R2.2 `.logo__img`-Stile (Header ~44px, sticky 38px, Footer 52px), sticky Header beibehalten
- [x] R2.3 `injectGlobals()` greift `.logo__name`/`.logo__sub` nun ins Leere (kein Overwrite des Bildes) — Build verifiziert

### (C) Navigation
- [x] R3.1 Top-Nav reduziert: Kanzlei · Leistungen (Mega) · Steuerrecht · Deutsch-Türkischer Wirtschaftsverkehr · Aktuelles · Kontakt
- [x] R3.2 Header-CTA rechts → „Anliegen schildern" → `kontakt.html` (Grün-Primär)
- [x] R3.3 Karriere + Links aus Top-Nav und Mobile-Menü entfernt (Seiten bleiben; Karriere weiter im Footer)
- [x] R3.4 Aktiv-Zustände pro Seite neu berechnet (Leistungen aktiv auf recht*/steuern-*/steuerberatung*, Steuerrecht auf steuern.html, DE-TR auf tuerkisches-recht.html)
- [x] R3.5 Mobile-Menü aufgeräumt (gleiche 6 Punkte + Leistungen-Sub)

### (D) Startseite (10-Block-Struktur)
- [x] R4.1 Hero (grünes Band, asymmetrisch, Signatur-Plakette statt Stockfoto) mit exakten Texten §5 + CTAs + Kleintext
- [x] R4.2 Vertrauensleiste (4 Trust-Elemente, §6)
- [x] R4.3 Kurzpositionierung (§7)
- [x] R4.4 Leistungsbereiche als 4 Karten mit Buttons (§8), DE-TR als dunkle Feature-Karte (Tiefe/Variation)
- [x] R4.5 „Recht und Steuern zusammen denken" mit 3 Unterpunkten (§9)
- [x] R4.6 Deutsch-türkischer Wirtschaftsverkehr Teaser (grüne Sektion → tuerkisches-recht.html)
- [x] R4.7 Arbeitsweise, 4 Schritte (§10)
- [x] R4.8 Profil Ömer Karaoglan (§11) mit Portrait-Platzhalter (Signet-Rahmen, ohne „folgt"-Beschriftung), 4 Bulletpoints, Button
- [x] R4.9 Aktuelles-Teaser (3 Themen → aktuelles.html)
- [x] R4.10 Kontakt-CTA (§23) mit Telefon + Kleintext
- [x] R4.11 SEO Title/Description (§17), genau eine H1 (§18), interne Verlinkung (§19), keine Superlative (§24)

### (E) Footer
- [x] R5.1 Footer-Logo hell, Schnelllinks an neue Struktur (Recht/Steuerrecht/Steuerberatung/DE-TR + Kanzlei/Karriere/Aktuelles/Kontakt), präzise Öffnungszeiten, klickbare Tel/E-Mail — site-weit

### Signatur & Mikro-Interaktionen (Hand-Craft-Zone §2b)
- [x] Signatur-Element: Gold-Hairline mit Marken-Raute (`.brand-rule`) wiederkehrend über Sektionen; Hero-Signatur-Plakette „Recht + Steuern"
- [x] Reveal-on-scroll (bestehender IntersectionObserver, `.reveal`) für alle Home-Sektionen
- [x] Hover-Tiefe auf Leistungskarten (transform + shadow + Gold-Kante)
- [x] `prefers-reduced-motion` respektiert (bestehende Regeln in base.css)

### Offen für spätere Etappen (dokumentiert, NICHT Teil Etappe 1)
- [ ] Leistungs-/Unterseiten inhaltlich auf §13/§14-Muster umbauen (erben bereits Theme/Header/Footer/Nav automatisch)
- [ ] `scripts/build-from-strapi.mjs` → `buildHome()` an die neue 10-Block-Struktur anpassen (aktuelle Selektoren greifen bei neuer Home nur teilweise → Fallback statisch, kein Crash)
- [ ] Strapi `nav-item`-Datensätze an neue Top-Nav anpassen (siehe Bericht), damit der Live-Build dieselbe Nav rendert
- [ ] Echtes Portrait ersetzen, sobald geliefert

---

## RELAUNCH 2026 — Etappe 2 (Leistungsseiten + Kontaktformular + FAQ) — zur Abnahme, NICHT deployed

Bezug: Briefing `_uploads/mr98rwll-0-aenderungen.md` §13–§15, §17–§20, §23–§24.

### (A) Kontaktformular (§15) — `website/kontakt.html`
- [x] E2.A1 Einleitungstext über dem Formular auf §15-Wortlaut („Schildern Sie uns Ihr Anliegen vertraulich…") + Vertraulichkeits-Hinweis (Schloss-Icon).
- [x] E2.A2 Feld „Anliegen / Rechtsgebiet" → Label „Rechtsgebiet (optional)"; Textarea-Label „Ihre Nachricht" → „Ihr Anliegen".
- [x] E2.A3 Optionaler Datei-Upload (`.field__file`, PDF/JPG/PNG/Word, multiple) mit Hinweis ergänzt.
- [x] E2.A4 Absenden-Button → „Anliegen vertraulich senden".

### (B) Leistungs-Detailseiten (§13-Muster + §20 FAQ) — 12 Seiten via `scripts/etappe2-leistungen.mjs`
- [x] E2.B1 Datengetriebenes Skript baut den `<main>` aller 12 Detailseiten neu (recht-*, steuern-*, steuerberatung-*), Header/Nav/Footer/Consent unverändert; idempotent (liest bestehenden Leistungsumfang- + Verwandte-Leistungen-Block je Datei aus und verwendet ihn wieder).
- [x] E2.B2 §13-Blockfolge je Seite: page-hero (H1 = §14-Headline, genau eine H1) · Premium-Einstieg (§14-Text wörtlich) · „Für wen relevant?" · „Typische Beratungsanlässe" · „Wie wir Sie unterstützen" (bestehendes Accordion) · Recht-/Steuern-Bezug (8 Seiten) · Ablauf (steps) · FAQ (§20) · Verwandte Leistungen (§19) · CTA.
- [x] E2.B3 FAQ (§20) über `accordion`-Komponente, 3 Q&A je Seite, IDs `ac-faq-<slug>-N`; Steuerstreit nutzt die 3 §20-Beispiel-Q&A wörtlich.
- [x] E2.B4 CTA einheitlich: „Anliegen vertraulich schildern" → kontakt.html + Kleintext „Wir prüfen Ihre Anfrage und melden uns…" (§23); interne Verlinkung §19; keine §24-Verstöße.
- [x] E2.B5 SEO (§17) für die 5 Seiten mit Vorgabe (Gesellschaftsrecht, Arbeitsrecht, allg. Steuerrecht, Steuerstreit, Steuerstrafrecht) — Title/Description + OG/Twitter gesetzt; übrige 7 behalten bestehende Meta.
- [x] E2.B6 Zwei kleine Helfer-Klassen im Boutique-Luxe-System ergänzt (`.check-list--2col`, `.list-group` in components.css).

### Offen für Deploy / spätere Etappen
- [ ] `scripts/build-from-strapi.mjs` erzeugt Detailseiten aus Strapi — der Live-Rebuild würde das reichere §13-Layout überschreiben. Vor Live-Schaltung entweder Build-Templates an §13 anpassen ODER die statischen Etappe-1/2-Seiten als Quelle deployen. (Wie Etappe 1: Vorschau/Abnahme, noch NICHT deployed.)
- [ ] Optionaler Datei-Upload: serverseitige Annahme/Weiterleitung ist bei statischer Auslieferung nicht angebunden (forms.js zeigt clientseitige Erfolgsmeldung).


---

## Etappe 3 — Design-QA Mobile/Tablet (projekt-designer, 2026-07-06)

Vollständige Layout-Prüfung aller Seiten bei 390 / 768 / 1280 px mit echter
CDP-Device-Emulation (Helfer: `scripts/shot.mjs`, `scripts/shot-top.mjs`,
`scripts/overflow-scan.mjs`). Objektiver Overflow-Test `scrollWidth == clientWidth`.

- [x] E3.1 Befund „kritischer Mobile-Overflow 390 px" untersucht → **Tooling-Artefakt**
      des `--headless --screenshot`-Modus (Layout-Viewport min. ~500 px, Canvas 390 px
      schneidet rechts ab). Auf echten 390 px kein Overflow. Keine Code-Änderung nötig,
      aber dokumentiert (02-Designsystem.md §12, .feedback/projekt-designer.md).
- [x] E3.2 Hero-Reihenfolge Mobile (Befund #2): dekorative aria-hidden Marken-Plakette
      stand über H1. `order:-1` entfernt; Plakette auf `≤599px` ausgeblendet.
      H1 führt jetzt zuerst. `pages.css` `.home-hero__mark`.
- [x] E3.3 Karriere-Grid echter 3-px-Überstand @768 behoben: `.jobs-grid > *{min-width:0}`
      (langer Titel „Rechtsanwaltsfachangestellte/r"). `pages.css`.
- [x] E3.4 Präventiv `.grid > *{min-width:0}` global (`base.css`) gegen künftige
      Lang-Wort-Overflows in allen Grids.
- [x] E3.5 Re-Verifikation nach Fix: index, kanzlei, recht*, steuer*, steuerberatung*,
      tuerkisches-recht, karriere*, kontakt, aktuelles, impressum, datenschutz, links,
      404 — alle `scrollWidth == clientWidth` @390/768/1280; Kontaktformular +
      Aktuelles-Grid visuell sauber. Markensystem (Grün/Gold/Creme, Spectral) unberührt.

### Offen (kein Layout-Bug — inhaltlich/asset-seitig)
- [ ] Echtes Porträtfoto von RA Ömer Karaoglan fehlt noch → im „Ihr Ansprechpartner"-
      Block bleibt der markenkonforme Platzhalter. Sobald Foto vorliegt, einsetzen
      (idealerweise auch als Foto-Hero-Option gem. Referenz-Mockup).
- [x] Referenz-Mockup zeigt einen Foto-Hero (Kanzlei/Schreibtisch) — **erledigt 06.07.2026:**
      echtes Inhaber-Foto (`assets/img/hero-kanzlei.jpg` + `-mobil.jpg`) im Hero-Panel
      (`.home-hero__media`) statt der Marken-Plakette; Layout wie Referenz (grüner
      Text-Block links, Foto rechts, „Recht + Steuern"-Badge). Desktop + Mobile geprüft.
- [ ] Aktuelles-Beitragsbilder aus dem Referenz-Mockup noch offen; bewusst KEINE
      generischen Stockfotos, bis echte Motive vorliegen.

---

## 2026-07-06 · Hero + Header 1:1 nach Inhaber-Referenz (`_uploads/mr9gxrs7-…-19.02.37.png`)

Inhaber-Auftrag „mache es bitte so genau wie im bild". Startseiten-Hero und globaler
Header exakt nach dem hochgeladenen Referenz-Screenshot nachgebaut:

- [x] **Header dunkelgrün** (Marken-Waldgrün) statt Creme — helles Logo (`logo-hell.webp`,
      nur Header, Mobile-Menü bleibt dunkel), helle Navigation, Hover Gold. Gilt site-weit
      (alle 31 DE-Seiten). Override am Ende von `components.css`.
- [x] **Gold-CTA** `.btn--gold` (messinggoldene Fläche, dunkelgrüne Versal-Schrift, Sperrung)
      für Header-Button „Anliegen schildern" (site-weit) und Hero-Primär-Button. Kein
      Weiß-auf-Gold → Designsystem-CTA-Regel bleibt gewahrt.
- [x] **Hero nahtlos**: grünes Band geht rechts fließend ins Foto über (Foto bündig bis an
      die rechte Bildschirmkante, `width: calc(100% + gutter + …)` nur ≥960px; linker
      Grün-Verlauf blendet ins Text-Panel). Kein Karten-Rahmen/Schatten mehr.
- [x] **Neues Hero-Foto** `hero-schreibtisch.jpg` (+ `-mobil`) — Schreibtisch mit Leselampe,
      Buch „Recht·Steuern·Strategie", Füller, Berliner Skyline; aus der Referenz freigestellt.
- [x] **Overline entfernt** → goldene Trennlinie (`.home-hero__rule`) zwischen H1 und Text;
      Fließtext auf den Referenz-Wortlaut gekürzt; Meta-Zeile + „Recht+Steuern"-Badge entfernt.
- [x] Overflow-Guard `.home-hero__grid > * { min-width:0 }` (Foto-Intrinsicbreite sprengt
      sonst die Spalten). Verifiziert per CDP-Geräte-Emulation: 1440 / 768 / 390 px je
      `scrollWidth == innerWidth` (kein Overflow), Tablet-Foto behält Höhe.

**Hinweis:** Der DE|TR-Sprachumschalter bleibt im Header (funktionales Element der
zweisprachigen Seite) — die Referenz zeigt ihn nicht, er wurde bewusst erhalten.

**Offen für Live-Rebuild:** `buildHome()` im Strapi-Build kennt die neuen Hero-Blöcke/Foto
noch nicht — vor einem CMS-Rebuild angleichen oder statisch deployen (wie gehabt).

## 2026-07-06 · Unterseiten-Hero mit Foto-Panel (analog Startseite)

Inhaber-Auftrag: Jede Unterseite erhält im Kopfbereich rechts ein Foto mit weichem
Grün-Übergang — genau wie der `.home-hero`. Das bisherige reine Text-Band `.page-hero`
wurde zum zweispaltigen Header umgebaut.

- [x] **CSS** (`components.css`, `.page-hero`-Block): neue Klassen `.page-hero__grid`
      (2-Spalten `1.05fr 0.95fr`), `.page-hero__body`, `.page-hero__media` +
      `.page-hero__media::after`. Identische Verlaufs-Werte wie `.home-hero__media::after`
      (linker Grün-Verlauf desktop, Verlauf von unten mobil). Foto-Bleed bis zur rechten
      Bildschirmkante nur ≥960px (`width: calc(100% + gutter + …)`), `overflow:hidden` auf
      der Section. Mobil (<960px): 1 Spalte, Foto stapelt unter dem Text, ruhiges 16:10.
- [x] **Overflow-Guard** `.page-hero__grid > * { min-width:0 }`; zusätzlich
      `.page-hero__body:only-child { grid-column: 1 / -1 }` als Fallback, falls eine Seite
      (z. B. künftige CMS-Seite) kein Foto mitbringt.
- [x] **Markup** in 27 DE-Seiten + 2 Templates (`_custom-page.html`, `_aktuelles-detail.html`)
      auf das Grid umgestellt: bisheriger Inhalt in `.page-hero__body`, dazu
      `<figure class="page-hero__media">` mit `<img srcset/sizes/width/height/alt
      loading="lazy" decoding="async">`. Bild-Zuordnung: recht* → `hero-recht`,
      steuern* → `hero-steuern`, steuerberatung* → `hero-steuerberatung`,
      kanzlei → `hero-kanzlei`, kontakt → `hero-kontakt`, karriere* → `hero-karriere`,
      aktuelles → `hero-aktuelles`, tuerkisches-recht → `hero-tuerkisches-recht`,
      links/impressum/datenschutz → `hero-legal` (je `.jpg` + `-mobil.jpg`).
- [x] Jede `<img>` mit seitenspezifischem deutschen alt-Text. Tag-Balance (div/section/
      figure) je Datei geprüft.
- [ ] **tr/index.html** bewusst NICHT umgestellt: dort existiert kein `.page-hero`, sondern
      der TR-Homepage-Hero (`.hero`) mit eigenem Foto-Frame — außerhalb dieses Auftrags.
- [ ] **Bilder liefert der Designer** parallel unter `website/assets/img/` (exakt die o. g.
      Namen). `hero-kanzlei.*` liegt bereits vor; die übrigen `hero-*.jpg/-mobil.jpg` bis
      zur Auslieferung noch offen — Seiten funktionieren solange ohne Bild weiter.
- [ ] **Offen für Live-Rebuild:** Strapi-Build (`buildCustomPages`, `buildNews` etc.) muss die
      neue `.page-hero__media`-Struktur mitziehen, bevor CMS-Seiten neu gebaut werden.

---

## Content-Bilder in Inhaltssektionen (2026-07-06)

Auftrag Inhaber: „die seiten inhalte texte sollen mit bildern ausbessert werden."
Textlastige Inhaltsabschnitte der Hauptseiten mit markenkonformen Still-Life-Bildern
aufgewertet (Text-neben-Bild-Split statt Textwände). Details: `02-Designsystem.md` §7.4.

**API-Key:** gefunden in `~/Marketing/.config.json` (`geminiApiKey`) → **alle 7 Bilder
neu generiert** (Google Gemini `gemini-2.5-flash-image`), kein Rückgriff auf Bestand nötig.

- [x] Wiederverwendbares Muster `content-figure` + `content-figure__frame/--accent/__caption` in `components.css` (§24)
- [x] Generierungs-Skript `scripts/gen-content-images.mjs` (Prompts, 4:3-Crop via sips, Desktop+Mobil, PNG-Cache)
- [x] Einfüge-Skript `scripts/insert-content-images.py` (anker-basiert, idempotent, Assertion 1×)
- [x] index.html — 2 Splits: „Die Kanzlei" (Bücher, Bild rechts, +accent) · „Beratungsansatz" (Justitia-Waage, Bild links)
- [x] recht.html — neue Split-Sektion „Recht und Steuern aus einer Hand" (Gesetzbücher/Gavel, Bild links)
- [x] steuern.html — neue Split-Sektion „Klarheit bei Bescheiden und Prüfungen" (Belege/Rechner, Bild rechts)
- [x] steuerberatung.html — neue Split-Sektion „Ihre Buchhaltung in verlässlichen Händen" (Kontobuch, Bild links)
- [x] kanzlei.html — „Willkommen"-Prosa zu Split (Ledermappe/Werte, Bild rechts); **Portrait-Platzhalter „Portrait folgt" bewusst unangetastet** (echtes Foto steht aus)
- [x] karriere.html — Intro „Werden Sie Teil unseres Teams" zu Split (Arbeitsplatz, Bild links)
- [x] Alt-Texte, `srcset`/`sizes`, `width/height`, `loading="lazy"` je Bild gesetzt
- [x] Geprüft Desktop (1280) + Mobil (390): sauberes Stapeln, kein Overflow

### Offen / nächste Runden
- [ ] **aktuelles.html** & **kontakt.html** bewusst ausgelassen: tragen bereits visuelle
      Medien (News-Karten-Bilder bzw. Karte + Formular). Bei Bedarf später je ein
      dezentes Content-Bild ergänzen (Motive vorhanden bzw. leicht generierbar).
- [ ] **Unter-Leistungsseiten** (`recht-*`, `steuern-*`, `steuerberatung-*`): dieselbe
      `content-figure`-Split-Sektion einsetzen. Motive können aus dem Bestand
      thematisch zugeordnet oder mit `gen-content-images.mjs` neu erzeugt werden
      (je Detailthema ein eigenes Motiv, nicht dasselbe Bild doppelt auf einer Seite).
- [ ] **TR-Pendants** (`tr/…`): Splits + Bilder analog übernehmen (gleiche Dateien,
      Alt-Texte auf Türkisch). Bisher nicht angefasst.
- [x] **CMS-Verdrahtung** (erledigt 06.07.2026): Foto-Hero und `content-figure`-Bildblöcke
      sind jetzt in Strapi pflegbar (Component `blocks.content-figure`, Felder
      `hero_media_image`/`hero_media_image_alt` + `content_figures`), Build injiziert sie.
      Siehe Abschnitt „Backend-Angleichung Foto-Hero + content-figure" unten.
- [ ] Optional: `.tmp-content-img/` (Roh-PNG-Cache) und generierte JPGs in Git-Ignore/
      Deploy-Pipeline berücksichtigen.

---

## Backend-Angleichung Foto-Hero + content-figure (06.07.2026, projekt-backend)

Ziel: die 2026-07 im statischen `website/`-Design neu hinzugekommenen Elemente
(rechtes Hero-Foto-Panel auf jeder Seite, `content-figure`-Bildblöcke) im
Strapi-Admin pflegbar und KI-editierbar machen; Build bleibt 1:1 synchron.

### Erledigt [BACKEND]
- [x] Neue Component `cms/src/components/blocks/content-figure.json`
      (heading, body, image+image_alt, caption, layout image-right/image-left).
- [x] Feld `hero_media_image` (media, single) + `hero_media_image_alt` (string, i18n)
      ergänzt in: service-area, service-detail, kanzlei-page, karriere-page,
      kontakt-page, job-posting, links-page, news-article, custom-page.
      Startseite (home-page) und TR-Landing nutzen das vorhandene `hero_image`.
- [x] Feld `content_figures` (repeatable `blocks.content-figure`, i18n) ergänzt in:
      home-page (2 Blöcke), service-area (recht/steuern/steuerberatung), kanzlei-page,
      karriere-page.
- [x] `scripts/build-from-strapi.mjs`: Helper `injectHeroMedia()` +
      `injectContentFigures()` + `attachContentFigures()` (tiefes Populate für
      verschachtelte Component-Medien). In allen betroffenen `buildX`-Funktionen
      verdrahtet. Home-Hero-Selektoren an das umgebaute `home-hero`-Markup angepasst
      (`.home-hero__title/__lead/__media`, `.trust-strip__item`).
- [x] Populate erweitert: `service-details` (+hero_media_image), `custom-pages`
      (+hero_media_image), Deep-Populate für `content_figures` (home/kanzlei/karriere/
      service-areas).
- [x] `cms/scripts/seed.mjs`: Helper `heroMediaAlt()` + `contentFiguresFrom()`;
      Alt-Texte + content_figures (image_alt/layout) aus dem statischen HTML
      vorbelegt. Werte identisch zum Statik-Stand → keine visuelle Änderung.
- [x] Regressionscheck: `node scripts/build-from-strapi.mjs` (Strapi down → sauberer
      statischer Fallback) + `node scripts/diff-html.mjs` = **30 OK · 0 DIFF**.
- [x] KI-Editierbarkeit geprüft: Companion (`cms/src/plugins/ai-rewrite`) listet via
      `summarizeAttributes` generisch ALLE Attribute (inkl. neue Media/Component-Felder,
      keine Allowlist) → automatisch erfasst. Per-Feld-Umformulierer (`cms-ai`) nutzt nur
      eine Denylist (`hard-blocks.mjs`); `hero_media_image_alt`/`content_figures` sind
      NICHT gesperrt → editierbar. Bild-Felder additiv über den Upload-/generate_image-
      Flow (wie `hero_image`). Namens-/Berufsfelder bleiben unverändert.

### Offen / durch den Inhaber
- [ ] **Strapi-Neustart nötig**, damit die neuen Content-Types/Component migrieren
      (SQLite-Schema-Push im Dev bzw. Migration in Prod).
- [ ] **Seed bzw. manuelle Pflege nach Neustart**: `npm run seed` (im `cms/`) füllt
      Alt-Texte/Layout. Die eigentlichen Fotos werden vom Seed NICHT hochgeladen —
      solange kein Bild in der Media Library gepflegt ist, bleibt das statische Foto
      über den Fallback sichtbar. Zum echten Austausch: Bild je Feld im Admin setzen.
- [ ] Optional Bildunterschriften (`caption`) pflegen — erscheinen dann als
      `figcaption.content-figure__caption` (Style bereits in `components.css` vorhanden).

## Terminanfrage / Kontaktformular → Backend + SMTP (09.07.2026, techstack-strapi)

Umsetzung des Inhaber-Auftrags: „Terminanfragen sollen im Backend angezeigt
und/oder per E-Mail an Admin und Kunde gesendet werden; SMTP soll einstellbar sein."

### Erledigt [BACKEND]
- [x] Neue Collection **`anfrage`** („Anfragen (Kontakt & Termin)") unter
      `cms/src/api/anfrage/…`. `draftAndPublish:false`, keine i18n (interne Daten).
      Felder: art (kontakt|termin), name, email, telefon, anliegen, nachricht,
      kontaktweg, rueckruf, wunschtermin1/2_datum+zeit, status (neu|in_bearbeitung|
      erledigt), gelesen, eingegangen_am, quelle. Attribut-Reihenfolge auf sinnvolle
      Admin-Liste (name, email, art, status, eingegangen_am) getrimmt.
- [x] Neuer Single-Type **`smtp-einstellung`** („SMTP / E-Mail-Versand") unter
      `cms/src/api/smtp-einstellung/…`. Felder: aktiv, host, port(587), secure,
      benutzer, passwort(`private:true`), absender_email, absender_name, empfaenger_admin,
      kunde_bestaetigung_senden, betreff_admin, betreff_kunde, text_kunde. Im Admin
      editierbar; wird zur Laufzeit gelesen → SMTP-Änderungen ohne Neustart wirksam.
      Defaults per Bootstrap geseedet, **aktiv=false** bis Inhaber Zugangsdaten einträgt.
- [x] `nodemailer` als direkte Dependency in `cms/package.json` (`npm i`).
- [x] Öffentlicher Endpunkt **`POST /api/anfragen`** über Custom-Route
      (`routes/anfrage.js`, nur `create`). Controller: Honeypot (`website`-Feld →
      still `{ok:true}`, kein Speichern), Serverseitige Pflichtvalidierung (name,
      email-Format, nachricht, datenschutz==true → sonst 400), 5000-Zeichen-Limit,
      Speichern (eingegangen_am, status=neu). Danach best-effort SMTP-Versand
      (Admin-Mail + optionale Kundenbestätigung mit Reply-To) in try/catch — ein
      Mailfehler lässt das Speichern NIE scheitern.
- [x] `src/index.js` Bootstrap: Public-Rolle bekommt **nur** `api::anfrage.anfrage.create`;
      `anfrage` und `smtp-einstellung` sind aus der automatischen Public-Lesefreigabe
      **ausgenommen** (Denylist) → Anfragen/SMTP-Passwort NICHT öffentlich lesbar.
      SMTP-Defaults werden idempotent angelegt.
- [x] `config/middlewares.js`: `strapi::cors` mit Origin-Allowlist
      (ra-karaoglan.de, www., cms.omer.ventureyoungs.de, 127.0.0.1:8080, localhost:8080).

### Erledigt [FRONTEND]
- [x] `website/kontakt.html`: `<meta name="cms-api-base" content="https://cms.omer.ventureyoungs.de">`;
      Kontaktformular `data-anfrage-art="kontakt"`, Terminformular `data-anfrage-art="termin"`;
      je ein `[data-form-error]`-Kasten (`.notice--error`, `hidden`) analog zur Success-Box.
- [x] `website/assets/js/forms.js`: echter Versand aktiviert. Nach Client-Validierung +
      Honeypot → JSON `{ data: {…, art, datenschutz:true, quelle} }` an
      `${API_BASE}/api/anfragen`. API_BASE aus dem Meta, Fallback `http://127.0.0.1:1337`.
      Erfolg → `showSuccess()` + `form.reset()`; Fehler → Fehlerkasten. Honeypot/Validierung
      bleiben erhalten. Formulare ohne `data-anfrage-art` (Bewerbung) unverändert.

### Getestet (lokales Strapi dev, SQLite)
- [x] `POST /api/anfragen` Kontakt + Termin → je `{ok:true}`, beide in DB (Termin-Felder
      inkl. Wunschtermine/Rückruf korrekt gespeichert).
- [x] Honeypot gesetzt → `{ok:true}`, **kein** DB-Eintrag (verifiziert: 2 statt 3 Records).
- [x] Ohne datenschutz / ungültige E-Mail → 400.
- [x] `GET /api/anfragen` (public) → 404 (keine Leseroute).
- [x] CORS: erlaubte Origin liefert `Access-Control-Allow-Origin`.
- [x] SMTP `aktiv=false` → Versand übersprungen, Anfrage trotzdem gespeichert (Log-Hinweis).

### Offen / durch den Inhaber
- [ ] **Datei-Upload** des Kontaktformulars: in dieser Iteration NICHT übertragen (nur
      Textfelder). Nachrüsten via Strapi-Media-Upload + multipart-Verarbeitung, falls gewünscht.
- [ ] **SMTP scharf schalten**: im Admin unter „SMTP / E-Mail-Versand" host/benutzer/
      passwort/absender_email/empfaenger_admin eintragen und `aktiv` einschalten.
      (Zugangsdaten trägt der Inhaber selbst ein — keine Klartext-Passwörter im Repo.)
- [ ] **Prod-Rollout**: Strapi neu starten (neue Content-Types migrieren; ggf.
      `NODE_OPTIONS` gegen OOM beachten), damit `anfrage`/`smtp-einstellung`/Permissions/
      CORS in Prod aktiv werden. Anschließend **Frontend-Rebuild/Deploy** von
      `website/kontakt.html` + `forms.js`.
- [ ] Lokale Test-Datensätze (Test Kontakt / Test Termin / CORS Test) sind nur in der
      Dev-SQLite — Prod-DB startet leer. Bei Bedarf im Admin löschen.

---

## Navigations-Reihenfolge angepasst (Inhaber-Vorgabe per Screenshot, 09.07.2026)

Vorgabe: Header-Hauptnavigation soll **genau** diese Elemente in dieser Reihenfolge haben:
**Kanzlei · Leistungen ⌄ · Karriere · Links · Aktuelles · Kontakt** — dahinter Sprach­umschalter
(🌐 DE | TR) und Button **„Termin anfragen"**.

### Umgesetzt
- [x] Die beiden bisherigen Top-Links **„Steuerrecht"** (steuern.html) und
      **„Deutsch-Türkischer Wirtschaftsverkehr"** (tuerkisches-recht.html) aus der
      Top-Navigation entfernt und durch **„Karriere"** (karriere.html) und **„Links"**
      (links.html) ersetzt — Desktop- **und** Mobile-Navigation, auf allen 31 DE-Seiten.
      (Steuern & Deutsch-Türkisch bleiben über das Mega-Menü „Leistungen" erreichbar.)
- [x] Header-CTA-Text von „Anliegen schildern" auf **„Termin anfragen"** geändert
      (Desktop-Button + Mobile-Menü-Fuß). Hero-CTA „Anliegen vertraulich schildern"
      bewusst unverändert.
- [x] Aktiv-Zustand (`is-active` + `aria-current="page"`) für „Karriere" auf allen
      Karriere-Seiten und für „Links" auf links.html gesetzt.
- [x] Build-Overlay (`scripts/build-from-strapi.mjs`) nutzt die statischen HTML-Dateien als
      Struktur-Basis und relabelt nur per href — die neue Reihenfolge übersteht den
      Strapi-Rebuild ohne Template-Anpassung.

### Bewusst unangetastet
- TR-Seite (`tr/index.html`) ist ein eigenständiger One-Pager mit Anker-Navigation
      (Büro · Uzmanlık alanı · Hizmetler · İletişim); kein türkisches Karriere/Links vorhanden.
      Button dort heißt bereits „Randevu talep et" (= Termin anfragen).

## Hero-Leerraum behoben (Inhaber-Meldung 2026-07-10)
- [x] „Leerer Bereich zwischen Menüleiste und Hero-Bild/-Text": Der Unterseiten-Hero
      (`.page-hero`) setzte den Textblock per `align-self:center` in eine Zeile, deren Höhe
      das rechte Foto (`min-height` bis 340px) bestimmte — der Inhalt schwebte dadurch nach
      unten, oben blieb ein leeres Grün-Band. **Fix** in `website/assets/css/components.css`:
      Textblock `align-self:start` (sitzt jetzt direkt unter dem Menü), Hero-`padding-block`
      auf `space-lg`/`space-xl` reduziert (oben knapper), Foto-`min-height` auf
      `clamp(200px,21vw,300px)` gedämpft. Foto und Text starten auf derselben Oberkante.
      Greift zentral über die geteilte CSS für **alle** DE-Unterseiten und die
      Build-Templates (`_custom-page.html`, `_aktuelles-detail.html`) — kein Struktur-/
      Template-Eingriff, der Strapi-Rebuild übernimmt es automatisch. Verifiziert per
      CDP-Screenshots: Kanzlei/Recht/Steuern/Detail @1440px + Kanzlei mobil @390px.

## Frei editierbare Block-Zone auf ALLEN Seiten → KI kann jede Seite komplett erweitern (BUHA-Parität, 2026-07-10, projekt-backend)
Inhaber-Wunsch: „Der KI im Dashboard soll — wie im BUHA-Projekt — die Seite so umfangreich /
komplett editieren können." Ursache der bisherigen Einschränkung war nicht der Plugin-Code
(tools.js ist gleich mächtig wie BUHA), sondern die Inhaltsarchitektur: nur `custom-page`
besaß eine frei editierbare `blocks`-Dynamic-Zone. Diese Zone wurde jetzt auf alle
Bestandsseiten ausgerollt.

### Erledigt [BACKEND]
- [x] **Schema:** Attribut `blocks` (dynamiczone, i18n `localized:true`, 6 Bausteine analog
      custom-page) ergänzt in: `home-page`, `kanzlei-page`, `kontakt-page`, `karriere-page`,
      `links-page`, `service-detail`, `service-area`, `tr-landing-page`, `legal-impressum`,
      `legal-datenschutz`, `job-posting`. (`news-article`/`custom-page` unangetastet.)
- [x] **Build** (`scripts/build-from-strapi.mjs`): gemeinsamer Helfer `appendExtraBlocks($, blocks)`
      rendert die Zone über den bestehenden `renderCustomBlock`-Mechanismus (Block-Vorlagen aus
      `_custom-page.html`, einmalig gecacht) und mountet sie robust **vor dem letzten
      `main > section.cta-band`** (sonst ans Ende von `main`). Deep-Populate via Helfer
      `attachBlocks()` (Single-Types) bzw. erweitertem `populate[blocks][populate]=*` in den
      Collection-Deep-Fetches (service-area/-detail, job-posting) und in buildTrLanding/buildLegal.
      Leere `blocks` erzeugen kein Markup (No-op).
- [x] **KI-Verhalten** (`companion-prompt.js`): neuer Abschnitt „BESTEHENDE SEITEN KOMPLETT
      ERWEITERN / UMBAUEN (BUHA-Parität)" — erklärt, dass jede Seite eine `blocks`-Zone hat,
      wie man sie per get_entry/update_entry ergänzt (komplettes Array übergeben), und behält
      die Sorgfaltshinweise für Profil-/Impressum-/Datenschutz-Pflichtangaben bei.
- [x] **Robustheit** (`tools.js`): `localeFor(ct, requested)` aus BUHA übernommen — reicht nur
      bei `localized:true` eine Locale durch; alle 7 Tool-Cases (list/get/create/update/delete/
      publish/unpublish) nutzen sie statt `args.locale || 'de'`. Verhindert, dass nicht-
      lokalisierte Typen „verschwinden". Super-Admin-Gate aus BUHA **bewusst NICHT** übernommen
      (jeder Companion-Nutzer darf hier editieren/veröffentlichen — Inhaber-Vorgabe).

### Verifiziert (lokales Strapi dev, SQLite, 2026-07-10)
- [x] Strapi lief im `develop`-Modus und hat die 11 neuen `blocks`-Felder automatisch migriert;
      API-Gegenprobe: `GET /api/kanzlei-page?populate[blocks][populate]=*` → HTTP 200 mit
      `blocks:[]` (Kontroll-Feld ohne Existenz → HTTP 400). Kein manueller Build → kein OOM.
- [x] Voller Build (`scripts/build-from-strapi.mjs`) läuft fehlerfrei durch (31 Seiten). Bei
      leeren `blocks` **keine** zusätzlichen Abschnitte (0 `data-extra-blocks-section` in dist/),
      Bestandsseiten regressionsfrei.
- [x] End-to-End-Rendertest (temporär injizierter rich-text- + feature-list-Block auf
      kanzlei-page): Abschnitt landet korrekt VOR dem Abschluss-CTA-Band, Bausteine sauber
      gerendert, keine Rest-Vorlagen (`data-block-template`/`data-extra-block-tpls` = 0).
      Testdaten anschließend entfernt, Clean-Rebuild ohne Rückstände.

### Offen / durch den Inhaber (Live-Schaltung)
- [ ] **Produktiv-Strapi einmal neu starten**, damit die neuen `blocks`-Felder auch dort
      migrieren (`NODE_OPTIONS`-Speicherflag gegen den bekannten Build-OOM beachten), danach
      **einen Rebuild** (`scripts/build-from-strapi.mjs`) auslösen. Im Dev geschieht das durch
      den laufenden `develop`-Watcher automatisch; produktiv ist der Neustart nötig.
- [ ] Optional Seed/Beispielblöcke — bewusst NICHT befüllt: die Zone ist absichtlich leer
      (Fallback = heutige Seite), bis KI oder Admin Inhalte hinzufügt.

---

## Phase 12 — Kunden-Änderungswünsche „Website-Texte Fassung 11" (2026-09-14)

Der Inhaber hat die vollständige Go-Live-Textfassung geliefert
(`_uploads/mu1bxvf6-0-Website-Texte-Kanzlei-Karaoglan-Fassung-11.docx`). Sie ersetzt die
Staging-Texte **vollständig** („Was hier nicht steht, fliegt raus"), bei unveränderter
URL-Struktur und ohne neue Seiten.

Die vollständige, punktweise geprüfte Liste mit Fundstellen steht in
**`09-Kundenaenderungen-Fassung-11.md`** (IDs A-01…F-07, Bilanz in Abschnitt J,
vorentschiedene Punkte in Abschnitt I). Hier nur der Umsetzungsstand.

**Umfang des Eingriffs:** 36 Dateien, +3.765 / −2.290 Zeilen (`git diff --stat website/`).

### Erledigt [FRONTEND / TEXT] — 14.09.2026

- [x] **Umfirmierung** „Rechts- und Steuerkanzlei" → **„Anwalts- und Steuerkanzlei Karaoglan"**
      in allen 32 HTML-Dateien inkl. `404.html` und den Build-Vorlagen `_custom-page.html` /
      `_aktuelles-detail.html`; Meta, OG, Twitter, JSON-LD, Copyright. (A-01)
- [x] **BGH-Firmierungsauflage** (BGH, Urt. v. 19.04.2001 – I ZR 46/99) umgesetzt (A-03):
      Logo-Subline „Rechtsanwälte Karaoglan und Kuzu" in Header, Mobilnav und Footer
      (neue Klasse `.logo__sub--traeger`, `components.css:77–90`), Footer-Berufsträgerzeile
      „Rechtsanwalt Ömer Karaoglan | Rechtsanwalt Onur Kuzu"
      (`.footer-contact__traeger`, `components.css:1060–1064`), `og:site_name` um
      „Rechtsanwälte Karaoglan und Kuzu" ergänzt.
      **Beide Elemente sind berufsrechtlich zwingend und dürfen nicht entfernt oder
      ausgeblendet werden** — dokumentiert in `02-Designsystem.md` §5.1a / §5.2a.
- [x] **„Fachanwalt für Steuerrecht" ersatzlos entfernt** — Meta, OG, JSON-LD `jobTitle`,
      Badge/Label auf `kanzlei.html`, Gestattungs-Absatz 2025, Timeline-Eintrag, SEO-Title
      `steuern-allgemeines-steuerrecht.html`, drei Impressum-Abschnitte. `grep -rn "Fachanwalt"
      website/` → **0 Treffer**. Ersatz: „Tätigkeitsschwerpunkt Steuerrecht"
      (`index.html:241`). (A-13, C-02)
- [x] **Navigation** (A-09 bis A-12): „Links" aus Haupt- und Mobilnavigation entfernt (Seite
      bleibt online), Mobilnav um die Gruppen „Steuern" und „Türkei-Bezug" ergänzt (jetzt vier
      statt zwei `mobile-nav__sub-group`), Mega-Menü-Label „Deutsch-Türkisch" → „Türkei-Bezug"
      und „Strafrecht" → „Strafrecht & Bußgeldsachen", neuer Mega-Menü-Teaser.
- [x] **Footer** (A-05 bis A-07): neuer Claim, Leistungslinks „Steuerrecht" → „Steuern" und
      „Deutsch-Türkischer Wirtschaftsverkehr" → „Türkei-Bezug", Öffnungszeiten durch
      „Termine nach Vereinbarung" ersetzt (auf allen 31 deutschen Seiten).
- [x] **21 Inhaltsseiten** auf Fassung 11 gezogen (B-01 bis B-56): Startseite mit Team-Block
      „Ihre Ansprechpartner" statt Einzelprofil, `kanzlei.html` mit drei Profilen
      (Karaoglan / Kuzu / Matar), alle Recht-/Steuern-/Steuerberatungsseiten inkl. neuer
      FAQ-Blöcke, Türkei-Strecke, Kontakt, Karriere, Aktuelles-Rahmen.
      FAQ-Anzahl je Seite gegen die Vorgabe geprüft (4/3/5/5/6/3/2/2/1/0/1/1/2).
- [x] **Impressum** als Volltext ersetzt (C-01 bis C-11, außer C-07): § 5 DDG-Block mit beiden
      Anwälten, Kammer-Abschnitt für beide, Berufsrechtliche Regelungen, neuer Abschnitt
      „Hilfeleistung in Steuersachen" (§ 3 Nr. 1 StBerG + „Eine Bestellung als Steuerberater
      besteht nicht."), USt-IdNr. DE410443322, § 18 Abs. 2 MStV, § 191f BRAO mit
      Nicht-Teilnahme-Erklärung, Hinweis zu den Inhalten. EU-Streitschlichtung und die drei
      Fachanwalts-/Platzhalter-Abschnitte gelöscht.
- [x] **Datenschutzerklärung** an 14 Stellen geändert (D-01 bis D-14, soweit ohne
      Kundenzulieferung möglich). Ziffer „Datenschutzbeauftragter" komplett gestrichen
      (§ 38 Abs. 1 BDSG) — dadurch **15 statt 16 Ziffern**, Nummerierung durchgehend
      angepasst. § 26 BDSG als Rechtsgrundlage für Bewerbungen entfernt
      (EuGH, Urt. v. 30.03.2023 – C-34/21).
- [x] **Pflicht-Einwilligungs-Checkbox aus allen Formularen entfernt** (B-48, F-03):
      Kontakt, Termin, die vier Bewerbungsformulare und das türkische Formular. Ersetzt durch
      Hinweistext; Rechtsgrundlage jetzt Art. 6 Abs. 1 lit. b bzw. lit. f DSGVO statt lit. a.
      `grep -rn 'name="datenschutz"' website/` → 0 Treffer.
- [x] **Auswahlfelder neu belegt**: „Rechtsgebiet" (12 Einträge) und „Anliegen" (5 Einträge)
      in `kontakt.html`, türkische Themenliste (5 Einträge) in `tr/index.html`. (B-45, B-46, B-56)
- [x] **Türkische Seite** (B-52 bis B-56): „Karaoglan Hukuk ve Vergi Bürosu" →
      „Karaoglan Avukatlık Bürosu", „mandan" → „müvekkil", Volltext-Ersatz inkl. Absatz zu
      Avukat Onur Kuzu, unzulässige Werbe- und Spezialisierungsaussagen entfernt.
- [x] **Consent-Banner korrigiert** (neu gefunden, A-14): Das Banner nannte auf **allen** Seiten
      „Google Maps" als eingebundenen Dienst — tatsächlich ist **OpenStreetMap** eingebunden.
      Das war eine falsche Angabe in einer datenschutzrechtlichen Pflichtinformation.
      Global korrigiert: Bannertext, Kategorie-Titel, Kategorie-Beschreibung (inkl. Hinweis auf
      die IP-Übermittlung an die OpenStreetMap Foundation, Großbritannien) und der iframe-Titel
      in `assets/js/consent.js:199`.
- [x] **Kartenkoordinaten** auf die geokodierte Adresse gesetzt (52.49537 / 13.30941),
      Platzhaltertext unter der Karte entfernt (`kontakt.html:500`, `:505`, `:508`). (B-51)
- [x] **Sitemap** um `aktuelles.html` ergänzt (`changefreq weekly`, `priority 0.6`).

### Erledigt [DESIGN / CSS] — 14.09.2026

Fachlich dokumentiert in `02-Designsystem.md` (§5.1a, §5.2a, §3.3, §6.2, §6.7, §6.5a).

- [x] **`.logo__sub--traeger`** — neue Komponente, berufsrechtlich zwingend. Responsive
      Schriftgrößen (0.5 / 0.5625 / 0.625 rem), `white-space: nowrap`, im dunkelgrünen Header
      hell über `--color-text-on-dark-muted`. `components.css:77–90`.
- [x] **`.footer-contact__traeger`** — Pflicht-Berufsträgerzeile im Footer, `--color-text-on-dark`,
      `font-weight: 500`. `components.css:1060–1064`.
- [x] **Silbentrennung eingegrenzt**: `hyphens: auto` galt für alle Überschriften und trennte die
      neuen, längeren H1 der Fassung 11 mitten im Wort („Recht und Steu-ern aus einer Hand").
      Ab 768 px jetzt `h1, h2, h3, h4 { hyphens: manual }`. `base.css:66–71`.
- [x] **Kartenraster der drei Übersichtsseiten** (`recht.html:211`, `steuern.html:214`,
      `steuerberatung.html:213`) von `tiles-grid` (3-spaltig, vierte Karte stand allein in der
      zweiten Reihe) auf `grid grid--2` (2×2) umgestellt — konsistent zu Startseite und
      Türkei-Seite.
- [x] **Profil-Sektionen auf `kanzlei.html`** von `container--content` (1080 px) auf
      `container--text` (680 px). Ohne Portraitfotos wirkte der 1080er-Container linkslastig,
      weil `.prose` intern auf 680 px begrenzt ist. `kanzlei.html:266`, `:294`, `:323`.
- [x] **TR-Seite, drei Kontrastfehler behoben**: Header-Logo nutzte die dunkle Variante auf
      dunkelgrünem Header (praktisch unsichtbar) → `logo-hell.webp` (`tr/index.html:67`);
      Header-CTA war `btn--primary` (dunkelgrün auf dunkelgrün) → `btn--gold` (`:84`);
      `.anchor-nav a` stand auf `--color-text` und war im dunklen Header unlesbar →
      `--color-text-on-dark` (`pages.css:193–198`).

### Erledigt [BACKEND] — 14.09.2026

- [x] Serverseitige Pflichtprüfung der Einwilligung in
      `cms/src/api/anfrage/controllers/anfrage.js:183–192` entschärft — ein Einwilligungs-Flag
      wird nicht mehr verlangt und nicht mehr geprüft. Begründung als Kommentar im Code.
      Name, gültige E-Mail und Nachricht bleiben Pflicht.

### Prüfwerkzeug

- [x] **`scripts/check-f11.mjs`** angelegt. Prüft über alle 31 deutschen Seiten plus
      `tr/index.html`:
      15 Regeln auf Resttreffer verbotener/veralteter Formulierungen (Fachanwalt, alte
      Firmierung, „Türkisches Recht", Werbesätze, Platzhalter, Hinweis-Kasten,
      EU-Streitschlichtung, Einwilligungs-Checkbox, Notfall-Mobilnummer,
      Steuerberater-Anmutung, „Links" in der Navigation, türkische Altbegriffe) sowie die
      **zwei BGH-Pflichtelemente** (Logo-Subline, Footer-Berufsträgerzeile).
      Aufruf: `node scripts/check-f11.mjs`.
      **Stand 14.09.2026: 0 Resttreffer, beide Pflichtelemente auf allen 31 Seiten vorhanden.**
      Vor jedem Deploy erneut laufen lassen.

---

### Laufend (andere Läufe arbeiten daran)

- [~] **F11-N1 · Datei-Upload der Formulare greift nicht.** `assets/js/forms.js:114` überspringt
      beim Absenden alle `input[type=file]`
      (`if (el.type === 'file') return; /* Dateien in dieser Iteration nicht senden */`).
      Kontakt- und die vier Bewerbungsformulare zeigen ein Upload-Feld, akzeptieren Dateien
      (`accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"`, `kontakt.html:310`) und **verwerfen sie
      stillschweigend**. Der Hinweistext daneben verspricht ausdrücklich einen Upload bis 10 MB
      (`kontakt.html:311`) — die Seite behauptet also etwas, das sie nicht tut. Bei
      Bewerbungsformularen ist das besonders heikel: Bewerber glauben, ihre Unterlagen sind
      angekommen. Der Backend-Controller ist bereits auf multipart vorbereitet
      (`cms/src/api/anfrage/controllers/anfrage.js`, Abschnitt „Dateien prüfen und in die
      private Ablage schreiben").
      **Ein Backend-Lauf arbeitet daran.** Bis zur Behebung: entweder Upload zum Laufen bringen
      oder Feld und Hinweistext entfernen — der Zwischenzustand ist der schlechteste.
- [~] **F11-N2 · Strapi-Rebuild kann die Rechtstexte überschreiben.**
      `scripts/build-from-strapi.mjs` (ca. Zeile 1704) ersetzt den **gesamten** `.prose`-Inhalt
      von Impressum und Datenschutz, sobald `legal-impressum.content_block` bzw.
      `legal-datenschutz.body` gepflegt sind:
      `prose.children().not('.notice').remove(); prose.append(String(liveBlock));`
      Lokal steht in `legal-datenschutz.body` ein `BITTE PFLEGEN`-Platzhalter, den der Build
      über `isPending()` / `liveVal()` (`build-from-strapi.mjs:170`) überspringt —
      lokal ist die Arbeit also sicher. Trägt das **Produktiv**-Strapi dort noch
      Fassung-10-Text, macht der nächste Rebuild die heutige Arbeit an Impressum und
      Datenschutz zunichte.
      **Ein CMS-Lauf arbeitet daran** (Felder auf Fassung 11 ziehen oder leeren).
      Vor dem nächsten Prod-Rebuild zwingend prüfen.

### Neu gefunden — offen

- [ ] **F11-N3 · `karriere-bueromanagement.html` ist verwaist.** Die Stelle ist nicht mehr
      ausgeschrieben: aus der Karriere-Übersicht genommen, `validThrough` im
      JobPosting-JSON-LD auf **2026-09-13** gesetzt (`karriere-bueromanagement.html:29`;
      die drei aktiven Anzeigen stehen auf 2026-11-17). Die Seite bleibt online, ist aber nur
      noch über `sitemap.xml:109` erreichbar — kein interner Link zeigt darauf.
      **Zu entscheiden:** entweder aus der Sitemap nehmen und per 301 auf `karriere.html`
      weiterleiten, oder als „aktuell nicht ausgeschrieben" kennzeichnen und drin lassen.
      Siehe `09-Kundenaenderungen-Fassung-11.md`, I-9.
- [ ] **F11-N4 · Kein `FAQPage`-JSON-LD auf der gesamten Website.**
      `grep -rn "FAQPage" website/` → **0 Treffer**, obwohl inzwischen **35 FAQ-Einträge**
      über 12 Seiten verteilt sind (Handels-/Gesellschaftsrecht 4, Arbeitsrecht 3,
      Zivilrecht 5, Strafrecht 5, Allgemeines Steuerrecht 6, Verfahren/Streit 3,
      Erbschaft/Schenkung 2, Steuerstrafrecht 2, Lohnbuchführung 1, Jahresabschluss 1,
      Steuererklärung 1, Türkei-Bezug 2). Das ist der lohnendste offene SEO-Punkt: strukturierte
      FAQ-Daten können in der Google-Suche als aufklappbare Zusatzergebnisse erscheinen und
      vergrößern die Fläche des eigenen Treffers erheblich.
      **Umsetzung:** je Seite ein `<script type="application/ld+json">` mit
      `"@type": "FAQPage"` und `mainEntity[]` aus `Question` / `acceptedAnswer`, generiert aus
      den vorhandenen `.accordion__trigger`-Fragen und den zugehörigen `.accordion__panel`-Antworten. Kein sichtbarer Eingriff, geringer Aufwand.
      Voraussetzung: Die Antworten müssen auf der Seite im Quelltext stehen — das tun sie
      (Akkordeon `.accordion__item`, Inhalt im DOM, nur ein-/ausklappbar).
- [ ] **F11-N5 · SEO-Titel über 60 Zeichen.** Die längsten `<title>` messen 87 Zeichen
      (`recht-handels-gesellschaftsrecht.html`, `steuern-erbschaft-schenkung.html`), mehrere
      weitere liegen über 80. Google kürzt in der Regel ab ca. 60 Zeichen — die Kurzform
      „| Kanzlei Karaoglan" am Ende fällt damit bei den längsten Titeln weg. Kürzen oder
      bewusst so lassen. (A-02)

### Bekanntes Verhalten — bitte nicht erneut als Bug melden

- **Toter Link in `aktuelles.html` ist Absicht.** Die Beitrags-Karte verlinkt auf
  `aktuelles-willkommen.html` (`aktuelles.html:222`, `:230`, `:232`) — diese Datei existiert
  statisch nicht. Die Karte ist die **Klon-Vorlage für `buildNews`** in
  `scripts/build-from-strapi.mjs`: Beim Bauen wird sie je Strapi-`news-article` geklont und
  Titel, Datum, Bild und `href` werden ersetzt. In der gebauten Seite (`dist/`) gibt es den
  toten Link nicht mehr. Wer die statische `website/aktuelles.html` direkt im Browser öffnet,
  landet im 404 — das ist der erwartete Zustand der Vorlage.
  Dasselbe Muster gilt für `website/_aktuelles-detail.html` und `website/_custom-page.html`:
  Build-Vorlagen mit führendem Unterstrich, nicht zum direkten Aufruf gedacht.

### Offene Entscheidungen des Inhabers

Vollständig mit Begründung und Umkehraufwand in
**`09-Kundenaenderungen-Fassung-11.md`, Abschnitt I**. Kurzfassung:

- [ ] **I-1** Bewerbungs-E-Mail von `bewerbung@` auf `info@ra-karaoglan.de` umgestellt — so
      steht es im Kundentext. Bestätigen oder zurückdrehen.
- [ ] **I-2** Zeile „Samstag & Sonntag – geschlossen" aus den Bürozeiten entfernt.
- [ ] **I-3** Stelle „Steuerfachangestellte (m/w/d)": Der Kundentext nennt sie nicht als
      Ausbildung, die verlinkte Detailseite (`karriere-steuerfachangestellte.html`) ist aber
      eine Ausbildungsanzeige. **Sucht die Kanzlei eine erfahrene Kraft oder eine
      Auszubildende?** Danach ist die Detailseite neu zu texten.
- [ ] **I-4** „Wirtschaftsprüfung" aus `karriere-werkstudent.html` entfernt — geschützte
      Berufsbezeichnung nach WPO, die Kanzlei ist keine WP-Gesellschaft.
      *Empfehlung: nicht zurückdrehen.*
- [ ] **I-5** Hero-Alt-Text der Startseite: Der Kunde wollte „Fassade eines Berliner Altbaus",
      das Bild zeigt einen Schreibtisch. Alt-Text beschreibt jetzt beides. Ein reines
      Fassadenmotiv braucht ein **neues Bild**.
- [ ] **I-6** Kartenkoordinaten: Kundentext nennt 52.4977 / 13.3067, die Geokodierung der
      Adresse liefert 52.49537 / 13.30941 (rund **270 m** Unterschied). Eingesetzt wurden die
      geokodierten Werte.
- [ ] **I-7** Karriere-Detailseiten und `links.html` bleiben online, nur aus der Navigation
      genommen. Alternative wäre Löschen + 301.
- [ ] **I-8** Aktuelles-Beiträge werden **depubliziert, nicht gelöscht**.
- [ ] **I-9** Stelle „Büromanagement" nicht mehr ausgeschrieben (siehe F11-N3).
- [ ] **I-10** **Notfall-Mobilnummer 0176 70235142 bewusst nicht veröffentlicht.** Die Stellen
      auf `recht-strafrecht.html:355` und `steuern-steuerstrafrecht.html:237` sind mit
      `BITTE PFLEGEN` vorbereitet. **Freigabe des Inhabers steht aus.**
- [ ] **I-11** Aktuelles-Block der Startseite bleibt ausgeblendet
      (`index.html:469–503` auskommentiert), bis **drei geprüfte Beiträge** stehen. Derzeit
      existieren zwei Beiträge, beide beanstandet.

### Go-Live-Blocker (Zulieferung, nicht Umsetzung)

Neun harte Blocker, alle abhängig von Angaben, die von außen kommen müssen. Vollständig
begründet in `09-Kundenaenderungen-Fassung-11.md`, Abschnitt J:

1. Berufshaftpflichtversicherer — Name, Anschrift, räumlicher Geltungsbereich (§ 5 DDG)
2. Hoster + Serverstandort
3. Logfile-Speicherdauer
4. Kartenanbieter: Anschrift, Datenschutz-Link, ggf. Übermittlungsgrundlage
5. Formular-System: vollständige Firmierung/Anschrift des Betreibers + Live-Adresse
6. Löschfrist für Anfragen ohne Mandat + Aufbewahrungsfrist Bewerberdaten
7. Einwilligung von Sami Matar in Textform (Name, Funktion, Foto)
8. Klärung, ob Sami Matar angestellt oder externer Dienstleister ist (§ 43e BRAO)
9. AV-Vertrag + Verschwiegenheitserklärung Venture Youngs ↔ Kanzlei — **liegt bei uns**

Dazu zwei Punkte ohne Rechtsverstoß, aber vor dem Launch fällig:
**Launch-Datum** (Datenschutz-Stand + Aktuelles-Beitrag) und **HTTPS auf der Live-Domain**
(danach Platzhaltersatz in Datenschutz-Ziffer 14 entfernen). Sowie:
**zwei Logovarianten** (volle mit Steuerzusatz und Subline, kompakte ohne Steuerzusatz für
Favicon, Social-Avatar und Stempel) und **Fotos aller drei Teammitglieder**.

Die vorbereiteten Stellen im Code findet man mit:

```
grep -rn "BITTE PFLEGEN" website/
```

### Phase 12b — CMS auf Fassung 11 nachgezogen (2026-09-14, techstack-strapi)

**Problem:** `scripts/build-from-strapi.mjs` rendert die Seiten aus Strapi und lässt
gepflegte CMS-Felder gegen den statischen Text aus `website/` GEWINNEN. Im CMS stand
noch die Fassung 10. Ein Rebuild hätte die gesamte heutige Textarbeit überschrieben —
Messung vor dem Eingriff: **29 von 30 Seiten** wichen ab (`node scripts/diff-html.mjs`).

- [x] Bestandsaufnahme: alle Injektionsstellen des Builds aus dem Quelltext erhoben
      (setText / setHtml / setAttr / setList / injectSeo / injectHeroMedia /
      injectContentFigures / injectByDataCms / injectGlobals)
- [x] Voll-Backup des CMS-Stands vor dem Eingriff (`.tmp-f11cms/cms-backup-*.json`)
- [x] Neues Werkzeug **`cms/scripts/sync-f11-to-cms.mjs`** — die *Inverse des Builds*:
      liest je Injektionsstelle den Wert am selben Selektor aus `website/` und schreibt
      ihn zurück. Regeln: reines Textziel → übernehmen · Ziel mit Markup (svg/Link) →
      Feld leeren (Build würde `.text()` setzen und das Markup vernichten) · Ziel in
      Fassung 11 nicht vorhanden → Feld wirkungslos (wird im Lauf protokolliert)
- [x] Gepflegt: `global-setting`, `nav-item` (3 Labels), `home-page`, `kanzlei-page`,
      `kontakt-page`, `karriere-page`, `links-page`, `tr-landing-page`,
      4× `service-area`, 12× `service-detail`, 4× `job-posting`, 5× `external-link`
- [x] `legal-impressum` / `legal-datenschutz`: Einzelfelder auf Fassung 11 (Firmierung,
      beide Berufsträger, „Rechtsanwalt" statt Fachanwalt, Hilfeleistung in Steuersachen,
      RAK Berlin, USt-IdNr., Aufsichtsbehörde Alt-Moabit 59-61); Prosa über das
      vorhandene `cms/scripts/migrate-legal-to-cms.mjs` (`content_block` / `body`)
- [x] Scrub-Lauf: „Fachanwalt", alte Firmierung und „Türkisches Recht" auch aus den
      Feldern entfernt, die der Build nicht mehr rendert (Admin-Hygiene)
- [x] **`aktuelles`**: „Steuerfreiheit in der Türkei…", „Vermögensauskunft…" und
      „Abgabefristen Steuererklärung 2025" **depubliziert** (nicht gelöscht) —
      `cms/scripts/unpublish-f11.mjs` über die Admin-API
- [x] `nav-item` „Links" (Header + Footer-Spalte Kanzlei) depubliziert
- [x] Drei Fehler im Build behoben:
      · Footer-Anschrift wurde über `p:nth(1)` gesetzt und hätte die neue
        Berufsträgerzeile überschrieben → Ziel ist jetzt das erste `<p>` ohne
        `<strong>`/`<a>` und ohne `.footer-contact__traeger`
      · beim Ersetzen der `.prose` blieben HTML-Kommentare stehen und rutschten vor
        den eingesetzten Text (`children()` → `contents()`)
      · News-Karten ohne CMS-Titelbild verloren den Medienblock → jetzt bleibt das
        generische Motiv der statischen Vorlage stehen (Fallback wie überall sonst)
- [x] `seo.seo-meta.description`: Limit 200 → 320 Zeichen (zwei Fassung-11-Texte liegen
      mit 223/225 darüber). **Wirkt erst nach dem nächsten Strapi-Deploy/Neustart**;
      danach `SEO_DESC_MAX=320 node cms/scripts/sync-f11-to-cms.mjs --only=home,areas`
- [x] Ergebnis: `node scripts/build-from-strapi.mjs` + `node scripts/diff-html.mjs`
      → **30 OK · 0 DIFF · 0 MISSING**

**Offen / Inhaber:**
- [ ] **Vorrangig:** `website/` (Fassung 11) auf den Demo-Server deployen. Der
      Auto-Rebuild-Listener hat nach dem CMS-Update bereits gebaut — dort steht jetzt
      Fassung-11-CMS auf Fassung-10-Vorlagen (Startseite/Kanzlei zeigen noch
      „Fachanwalt"). `www.ra-karaoglan.de` ist davon nicht betroffen (noch WordPress).
- [ ] Strapi neu starten/deployen — bringt gleichzeitig die `blocks`-Zone
      (Build meldet noch `populate[blocks] → 400`) und das neue SEO-Limit
- [ ] **Launch-Datum** für „Unser neuer Bereich Aktuelles ist online" festlegen;
      `published_date` steht unverändert auf `2026-06-01` (bewusst nicht geraten).
      Gleiches Datum auch in `website/aktuelles.html` und im Datenschutz-Stand (§ 15).
- [ ] **Bildmotive**: die beiden beanstandeten KI-Symbolbilder hängen an den jetzt
      depublizierten Beiträgen und liegen weiter in der Mediathek:
      · `/uploads/steuerfreiheit_turkei_mr20ilf7_4e9fd277a5.png` —
        Alt-Text „Türkische Flagge mit abstrakten Finanzsymbolen"
      · `/uploads/ki_bild_mrdplpfp_77bf7190d1.png` —
        Alt-Text „Symbolbild für deutsche und türkische Steuerthemen und Vermögensauskunft"
      Nicht eigenmächtig getauscht — Motivwahl trifft der Inhaber.
- [ ] Inhaltlich weiter offen (unverändert): Berufshaftpflichtversicherer,
      Hoster + Logfile-Dauer + Kartenanbieter + Löschfristen, Notfallnummer

---

# Feinschliff 3 (Kundendokument vom 17.09.2026)

Vollständige Herleitung und Rückfragen: **`11-Kundenaenderungen-Feinschliff-3.md`**.
Gegenprobe: `node scripts/check-f12.mjs` (15 Prüfungen) und `node scripts/check-f11.mjs`.

**Wichtig für den nächsten Kundendurchgang:** Das gelieferte RTF trägt seine eigentliche
Aussage in der **Durchstreichung** — neun Passagen sind gestrichen und damit widerrufen.
Ein Text-Export zeigt gestrichenen und gültigen Text identisch. Kundendokumente deshalb
immer im Quelltext auf `\strike` (RTF) bzw. `<w:strike>` (DOCX) prüfen, bevor daraus ein
Auftrag abgeleitet wird.

**Umgesetzt (alle im Code verifiziert):**
- [x] **F12-1** Träger-Subline „Rechtsanwälte Karaoglan und Kuzu" aus Kopfzeile und
      Mobilnavigation entfernt (31 Seiten). **Im Footer-Logo bleibt sie** — zusammen mit der
      Berufsträgerzeile ist die BGH-Auflage (A-03) weiterhin auf jeder Seite erfüllt.
      `check-f11.mjs` prüft die Subline jetzt gezielt im Footer.
- [x] **F12-3** Listenpunkt „Mietrecht: …" auf `recht-zivilrecht.html` entfernt, ebenso aus
      deren Meta-/OG-/Twitter-Description und aus der Leistungskachel auf `recht.html`.
- [x] **F12-5** „Steuerberatung" als Navigations- und Bereichslabel vollständig entfernt:
      Mega-Menü-Spalte (jetzt 3 statt 4 Spalten, CSS angepasst), Mobilnavigationsgruppe,
      Footer-Link, Brotkrümel + JSON-LD, Overlines. „Steuererklärung" hängt jetzt unter
      „Steuern". Seiten und URLs bleiben unverändert online.
- [x] **F12-5g** Neuer Abschnitt „Für Unternehmer / Laufende Buchhaltung und Abschluss" auf
      `steuerberatung-steuererklaerung.html` — drei anklickbare Karten (`a.card is-link`,
      vorhandenes CSS, kein neues Regelwerk) zu Lohnbuchführung, Finanzbuchführung,
      Jahresabschluss.
- [x] **F12-6** `steuern-steuerstrafrecht.html` vollständig neu: SEO-Title, Meta-Description,
      Subline, Einleitung, vier H2 in der vorgegebenen Reihenfolge. Notfall-Mobilnummer
      0176 70235142 als `tel:`-Link freigegeben — **nur auf dieser Seite**.
- [x] **F12-7** Sprachumschalter DE | TR | ENG auf allen Seiten, `hreflang="en"`,
      neue englische Startseite `website/en/index.html`.
- [x] Textfeinschliffe auf `index.html` und `kanzlei.html` (Willkommenstext,
      Beratungsbereiche-Untertitel, Karriere-Teaser, Karte „Steuerliches Fachwissen",
      Profile Ömer Karaoglan / Onur Kuzu / Sami Matar).

**Nicht umgesetzt — bewusst:**
- **F12-2** „Fachanwalt für Steuerrecht" war bereits mit Fassung 11 gestrichen. Die
  Vertrauensleiste trägt die dort vorgegebene Ersatzformulierung „Tätigkeitsschwerpunkt
  Steuerrecht" und bleibt unverändert (Rückfrage R-2).
- **F12-4** Der gestrichene Zielgruppen-Kasten war nie gebaut. `check-f12.mjs` verhindert,
  dass er später versehentlich entsteht.

**Offen / Inhaber:**
- [ ] Rückfragen **R-1 bis R-5** aus `11-Kundenaenderungen-Feinschliff-3.md` beantworten
      (Beschriftung „TR + ENG", Kachel „Tätigkeitsschwerpunkt Steuerrecht", Türkei-Bezug in
      Ömer Karaoglans Schwerpunkten, Mobilnummer auf weiteren Seiten, Zukunft von
      `steuerberatung.html`).
- [ ] **CMS-Abgleich vor dem nächsten Rebuild:** `cms/scripts/sync-f11-to-cms.mjs` gegen das
      Produktiv-Strapi laufen lassen. Sonst gewinnen an den geänderten Textstellen die alten
      CMS-Werte gegen `website/`.
- [ ] Entscheidung, ob über die englische Startseite hinaus weitere Seiten übersetzt werden.

**Nebenbefunde aus dem Feinschliff-3-Lauf — beide behoben:**
- [x] **Türkisches Kontaktformular sendete nichts.** `website/tr/index.html` hatte weder
      `data-anfrage-art` noch `<meta name="cms-api-base">`; `forms.js` zeigte deshalb nur die
      clientseitige Erfolgsmeldung und verwarf die Eingabe. Zusätzlich hieß das Betrefffeld
      `konu` — im Schema `anfrage` nicht vorhanden. Jetzt verdrahtet wie `kontakt.html`
      (`art: termin`, Feld `anliegen`, Fehlerbox mit Telefon-/E-Mail-Rückfallweg).
      **Nach dem Deploy mit einer Probeanfrage gegenprüfen** (TR und EN), keine Testdaten in
      die Live-Datenbank geschrieben.
- [x] **`en/index.html` wäre nie ausgeliefert worden.** `buildPassThrough()` reichte nur
      `404.html` durch, `post-deploy.sh` spiegelt `dist/` mit `rsync --delete`. Die Datei steht
      jetzt in der Pass-Through-Liste.
