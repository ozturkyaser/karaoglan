# Design-System — Website Rechts- und Steuerkanzlei Karaoglan

**Kunde:** omerkara (Rechtsanwalt Ömer Karaoglan)
**Projekt:** Neue Kanzlei-Website (WordPress, DE + TR-Landingpage)
**Phase:** 02 — Design (Grundlage für Phase 03 — `projekt-entwickler`)
**Erstellt:** 2026-05-17
**Aktualisiert:** 2026-05-17 — Abschnitt 5.2 und 5.12 (Consent-Banner-Konzept, Audit D-1)
**Bezug:** `01-Konzept.md`, insbesondere Abschnitt 8 (Design-Richtung)

---

## 0. Ausgangslage & Designauftrag

Dieses Dokument übersetzt die Design-Richtung aus dem Konzept in konkrete, umsetzbare
Werte. Der Entwickler kann damit ohne Rückfragen bauen.

Verbindliche Rahmenbedingungen aus dem Konzept / vom Orchestrator:
- **Branche:** inhabergeführte Rechts- und Steuerkanzlei, Berlin — seriös, konservative
  Zielgruppe, oft in Drucksituationen (Kündigung, Steuerbescheid, Strafverfahren).
- **Sprachen:** komplette deutsche Website + eine eigene türkischsprachige
  Übersichts-Landingpage. Dezenter Sprachumschalter DE / TR im Header.
- **Kein Logo, kein Portraitfoto vorhanden** — Wortmarken-Logo wird hier entworfen,
  Bildsprache wird über klare Platzhalter-Vorgaben definiert.
- **Termin:** Terminanfrage-Formular, kein Buchungskalender.
- **Kein Blog/News-Bereich.**
- **Mobile-First** (laut Konzept teils 7:1 mobiler Traffic).

Designziel: ein zeitgemäßer, ruhiger, hochwertiger Auftritt, der sich vom
funktional-veralteten Wettbewerb (Yeniceri, INAL) abhebt — ohne ins Trendige zu
kippen. Charaktervoll durch Typografie und eine warme, gedeckte Akzentfarbe statt
durch laute Effekte.

---

## 1. Design-Prinzipien

Fünf Leitsätze, die jede Designentscheidung führen:

1. **Ruhe vor Reiz.** Großzügiger Weißraum, klare Hierarchie, keine konkurrierenden
   Blickfänge. Die Website soll in einer Stresssituation Sicherheit geben, nicht
   Aufmerksamkeit erkämpfen. Maximal ein dominanter Call-to-Action pro Bildschirm.

2. **Vertrauen durch Substanz.** Vertrauensanker (Fachanwaltstitel, Werdegang, Adresse,
   Bürozeiten, klare Leistungen) werden gestalterisch hervorgehoben — nicht
   Marketing-Versprechen. Sachlichkeit ist hier auch berufsrechtlich geboten (§ 43b BRAO).

3. **Zwei Welten, ein System.** Recht und Steuern werden als gleichwertige, klar
   unterscheidbare, aber stilistisch identische Bereiche geführt. Eine einzige
   Akzentfarbe, kein "Farbe pro Bereich"-Wildwuchs — Einheit signalisiert "aus einer Hand".

4. **Lange Listen werden Struktur.** Die sehr umfangreichen Leistungslisten aus dem
   Briefing erscheinen nie als Listenwüste, sondern als gruppierte Karten oder
   Akkordeons mit klarer visueller Portionierung.

5. **Charakter über Standard.** Eine markante Lese-Serife (Spectral) für Überschriften
   statt der überall sichtbaren Inter/Roboto-Optik. Gedecktes Bronze statt
   Klischee-Gold-Verlauf. Eigenständig, aber unaufgeregt.

---

## 2. Farbpalette

Grundidee: tiefes, ruhiges Marineblau/Anthrazit als Träger von Kompetenz und
Vertrauen; viel warmes Off-White als Fläche; **eine** gedeckte Bronze-Akzentfarbe für
CTAs und Hervorhebungen. Kein zweites Akzent, keine Verläufe als Hauptfläche.

### 2.1 Markenfarben

| Rolle | Name | HEX | Verwendung |
|---|---|---|---|
| Primär | Marineblau | `#15233B` | Header-/Footer-Flächen, H1–H3, primäre Buttons, dunkle Sektionen, Logo |
| Primär dunkel | Tiefnacht | `#0E1828` | Hover auf Primär-Buttons, dunkelste Sektion (z. B. CTA-Band) |
| Primär hell | Schieferblau | `#2C415F` | Sekundäre Flächen auf Dunkel, Rahmen, Icons auf Dunkel |
| Akzent | Bronze | `#A6772E` | Buttons (CTA), Links-Hover, aktive Nav, Akzentlinien, Zahlen/Marker |
| Akzent dunkel | Bronze tief | `#855E22` | Hover-Zustand Akzent, Akzent-Text auf hellem Grund (Kontrast) |
| Akzent hell | Sandbronze | `#E8DCC6` | dezente Hintergrund-Highlights, Badge-Flächen, Trennlinien-Akzent |

### 2.2 Neutrale Töne

| Rolle | Name | HEX | Verwendung |
|---|---|---|---|
| Hintergrund Basis | Off-White warm | `#FAF8F4` | Standard-Seitenhintergrund (kein reines Weiß) |
| Hintergrund Karten | Reinweiß | `#FFFFFF` | Karten, Formularfelder, Modals |
| Hintergrund alt | Nebelgrau | `#F0EDE6` | abwechselnde Sektionen, Akkordeon-Kopf, Tabellen-Zebra |
| Rahmen / Linien | Hellgrau warm | `#E2DDD3` | Karten-Rahmen, Trennlinien, Input-Rahmen |
| Rahmen kräftig | Mittelgrau | `#C4BDB0` | Input-Rahmen Fokus-nah, Tabellenlinien |
| Text Primär | Anthrazit | `#1F2733` | Fließtext, Standard-Textfarbe |
| Text Sekundär | Graublau | `#5A6473` | Fließtext sekundär, Bildunterschriften, Meta |
| Text auf Dunkel | Off-White | `#F3F1EB` | Text auf Marineblau-Flächen |
| Text gedämpft / dunkel | Blaugrau hell | `#A9B3C2` | sekundärer Text auf Marineblau, Footer-Sekundärtext |

### 2.3 Statusfarben

| Rolle | HEX | Textfarbe darauf | Verwendung |
|---|---|---|---|
| Erfolg | `#2E6B4F` | `#FFFFFF` | Formular-Erfolgsmeldung, Bestätigungen |
| Erfolg-Fläche | `#E6F0EA` | `#1F4733` | Hintergrund Erfolgs-Hinweisbox |
| Warnung | `#B07A1E` | `#1F2733` | Hinweise, nicht-kritische Validierung |
| Warnung-Fläche | `#FBF1DD` | `#5A4410` | Hintergrund Warn-Hinweisbox |
| Fehler | `#B23A32` | `#FFFFFF` | Formularfehler, Pflichtfeld-Verletzung |
| Fehler-Fläche | `#F8E5E3` | `#7A2620` | Hintergrund Fehler-Hinweisbox |
| Info | `#2C415F` | `#FFFFFF` | neutrale Hinweise (z. B. Consent-Banner) |
| Info-Fläche | `#EAEEF3` | `#15233B` | Hintergrund Info-Box, 2-Klick-Maps-Platzhalter |

### 2.4 Kontraste (WCAG)

Alle Kombinationen sind auf WCAG 2.1 AA geprüft:

- Text Anthrazit `#1F2733` auf Off-White `#FAF8F4` → Kontrast ~13,8:1 (AAA).
- Text Sekundär `#5A6473` auf Off-White `#FAF8F4` → ~5,3:1 (AA für Normaltext).
- Text Off-White `#F3F1EB` auf Marineblau `#15233B` → ~13,5:1 (AAA).
- Bronze `#A6772E` auf Off-White → ~4,0:1 → **nur für große Texte (≥ 24px bzw.
  ≥ 18,66px bold), Icons und grafische Elemente**. Für Fließtext-Links auf hellem
  Grund stattdessen **Bronze tief `#855E22`** (~5,4:1, AA) verwenden.
- Bronze `#A6772E` als Button-Fläche mit weißem Text `#FFFFFF` → ~4,6:1 (AA).
- Bronze `#A6772E` auf Marineblau `#15233B` → ~3,4:1 → nur als grafischer Akzent/
  Linie/große Headline, nicht als Fließtext.

**Regel für den Entwickler:** Bronze ist Akzent für Flächen, Icons, Linien und große
Headlines. Für klickbaren Fließtext (Links) auf hellem Grund immer `#855E22`.

---

## 3. Typografie

### 3.1 Schriftfamilien

**Display / Überschriften: „Spectral"** (Google Fonts, SIL Open Font License, frei).
Eine hochwertige Lese-Serife von Production Type, speziell für Bildschirm entwickelt.
Sie wirkt seriös und „kanzleihaft", hat aber durch ihre etwas schmalere, präzise
Zeichnung mehr Charakter und Eigenständigkeit als die ausgereizten Merriweather/Lora.
Bezug: `https://fonts.google.com/specimen/Spectral`. Geladene Schnitte: 400, 500, 600.

**Fließtext / UI: „Source Sans 3"** (Google Fonts, SIL OFL, frei).
Eine ruhige, hervorragend lesbare humanistische Sans-Serif (Adobe/Production Type).
Sie harmoniert formal mit Spectral (gleiche Schriftfamilien-Herkunft), bleibt auf
kleinen mobilen Größen klar und wirkt nicht generisch-technisch wie Inter/Roboto.
Bezug: `https://fonts.google.com/specimen/Source+Sans+3`. Geladene Schnitte: 400,
600, 700.

