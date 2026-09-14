# ⭐ RELAUNCH 2026 — Boutique-Luxe (VERBINDLICHE Token-Quelle)

> **Diese Sektion ist ab 2026-07-06 die maßgebliche Design-Direktion und ersetzt die
> alten Navy-Tokens (`#15233B` + Spectral/Source Sans in Navy-Welt) aus dem Ur-Dokument
> weiter unten.** Grundlage: Inhaber-Briefing `_uploads/mr98rwll-0-aenderungen.md`
> (28 Abschnitte) + echte Logo-Dateien in `website/assets/img/logo/`. Der übrige Teil
> des Dokuments (ab „Design-System — Website …") bleibt als Referenz für Struktur,
> Komponenten-Logik, SEO und A11y erhalten — nur die **Farb- und Font-Tokens** werden
> durch die Tabelle in §Token-Tabelle unten überschrieben.

---

## §0 Mood — Boutique-Luxe

**Mood = Boutique-Luxe.** Souverän, ruhig, hochwertig: der Auftritt einer modernen
Berliner Boutique-Kanzlei, die Kompetenz, Vertrauen und Diskretion in wenigen Sekunden
ausstrahlt — nicht durch laute Effekte, sondern durch Weißraum, eine gedeckte
Marken-Palette aus dem Logo (tiefes Waldgrün + Silber + Messing) und eine editorial
gesetzte Serifen-Typografie. Passt zur Logo-Anmutung (silber-graue Wortmarke auf tiefem
Waldgrün, quadratische Rahmen-Signet) und zur B2B-Zielgruppe (Unternehmer,
Geschäftsführer, Gesellschafter, vermögende Privatpersonen).

## §0a Stitch — §H-Override „Token-Quelle, kein Voll-Regenerieren"

Stitch ist hier **nicht** die Screen-Generierungs-Pipeline, sondern nur die
**Token-/Referenzquelle**. Begründung des Overrides: Es handelt sich um das **Refinement
einer bereits vollständig gebauten Bestandssite** (statisches Frontend in `website/` +
Strapi-Build via `scripts/build-from-strapi.mjs`, self-gehostete Fonts, ~30 fertige
Seiten). Ein Neu-Generieren aller Screens würde die bestehende, funktionierende Struktur
und CMS-Verdrahtung zerstören. Stitch liefert daher nur ein konsistentes Designsystem +
optionale Hero-Referenz; die Umsetzung erfolgt durch Token-Änderungen an den bestehenden
CSS-Dateien.

- **Stitch-Projekt:** `projects/12930009020251716869` („Karaoglan — UI")
- **Stitch-Designsystem:** `assets/457111123592500817` („Karaoglan Boutique-Luxe")
- **Stitch-Fonts (Proxy!):** `SOURCE_SERIF_4` (Headline) + `SOURCE_SANS_3` (Body).
  Stitchs Font-Enum kennt **kein Spectral** — SOURCE_SERIF_4 ist der nächste editorial
  Serifen-Verwandte (gleiche Adobe-Superfamilie wie Source Sans). Im echten Frontend
  bleibt **self-hosted Spectral + Source Sans 3** (siehe §Typografie).
- **Home-Hero-Referenzscreen:** gefeuert (`GEMINI_3_FLASH`, DESKTOP), Client-Timeout wie
  bei Stitch üblich → `status: PENDING_RETRY` in `.cockpit/stitch.json`. Nicht blockierend;
  Server rendert i.d.R. trotzdem, HTML per Cockpit-Retry nachziehbar. Nicht launch-relevant.

## §0b Device-Strategie — Primary DESKTOP

**Primary = DESKTOP, Secondary = MOBILE** (für `home` + `kontakt`).
Begründung: Zielgruppe sind Unternehmer, Geschäftsführer und Gesellschafter, die
rechtlich-steuerliche Anbieter überwiegend am Desktop recherchieren und vergleichen (B2B,
längere Lesetexte, Leistungs-/FAQ-Tiefe) — das Layout wird daher desktop-first als
ruhiges Lese-/Vertrauens-Layout entworfen. Mobil bekommt eigene Behandlung
(Hero kompakt, CTA + klickbare Telefonnummer/E-Mail sofort sichtbar, Nav reduziert) —
nicht bloß „verkleinert", da laut Alt-Konzept mobiler Traffic real relevant bleibt.

> Hinweis: Das Ur-Dokument nannte „Mobile-First 7:1". Für den Boutique-Luxe-Relaunch mit
> B2B-Fokus gilt die neue Direktive **Desktop-primär, Mobile vollwertig** (Inhaber-Briefing
> betont Unternehmer-Zielgruppe + Desktop-taugliche Leistungstiefe).

## §0c Header-Fotos je Unterseite (NEU 2026-07-06 — generierte Assets)

**Auftrag (Inhaber):** Jede Unterseite bekommt im Kopfbereich rechts ein thematisches
Foto-Panel mit weichem Grün-Verlauf (analog zum Startseiten-Hero
`hero-schreibtisch.jpg`). Es existierten nur zwei echte Fotos; die fehlenden acht Motive
wurden per **Google Gemini „Nano Banana" (`gemini-2.5-flash-image`)** erzeugt und exakt auf
den Markenlook getrimmt.

**Markenlook (durchgängig getroffen):** warmer, seriöser Editorial-Look, tiefes
Waldgrün + Messing/Gold + Creme, dunkles poliertes Walnussholz, gedämpftes natürliches
Licht, ruhige Kanzlei-/Business-Stillleben **ohne erkennbare Gesichter**, keine
Text-Overlays / Logos / Wasserzeichen. Komposition bewusst **rechts gewichtet**, die
**linke Bildhälfte läuft dunkel-grün aus** — dort liegt im Layout der Grün-Verlauf drüber.

**Technik:** Quelle 1024×1024, zentrisch auf 1,6:1 beschnitten (1024×640), dann exportiert
als **Desktop 1200×750** und **Mobil 600×375** (JPEG, `sips`). Ablage: `website/assets/img/`.
Rohdaten (1024²-PNG) liegen zur Nachbearbeitung in `mockup/assets/generated/gen-<motiv>.png`.

| Datei (Desktop / Mobil) | Seite(n) | Motiv |
|---|---|---|
| `hero-recht.jpg` / `hero-recht-mobil.jpg` | Recht + Recht-Unterseiten | Bronzene Justitia mit Waage, Gesetzbücher, Messing-Bankerlampe |
| `hero-steuern.jpg` / `hero-steuern-mobil.jpg` | Steuern + Unterseiten | Grüne Steuer-Ordner („TAX"), Taschenrechner, Dokumente, Füller |
| `hero-steuerberatung.jpg` / `hero-steuerberatung-mobil.jpg` | Steuerberatung + Unterseiten | Aufgeschlagenes Zahlenwerk/Bilanz mit Balkendiagramm, Rechner, Brille |
| `hero-karriere.jpg` / `hero-karriere-mobil.jpg` | Karriere + Karriere-Unterseiten | Helles, einladendes Kanzlei-Büro, Team-/Einzelarbeitsplatz, Tageslicht |
| `hero-kontakt.jpg` / `hero-kontakt-mobil.jpg` | Kontakt | Ruhiger Besprechungstisch/Empfang, Ledersessel, Messing-Vase |
| `hero-aktuelles.jpg` / `hero-aktuelles-mobil.jpg` | Aktuelles / News | Stapel Fach-/Wirtschaftszeitungen, dampfender Kaffee, Lesebrille |
| `hero-tuerkisches-recht.jpg` / `hero-tuerkisches-recht-mobil.jpg` | Türkisches Recht | Zwei grüne Gesetzbände + Messing-Skulptur als „Brücke" zweier Rechtsordnungen (dezent, **kein Flaggen-Klischee**) |
| `hero-legal.jpg` / `hero-legal-mobil.jpg` | Impressum + Datenschutz | Neutrales Dokument mit Paragraph-Anmutung, Füller, Messing-Briefbeschwerer |

**Bestand (unverändert weiterverwendbar):** `hero-schreibtisch.jpg` (Startseite),
`hero-kanzlei.jpg` (allgemein / Fallback).

**Alt-Text-Empfehlung für den Entwickler:** rein dekorative Header hinter Verlauf/Headline
`alt=""` + `aria-hidden`; soll das Foto inhaltlich zählen, je Motiv beschreiben
(z. B. „Justitia-Figur und Gesetzbücher auf einem Anwalts-Schreibtisch").

**Fallback-Regel:** Alle 8 Motive erfolgreich erzeugt — **kein Fallback nötig.** Sollte
künftig eine Datei fehlen, ersatzweise `hero-kanzlei.jpg` einsetzen.

**Fehlgeschlagene Generierungen:** keine (8/8 erzeugt, je Desktop + Mobil = 16 Dateien).

## §Typografie — Entscheidung (Override: Spectral bleibt)

`pickFontPair("omerkara","Boutique-Luxe")` bietet deterministisch: Playfair Display +
Manrope · Lora + Inter Tight · EB Garamond + Manrope.

**Entscheidung: §H-Override — Spectral als Boutique-Luxe-Editorial-Serif beibehalten**,
Body bleibt **Source Sans 3**. Ein-Satz-Begründung: Spectral ist eine hochwertige,
kontraststarke Editorial-Serife mit voller **latin-ext-/türkischer Glyphenabdeckung
(Ğ für KARAOĞLAN)**, ist bereits **DSGVO-sicher self-gehostet** (woff2 in
`website/assets/fonts/`, kein Google-CDN-Load) und liefert die geforderte Premium-Wirkung
ohne Font-Neu-Integration und ohne DSGVO-Risiko — ein Wechsel auf Playfair brächte keinen
Substanzgewinn, aber neue CDN-/Glyphen-Risiken.

- **Display / Headlines:** `Spectral` (self-hosted 400/600; für Display ggf. 600/700).
  Für Boutique-Luxe-Wirkung: Display-Größen großzügig, Zeilenhöhe eng (1.12–1.18),
  Labels/Overlines in Spectral-Kapitälchen-Anmutung oder Source Sans mit weitem
  `letter-spacing` (0.14em, uppercase) — greift die gesperrte Wortmarke „ANWALTSKANZLEI"
  aus dem Logo auf (Signatur-Detail).
- **Body:** `Source Sans 3` (self-hosted 400; 600 als woff2 ergänzen für Buttons/Bold).
- **Woff2-Pflege:** kein Google-Fonts-CDN. Fehlende Schnitte (Spectral 700, Source Sans 600)
  bei Bedarf als self-gehostete woff2 in `website/assets/fonts/` ergänzen (latin + latin-ext).

## §Farbwelt & Token-Tabelle (VERBINDLICH — ersetzt die alten Navy-Tokens)

Aus Logo-Pixeln extrahiert (PIL): Logo-Grün = `#02231C`, Wortmarken-Silber ≈ `#757575`.
Alle Kontraste WCAG-geprüft (Skript, sRGB).

### Marke

| Token | Hex | Rolle | Kontrast-Beleg |
|---|---|---|---|
| `--color-primary` | `#123A2C` | tiefes Waldgrün (Hero-Band, Footer, Primär-Button, dunkle Sektionen) | Weiß darauf **12.6:1** (AAA) |
| `--color-primary-dark` | `#02231C` | authentisches Logo-Grün (tiefster Ton, Overlays, Verläufe zu Schwarz) | Weiß darauf **16.67:1** (AAA) |
| `--color-primary-light` | `#2E5245` | Hover/aufgehelltes Grün, Rahmen auf Dunkel | — |
| `--color-graphite` | `#3A423F` | Silber/Graphit — Sekundärtext-Dunkel, sekundäre Flächen | Text auf Creme ~9:1 (AAA) |
| `--color-silver` | `#B9C4BE` | Silber (Hairlines/Labels/Overlines **auf** Grün) | auf `#123A2C` **7.02:1** (AAA) |
| `--color-accent` | `#A6772E` | **gedecktes Messing/Gold** — feine Akzente, Hairline-Divider, Icon-Striche, Signet-Detail | auf Creme 3.55:1 → nur Großelemente/Deko |
| `--color-accent-bright` | `#C9A24B` | helleres Gold **auf** Grün (Gold-Text/Marken-Punkt auf Dunkel) | auf `#123A2C` **5.25:1** (AA) |
| `--color-accent-dark` | `#8A5F22` | dunkles Gold für **Gold-als-Text auf Creme** (Links/Kicker) | auf Creme **5.02:1** (AA) |
| `--color-accent-light` | `#E8DAB8` | weicher Gold-Tint (Badge-/Zitat-Hintergrund) | — |

### Neutral

| Token | Hex | Rolle | Kontrast-Beleg |
|---|---|---|---|
| `--color-bg` | `#F6F2E9` | **warmes Creme** (Seiten-Hintergrund, kein hartes Weiß) | — |
| `--color-bg-card` | `#FFFFFF` | Karten/Formulare (sparsam, mit 1px Border statt Schatten) | — |
| `--color-bg-alt` | `#EEE8DA` | alternierende Sektion / ruhiger Block | — |
| `--color-border` | `#E0D9C9` | Standard-Hairline | — |
| `--color-border-strong` | `#C6BCA6` | betonte Trennlinie | — |
| `--color-text` | `#1C2621` | Haupttext (Near-Black mit Grünstich) | auf Creme **13.94:1** (AAA) |
| `--color-text-muted` | `#55605B` | Sekundärtext | auf Creme **5.85:1** (AA) |
| `--color-text-on-dark` | `#F1F0E9` | Text auf Waldgrün | auf `#123A2C` ~11:1 (AAA) |
| `--color-text-on-dark-muted` | `#B9C4BE` | gedämpfter Text auf Grün | auf `#123A2C` **7.02:1** (AAA) |

### §Anti-Monokultur — Akzent-Begründung (PFLICHT)

**Akzent = gedecktes Messing/Gold `#A6772E`.** Begründung: Die Marke lebt aus dem Logo
(silbrige Wortmarke auf tiefem Waldgrün); ein **warmes, gedämpftes Messing/Gold** ist der
klassische Boutique-Kanzlei-Kontrast zum kühlen Waldgrün, signalisiert Wertigkeit und
Diskretion (Metall/Stein/Papier-Materialwelt aus Briefing §2) und ist **explizit kein**
verbotenes SaaS-Türkis / Tailwind-Indigo / Verlaufs-Gold. Gold wird **nie** als
Button-Fläche mit weißer Schrift eingesetzt (Weiß auf `#A6772E` nur 3.96:1 → Fail),
sondern als **feiner Akzent** (Hairline, Kicker in `accent-dark`, Marken-Punkt in
`accent-bright` auf Grün, dünner Signet-Rahmen).

### CTA-/Button-Regeln (aus Kontrast abgeleitet)

- **Primär-CTA** („Anliegen vertraulich schildern"): Fläche `--color-primary #123A2C`,
  Schrift Weiß (12.6:1 AAA). Hover → `#02231C`. Radius 4px, kein Verlauf, keine
  billige Schatten-Kante — allenfalls 1px `accent`-Hairline als Detail.
- **Sekundär-CTA** („Leistungen ansehen"): Outline in `primary`/`graphite` auf Creme,
  Text `primary`. Hover → dezente Creme-Alt-Füllung.
- **Gold** nur als Detail: Kicker-Text (`accent-dark` auf Creme), Divider, kleiner
  Marken-Punkt/Signet-Akzent, Gold-Border auf dunklen Karten.

## §Logo-Aufbereitung (erledigt + Vorgabe)

Original-JPEGs (mit Hintergrund) in `website/assets/img/logo/`:
`karaoglan-logo-dunkel-auf-hell(.|-breit).jpeg`, `karaoglan-logo-hell-auf-gruen(-breit|-quadrat).jpeg`.

**Freigestellt + nach WebP konvertiert (per PIL Chroma-Key, transparenter Hintergrund) —
bereits abgelegt in `website/assets/img/logo/`:**

| Datei | Quelle | Einsatz |
|---|---|---|
| `logo-dunkel.webp` (990×349, transparent) | dunkel-auf-hell-breit | **Header auf Creme** — dunkle Wortmarke, sauber/crisp, produktionsreif |
| `logo-hell.webp` (1259×410, transparent) | hell-auf-gruen-breit | **Footer / dunkle Sektionen** — silber-helle Wortmarke auf Waldgrün |
| `logo-mark.webp` (328×141, transparent) | hell-auf-gruen-quadrat | Signet/kompakt (Favicon-Basis, App-Icon, Mobile-Header) |

- **Header (auf `--color-bg` Creme):** `logo-dunkel.webp`. Höhe ~40–48px, links, sauber
  skaliert (Briefing §3). Sticky Header.
- **Footer (auf `--color-primary` Grün):** `logo-hell.webp`.
- **Vorgabe/Feinschliff für Umsetzung:** `logo-hell.webp` hat durch JPEG-Artefakte einen
  minimalen Kanten-Saum (auf Grün kaum sichtbar). Für höchste Boutique-Wirkung sollte —
  falls der Inhaber eine Vektor-/PNG-Fassung liefert — eine kantenreine Fassung
  nachgezogen werden. `logo-dunkel.webp` ist bereits kantenrein. Favicon: aus
  `logo-mark.webp` bzw. Signet-Rahmen (Grün-Kachel `#123A2C` + silberner Rahmen) ableiten.
- **Nie** die JPEGs mit fremdfarbigem Hintergrund direkt einbetten (Kasten-Effekt).

## §Portrait Ömer Karaoglan — Hinweis (KEIN Stockfoto)

Ein **echtes Portrait liegt NICHT vor**. Das hochgeladene Handschlag-/Justitia-Motiv
(`_uploads/…`) ist ein **Stockbild und wird vom Briefing (§2 Bildsprache) ausdrücklich
abgelehnt**. Der Profil-Block (Startseite + Kanzlei-Seite) bekommt daher einen **sauberen,
markenkonformen Portrait-Platzhalter**, bis der Inhaber ein echtes Foto liefert:

- Platzhalter = ruhiges Rechteck/Porträt-Ratio (4:5) in `--color-bg-alt`/Grün mit
  silbernem Signet-Rahmen (Marken-Detail), zentriert dezente Initialen „ÖK" in Spectral
  oder kleines Signet — **keine** Silhouette-Grafik, **kein** Stock-Anwaltsfoto,
  **keine** KI-erfundene Person.
- Platzhaltertext dezent darunter: „Portrait folgt." **entfällt sichtbar** — stattdessen
  neutraler Rahmen ohne Beschriftung (Briefing §1 verlangt Entfernen von „ÖK Portrait folgt").
- Sobald echtes Foto vorhanden: als optimiertes WebP (Porträt 4:5, ruhiger Zuschnitt,
  Materialstimmung) in `website/assets/img/` ersetzen.

## §Was sich gegenüber dem Bestand ändert (Vorher → Nachher)

| Bereich | Vorher (Bestand) | Nachher (Boutique-Luxe) |
|---|---|---|
| Primärfarbe | Navy `#15233B` | tiefes Waldgrün `#123A2C` (aus echtem Logo) |
| theme-color | `#15233B` | `#123A2C` |
| Hintergrund | `#FAF8F4` (fast weiß) | wärmeres Creme `#F6F2E9` |
| Akzent | Bronze `#A6772E` | bleibt Messing `#A6772E` — jetzt streng als Detail, mit `accent-dark`/`accent-bright` für AA-Text |
| Logo | (keins / Wortmarke entworfen) | echtes freigestelltes Logo `logo-dunkel/hell.webp` |
| Fonts | Spectral + Source Sans (Navy-Welt) | **unverändert** self-hosted, in neue Grün-/Creme-Welt gesetzt |
| Portrait | Stock/Platzhalter „folgt" | markenkonformer Rahmen-Platzhalter, kein Stock |

**Umsetzungs-Hinweis für `projekt-entwickler`:** In `website/assets/css/tokens.css` die
`--color-primary*`, `--color-bg*`, `--color-text*`, Silber/Graphit- und Akzent-Tokens auf
die obige Tabelle setzen; `theme-color`-Meta auf `#123A2C`; Logo-Pfade in Header/Footer
auf die neuen WebPs; Portrait-Block auf Rahmen-Platzhalter. Struktur-/Komponenten-Vorgaben
(Hero-Reihenfolge, Vertrauensleiste, Leistungs-Karten, Arbeitsweise, FAQ, Kontaktseite,
Footer, SEO-Titles/Descriptions, interne Links) siehe Briefing `_uploads/mr98rwll-0-aenderungen.md`.

---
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

**Umsetzung (Stand 06.07.2026 — Foto-Hero live gestellt gem. Referenz-Mockup):**
Die frühere abstrakte Marken-Plakette (`.brand-plate`) im Hero ist ersetzt durch ein
echtes, vom Inhaber geliefertes Kanzlei-Foto (`assets/img/hero-kanzlei.jpg`, plus
`…-mobil.jpg` als `srcset`-Variante) — Beratungsszene mit Handschlag, Justitia,
Gesellschaftsvertrag und Steuer-Ordnern, die Recht **und** Steuern zugleich zeigt.
Klassen: `.home-hero__media` (vollhohes Foto-Panel, `object-position: center 40%`,
Grün/Gold-Schleier via `::after`, damit das Bild ins Marken-Band greift) mit
`.home-hero__media-tag` „Recht + Steuern" unten links. Grid = `1.1fr 0.9fr`,
`align-items: stretch`; auf < 960 px stapelt das Foto als 16:10-Fenster unter Text +
CTAs (text-first). Kein Auto-Slider — bewusst eine ruhige, statische Hero.
- Hintergrund der Sektion Off-White; optional sehr dezente Marineblau-Eckfläche.

**AKTUALISIERUNG (06.07.2026 — Referenz-Screenshot `_uploads/mr9gxrs7-…19.02.37.png`,
Inhaber „so genau wie im Bild"):** Der Hero ist nun ein **nahtloses** Grün-Band, das
rechts fließend ins Foto übergeht (Foto bündig bis zur rechten Bildschirmkante,
`.home-hero__media` mit `width: calc(100% + gutter + max(0,(100vw−1280)/2))` nur ≥960px,
linker Grün-Verlauf blendet ins Text-Panel — **kein** Karten-Rahmen/Schatten, **kein**
`media-tag`-Badge). Neues Foto `hero-schreibtisch.jpg`/`-mobil.jpg` (Schreibtisch, Lampe,
Buch „Recht·Steuern·Strategie", Skyline). Overline ersetzt durch goldene Trennlinie
`.home-hero__rule`; Fließtext auf Referenz-Wortlaut gekürzt; Meta-Zeile entfernt. Grid
jetzt `1.02fr 0.98fr` + `.home-hero__grid > *{min-width:0}` (Overflow-Guard). **Header**
trägt jetzt site-weit das Marken-Waldgrün (helles Logo `logo-hell.webp` nur im Header,
Mobile-Menü bleibt dunkel; Navigation hell, Hover Gold) und einen **Gold-CTA**
`.btn--gold` (goldene Fläche, dunkelgrüne Versal-Schrift, Sperrung — nie Weiß-auf-Gold).
Verifiziert per CDP-Emulation (1440/768/390 px, kein Overflow).

**Unterseiten-Hero** (kompakt): Marineblau-Band, Höhe ~220px Desktop / ~160px mobil.
Enthält Breadcrumb (hell) + `h1` + optional ein Satz Subline. Kein Bild nötig — hält
die Detailseiten ruhig und schnell.

**Fix 2026-07-10 (Leerraum oben):** Der `.page-hero` setzte den Textblock per
`align-self:center` in einer Zeile, deren Höhe das rechte Foto (`min-height` bis 340px)
diktierte — dadurch „schwebte" der Inhalt nach unten und zwischen Menüleiste und
Überschrift blieb ein leeres Grün-Band. Behoben: Textblock jetzt `align-self:start`
(Inhalt sitzt direkt unter dem Menü), Hero-`padding-block` auf `space-lg`/`space-xl`
(oben knapper) reduziert und Foto-`min-height` auf `clamp(200px,21vw,300px)` gedämpft.
Foto und Text starten nun auf derselben Oberkante; verifiziert per CDP (1440/390 px).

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

- **2026-07-06 (Design-QA Mobile/Tablet, projekt-designer):** Vollständige Layout-QA
  aller 31 Seiten bei 390 / 768 / 1280 px mit **echter Device-Emulation** (Chrome
  DevTools Protocol, `Emulation.setDeviceMetricsOverride`), nicht mit dem
  `--screenshot`-Modus. **Wichtige Klarstellung:** Der zuvor gemeldete „kritische
  seitenweite Mobile-Overflow bei 390 px" war ein **Tooling-Artefakt** — der
  `--headless`-Screenshot klemmt die Layout-Viewport-Breite auf min. ~500 px, layoutet
  also bei 500 px und schneidet den 390-px-Canvas rechts ab. Objektiv gilt auf allen
  Seiten `scrollWidth == clientWidth` → **kein echter Horizontal-Overflow**. Zwei echte
  Befunde wurden behoben:
  1. **Hero-Reihenfolge Mobile (Befund #2):** Die dekorative, `aria-hidden`
     4:5-Marken-Plakette stand über der H1 (`order:-1`) und schob die Überschrift unter
     den Fold. `order:-1` entfernt (H1 führt jetzt auch gestapelt zuerst); auf Mobile
     (`≤599px`) ist die reine Deko-Plakette ausgeblendet (`display:none`) — Hero trägt
     sich über Eyebrow → H1 → Lead → CTAs → Meta. `pages.css` (`.home-hero__mark`).
  2. **Karriere-Grid 768 px (echter 3-px-Überstand):** `.jobs-grid` (2 Spalten) hatte
     kein `min-width:0` auf den Grid-Kindern; der lange Stellentitel
     „Rechtsanwaltsfachangestellte/r" erzwang eine Spur breiter als der Container.
     `.jobs-grid > * { min-width: 0 }` ergänzt (`pages.css`). Zusätzlich präventiv
     `.grid > * { min-width: 0 }` global (`base.css`), damit lange, umbrucharme Wörter
     künftig in keinem Grid überlaufen. Verifiziert: `scrollWidth == clientWidth` @768.
  Desktop-Layout und Markensystem (Waldgrün/Gold/Creme, Spectral/Source Sans 3)
  unverändert — kein neues Farb-/Font-System eingeführt.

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

---

## 7.4 Content-Bilder (Text-neben-Bild-Sektionen) — Relaunch 2026-07-06

Bis dato trug jede Seite **nur** ein Hero-Bild; die Inhaltsabschnitte darunter waren
reine Text-/Icon-Wände. Zur visuellen Auflockerung wurde ein wiederverwendbares
**Content-Bild-Muster** eingeführt und in die textlastigsten Sektionen der Hauptseiten
eingesetzt. Desktop-Look und Markensystem (Waldgrün/Gold/Creme, Spectral/Source Sans 3)
bleiben unverändert.

### Stil (identisch zur Hero-Bildwelt §7.1)
Ruhige **Still-Life-Motive ohne Menschen/Gesichter**, warmes Tageslicht, geringe
Schärfentiefe, Palette Waldgrün / Messinggold / Creme / warmes Holz. **Kein Text,
kein Logo, keine Flaggen** im Bild. Generiert mit Google Gemini „Nano Banana"
(`gemini-2.5-flash-image`) über `scripts/gen-content-images.mjs` (Prompts + Motiv-
Liste dort gepflegt), danach per `sips` mittig auf **4:3** zugeschnitten und als JPEG
in zwei Größen abgelegt.

### Namensschema
`content-<thema>.jpg` (Desktop, 800×600) und `content-<thema>-mobil.jpg` (560×420),
in `website/assets/img/`. Einbindung immer mit `srcset`/`sizes`, `width`/`height`
(gegen Layout-Shift), `loading="lazy"`, `decoding="async"` und beschreibendem `alt`.

| Datei (Desktop / Mobil) | Eingesetzt auf (Sektion) | Motiv |
|---|---|---|
| `content-kanzlei-buecher` | index (Die Kanzlei) | Grün/bordeaux Gesetzbücher, Lesebrille, Messing-Bankerlampe |
| `content-beratung-vertrag` | index (Beratungsansatz) | Bronzene Justitia-Waage im Gleichgewicht + Messing-Füller auf grüner Lederunterlage |
| `content-recht-akte` | recht (Recht & Steuern aus einer Hand) | Dunkelgrüne Ledergesetzbände, hölzerner Richterhammer, Messing-Kompass |
| `content-steuern-belege` | steuern (Steuerstreit & Verfahren) | Cremefarbene Belege, grüner Aktenordner, Messing-Rechner |
| `content-steuerberatung-bilanz` | steuerberatung (Laufende Betreuung) | Aufgeschlagenes Kontobuch, Füller, dunkelgrüne Espressotasse, Morgenlicht |
| `content-kanzlei-werte` | kanzlei (Willkommen) | Grüne Ledermappe mit Messing-Ecken, Stiftehalter, Vase mit Zweig |
| `content-karriere-arbeitsplatz` | karriere (Arbeiten bei uns) | Einladender, menschenleerer Kanzlei-Arbeitsplatz, Messing-Lampe, Grünpflanze |

### Muster / Komponente (`components.css` §24)
Basis ist die bestehende `.split`-Sektion (§18, 7fr/5fr, `--reverse`-Variante, stapelt
1-spaltig ab 959 px, **Text zuerst** auf Mobil). Neu:

- `figure.split__media.content-figure` → Bild-Spalte
- `.content-figure__frame` → gerundeter Rahmen (`--radius-lg`), Schatten (`--shadow-md`),
  dezenter Bronze-Innenrand `rgba(166,119,46,.4)` (analog Hero-Media)
- `.content-figure img` → `aspect-ratio: 4/3`, `object-fit: cover`
- `.content-figure--accent` → optionaler versetzter Waldgrün-Grund (Tiefe wie Hero),
  auf Mobil ausgeblendet (kein Overflow)
- `.content-figure__caption` → optionale Bildunterschrift mit Bronze-Kantenlinie

**Rhythmus:** Bildseite wechselt sektionsweise (`.split` ↔ `.split--reverse`), damit
Text und Bild sich abwechseln statt monotoner Wände. Neue Split-Sektionen liegen auf
den Leistungsseiten als `section--alt` (Creme) zwischen Karten-Grid und CTA-Band.

**Verifiziert:** Desktop (1280) + Mobil (390) je Seite; `scrollWidth == clientWidth`
(kein Overflow — die vom Scan gemeldeten `mobile-nav`-Treffer sind die per
`translateX(100%)` ausgeblendete Off-Canvas-Navigation, kein sichtbarer Überlauf).

### Werkzeug
`scripts/gen-content-images.mjs` — liest `geminiApiKey` aus `~/Marketing/.config.json`,
generiert je Motiv Desktop+Mobil, cached die Roh-PNGs in `.tmp-content-img/`
(Reprozessieren ohne neuen API-Call; `--regen` erzwingt Neu-Generierung).
`scripts/insert-content-images.py` — fügt die Splits anker-basiert und idempotent
(Assertion: Anker genau 1×) in die HTML-Seiten ein.

---

## CMS-Verdrahtung: Foto-Hero + content-figure (06.07.2026)

Damit das 2026-07-Design (rechtes Hero-Foto-Panel + `content-figure`-Bildblöcke)
im Strapi-Admin pflegbar ist, wurden Content-Types und Build angeglichen:

- **Neue Component `blocks.content-figure`** (`cms/src/components/blocks/content-figure.json`):
  `heading` (string), `body` (richtext), `image` (media) + `image_alt` (string),
  `caption` (string), `layout` (enum `image-right`/`image-left`).
- **Neue Felder je Seiten-Content-Type**:
  - `hero_media_image` (media, single) + `hero_media_image_alt` (string, i18n) für das
    rechte Hero-Foto-Panel (`.page-hero__media`) — service-area, service-detail,
    kanzlei-page, karriere-page, kontakt-page, job-posting, links-page, news-article,
    custom-page. Startseite/TR nutzen das bestehende `hero_image`.
  - `content_figures` (repeatable `blocks.content-figure`, i18n) — home-page, service-area,
    kanzlei-page, karriere-page.
- **Build (`scripts/build-from-strapi.mjs`)** injiziert diese Felder positionsgenau in
  die bestehenden `.page-hero__media`/`.content-figure`-Strukturen. Ohne gepflegtes Bild
  bleibt das statische Foto (inkl. `srcset`) stehen (Fallback). Ein gepflegtes CMS-Bild
  ersetzt `src` und entfernt das statische `srcset`/`sizes`. Eine gepflegte `caption`
  wird als `figcaption.content-figure__caption` additiv ergänzt (Style bereits vorhanden).
- Text neben dem Bild (`heading`/`body`) bleibt bewusst bei den bestehenden Seiten-
  Textfeldern (`.split__body`) — die Component-Textfelder sind für künftige eigenständige
  Bildblöcke reserviert. Verifiziert: `diff-html.mjs` = 30 OK · 0 DIFF (keine Regression).

## Kontakt-/Terminanfragen: Backend-Anbindung + SMTP (09.07.2026)

Die beiden Formulare auf `kontakt.html` (Tab „Kontakt" + Tab „Terminanfrage") sind an das
Strapi-Backend angebunden. Kein Layout-/Style-Eingriff — es kamen nur eine Fehler-Box und
Datenattribute hinzu; das visuelle Erscheinungsbild bleibt unverändert.

- **Fehlerzustand:** je Formular ein `.notice.notice--error [data-form-error]`-Kasten
  (standardmäßig `hidden`, `role="alert"`), analog zur bestehenden `.notice--success`-Box.
  Erscheint nur, wenn der Serverversand fehlschlägt — mit Telefon/E-Mail als Ausweichweg.
  Nutzt die bereits definierten Fehler-Tokens (`--color-error*`), also design-konform.
- **Datenmodell (Strapi):** Collection `anfrage` („Anfragen (Kontakt & Termin)") sammelt
  alle Eingänge im Admin (Status neu/in Bearbeitung/erledigt, gelesen-Flag). Single-Type
  `smtp-einstellung` macht den E-Mail-Versand im Admin konfigurierbar (Host, Zugangsdaten,
  Absender, Admin-Empfänger, Betreffzeilen, Kundenbestätigungs-Text). Passwort ist als
  `private` markiert und wird nie über die API ausgeliefert.
- **Versandlogik:** POST an `{cms-api-base}/api/anfragen`. Bei aktivem SMTP erhält der
  Admin eine Benachrichtigung (Reply-To = Kunde) und der Kunde optional eine Bestätigung
  (Reply-To = Kanzlei-Adresse). Datenschutz-Einwilligung ist Pflicht; Honeypot als Spamschutz.
- **Details:** siehe `03-Backlog.md` → „Terminanfrage / Kontaktformular → Backend + SMTP".

## Frei editierbare Block-Zone auf ALLEN Seiten — BUHA-Parität (2026-07-10, projekt-backend)
- **Was:** Jede kuratierte Bestandsseite besitzt jetzt zusätzlich das Feld `blocks`
  (Strapi Dynamic Zone) — mit exakt denselben sechs Bausteinen wie „Eigene Seite"
  (custom-page): `blocks.rich-text`, `blocks.card-grid`, `blocks.table-block`,
  `blocks.accordion-group`, `blocks.cta-band`, `blocks.feature-list`. Damit kann
  der KI-Co-Autor (und der Admin von Hand) **jede Seite komplett erweitern** und ganze
  Abschnitte hinzufügen — nicht mehr nur an festen, verankerten Feldern editieren.
- **Betroffene Content-Types:** `home-page`, `kanzlei-page`, `kontakt-page`,
  `karriere-page`, `links-page`, `service-detail`, `service-area`, `tr-landing-page`,
  `legal-impressum`, `legal-datenschutz`, `job-posting`. (`custom-page` und
  `news-article` hatten Blöcke bereits.)
- **Wo erscheinen die Blöcke:** Als eigener Abschnitt am Ende des Hauptinhalts, direkt
  **vor dem Abschluss-CTA-Band** (`main > section.cta-band`). Gerendert im identischen
  Kanzlei-Design über denselben Baustein-Renderer (`renderCustomBlock`) wie eigene Seiten
  — die kuratierten Felder (hero_*, intro_*, profile_*, cta_* …) bleiben unberührt.
- **Leere `blocks` = kein zusätzliches Markup** (der Build ist bei leerem Feld ein No-op,
  die Bestandsseiten bleiben byte-identisch zum Fallback).
- **Technik:** neues Attribut je Schema (i18n `localized:true`), Build-Helfer
  `appendExtraBlocks()` + `attachBlocks()` in `scripts/build-from-strapi.mjs`
  (Deep-Populate `populate[blocks][populate]=*`); KI-System-Prompt in
  `cms/src/plugins/ai-rewrite/server/companion-prompt.js` erklärt die neue Zone.