**Einbindung (DSGVO):** Beide Schriften **selbst hosten** (lokale `woff2`-Dateien,
`@font-face`), **nicht** über die Google-Fonts-CDN — Anwaltskanzlei, kein
Drittland-Datenabfluss. `font-display: swap`. Subsetting auf Latin + Latin-Extended
(Latin-Extended deckt türkische Sonderzeichen ı, İ, ş, ğ, ç ab — für die TR-Seite
zwingend).

**Fallback-Stacks:**
- Display: `"Spectral", "Iowan Old Style", Georgia, "Times New Roman", serif`
- Body: `"Source Sans 3", -apple-system, "Segoe UI", Helvetica, Arial, sans-serif`

### 3.2 Schriftgrößen-Skala

Basis `1rem = 16px`. Skala mit Faktor ~1,2 (Major Third gedämpft). Angaben in `rem`,
Desktop-Werte; mobile Werte siehe Spalte „Mobil".

| Token | Verwendung | Desktop | Mobil | Zeilenhöhe | Schnitt | Schrift |
|---|---|---|---|---|---|---|
| `display` | Hero-Headline | 3.5rem / 56px | 2.125rem / 34px | 1.12 | 600 | Spectral |
| `h1` | Seitentitel | 2.75rem / 44px | 1.875rem / 30px | 1.18 | 600 | Spectral |
| `h2` | Sektionstitel | 2rem / 32px | 1.5rem / 24px | 1.25 | 600 | Spectral |
| `h3` | Untertitel / Kartentitel | 1.5rem / 24px | 1.25rem / 20px | 1.3 | 600 | Spectral |
| `h4` | kleiner Titel / Akkordeon | 1.25rem / 20px | 1.125rem / 18px | 1.35 | 600 | Spectral |
| `h5` | Mikro-Titel | 1.0625rem / 17px | 1rem / 16px | 1.4 | 700 | Source Sans 3 |
| `h6` | Label / Overline | 0.8125rem / 13px | 0.8125rem / 13px | 1.4 | 700 | Source Sans 3 |
| `body-lg` | Intro-/Lead-Text | 1.1875rem / 19px | 1.0625rem / 17px | 1.65 | 400 | Source Sans 3 |
| `body` | Fließtext Standard | 1.0625rem / 17px | 1rem / 16px | 1.7 | 400 | Source Sans 3 |
| `body-sm` | sekundärer Text | 0.9375rem / 15px | 0.9375rem / 15px | 1.6 | 400 | Source Sans 3 |
| `caption` | Bildunterschrift, Meta | 0.8125rem / 13px | 0.8125rem / 13px | 1.5 | 400 | Source Sans 3 |
| `button` | Button-Beschriftung | 1rem / 16px | 1rem / 16px | 1.0 | 600 | Source Sans 3 |

**Mindestgröße:** kein interaktiver oder Lesetext unter 13px; Fließtext mobil nie
unter 16px.

### 3.3 Typografie-Regeln

- **H1 genau einmal pro Seite** (SEO + Barrierefreiheit). Überschriftenebenen nie
  überspringen.
- **Overline / Label (`h6`)**: Großbuchstaben, `letter-spacing: 0.12em`, Farbe
  Bronze tief `#855E22`. Verwendung als Kicker über H1/H2 (z. B. „LEISTUNGEN" /
  „KANZLEI"). Schafft Hierarchie ohne zusätzliche Größe.
- **Headlines (Spectral)**: `letter-spacing: -0.01em`, niemals Versalien (Versalien
  nur bei `h6`/Overline). Optional `font-variant-numeric: lining-nums`.
- **Fließtext (Source Sans 3)**: `letter-spacing: 0`, Zeilenlänge max. **70 Zeichen**
  (`max-width` ca. 38rem im Textblock). Linksbündig, kein Blocksatz.
- **Links im Fließtext**: Farbe `#855E22`, unterstrichen mit `text-underline-offset:
  0.18em` und dünner Unterlänge; Hover → Marineblau `#15233B`, Unterstrich bleibt.
- **Türkische Seite**: identische Skala. Sicherstellen, dass das `lang="tr"`-Attribut
  gesetzt ist (korrekte Silbentrennung/Punktuation) und Latin-Extended geladen wird.

---

## 4. Layout & Raster

### 4.1 Container-Breiten

| Token | Wert | Verwendung |
|---|---|---|
| `container-wide` | max. 1280px | Standard-Seiteninhalt, Header, Footer |
| `container-content` | max. 1080px | textlastige Sektionen, Karten-Grids |
| `container-text` | max. 680px | reine Fließtext-Spalten (Lesekomfort) |
| Seitenrand (Gutter) | 20px mobil · 32px Tablet · 48px Desktop | Innenabstand des Containers zum Viewport-Rand |

Inhalt ist horizontal zentriert; ab ≥ 1376px kein weiteres Wachstum, Ränder wachsen.

### 4.2 Spalten-Raster

- **12-Spalten-Grid**, Spaltenabstand (Gutter) `24px` Desktop / `16px` Tablet.
- Mobil: 1 Spalte (alle Inhalte gestapelt), Gutter `16px`.
- Typische Aufteilungen:
  - Leistungs-/Karten-Grid Desktop: 3 Spalten (je 4er-Block) · Tablet: 2 · Mobil: 1.
  - Text + Bild: 7/5-Aufteilung (Text 7, Bild 5) · Tablet & Mobil gestapelt.
  - Kontaktseite: Formular 7, Infospalte/Karte 5.

### 4.3 Abstands-Skala (Spacing)

8px-Basisraster. Tokens:

| Token | Wert |
|---|---|
| `space-3xs` | 4px |
| `space-2xs` | 8px |
| `space-xs` | 12px |
| `space-sm` | 16px |
| `space-md` | 24px |
| `space-lg` | 32px |
| `space-xl` | 48px |
| `space-2xl` | 64px |
| `space-3xl` | 96px |
| `space-4xl` | 128px |

**Sektionsabstände (vertikal, Innenabstand `padding-top/bottom`):**
- Desktop: `space-3xl` (96px), große Hero-/CTA-Sektionen bis `space-4xl` (128px).
- Tablet: `space-2xl` (64px).
- Mobil: `space-xl` (48px).

### 4.4 Breakpoints

| Name | Bereich | Layout-Verhalten |
|---|---|---|
| `mobile` | < 600px | 1 Spalte, Burger-Navigation, gestapelte Komponenten |
| `tablet` | 600–959px | 2 Spalten in Grids, Burger-Navigation bis 1023px |
| `laptop` | 960–1279px | volles Layout, Desktop-Navigation ab 1024px |
| `desktop` | ≥ 1280px | volle Container-Breite, max. Inhaltsbreite erreicht |

**Hinweis:** Die horizontale Navigation klappt erst ab **1024px** auf — das
mehrstufige Leistungs-Menü braucht Platz. Zwischen 960 und 1023px Burger-Menü.

### 4.5 Radien, Schatten, Linien

- **Eckenradien:** `radius-sm` 4px (Inputs, Badges, Tags) · `radius-md` 8px (Buttons,
  kleine Karten) · `radius-lg` 12px (große Karten, Modals, Bilder). Dezent abgerundet,
  nicht verspielt.
- **Schatten** (sparsam, sehr weich):
  - `shadow-sm`: `0 1px 2px rgba(21,35,59,0.06)` — ruhende Karten.
  - `shadow-md`: `0 6px 20px rgba(21,35,59,0.10)` — Hover-Karten, Dropdown-Menü.
  - `shadow-lg`: `0 18px 48px rgba(14,24,40,0.18)` — Modal, mobiles Menü-Overlay.
  - Sticky-Header bei Scroll: `0 2px 12px rgba(21,35,59,0.08)`.
- **Akzentlinie:** 3px-Bronze-Linie als wiederkehrendes Marken-Element (Kartenoberkante
  bei Hover, aktive Nav-Unterstreichung, Trennlinie unter Sektions-Kickern).

---

## 5. Komponenten

Für jede Komponente: Aussehen + Verhalten + Zustände.

### 5.1 Header / Navigation

**Aufbau (Desktop ≥ 1024px), Höhe 84px:**
- Links: Wortmarken-Logo (siehe Abschnitt 7.4).
- Mitte/rechts: Hauptnavigation horizontal — `Kanzlei` · `Leistungen` ▾ ·
  `Karriere` · `Links` · `Kontakt`.
- Ganz rechts: Sprachumschalter `DE | TR` und primärer Button „Termin anfragen".
- Hintergrund Off-White `#FAF8F4`, untere Hairline `#E2DDD3`.

**Sticky-Verhalten:** Header bleibt beim Scrollen oben, verschlankt nach ~80px Scroll
auf 64px Höhe und erhält `shadow` (sanfter Übergang 200ms). Logo verkleinert mit.

**Mehrstufiges Leistungs-Menü:** Klick/Hover auf „Leistungen" öffnet ein **Mega-Menü**
(volle Containerbreite, weiße Fläche, `shadow-md`, `radius-lg` unten) mit vier
Spalten, passend zur IA aus Konzept 7.1:
- Spalte 1 — **Recht**: Handels- & Gesellschaftsrecht · Arbeitsrecht · Allgemeines
  Zivilrecht · Strafrecht.
- Spalte 2 — **Steuern**: Allgemeines Steuerrecht · Steuerverfahren & Steuerstreit ·
  Erbschaft- & Schenkungsteuerrecht · Steuerstrafrecht.
- Spalte 3 — **Steuerberatung**: Lohnbuchführung · Finanzbuchführung · Jahresabschluss
  · Steuererklärung.
- Spalte 4 — hervorgehoben mit Sandbronze-Fläche `#E8DCC6`: **Türkisches Recht /
  Deutsch-türkischer Rechtsverkehr** + Kurztext + Pfeil-Link.
- Jede Spalte hat einen Bronze-Overline-Titel; Spalten-Titel „Recht"/„Steuern"/
  „Steuerberatung" sind selbst klickbar (Übersichtsseite).

**Sprachumschalter:** schlicht als Text `DE` / `TR`, getrennt durch dünnen Strich,
aktive Sprache in Marineblau bold, inaktive in Graublau. Klick führt auf die
sprachliche Entsprechung (TR → die türkische Landingpage). Globus-Icon optional
links davor. ARIA: `aria-label="Sprache wählen"`, aktive Sprache `aria-current`.

**Mobil (< 1024px), Höhe 64px:** Logo links, rechts Burger-Icon + kompakter
Sprachumschalter `DE/TR`. Burger öffnet **Vollflächen-Overlay** (Off-White), Navigation
als gestapelte Liste; „Leistungen" als aufklappbares Akkordeon mit den Untergruppen
Recht/Steuern/Steuerberatung/Türkisches Recht. „Termin anfragen" als Vollbreite-Button
unten fixiert. Schließen-Icon oben rechts. Fokus-Falle aktiv, `body` scroll-gesperrt.

### 5.2 Footer

Dunkle Fläche Marineblau `#15233B`, Text Off-White, vierspaltig (Desktop):
- **Spalte 1:** Logo (heller Footer-Variante), Kanzlei-Kurzbeschreibung 1–2 Sätze,
  Bronze-Akzentlinie.
- **Spalte 2 — Leistungen:** Link-Liste Recht / Steuern / Steuerberatung / Türkisches
  Recht (Übersichtsseiten).
- **Spalte 3 — Kanzlei:** Über die Kanzlei · Karriere · Links · Kontakt.
- **Spalte 4 — Kontakt:** Adresse Wittelsbacherstraße 18, 10707 Berlin · Telefon
  (Klick-zu-Anruf) · `info@ra-karaoglan.de` (Klick-zu-Mail) · Bürozeiten.
- **Footer-Unterzeile** (getrennt durch Hairline `#2C415F`): links Copyright, mittig
  bzw. rechts `Impressum · Datenschutz · Cookie-Einstellungen`, ganz rechts
  Sprachumschalter `DE/TR`. Sekundärtext in Blaugrau hell `#A9B3C2`.

**„Cookie-Einstellungen" in der Footer-Unterzeile (verbindlich — Audit R-1, vgl.
5.12):** Der dritte Eintrag der Rechtslink-Gruppe ist **kein Seitenlink, sondern ein
Button**, der den Consent-Banner erneut öffnet. Er ist der dauerhafte Widerrufs-/
Änderungsweg für die einmal getroffene Einwilligungsentscheidung (Art. 7 Abs. 3 DSGVO
— der Widerruf muss so einfach sein wie die Erteilung).
- **Markup:** `<button type="button" class="footer-cookie-settings">Cookie-Einstellungen</button>`
  — bewusst ein `<button>`, kein `<a>`, da kein Seitenaufruf stattfindet.
- **Optik:** identisch zu den benachbarten Footer-Links „Impressum"/„Datenschutz"
  (Typo `body-sm` 15px, Farbe `#A9B3C2`, Hover → Off-White `#F3F1EB`, im Hover
  unterstrichen mit `text-underline-offset: 0.18em`). Kein Button-Hintergrund, kein
  Rahmen, `padding: 0`, `cursor: pointer`, gleiche Trennzeichen `·` wie zwischen den
  übrigen Einträgen. Die Unterzeile wirkt dadurch als eine homogene Einheit.
- **Bezeichnung:** exakt „Cookie-Einstellungen" (DE), „Çerez ayarları" (TR-Seite).
  Keine Abkürzung, kein Icon nötig.
- **Platzierung:** auf **jeder** Seite (alle 27 DE-Seiten + TR-Landingpage + 404)
  als dritter Eintrag nach „Impressum · Datenschutz". Damit ist der Widerruf von
  jeder Seite in genau einem Klick erreichbar.
- **Verhalten:** Klick öffnet den Consent-Banner (5.12) erneut — auch dann, wenn
  bereits eine Entscheidung gespeichert ist. Der Banner wird im **Einstellungs-
  Zustand** (siehe 5.12, Zustand B) geöffnet und zeigt die zuletzt gespeicherte
  Maps-Freigabe vorbelegt an. Nach Schließen/Speichern springt der Tastatur-Fokus
  zurück auf den „Cookie-Einstellungen"-Button.
- **Fokus:** sichtbarer Fokusring 3px Bronze `#A6772E`, 2px Offset (gut sichtbar
  auf der dunklen Footer-Fläche).

Tablet: 2 Spalten. Mobil: 1 Spalte gestapelt, Kontakt zuoberst; Rechtslinks am Ende.
Impressum & Datenschutz so von jeder Seite in 1 Klick erreichbar (Konzept 6 / 10.3).

### 5.3 Buttons

Gemeinsam: Höhe 48px (mobil 52px für Touch), `radius-md` 8px, `padding` 14px/28px,
`button`-Typo (16px/600), `transition: background-color/transform 160ms ease`.
Mindest-Touchfläche 44×44px. Icon optional links/rechts (16px, `space-2xs` Abstand).

| Variante | Ruhe | Hover | Aktiv/Pressed | Fokus | Disabled |
|---|---|---|---|---|---|
| **Primär** | Fläche Bronze `#A6772E`, Text `#FFFFFF` | Fläche Bronze tief `#855E22` | zusätzlich `translateY(1px)` | Outline 3px `#15233B` + 2px Offset | Fläche `#C4BDB0`, Text `#FAF8F4`, kein Hover |
| **Sekundär** | Fläche Marineblau `#15233B`, Text `#F3F1EB` | Fläche Tiefnacht `#0E1828` | `translateY(1px)` | Outline 3px `#A6772E` + 2px Offset | wie oben |
| **Ghost / Outline** | transparent, Rahmen 1.5px `#15233B`, Text `#15233B` | Fläche `#15233B`, Text `#F3F1EB` | `translateY(1px)` | Outline 3px `#A6772E` + 2px Offset | Rahmen/Text `#C4BDB0` |
| **Textlink-Button** | Text `#855E22`, Pfeil-Icon rechts | Text `#15233B`, Pfeil 4px nach rechts (`translateX`) | — | Outline 3px `#A6772E` | Text `#C4BDB0` |

- **Primär** = ein klarer CTA pro Sektion („Termin anfragen", „Kontakt aufnehmen").
- **Sekundär** = zweitrangige Aktion neben Primär (z. B. „Leistungen ansehen").
- **Ghost** = auf dunklen Sektionen invertiert (Rahmen/Text Off-White, Hover füllt
  Off-White mit Marineblau-Text).
- Auf dunklen Flächen ist der Primär-Bronze-Button unverändert nutzbar (Kontrast ok).

### 5.4 Karten

**Leistungs-Karte** (Standard für Leistungs-Übersichten und Startseiten-Kacheln):
- Weiße Fläche `#FFFFFF`, `radius-lg` 12px, Rahmen 1px `#E2DDD3`, `shadow-sm`.
- Innenabstand `space-md`–`space-lg` (24–32px).
- Inhalt: Icon (Linien-Icon, 32px, Bronze) → `h3`-Titel → 2–3 Zeilen Kurztext
  (`body-sm`, sekundär) → Textlink-Button „Mehr erfahren →".
- **Hover:** 3px Bronze-Akzentlinie erscheint an der Kartenoberkante, Karte hebt
  `translateY(-4px)`, Schatten → `shadow-md`. Gesamte Karte ist klickbar
  (`<a>` umschließt; redundanter Textlink für Klarheit).

**Themen-Karte „Türkisches Recht"** (USP-Hervorhebung): wie Leistungs-Karte, aber
Fläche Marineblau `#15233B`, Text hell, Icon/Akzent Bronze — hebt das Spezialgebiet
sichtbar ab (Konzept 7.1).

**Stellenanzeigen-Karte** (Karriere) — siehe 5.9.

**Personen-/Profilkarte** (Ömer Karaoglan auf Startseite): Bild links/oben (Portrait
oder Platzhalter), rechts `h3` Name, Overline „Rechtsanwalt · Fachanwalt für
Steuerrecht", Kurztext, Textlink „Mehr zur Kanzlei →".

### 5.5 Hero-Sektion

**Kein Auto-Slider** (Konzept 8). Eine ruhige, statische Hero.

Startseite-Hero, zweispaltig (Desktop 7/5):
- **Linke Spalte:** Bronze-Overline „RECHTS- UND STEUERKANZLEI BERLIN" → `display`-
  Headline „Recht und Steuern — ganzheitliche Beratung aus einer Hand" → Lead-Absatz
  (`body-lg`, 2 Sätze) → Button-Paar: Primär „Termin anfragen" + Ghost „Leistungen
  ansehen" → darunter dezente Trust-Zeile mit drei Mikro-Punkten (z. B.
  „Fachanwalt für Steuerrecht · Standort Berlin-Wilmersdorf · deutsch & türkisch").
- **Rechte Spalte:** ruhiges Bild (Architektur/Innenraum, siehe Abschnitt 7) in
  `radius-lg`, leicht überlappend mit einer Marineblau-Hintergrundform, dezente
  Bronze-Akzentkante. Solange kein Foto vorliegt: gedeckte Platzhalter-Grafik
  (siehe 7.3).
- Hintergrund der Sektion Off-White; optional sehr dezente Marineblau-Eckfläche.

**Unterseiten-Hero** (kompakt): Marineblau-Band, Höhe ~220px Desktop / ~160px mobil.
Enthält Breadcrumb (hell) + `h1` + optional ein Satz Subline. Kein Bild nötig — hält
die Detailseiten ruhig und schnell.

### 5.6 Akkordeon / strukturierte Listen

Zentrales Muster für die langen Briefing-Leistungslisten (Konzept-Risiko
„Listenwüste"). Einsatz auf den Detail-Leistungsseiten.

- **Akkordeon-Element:** Kopfzeile mit `h4`-Titel + Plus/Minus-Icon rechts. Kopf-
  Hintergrund Nebelgrau `#F0EDE6`, geöffnet weiß mit linker 3px-Bronze-Kante.
  Inhalt: gruppierte Punktliste oder Fließtext, Innenabstand `space-md`.
- **Verhalten:** mehrere gleichzeitig offen erlaubt; sanftes Auf-/Zuklappen 220ms.
  Auf Detailseiten oberste 1–2 Gruppen standardmäßig geöffnet.
- **ARIA:** `<button aria-expanded>` im Kopf, `aria-controls` auf das Panel; Panel
  `role="region"` mit `aria-labelledby`. Per Tastatur mit Enter/Space bedienbar.
- **Alternative — Listengruppen-Block** (ohne Klapp-Logik, für kürzere Listen):
  gruppierte Karten mit Overline-Titel und Punktliste mit Bronze-Häkchen-Icon statt
  Standard-Bullet. Bei sehr langen Listen 2-spaltig auf Desktop.

### 5.7 Formulare & Inputs (Kontakt, Terminanfrage, Bewerbung)

**Feld-Grundlagen:**
- Label **immer sichtbar** über dem Feld (`body-sm`/600, Anthrazit), kein
  Placeholder-als-Label. Pflichtfeld mit `*` und im Label-Text „(Pflichtfeld)" für
  Screenreader-Klarheit.
- Input: weiße Fläche, Rahmen 1.5px `#C4BDB0`, `radius-sm` 4px, Höhe 48px (Textarea
  min. 140px), Innenabstand 12px/14px, Text `body` 16px (verhindert iOS-Zoom).
- **Fokus:** Rahmen Marineblau `#15233B` + 3px Außen-Glow `rgba(21,35,59,0.15)`.
- **Fehler:** Rahmen Fehler `#B23A32`, Fehlertext darunter (`caption`, Fehler-Farbe)
  mit Warn-Icon; Feld bekommt `aria-invalid="true"` + `aria-describedby` auf den
  Fehlertext.
- **Erfolg nach Absenden:** Erfolgs-Hinweisbox (Fläche `#E6F0EA`) oben im Formular,
  Fokus springt dorthin.
- Hilfetext unter dem Feld in `caption`, Graublau.

**Kontaktformular** (Konzept 6): Felder Name · E-Mail · Telefon · Auswahl
„Anliegen / Rechtsgebiet" (Dropdown mit den Hauptgebieten) · Nachricht (Textarea) ·
**Pflicht-Checkbox Datenschutz** mit Link zur Datenschutzerklärung · Spam-Schutz
(unsichtbares Honeypot/Math-Captcha, **kein** US-Dienst). Absende-Button Primär.

**Terminanfrage-Formular** (kein Kalender — Konzept-Vorgabe): wie Kontakt, zusätzlich
Felder „Wunschtermin 1" und „Wunschtermin 2" (Datum + Tageszeit-Auswahl
Vormittag/Nachmittag), „Rückruf erwünscht" (Checkbox) und „bevorzugter Kontaktweg".
Einleitender Satz macht klar: unverbindliche Anfrage, die Kanzlei meldet sich zur
Terminbestätigung. Optisch identisch zum Kontaktformular, eigene Seite/Sektion.

**Bewerbungsformular** (pro Stelle, Konzept 6): Felder Name · E-Mail · Telefon ·
Bezugsstelle (vorausgefüllt) · Anschreiben (Textarea) · **Datei-Upload** für
Lebenslauf/Zeugnisse (PDF/JPG/PNG, mehrere Dateien, max. ~10 MB, klare
Fehlermeldung bei falschem Typ/Größe) · Pflicht-Checkbox Datenschutz mit Hinweis auf
Bewerberdaten-Aufbewahrung. Alternativhinweis sichtbar: Bewerbung auch per E-Mail an
`bewerbung@ra-karaoglan.de`.

**Checkbox/Radio:** 20×20px, Rahmen `#C4BDB0`, ausgewählt Marineblau-Fläche mit
weißem Haken; Fokusring wie Inputs. Label klickbar, vertikal mittig.

**Dropdown/Select:** native `<select>` gestylt (eigenes Pfeil-Icon Bronze),
gleiche Maße wie Inputs.

### 5.8 Call-to-Action-Bänder

Volle Breite, Sektion in Tiefnacht `#0E1828` oder Marineblau `#15233B`. Zentriert:
Bronze-Overline → `h2` (kurzer Zuspruch, z. B. „Sie haben ein rechtliches oder
steuerliches Anliegen?") → ein Satz → Button-Paar (Primär „Termin anfragen" +
Ghost-invertiert „Kontakt aufnehmen"). Optional dezente Telefonnummer als
Klick-zu-Anruf darunter. Dezente Bronze-Akzentform/Linie als Schmuck, kein Bild
nötig. Erscheint am Ende der meisten Seiten.

### 5.9 Stellenanzeigen-Karte

Übersicht im Karriere-Bereich:
- Weiße Karte, `radius-lg`, Rahmen `#E2DDD3`.
- Inhalt: Tag/Badge oben (Sandbronze-Fläche `#E8DCC6`, `h6`-Typo) z. B.
  „Ausbildung" / „Werkstudent"; `h3` Stellentitel; Meta-Zeile mit Icons
  (Standort Berlin · Vollzeit · Festanstellung); 1–2 Zeilen Kurzbeschreibung;
  Textlink-Button „Stelle ansehen →".
- Hover wie Leistungs-Karte (Bronze-Oberkante, Anheben).
- Detail-Stellenseite: kompakter Marineblau-Hero mit Stellentitel, dann Abschnitte
  „Ihre Aufgaben" / „Ihr Profil" / „Warum bei uns" (als Listengruppen, 5.6), gefolgt
  vom Bewerbungsformular (5.7) und Alternativ-Hinweis E-Mail.

### 5.10 Link-Listen (Seite „Links")

Externe Linksammlung als gestapelte Karten/Zeilen: pro Eintrag `h4`-Titel,
Beschreibungstext (`body-sm`), und ein Textlink mit **Extern-Icon** (Pfeil aus
Kästchen). Alle Links `target="_blank"` + `rel="noopener noreferrer"`; Extern-Icon
signalisiert visuell das Verlassen der Seite; Screenreader-Hinweis „(öffnet in neuem
Tab)" als `sr-only`-Text.

### 5.11 Breadcrumbs

Auf allen Unterseiten, im Unterseiten-Hero (helle Schrift auf Marineblau) bzw. direkt
unter dem Header. Format: `Startseite › Leistungen › Steuern › Steuerstrafrecht`.
Trenner `›` in Bronze, aktuelle Seite ohne Link in Off-White/600. Markup als
`<nav aria-label="Brotkrümelnavigation">` mit `BreadcrumbList`-Schema (Konzept 10.1).

### 5.12 Consent-Banner & Modals / Overlays

#### 5.12.1 Grundsatz & Geltungsumfang

Modals werden sparsam eingesetzt — primär für den **Consent-Banner** und die
**2-Klick-Maps-Freigabe** (Konzept 10.3). Allgemeine Modal-Spezifikation: weiße
Fläche, `radius-lg`, `shadow-lg`, max. 520px Breite, halbtransparenter Marineblau-
Overlay `rgba(14,24,40,0.55)`, Schließen-Icon oben rechts, Fokus-Falle, Schließen
per ESC, Fokus-Rückgabe auf das auslösende Element.

**Klärung Audit D-1 — Anzahl der Optionen (verbindlich).** Die statische Website
der Kanzlei setzt **keine Tracking-, Marketing- oder Analyse-Cookies** und bindet
keine einwilligungspflichtigen Drittdienste pauschal ein. Es gibt genau zwei
Datenverarbeitungs-Sachverhalte:

1. **Technisch notwendige Speicherung** — ein einziger `localStorage`-Eintrag, der
   die Consent-Entscheidung des Nutzers selbst festhält (`consent-status`). Diese
   Speicherung ist nach § 25 Abs. 2 Nr. 2 TDDDG **einwilligungsfrei** (unbedingt
   erforderlich, um den ausdrücklich gewünschten Dienst — das Merken der
   Entscheidung — zu erbringen).
2. **Optionale externe Karte (Google Maps)** auf der Kontaktseite — der einzige
   einwilligungspflichtige Punkt. Hierfür gilt zusätzlich die seiteninterne
   2-Klick-Freigabe (5.12.5).

**Entscheidung:** Das im ursprünglichen Design-System genannte **Drei-Knopf-Modell
(„Akzeptieren / Nur notwendige / Einstellungen") wird verworfen.** Es würde eine
Auswahltiefe suggerieren, die es technisch nicht gibt (es existiert genau eine
optionale Kategorie). Verbindlich ist stattdessen ein schlankes, ehrliches
**Zwei-Knopf-Modell mit zwei vollkommen gleichwertigen Buttons** plus einem
dauerhaften Widerrufsweg im Footer (5.2). Das ist DSGVO-/TDDDG-konform, vermeidet
Dark Patterns und bildet die schlanke technische Realität korrekt ab.

#### 5.12.2 Erscheinungsbild & Position

Der Consent-Banner ist **keine bildschirmsperrende Modal-Box**, sondern eine ruhige,
unaufdringliche **Leiste am unteren Viewport-Rand** (`position: fixed; bottom`).

- **Kein abdunkelnder Overlay** über der restlichen Seite — der Banner blockiert die
  Seite nicht, nutzt aber `z-index` über allem außer dem mobilen Menü.
- **Fläche:** Reinweiß `#FFFFFF` (Karten-Hintergrund), damit der Banner sich klar von
  der Off-White-Seite abhebt; `radius-lg` 12px nur an den **oberen** Ecken.
- **Rahmen/Schatten:** obere Hairline 1px `#E2DDD3`, darüber `shadow-lg`
  (`0 18px 48px rgba(14,24,40,0.18)`, nach oben wirkend).
- **Akzent:** durchgehende 3px-Bronze-Linie `#A6772E` an der **Oberkante** des
  Banners — das wiederkehrende Marken-Element.
- **Breite/Ausrichtung:** Inhalt im `container-wide` (max. 1280px), horizontal
  zentriert, Innenabstand `space-lg` (32px) Desktop / `space-md` (24px) Mobil.
  `box-sizing: border-box`; am 768-px-Breakpoint Gutter prüfen, damit kein
  horizontaler Überstand entsteht (vgl. Audit D-3).
- **Abstand zum Rand:** Desktop 16px Luft zu allen Seiten (Banner „schwebt" leicht);
  Mobil bündig am unteren Rand, keine seitliche Luft.

#### 5.12.3 Aufbau & Inhalt

Der Banner hat zwei Zustände. **Zustand A** ist der Standard beim Erstbesuch,
**Zustand B** der Einstellungs-Zustand (über den Footer-Button erreichbar).

**Zustand A — Erstansicht (Standard):**

Zweispaltig auf Desktop (Text links, Buttons rechts), gestapelt auf Mobil.

- **Titel** (`h4`, Spectral 600, Anthrazit): „Datenschutz auf dieser Website".
- **Erläuterungstext** (`body-sm`, max. ~60 Zeichen Zeilenlänge, 2 kurze Sätze):
  > „Diese Website verwendet nur technisch notwendige Speicherung, um Ihre Auswahl
  > zu merken. Die Karte auf unserer Kontaktseite kann optional Google Maps laden —
  > erst nach Ihrer Zustimmung."
- **Inline-Link** im Text: „Datenschutzerklärung" → `datenschutz.html` (Fließtext-
  Link-Farbe `#855E22`, unterstrichen). Optional zusätzlicher Link „Impressum".
- **Button-Gruppe** mit zwei **gleichwertigen** Buttons (Details 5.12.4):
  - „Alle akzeptieren"
  - „Nur notwendige"
- **Kein Schließen-(X)-Icon** in Zustand A: Eine Entscheidung muss aktiv per Button
  getroffen werden — ein „X" oder Wegklicken darf nicht als Einwilligung gewertet
  werden (Dark-Pattern-Verbot). Wegklicken ins Seiten-Aus ist nicht möglich, da kein
  Overlay; der Banner bleibt sichtbar, bis ein Button gedrückt wird.

**Zustand B — Einstellungen (über Footer-Button „Cookie-Einstellungen"):**

Gleicher Leisten-Look, aber mit detaillierter Auswahl und Schließen-Möglichkeit.

- **Titel** (`h4`): „Cookie-Einstellungen".
- **Kurztext** (`body-sm`): „Hier können Sie Ihre Auswahl jederzeit ändern oder
  widerrufen."
- **Zwei Kategorie-Zeilen** als Liste, je mit Titel + einer Zeile Beschreibung:
  1. **„Technisch notwendig"** — Beschreibung: „Speichert ausschließlich Ihre
     Datenschutz-Auswahl. Für den Betrieb der Website erforderlich." Statt eines
     Schalters ein **fixierter, deaktivierter** Zustand: kleine Pille „Immer aktiv"
     (Sandbronze-Fläche `#E8DCC6`, Bronze-Text) — nicht abwählbar.
  2. **„Karte (Google Maps)"** — Beschreibung: „Lädt die interaktive Karte auf der
     Kontaktseite von Google. Dabei wird Ihre IP-Adresse an Google übertragen."
     Daneben ein **echter Toggle-Schalter** (5.12.4), der den gespeicherten Maps-
     Status vorbelegt anzeigt.
- **Button-Gruppe:** „Auswahl speichern" (Primär) + „Alle akzeptieren" (Sekundär).
  Optional zusätzlich „Alle ablehnen" als Textlink-Button — siehe 5.12.4.
- **Schließen-(X)-Icon** oben rechts ist in Zustand B erlaubt (es existiert bereits
  eine gespeicherte Entscheidung; Schließen verändert nichts, behält den
  Ist-Zustand bei). ESC schließt ebenfalls.

#### 5.12.4 Buttons & Schalter — Gleichwertigkeit (Dark-Pattern-Verbot)

**Kernregel (rechtlich verbindlich):** „Alle akzeptieren" und „Nur notwendige" /
„Alle ablehnen" müssen **optisch absolut gleichwertig** sein — gleiche Größe, gleiche
Form, gleiche Schriftgröße, gleiche visuelle Gewichtung, unmittelbar nebeneinander
auf **derselben Ebene** (erste Bannerebene). Die Ablehnung darf keinen zusätzlichen
Klick und keinen Umweg erfordern. Aufsichtsbehörden und Gerichte werten ein
hervorgehobenes „Akzeptieren" neben einem ausgegrauten „Ablehnen" als unzulässiges
Dark Pattern (CNIL-Bußgelder gegen Google/Meta).

Umsetzung der beiden Banner-Buttons (Zustand A):

| Button | Stil-Vorgabe | Verhalten |
|---|---|---|
| **„Alle akzeptieren"** | Variante **Sekundär** aus 5.3 (Fläche Marineblau `#15233B`, Text `#F3F1EB`) — **nicht** der auffällige Bronze-Primärbutton, damit keine optische Übergewichtung entsteht | Setzt `consent-status = "all"`, gibt die Maps-Kategorie frei, schließt den Banner |
| **„Nur notwendige"** | **Identischer** Stil — gleiche Maße, gleiche Marineblau-Fläche, gleiche Typo. Die beiden Buttons sind visuell ununterscheidbar bis auf die Beschriftung | Setzt `consent-status = "essential"`, Maps bleibt gesperrt, schließt den Banner |

- **Beide Buttons exakt gleich breit** (`flex: 1` in der Button-Gruppe bzw. feste
  identische Mindestbreite). Reihenfolge: „Nur notwendige" links, „Alle akzeptieren"
  rechts (DE-Leserichtung; die Ablehnung kommt zuerst, ist aber gleichwertig).
- **Keine Farb-Hierarchie:** ausdrücklich **nicht** den Bronze-Primärbutton für
  „Akzeptieren" verwenden — beide Aktionen sind gleichrangig. Der Bronze-Primärstil
  ist hier bewusst nicht im Einsatz.
- **Hover/Aktiv/Fokus/Disabled:** wie Variante Sekundär in 5.3 (Hover → Tiefnacht
  `#0E1828`, Pressed `translateY(1px)`, Fokus 3px Bronze `#A6772E` + 2px Offset).
- **Touch:** Mindesthöhe 48px (mobil 52px), Mindest-Touchfläche 44×44px, Abstand
  zwischen den Buttons `space-sm` (16px).

**Toggle-Schalter (Zustand B, Kategorie „Karte"):**
- Bahn 44×24px, `radius-sm`-rund (Pille). Aus: Fläche `#C4BDB0`, Knauf weiß.
  An: Fläche Marineblau `#15233B`, Knauf weiß, Knauf wandert nach rechts (180ms).
- Bedienbar per Maus, Touch und Tastatur (Enter/Space). Markup als
  `<button role="switch" aria-checked>` mit zugehörigem `<label>`.
- Fokusring 3px Bronze `#A6772E`, 2px Offset.
- Zustand wird **nicht sofort** wirksam — erst „Auswahl speichern" schreibt ihn.

#### 5.12.5 Zustände, Logik & Speicherung

- **Speicher-Schlüssel:** ein `localStorage`-Eintrag `consent-status` mit den Werten
  `"all"` (Maps erlaubt) oder `"essential"` (Maps gesperrt). Kein Cookie, keine
  Übertragung an Dritte. Optional ein zweiter Eintrag `consent-date` (ISO-Datum) für
  die Nachvollziehbarkeit der Einwilligung.
- **Erstbesuch:** Ist `consent-status` nicht gesetzt, erscheint der Banner in
  Zustand A — verzögerungsfrei beim Laden, ohne Scroll-Trigger.
- **Nach Entscheidung:** Banner wird ausgeblendet (sanftes Wegblenden nach unten,
  180ms, bei `prefers-reduced-motion` nur Opacity). Auf Folgeseiten/Folgebesuchen
  erscheint er nicht erneut.
- **Erneutes Öffnen:** ausschließlich über den Footer-Button „Cookie-Einstellungen"
  (5.2). Dieser öffnet den Banner in **Zustand B** mit vorbelegtem Maps-Toggle.
- **Widerruf:** Schaltet der Nutzer in Zustand B die Karte aus und speichert, wird
  `consent-status` auf `"essential"` gesetzt; eine bereits geladene Karte wird beim
  nächsten Seitenaufruf nicht mehr geladen, der 2-Klick-Platzhalter erscheint wieder.
- **2-Klick-Maps (Kontaktseite):** Solange `consent-status` ≠ `"all"`, zeigt die
  Kartensektion einen gestalteten Platzhalter (Info-Fläche `#EAEEF3`, kurzer
  Hinweistext, Button „Karte laden"). Erst dieser Button bzw. „Alle akzeptieren" im
  Banner lädt die Karte. Der Karten-Platzhalter und der Banner teilen denselben
  `consent-status` — eine Freigabe an einer Stelle wirkt für beide.

#### 5.12.6 Responsive-Verhalten

| Aspekt | Mobil (< 600px) | Tablet (600–959px) | Desktop (≥ 960px) |
|---|---|---|---|
| Layout | vertikal gestapelt: Titel → Text → Buttons (volle Breite, untereinander) | Text oben, Buttons darunter nebeneinander | Text linke Spalte, Button-Gruppe rechte Spalte, vertikal zentriert |
| Banner-Breite | bündig am unteren Rand, kein Seitenrand | 16px Luft ringsum | 16px Luft ringsum, Inhalt im `container-wide` |
| Buttons | volle Breite, gestapelt, „Nur notwendige" oben, „Alle akzeptieren" darunter — beide identisch | nebeneinander, je `flex:1` | nebeneinander, identische Breite |
| Höhenbegrenzung | Banner max. ~70 % der Viewport-Höhe; bei längerem Text Inhalt scrollbar (`overflow-y:auto`), Buttons bleiben sichtbar | — | — |
| Toggle (Zustand B) | Kategorie-Zeile gestapelt: Titel/Text, Schalter darunter rechtsbündig | Schalter rechts in der Zeile | Schalter rechts in der Zeile |

Der Banner darf auf keiner Breite einen wichtigen Seiteninhalt dauerhaft verdecken;
da er nur bis zur ersten Entscheidung sichtbar ist, ist das unkritisch.

#### 5.12.7 Barrierefreiheit (verbindlich)

- **Markup/Rolle:** Banner als `role="dialog"` mit `aria-modal="false"` (er sperrt
  die Seite nicht) und `aria-labelledby` auf den Banner-Titel. Bisheriges
  `role="region"` wird durch `role="dialog"` ersetzt.
- **Fokus beim Einblenden (Audit A-2):** Beim Erscheinen wird der Tastatur-Fokus
  programmatisch in den Banner gesetzt — auf den Banner-Titel (`tabindex="-1"`) oder
  den ersten Button. Der Banner ist damit zuverlässig und früh per Tastatur
  erreichbar, ohne dass durch die ganze Seite getabbt werden muss.
- **Tab-Reihenfolge:** Innerhalb des Banners logisch — Inline-Link(s) → „Nur
  notwendige" → „Alle akzeptieren" (Zustand A); bzw. Toggle → „Auswahl speichern" →
  „Alle akzeptieren" → Schließen-X (Zustand B). **Keine harte Fokus-Falle** in
  Zustand A (Seite nicht gesperrt), aber der Fokus startet im Banner.
- **Tastatur:** alle Buttons und der Toggle per Enter/Space bedienbar. In Zustand B
  schließt ESC den Banner (behält den gespeicherten Stand). In Zustand A schließt
  ESC **nicht** — eine Entscheidung muss per Button erfolgen.
- **Fokusringe:** 3px Bronze `#A6772E`, 2px Offset, an allen interaktiven Elementen
  sichtbar (`:focus-visible`), nie entfernt.
- **Kontraste:** Titel/Text Anthrazit auf Weiß (AAA); Button-Text Off-White auf
  Marineblau (AAA); Inline-Link `#855E22` auf Weiß (AA). Toggle-Zustände auch über
  Position des Knaufs erkennbar, nicht nur über Farbe.
- **Fokus-Rückgabe:** Wird der Banner über den Footer-Button geöffnet, kehrt der
  Fokus beim Schließen auf diesen „Cookie-Einstellungen"-Button zurück.
- **Sprache:** Auf der TR-Landingpage erscheint der Banner in türkischer Sprache
  (Titel „Bu web sitesinde gizlilik" / „Çerez ayarları", Buttons „Tümünü kabul et" /
  „Yalnızca gerekli olanlar", Speichern „Seçimi kaydet"). `lang`-Attribut entsprechend.
- **Bewegung:** Ein-/Ausblenden respektiert `prefers-reduced-motion` (dann nur
  Opacity, kein `translateY`).

#### 5.12.8 Zusammenfassung der Klärung Audit D-1 / R-1

- Verbindlich ist das **Zwei-Knopf-Modell** mit zwei **gleichwertigen** Buttons
  („Nur notwendige" / „Alle akzeptieren"). Das frühere Drei-Knopf-Modell aus diesem
  Abschnitt ist hiermit aufgehoben — die bestehende Zwei-Knopf-Umsetzung des
  Entwicklers ist damit konform und muss nicht um eine dritte Option erweitert
  werden. **Anpassung nötig:** beide Buttons gleichwertig stylen (beide Variante
  Sekundär, identische Maße — kein Bronze-Primärbutton für „Akzeptieren").
- **Neu/verbindlich (R-1):** dauerhafter Widerrufsweg „Cookie-Einstellungen" als
  Button in der Footer-Unterzeile auf jeder Seite — Spezifikation siehe 5.2. Er
  öffnet den Banner in Zustand B mit detaillierter, jederzeit änderbarer Auswahl.
- **Neu/verbindlich (A-2):** Fokus beim Einblenden in den Banner setzen,
  `role="dialog"` statt `role="region"`.

### 5.13 Sonstige Elemente

- **Trust-Badge:** kleine Pille, Sandbronze-Fläche `#E8DCC6`, Bronze-Text, Icon links
  — z. B. „Fachanwalt für Steuerrecht".
- **Hinweisboxen:** Info/Warnung/Erfolg/Fehler nach Statusfarben 2.3, linke 4px-Kante
  in der jeweiligen Statusfarbe, Icon links.
- **Tabellen** (z. B. Bürozeiten): Kopfzeile Nebelgrau, Zebra-Streifen `#F0EDE6`,
  Zeilenlinien `#E2DDD3`.

---

## 6. Seitenlayouts (Wireframe-Skizzen)

### 6.1 Startseite

```
┌─────────────────────────────────────────────────────────┐
│ HEADER  Logo            Nav · Leistungs-Megamenü   DE|TR │
│                                          [Termin anfragen]│
├─────────────────────────────────────────────────────────┤
│ HERO                                                     │
│  Overline                          ┌──────────────────┐  │
│  Display-Headline                  │  Bild / Platz-   │  │
│  Lead-Absatz                       │  halter (Archi-  │  │
│  [Termin anfragen] [Leistungen]     │  tektur/Raum)    │  │
│  Trust-Zeile · · ·                  └──────────────────┘  │
├─────────────────────────────────────────────────────────┤
│ USP-BLOCK  3 Spalten: rechtliche Klarheit · zeitnaher    │
│            Service · steuerliches Fachwissen (Icon+Text) │
├─────────────────────────────────────────────────────────┤
│ VERZAHNUNG RECHT + STEUERN                               │
│  Text 7  ·  Bild/Grafik 5  — "aus einer Hand"            │
├─────────────────────────────────────────────────────────┤
│ LEISTUNGS-KACHELN  Overline + h2                         │
│  [Recht]      [Steuern]      [Steuerberatung]            │
│  [ Türkisches Recht — breite Marineblau-Karte (USP) ]    │
├─────────────────────────────────────────────────────────┤
│ KANZLEI-TEASER  Profilkarte Ömer Karaoglan + Werdegang   │
│  Foto/Platzhalter · Name · Fachanwaltstitel · [Mehr →]   │
├─────────────────────────────────────────────────────────┤
│ KARRIERE-TEASER  kurzer Block + [Offene Stellen →]       │
├─────────────────────────────────────────────────────────┤
│ CTA-BAND  (dunkel)  "Ihr Anliegen?" [Termin] [Kontakt]   │
├─────────────────────────────────────────────────────────┤
│ FOOTER  4 Spalten · Rechtslinks · DE|TR                  │
└─────────────────────────────────────────────────────────┘
  [ Consent-Banner — fixe Leiste unten beim Erstbesuch ]
```

### 6.2 Leistungs-Übersichtsseite (Recht / Steuern / Steuerberatung)

```
┌─────────────────────────────────────────────────────────┐
│ HEADER (sticky)                                          │
│ UNTERSEITEN-HERO (Marineblau)  Breadcrumb · h1 · Subline │
├─────────────────────────────────────────────────────────┤
│ EINLEITUNG  zentrierte Textspalte (container-text)       │
├─────────────────────────────────────────────────────────┤
│ KARTEN-GRID der Teilgebiete (3 Spalten Desktop)          │
│  [Gebiet 1] [Gebiet 2] [Gebiet 3] [Gebiet 4]             │
│  jede Karte: Icon · h3 · Kurztext · "Mehr erfahren →"    │
├─────────────────────────────────────────────────────────┤
│ CTA-BAND (dunkel)                                        │
│ FOOTER                                                   │
└─────────────────────────────────────────────────────────┘
```

### 6.3 Leistungs-Detailseite (z. B. Steuerstrafrecht, Arbeitsrecht)

```
┌─────────────────────────────────────────────────────────┐
│ UNTERSEITEN-HERO  Breadcrumb · h1                        │
├─────────────────────────────────────────────────────────┤
│ EINLEITUNG  Lead-Absatz, container-text                  │
├─────────────────────────────────────────────────────────┤
│ LEISTUNGSUMFANG                                          │
│  Akkordeon ODER Listengruppen-Karten der langen Briefing-│
│  Liste — gruppiert, mit Bronze-Häkchen-Icons             │
├─────────────────────────────────────────────────────────┤
│ ABLAUF / KURZER VERTRAUENSTEXT (optional)                │
├─────────────────────────────────────────────────────────┤
│ SEITLICHE/UNTERE QUERVERWEISE  verwandte Leistungen      │
├─────────────────────────────────────────────────────────┤
│ CTA-BAND  "Termin anfragen"                              │
│ FOOTER                                                   │
└─────────────────────────────────────────────────────────┘
```

### 6.4 Kontaktseite

```
┌─────────────────────────────────────────────────────────┐
│ UNTERSEITEN-HERO  Breadcrumb · h1 "Kontakt"              │
├─────────────────────────────────────────────────────────┤
│ ZWEISPALTIG (7/5)                                        │
│  ┌── Formularspalte (7) ──┐  ┌── Infospalte (5) ──┐      │
│  │ Tabs/Wahl:             │  │ Adresse Wittels-   │      │
│  │ Kontakt | Terminanfrage│  │ bacherstr. 18      │      │
│  │ Formularfelder         │  │ Tel (Klick-Anruf)  │      │
│  │ Datenschutz-Checkbox   │  │ E-Mail (Klick-Mail)│      │
│  │ [Absenden]             │  │ Bürozeiten-Tabelle │      │
│  └────────────────────────┘  │ Anfahrt/ÖPNV       │      │
│                               └────────────────────┘     │
├─────────────────────────────────────────────────────────┤
│ KARTE  Google Maps — 2-Klick-Consent-Platzhalter         │
├─────────────────────────────────────────────────────────┤
│ FOOTER                                                   │
└─────────────────────────────────────────────────────────┘
```

### 6.5 Türkische Landingpage (TR)

Eigenständige One-Page-Übersicht auf Türkisch, gleiche Designsprache, `lang="tr"`.

```
┌─────────────────────────────────────────────────────────┐
│ HEADER  Logo · kompakte Nav (Anker) · Sprachumschalter   │
│         TR aktiv, DE führt zur deutschen Startseite      │
├─────────────────────────────────────────────────────────┤
│ HERO (TR)  "Hukuk ve Vergi — tek elden danışmanlık"      │
│            Lead · [Randevu talep et]                     │
├─────────────────────────────────────────────────────────┤
│ KANZLEI KURZ  Ömer Karaoglan, türkischsprachige Beratung │
├─────────────────────────────────────────────────────────┤
│ SCHWERPUNKT  Deutsch-türkischer Rechts-/Wirtschafts-     │
│  verkehr — Firmengründung TR/DE, Zoll, türk. Recht       │
├─────────────────────────────────────────────────────────┤
│ LEISTUNGSÜBERSICHT  Karten Recht / Steuern (TR-Texte)    │
├─────────────────────────────────────────────────────────┤
│ KONTAKT  Adresse · Telefon · Terminanfrage-Formular (TR) │
├─────────────────────────────────────────────────────────┤
│ CTA-BAND · FOOTER (TR, mit Impressum/Datenschutz/        │
│            "Çerez ayarları"-Button)                      │
└─────────────────────────────────────────────────────────┘
```

### 6.6 Karriere-Übersicht

Unterseiten-Hero · kurzer Arbeitgeber-Text · Grid der Stellenanzeigen-Karten (2
Spalten Desktop) · allgemeiner Hinweis zur Initiativbewerbung · CTA-Band · Footer.

---

## 7. Bildsprache, Icons & Logo

### 7.1 Fotografie-Stil

- **Inhalt:** Architektur und ruhige Innenräume (Altbau-Fassaden Berlin-Wilmersdorf,
  Bibliotheks-/Aktenwand, ruhiger Besprechungstisch, Detail von Möbel/Material),
  dezente Berlin-Bezüge, und — sobald vorhanden — ein **echtes Portrait von Ömer
  Karaoglan** sowie Büro-/Kanzleifotos.
- **Stil:** natürliches Licht, gedeckte, leicht warme Farbstimmung (passend zur
  Off-White/Bronze-Welt), ruhige Kompositionen, viel Tiefe/Unschärfe. Ernst, aber
  nicht kalt.
- **Verboten:** Klischee-Stockfotos — Richterhammer, Justitia-Statue, Waage,
  Geschäftsleute-Händedruck, jubelnde Teams, Lupe auf Paragrafen.
- **Behandlung:** alle Bilder `radius-lg`, optional sehr dezenter
  Marineblau-Duotone/Überlagerung für Einheitlichkeit. WebP, Lazy Loading,
  responsive `srcset` (Konzept 10.2).

### 7.2 Portrait-Handhabung (noch kein Foto)

Bis ein professionelles Portrait vorliegt: an den Portrait-Stellen (Startseiten-
Profilkarte, Kanzlei-Seite) eine würdige Platzhalterfläche statt eines Fake-Fotos —
Marineblau-Fläche mit den Initialen „ÖK" in Spectral, Bronze, und Bildunterschrift
„Portrait folgt". Kein Stock-Gesicht. Layout so bauen, dass das echte Foto später
1:1 ohne Umbau eingesetzt werden kann (fixes Seitenverhältnis 4:5 Portrait).

### 7.3 Platzhalter-Bildsprache allgemein

Wo Fotos fehlen: gedeckte geometrische Platzhalter aus Marineblau-/Sandbronze-Flächen
mit einem dezenten Linien-Muster (z. B. dünne, weit gesetzte Diagonalen oder ein
abstraktes Architektur-Liniensilhouetten-Motiv). Niemals graue „image missing"-Boxen,
niemals AI-Stockfoto-Anmutung. Platzhalter sind bewusst gestaltet und bleiben auch
ohne Foto präsentabel.

### 7.4 Logo / Wortmarke

Kein Bildmarken-Symbol nötig — eine **Wortmarke** ist für eine seriöse Einzelkanzlei
angemessen und zeitlos.

- **Vollform:** „Rechts- und Steuerkanzlei **Karaoglan**" — „Karaoglan" in Spectral
  600, der erläuternde Teil „Rechts- und Steuerkanzlei" in Source Sans 3, Versalien,
  `letter-spacing 0.14em`, kleiner, darüber oder darunter gesetzt.
- **Kurzform (Header kompakt, Favicon-Umfeld, mobil):** „**Karaoglan**" in Spectral
  600 mit dem Zusatz „RECHT · STEUERN" als Mikro-Overline.
- **Akzentdetail:** ein kurzer 2px-Bronze-Strich (Trennlinie zwischen Wort und Zusatz)
  oder ein Bronze-Punkt nach „Karaoglan" als unaufdringliches Markenzeichen — keine
  Icon-Spielerei.
- **Farbvarianten:** (a) Marineblau-Wortmarke mit Bronze-Akzent auf hellem Grund
  (Standard, Header); (b) Off-White-Wortmarke mit Bronze-Akzent auf Marineblau
  (Footer, dunkle Sektionen). Beide als SVG.
- **Schutzraum:** Mindestabstand rundum = Höhe des „K". Mindestbreite Kurzform 120px.
- **Favicon:** Bronze „K" bzw. Monogramm „ÖK" auf Marineblau, `radius-sm`.

### 7.5 Icons

- **Stil:** durchgehend **Linien-Icons (Outline)**, Strichstärke 1.5–2px, runde
  Enden, ruhig und geometrisch — keine gefüllten, keine bunten, keine 3D-Icons.
  Empfehlung: ein konsistentes freies Set (z. B. Lucide / Feather), bei Bedarf
  einzelne maßgefertigte Icons im selben Stil.
- **Größen:** 20px (inline/UI), 24px (Listen, Meta), 32px (Karten-Kopf).
- **Farbe:** Bronze `#A6772E` als Akzent-Icon, Marineblau für neutrale UI-Icons, hell
  auf dunklen Flächen. Dekorative Icons `aria-hidden="true"`.
- Themen-Icons sachlich wählen (z. B. Waage **vermeiden** als Klischee; stattdessen
  abstrakt-thematische Symbole wie Dokument, Gebäude, Diagramm, Handschlag-frei).

---

## 8. Bewegung & Micro-Interactions

Dezent und seriös — Bewegung unterstützt Orientierung, drängt sich nie auf.

- **Übergänge global:** 150–200ms, `ease`/`ease-out`. Farb- und Schattenwechsel weich.
- **Scroll-Reveal:** Sektionen blenden beim ersten Sichtbarwerden sanft ein
  (Opacity 0→1, leichter `translateY` 16px→0), einmalig, ~400ms, gestaffelt max.
  ~80ms je Element. Keine großen Flug-/Zoom-Effekte, kein Parallax.
- **Karten:** Hover hebt 4px an, Bronze-Oberkante erscheint, Schatten wächst.
- **Buttons:** Farbwechsel + 1px Pressed-Versatz.
- **Header:** Verschlanken/Schatten beim Scrollen weich animiert.
- **Akkordeon/Mega-Menü/Mobil-Menü:** sanftes Auf-/Zuklappen, kein „Springen".
- **Consent-Banner:** Ein-/Ausblenden als sanftes `translateY` von unten + Opacity
  (180ms); Toggle-Knauf-Wanderung 180ms.
- **Textlinks:** Pfeil-Icon wandert 4px nach rechts beim Hover.
- **`prefers-reduced-motion`:** respektieren — alle Reveal-/Transform-Animationen
  abschalten, nur dezente Opacity bzw. gar keine Bewegung. Pflicht.

---

## 9. Responsive-Verhalten

| Element | Mobil (< 600px) | Tablet (600–959px) | Desktop (≥ 1024px) |
|---|---|---|---|
| Navigation | Burger → Vollflächen-Overlay, Leistungen als Akkordeon | Burger (bis 1023px) | horizontale Nav + Mega-Menü |
| Header-Höhe | 64px | 64px | 84px → 64px sticky |
| Sprachumschalter | kompakt `DE/TR` neben Burger | kompakt neben Burger | im Header rechts |
| Container-Gutter | 20px | 32px | 48px |
| Hero | gestapelt, Bild unter Text, `display` 34px | gestapelt oder 6/6 | 7/5 nebeneinander, `display` 56px |
| Karten-Grid | 1 Spalte | 2 Spalten | 3 (Leistungen) / 2 (Karriere) |
| Leistungslisten | Akkordeon, alles 1-spaltig | Akkordeon | Akkordeon / 2-spaltige Listengruppen |
| Formular Kontaktseite | gestapelt, Formular zuerst | gestapelt | 7/5 nebeneinander |
| Footer | 1 Spalte, Kontakt zuoberst | 2 Spalten | 4 Spalten |
| Consent-Banner | gestapelt, Buttons volle Breite untereinander | Text oben, Buttons nebeneinander | Text links, Buttons rechts |
| CTA-Band | Buttons gestapelt, volle Breite | Buttons nebeneinander | Buttons nebeneinander |
| Sektionsabstand | 48px | 64px | 96px |
| Schriftskala | mobile Spalte aus 3.2 | zwischen mobil/desktop interpolierbar | Desktop-Spalte aus 3.2 |

**Mobile-First-Pflicht (Konzept 2.2):** Klick-zu-Anruf- und Klick-zu-Mail-Elemente
mobil sehr prominent — Telefon-Button auch im mobilen Menü-Overlay sichtbar; auf der
Kontaktseite Telefon/E-Mail als große tappbare Zeilen (Touchfläche ≥ 48px). Touch-
Ziele generell ≥ 44×44px, Abstand zwischen tappbaren Elementen ≥ 8px.

---

## 10. Barrierefreiheit

Gute Praxis, auch mit Blick auf das BFSG (Konzept 10.2). Verbindlich für Phase 03:

- **Kontraste:** alle Text-/Flächenkombinationen erfüllen WCAG 2.1 AA (siehe 2.4);
  Bronze-Regel beachten (Fließtext-Links `#855E22`, nicht `#A6772E`).
- **Fokus-Zustände:** jedes interaktive Element hat einen klar sichtbaren Fokusring
  (3px, Bronze bzw. Marineblau, 2px Offset) — Fokus **nie** entfernen (`outline:none`
  ohne Ersatz ist verboten). `:focus-visible` für Maus/Tastatur unterscheiden.
- **Tastaturbedienung:** komplette Website ohne Maus bedienbar — Mega-Menü, Burger-
  Menü, Akkordeons, Modals, Consent-Banner, Sprachumschalter. Logische Tab-
  Reihenfolge. Modals/Overlays mit Fokus-Falle, ESC schließt, Fokus-Rückgabe ans
  auslösende Element. Consent-Banner: Fokus beim Einblenden in den Banner setzen
  (5.12.7). „Zum Inhalt springen"-Skiplink als erstes fokussierbares Element.
- **Semantik & ARIA:** ein `<h1>` pro Seite, korrekte Überschriftenhierarchie;
  Landmarks `header/nav/main/footer`; Akkordeon `aria-expanded`/`aria-controls`;
  Breadcrumb `nav aria-label`; Consent-Banner `role="dialog"` + `aria-labelledby`;
  Formularfelder mit `<label for>`; Fehler via `aria-invalid`/`aria-describedby`;
  aktive Nav-/Sprachelemente `aria-current="page"`; dekorative Icons `aria-hidden`.
- **Sprache:** `lang="de"` global, `lang="tr"` auf der türkischen Landingpage und
  bei einzelnen türkischen Textfragmenten — wichtig für Screenreader-Aussprache.
- **Alt-Texte:** alle inhaltlichen Bilder mit beschreibendem, sprechendem Alt-Text
  (auch SEO-relevant, Konzept 10.1); rein dekorative Bilder `alt=""`.
- **Schriftgrößen:** Fließtext mobil ≥ 16px; Layout bleibt bei 200% Browser-Zoom und
  bei `rem`-basierter Vergrößerung nutzbar (keine festen `px`-Höhen, die Text
  abschneiden).
- **Formulare:** sichtbare Labels, klare Fehlertexte in Worten (nicht nur Farbe),
  Pflichtfelder textlich gekennzeichnet, ausreichend große Felder/Touch-Ziele.
- **Bewegung:** `prefers-reduced-motion` respektieren (siehe Abschnitt 8).
- **Nicht nur Farbe:** Zustände (Fehler, aktiver Link, externer Link, Toggle an/aus)
  zusätzlich über Icon/Text/Position/Unterstrich kommunizieren.

---

## 11. Design-Tokens (Kurzreferenz für Phase 03)

```css
:root {
  /* Marke */
  --color-primary:        #15233B;
  --color-primary-dark:   #0E1828;
  --color-primary-light:  #2C415F;
  --color-accent:         #A6772E;
  --color-accent-dark:    #855E22;
  --color-accent-light:   #E8DCC6;

  /* Neutral */
  --color-bg:             #FAF8F4;
  --color-bg-card:        #FFFFFF;
  --color-bg-alt:         #F0EDE6;
  --color-border:         #E2DDD3;
  --color-border-strong:  #C4BDB0;
  --color-text:           #1F2733;
  --color-text-muted:     #5A6473;
  --color-text-on-dark:   #F3F1EB;
  --color-text-on-dark-muted: #A9B3C2;

  /* Status */
  --color-success: #2E6B4F;  --color-success-bg: #E6F0EA;
  --color-warning: #B07A1E;  --color-warning-bg: #FBF1DD;
  --color-error:   #B23A32;  --color-error-bg:   #F8E5E3;
  --color-info:    #2C415F;  --color-info-bg:    #EAEEF3;

  /* Typografie */
  --font-display: "Spectral", "Iowan Old Style", Georgia, serif;
  --font-body:    "Source Sans 3", -apple-system, "Segoe UI", Arial, sans-serif;

  /* Radien */
  --radius-sm: 4px;  --radius-md: 8px;  --radius-lg: 12px;

  /* Schatten */
  --shadow-sm: 0 1px 2px rgba(21,35,59,0.06);
  --shadow-md: 0 6px 20px rgba(21,35,59,0.10);
  --shadow-lg: 0 18px 48px rgba(14,24,40,0.18);

  /* Abstände */
  --space-3xs: 4px;  --space-2xs: 8px;  --space-xs: 12px;
  --space-sm: 16px;  --space-md: 24px;  --space-lg: 32px;
  --space-xl: 48px;  --space-2xl: 64px; --space-3xl: 96px; --space-4xl: 128px;

  /* Layout */
  --container-wide: 1280px;
  --container-content: 1080px;
  --container-text: 680px;

  /* Transition */
  --transition: 180ms ease;
}
```

Breakpoints: `mobile < 600px` · `tablet 600–959px` · `laptop 960–1279px` ·
`desktop ≥ 1280px`. Desktop-Navigation ab `1024px`.

---

## 12. Änderungshistorie

- **2026-05-17 (Erstfassung):** vollständiges Design-System auf Basis `01-Konzept.md`.
- **2026-05-17 (Audit-Klärung D-1 / R-1 / A-2):** Abschnitt 5.12 vollständig
  überarbeitet — Consent-Banner als eigenständig spezifiziertes Konzept. Verbindlich
  festgelegt: **Zwei-Knopf-Modell** mit zwei **gleichwertigen** Buttons („Nur
  notwendige" / „Alle akzeptieren", beide Variante Sekundär, kein Bronze-
  Primärbutton) statt des verworfenen Drei-Knopf-Modells; zwei Banner-Zustände
  (Erstansicht A / Einstellungen B); `localStorage`-Logik `consent-status`; geteilte
  Freigabe mit 2-Klick-Maps. Abschnitt 5.2 ergänzt um den dauerhaften Widerrufsweg
  „Cookie-Einstellungen" als `<button>` in der Footer-Unterzeile (jede Seite, DE+TR).
  Abschnitt 5.12.7/10 ergänzt um Fokus-/`role="dialog"`-Vorgaben (Audit A-2).

---

*Nächster Schritt: Phase 03 — `projekt-entwickler` arbeitet das Audit-Backlog Runde 1
auf Basis dieses aktualisierten Design-Systems ab (R-1 und der Consent-Anteil von
D-1 sind damit eindeutig spezifiziert).*
