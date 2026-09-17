# Kunden-Änderungswünsche — Website-Texte Fassung 11

**Quelle:** `_uploads/mu1bxvf6-0-Website-Texte-Kanzlei-Karaoglan-Fassung-11.docx`
(„Anwalts- und Steuerkanzlei Karaoglan | Website-Texte | Go-Live-Fassung", Stand 14.09.2026, Fassung 11)
**Erfasst am:** 2026-09-14
**Umsetzung und Statusabgleich:** 2026-09-14
**Bezug:** `03-Backlog.md`, `01-Konzept.md`, `02-Designsystem.md`, `website/`, Strapi-CMS (`cms/`), `scripts/build-from-strapi.mjs`

Status-Legende: `[ ]` offen · `[~]` teilweise/in Arbeit · `[x]` erledigt und im Code verifiziert
Kennzeichnung: **BLOCKER** = ohne diesen Punkt kein Go-Live · **KUNDE** = Inhaber muss zuliefern · **RÜCKFRAGE** = vor Umsetzung klären

**Wie der Status zustande kommt:** Jeder `[x]`-Punkt wurde am 14.09.2026 gegen die Dateien in
`website/` geprüft, nicht gegen ein Protokoll. Die Fundstelle steht kursiv dahinter. Als
Gegenprobe läuft `node scripts/check-f11.mjs` — das Skript sucht Resttreffer der verbotenen
Formulierungen und prüft die beiden BGH-Pflichtelemente auf allen 31 deutschen Seiten.
Stand 14.09.2026: **0 Resttreffer, beide Pflichtelemente vollständig.**

**Livegang der Fassung 11 (14.09.2026):** Der Stand ist auf der Demo-Domain
https://omer.ventureyoungs.de **ausgerollt**. Ablauf: Repo-Snapshot nach
`/var/www/omerkara-src/` gespiegelt (inkl. der neuen Strapi-Schemas), `companions.sh` mit
`NODE_OPTIONS=--max-old-space-size=3072` gelaufen (Admin-Build 143 s, kein OOM, 324 Dateien
in `cms/build/`), Strapi anschließend **explizit neu gestartet** — `enable --now` startet einen
bereits laufenden Dienst nicht neu, ohne Restart migrieren die neuen Felder nicht.
`post-deploy.sh` hat danach 30 Seiten mit 1100 Feldern aus der Live-Strapi gebaut
(30 Felder über den statischen Fallback) und nach `/var/www/omerkara/` gespiegelt.
Gegenprobe: `check-f11.mjs` gegen die **heruntergeladenen Live-Seiten** → 0 Resttreffer,
31/31 Seiten HTTP 200, Impressum und Datenschutz tragen die Fassung-11-Prosa (der befürchtete
Rückfall auf Fassung-10-Text aus dem Produktiv-Strapi ist **nicht** eingetreten).
Die freie `blocks`-Zone antwortet jetzt mit 200 statt 400, das SEO-Description-Limit steht auf 320.

**Nachzug der beiden langen Meta-Descriptions (14.09.2026):** Startseite (225 Zeichen) und
`recht.html` (223 Zeichen) lagen über dem alten 200-Zeichen-Limit der Komponente `seo.seo-meta`
und standen deshalb im CMS leer — der Build fiel dort auf den statischen Wert zurück. Nach dem
Anheben des Limits auf 320 wurden beide Felder mit
`SEO_DESC_MAX=320 node cms/scripts/sync-f11-to-cms.mjs --only=home,areas` ins Produktiv-CMS
geschrieben (über einen temporären Full-Access-Token, der danach wieder gelöscht wurde).
Ergebnis des folgenden Rebuilds: **1102 Felder aus Strapi statt 1100, nur noch 28 statt 30
Fallbacks**; die ausgelieferten Seiten sind byte-identisch geblieben (gleiche Prüfsumme vor und
nach dem Lauf), `scripts/diff-html.mjs` auf dem Server meldet **30 OK · 0 DIFF · 0 MISSING**.
Damit sind diese beiden Meta-Texte jetzt auch im Admin pflegbar.

---

## 0. Was das Dokument grundsätzlich sagt

Der Kunde hat **keine Sammlung von Einzelkorrekturen** geschickt, sondern eine **vollständige neue
Textfassung der gesamten Website**. Die wichtigsten Rahmenregeln aus dem Dokument:

1. **Alle Texte ersetzen die Staging-Texte vollständig. „Was hier nicht steht, fliegt raus."**
2. **URL-Struktur bleibt unverändert. Keine neuen Seiten.**
3. Die Kanzlei heißt ab sofort **„Anwalts- und Steuerkanzlei Karaoglan"** (bisher überall
   „Rechts- und Steuerkanzlei Karaoglan").
4. Die Kanzlei ist jetzt ein **Team aus drei Personen** (bisher nur Ömer Karaoglan):
   RA Ömer Karaoglan, RA Onur Kuzu, Steuerfachangestellter Sami Matar.
5. Die Aussage **„Fachanwalt für Steuerrecht" entfällt ersatzlos** — überall, inkl. Meta-Tags,
   JSON-LD, Badges und Timeline. Stattdessen: „Tätigkeitsschwerpunkt Steuerrecht".
6. Mehrere Punkte sind **berufs- und datenschutzrechtlich zwingend** (BGH-Firmierungsauflage,
   Einwilligungs-Checkbox, Teamfoto-Einwilligung) — die sind als BLOCKER markiert.

**Technischer Hinweis für die Umsetzung:** Die Texte liegen überwiegend direkt in
`website/*.html` (Templates/Fallback); nur `impressum.html` (9 Anker) und `kontakt.html`
(2 Anker) haben `data-cms`-Felder. Änderungen also **in `website/` pflegen**, bei
CMS-verankerten Feldern **zusätzlich in Strapi**, danach `scripts/build-from-strapi.mjs`
laufen lassen. Die Aktuelles-Beiträge liegen ausschließlich in Strapi (`news-article`).

> **Achtung beim nächsten Rebuild:** `scripts/build-from-strapi.mjs` (ca. Zeile 1704) ersetzt
> den gesamten `.prose`-Inhalt von Impressum und Datenschutz, sobald die Strapi-Felder
> `legal-impressum.content_block` bzw. `legal-datenschutz.body` gepflegt sind. Lokal stehen dort
> derzeit `BITTE PFLEGEN`-Platzhalter, die der Build über `isPending()` überspringt — die
> heutige Arbeit bleibt lokal also erhalten. Trägt das **Produktiv**-Strapi dort noch
> Fassung-10-Text, überschreibt der nächste Rebuild Impressum und Datenschutz.
> Siehe `03-Backlog.md`, Punkt F11-N2.

---

## A. Global — alle Seiten

### A1 Firmierung und Namensänderung

- [x] **A-01 BLOCKER** „Rechts- und Steuerkanzlei Karaoglan" → **„Anwalts- und Steuerkanzlei Karaoglan"**
      ersetzt — in allen **32 HTML-Dateien** (31 deutsche Seiten, `tr/index.html`) sowie in
      `404.html` und den beiden Build-Vorlagen `_custom-page.html` und `_aktuelles-detail.html`;
      inklusive `<title>`, `meta description`, `og:*`, `twitter:*`, JSON-LD (`name`, `legalName`),
      Footer-Copyright und Impressum.
      *Verifiziert: `grep -rl "Anwalts- und Steuerkanzlei Karaoglan" website/` → 32 Dateien;
      `check-f11.mjs` Regel „Alte Firmierung" → 0 Treffer.*
- [x] **A-02** Kurzform **„Kanzlei Karaoglan"** wird in den SEO-Titeln verwendet.
      *Verifiziert: alle `<title>` enden auf „| Kanzlei Karaoglan". Hinweis: Der längste Titel
      misst 87 Zeichen (`recht-handels-gesellschaftsrecht.html`, `steuern-erbschaft-schenkung.html`)
      — Google kürzt in der Regel ab ca. 60 Zeichen. Kein Fehler, aber ein SEO-Feinschliff-Punkt,
      siehe `03-Backlog.md`.*
- [x] **A-03 BLOCKER** **BGH-Firmierungsauflage umgesetzt** (BGH, Urt. v. 19.04.2001 – I ZR 46/99):
      - Header und Mobilnavigation jeder Seite: Zeile **„Rechtsanwälte Karaoglan und Kuzu"**
        als `<span class="logo__sub logo__sub--traeger">` unmittelbar am Logo.
        *Verifiziert: `index.html:72` (Header), `:155` (Mobilnav), `:535` (Footer-Logo);
        neue CSS-Klasse in `assets/css/components.css:77–90`.*
      - Footer jeder Seite: **„Rechtsanwalt Ömer Karaoglan | Rechtsanwalt Onur Kuzu"**
        als `<p class="footer-contact__traeger">`. *Verifiziert: `index.html:562`;
        CSS in `components.css:1060–1064`.*
      - `og:site_name` enthält das Wort „Rechtsanwälte":
        „Anwalts- und Steuerkanzlei Karaoglan – Rechtsanwälte Karaoglan und Kuzu".
        *Verifiziert: `index.html:49`, ebenso `404.html:24`.*
      - Kein Hinweis mehr, der einen Steuerberater oder eine Steuerberatungsgesellschaft nahelegt.
        *Verifiziert: `check-f11.mjs` Regel „Steuerberater-Anmutung" → 0 Treffer; Impressum nennt
        ausdrücklich „Eine Bestellung als Steuerberater besteht nicht." (`impressum.html:228`).*
      - **Pflichtprüfung im Skript:** Logo-Subline und Footer-Berufsträgerzeile sind auf
        **allen 31** deutschen Seiten vorhanden (`check-f11.mjs`, Abschnitt „Pflichtprüfung").
      > Diese beiden Elemente sind berufsrechtlich zwingend. Sie dürfen weder entfernt noch per
      > CSS ausgeblendet werden — auch nicht auf schmalen Viewports. Siehe `02-Designsystem.md` §5.1a/5.2a.
- [ ] **A-04 KUNDE/Design BLOCKER-nah** **Zwei Logovarianten** anlegen:
      (a) volle Variante „Anwalts- und Steuerkanzlei Karaoglan" **mit Subline „Rechtsanwälte
      Karaoglan und Kuzu"** für Header, Briefkopf, Kanzleischild, Visitenkarten;
      (b) kompakte Variante **ohne Steuerzusatz** (reine Wortmarke/Siegel) für Favicon, Stempel,
      Social-Avatar. Der Steuerzusatz darf nie ohne Berufsbezeichnung erscheinen.
      *Offen. Aktueller Behelf: die bestehende Logo-Grafik (`logo-hell.webp` / `logo-dunkel.webp`)
      plus die HTML-Subline `.logo__sub--traeger`. Das erfüllt die Auflage auf der Website,
      nicht aber für Favicon, Social-Avatar und Druck.*

### A2 Footer

- [x] **A-05** Footer-Claim gesetzt: „Kanzlei in Berlin-Wilmersdorf für Recht und Steuern.
      Schwerpunkt im deutsch-türkischen Rechts- und Wirtschaftsverkehr."
      *Verifiziert: `index.html:537` (`.site-footer__intro`), analog auf allen Seiten.*
- [x] **A-06** Footer-Kontaktblock neu aufgebaut: Kanzleiname → Berufsträgerzeile →
      Wittelsbacherstraße 18 → 10707 Berlin → Telefon 030 232582520 → info@ra-karaoglan.de →
      **„Termine nach Vereinbarung"** (ersetzt die frühere Öffnungszeiten-Tabelle im Footer).
      *Verifiziert: `index.html:560–567`; „Termine nach Vereinbarung" auf allen 31 deutschen Seiten.*
- [x] **A-07** Footer-Links **Leistungen**: Recht | Steuern | Steuerberatung | Türkei-Bezug
      (vorher „Steuerrecht" und „Deutsch-Türkischer Wirtschaftsverkehr").
      Footer-Links **Kanzlei**: Über die Kanzlei | Karriere | Aktuelles | Kontakt.
      *Verifiziert: `index.html:542–557`.*
- [x] **A-08** Telefonnummern vereinheitlicht: überall `tel:+4930232582520` bzw.
      `tel:+493030693100` (Rechtsanwaltskammer). Platzhalter existieren nicht mehr.
      *Verifiziert per grep über `website/`. Vor Go-Live gegen das Live-Staging gegenprüfen.*

### A3 Navigation

- [x] **A-09** Mobile Navigation um die fehlenden Gruppen ergänzt: „Steuern" und „Türkei-Bezug".
      *Verifiziert: `index.html:170` (Recht), `:176` (Steuern), `:182` (Steuerberatung),
      `:188` (Türkei-Bezug) — vier `mobile-nav__sub-group`-Einträge statt vorher zwei.*
- [x] **A-10** **„Links" aus Haupt- und Mobilnavigation entfernt.** Die Seite `links.html`
      bleibt erreichbar und steht weiter in der Sitemap (Entscheidung siehe Abschnitt I).
      *Verifiziert: `check-f11.mjs` Regel „‚Links' noch in Navigation" → 0 Treffer;
      `href="links.html"` kommt nur noch in `links.html` selbst vor (Sprachumschalter).*
- [x] **A-11** Label **„Türkisches Recht" überall ersetzt**: Navigation und Mega-Menü →
      **„Türkei-Bezug"**, Footer und Formular-Auswahlfelder → **„Mandate mit Türkei-Bezug"**.
      *Verifiziert: `index.html:112` (Mega-Menü), `:189` (Mobilnav), `:546` (Footer);
      `kontakt.html:298` und `:372` (Auswahlfelder); `check-f11.mjs` Regel
      „Label ‚Türkisches Recht'" → 0 Treffer.*
- [x] **A-12** Mega-Menü-Teaser neu: „Deutsch-türkischer Wirtschafts- und Rechtsverkehr.
      Ein Schwerpunkt der Kanzlei." *Verifiziert: `index.html:113`.*
      Zusätzlich Mega-Menü-Label **„Strafrecht" → „Strafrecht & Bußgeldsachen"**.

### A4 „Fachanwalt für Steuerrecht" — ersatzlos entfernen

- [x] **A-13 BLOCKER** Alle Fachanwalts-Aussagen entfernt — Meta-Tags, OG/Twitter, JSON-LD
      `jobTitle`, Badge und Label auf `kanzlei.html`, Gestattungs-Absatz 2025,
      Timeline-Eintrag, SEO-Title auf `steuern-allgemeines-steuerrecht.html` und die drei
      Impressum-Abschnitte. Ersatz, wo der Kunde ihn vorgesehen hat:
      **„Tätigkeitsschwerpunkt Steuerrecht"** in der Trust-Leiste der Startseite.
      *Verifiziert: `grep -rn "Fachanwalt" website/` → **0 Treffer**;
      `check-f11.mjs` Regeln „Fachanwalt" und „Fachanwaltsordnung/FAO" → 0 Treffer;
      Ersatzformulierung in `index.html:241`.*

### A5 Nachträglich gefunden und mitkorrigiert

- [x] **A-14** Das Consent-Banner nannte auf **allen** Seiten „Google Maps" als eingebundenen
      Kartendienst. Tatsächlich ist **OpenStreetMap** eingebunden. Das war eine falsche Angabe
      in einer datenschutzrechtlichen Pflichtinformation. Global korrigiert — Bannertext,
      Kategorie-Titel, Kategorie-Beschreibung (inkl. Hinweis auf die Übermittlung der IP-Adresse
      an die OpenStreetMap Foundation, Großbritannien) und der iframe-Titel im Skript.
      *Verifiziert: `index.html:596`, `:623–624`; `assets/js/consent.js:199`;
      `grep -rn "Google Maps" website/` → 0 Treffer.*

---

## B. Seiten — neue Texte einpflegen

> Für **jede** Seite gilt: SEO-Title, Meta-Description, H1, Subline und alle Abschnittstexte
> wurden 1:1 aus dem Dokument übernommen. Die folgenden Punkte listen zusätzlich die
> strukturellen Eingriffe, die über reines Textersetzen hinausgehen.

### B1 Startseite (`index.html`)

- [x] **B-01** Kompletter Text ersetzt. *Verifiziert: H1 „Recht und Steuern aus einer Hand"
      (`index.html:214`), Subline, Buttons „Termin anfragen | Leistungen ansehen", Block
      „Aus einer Hand", Wertebausteine, Schwerpunkt-Block Türkei, Arbeitsweise 01–04, Kontakt-Block.*
- [x] **B-02** **Trust-Leiste neu**: „Tätigkeitsschwerpunkt Steuerrecht" · „Standort
      Berlin-Wilmersdorf" · „Wir sprechen Deutsch, Türkisch, Englisch und Arabisch" ·
      „Persönlich und diskret". *Verifiziert: `index.html:237–255`; Arabisch zusätzlich im
      JSON-LD `availableLanguage` (`index.html:44`).*
- [x] **B-03** Vier neue Leistungs-Karten: Unternehmen und Selbständige →
      `recht-handels-gesellschaftsrecht.html` · Privatpersonen → `recht.html` ·
      Steuerrecht und Steuerstreit → `steuern.html` · Türkei-Bezug → `tuerkisches-recht.html`,
      darunter Textlink „Alle Rechtsgebiete im Überblick → recht.html".
      *Verifiziert: `index.html`, Karten-Grid der Leistungs-Sektion + `.link-arrow` darunter.*
- [x] **B-04 BLOCKER** Einzelprofil durch **Team-Block „Ihre Ansprechpartner"** mit drei Personen
      ersetzt (Karaoglan / Kuzu / Matar mit Kurzprofilen), Button „Mehr über die Kanzlei".
      *Verifiziert: `index.html:442` (H2), `:453` (Kuzu), `:458` (Matar).*
- [x] **B-05** Karriere-Teaser neu: H2 „Werden Sie Teil unseres Teams" + Text
      (Steuerfachangestellte + Sekretariat). *Verifiziert: `index.html:337–338`.*
- [~] **B-06** Alt-Text des Hero-Bilds lautet jetzt „Schreibtisch der Kanzlei mit Blick auf die
      Fassade eines Berliner Altbaus" (`index.html:228`). Der String „Gestalteter Platzhalter"
      ist nirgends mehr vorhanden (`check-f11.mjs` → 0 Treffer).
      **Teilweise, weil:** Der Kunde wollte „Fassade eines Berliner Altbaus". Das vorhandene Bild
      (`assets/img/hero-schreibtisch.jpg`) zeigt aber einen Schreibtisch. Ein Alt-Text muss
      beschreiben, was zu sehen ist — deshalb der kombinierte Wortlaut. Für ein reines
      Fassadenmotiv braucht es ein **neues Bild**. Entscheidung des Inhabers, siehe Abschnitt I.
- [x] **B-07** Aktuelles-Block der Startseite **auskommentiert** und damit ausgeblendet,
      mit `BITTE PFLEGEN`-Hinweis zum Wiedereinblenden.
      *Verifiziert: `index.html:469–503`, Kommentarkopf „10 · AKTUELLES / FACHBEITRÄGE
      (bis zum Launch ausgeblendet)" und `BITTE PFLEGEN`-Zeile in `:471`.*
      Bleibt bewusst aus, bis drei geprüfte Beiträge online sind (siehe E-09).
- [x] **B-08** Kontakt-Block: Button 1 „Anliegen vertraulich schildern" → `kontakt.html`,
      Button 2 ist jetzt ein **`tel:`-Link** auf 030 232582520 (vorher `steuern.html`).
      *Verifiziert: `index.html`, Abschnitt Kontakt-CTA (`href="tel:+4930232582520"`).*

### B2 Kanzlei (`kanzlei.html`)

- [x] **B-09 BLOCKER** Seite von einem auf **drei Profile** umgebaut: Ömer Karaoglan
      (Rechtsanwalt | Kanzleiinhaber), **Onur Kuzu (Rechtsanwalt)** und
      **Sami Matar (Steuerfachangestellter)**, jeweils mit Stationen-Liste.
      *Verifiziert: `kanzlei.html:270` / `:298` / `:327`; beide neuen Personen auch im
      JSON-LD (`kanzlei.html:36`) und in Meta/OG/Twitter (`:7`, `:65`, `:73`).*
- [x] **B-10** Willkommens-Abschnitt neu: H2 „Recht und Steuern zusammen gedacht" mit den drei
      Absätzen aus dem Dokument. *Verifiziert: `kanzlei.html:244` ff.*
- [x] **B-11** Stationen-Liste von Ömer Karaoglan ersetzt (Viadrina, Referendariat KG Berlin,
      LG Berlin / StA Berlin / Finanzamt Wedding, Zulassung RAK Berlin, angestellter RA,
      Kanzleigründung). Eintrag „Fachanwalt-Gestattung 2025" ersatzlos gestrichen.
      *Verifiziert: `kanzlei.html:281` ff.; „Fachanwalt" → 0 Treffer in der Datei.*
- [~] **B-12 KUNDE** Der Text „Portrait folgt" ist entfernt; der Bildbereich der Profile ist
      ausgeblendet, bis echte Fotos vorliegen. Das Label „Fachanwalt für Steuerrecht" über dem
      Profil ist gelöscht.
      *Verifiziert: `kanzlei.html:264` („Portraits folgen: bis echte Fotos vorliegen, bleibt der
      Bildbereich ausgeblendet."); `check-f11.mjs` Regel „Platzhalter-Text" → 0 Treffer.*
      **Teilweise, weil:** Die eigentliche Zulieferung — **Fotos aller drei Teammitglieder** —
      fehlt weiterhin (siehe E-08).
- [ ] **B-13 BLOCKER/KUNDE** **Einwilligung in Textform** von allen abgebildeten Beschäftigten
      (insbesondere Sami Matar) für Name, Funktion und Foto, mit Hinweis auf die jederzeitige
      Widerrufbarkeit. **Liegt nicht vor.** Ohne Einwilligung darf das Profil nicht online.
      *Im Code als Erinnerung verankert: `kanzlei.html:321` (`BITTE PFLEGEN`-Kommentar, nennt
      zugleich die offene Frage nach dem Anstellungsverhältnis nach § 43e BRAO).*
- [x] **B-14** CTA neu: „Lernen Sie uns persönlich kennen" + Buttons „Termin anfragen |
      Kontakt aufnehmen". *Verifiziert: `kanzlei.html:354`.*

### B3 Recht — Übersicht und Unterseiten

- [x] **B-15** `recht.html`: neue H1 „Leistungen im Bereich Recht" (`:192`), H2 „Wo wir Sie
      vertreten" (`:209`) mit **4 Karten im 2×2-Raster** (`:211`, `grid grid--2`):
      Handels- und Gesellschaftsrecht, Arbeitsrecht, Allgemeines Zivilrecht,
      **Strafrecht und Bußgeldsachen**; Abschnitt „Recht und Steuern aus einer Hand" + Bullets,
      neuer CTA. *Kartenraster von `tiles-grid` auf `grid grid--2` umgestellt, siehe
      `02-Designsystem.md` §6.2.*
- [x] **B-16** `recht-handels-gesellschaftsrecht.html`: neuer Fließtext, Leistungsblöcke
      (Gründung, Gesellschafter, Anteilsübertragung und Nachfolge, Geschäftsführer,
      Niederlassung in Deutschland, Handelsrecht) und **4 Akkordeon-Einträge**
      (Rechtsform, UG vs. GmbH, Geschäftsführerhaftung, „Was kostet die Beratung?").
      *Verifiziert: 4 `.accordion__trigger`-Einträge in der Datei.*
- [x] **B-17** `recht-arbeitsrecht.html`: „Für Arbeitnehmerinnen und Arbeitnehmer" /
      „Für Arbeitgeber" / **neuer Abschnitt „Abfindung und Steuern"** (Fünftelregelung
      § 34 EStG, Änderung beim Lohnsteuerabzug seit 2025) + **3 FAQ**.
      *Verifiziert: `recht-arbeitsrecht.html:261` (H2), `:264` (Fünftelregelung); 3 `.accordion__trigger`.*
- [x] **B-18** `recht-zivilrecht.html`: Schwerpunkt **Unfallregulierung** ausgebaut
      (Kürzungen durch Versicherer, Taxi-/Mietwagen-/Fuhrparkbetriebe), Leistungs-Bullets,
      **5 FAQ**, Absatz „Ihr Fall steht hier nicht?", neuer CTA.
      *Verifiziert: 5 `.accordion__trigger`; Taxi-/Fuhrpark-Passage vorhanden.*
- [x] **B-19** `recht-strafrecht.html`: H1 **„Strafrecht und Bußgeldsachen"**, neuer Intro
      („Machen Sie keine Angaben zur Sache, bevor Ihr Verteidiger die Akte kennt.", `:212`),
      Verteidigungsfelder inkl. **Nebenklage** (`:241`), neuer Abschnitt
      „Bußgeldbescheid und Fahrverbot" (`:250`), **5 FAQ**.
- [ ] **B-20 KUNDE/Freigabe** **Notfall-Mobilnummer 0176 70235142 bewusst NICHT veröffentlicht.**
      Statt der Mobilnummer steht auf beiden Seiten der Kanzlei-Festnetzanschluss mit dem
      Hinweis, sich auch außerhalb der Bürozeiten zu melden.
      *Verifiziert: `recht-strafrecht.html:354` (Text), `:355` und
      `steuern-steuerstrafrecht.html:237` (`BITTE PFLEGEN: Notfallnummer außerhalb der
      Bürozeiten erst nach Freigabe eintragen`); `check-f11.mjs` Regel „Notfall-Mobilnummer"
      → 0 Treffer.* **Freigabe des Inhabers steht aus.**

### B4 Steuern — Übersicht und Unterseiten

- [x] **B-21** `steuern.html`: H1 „Steuerrecht" (`:192`), **§ 3 Nr. 1 StBerG-Hinweis** (`:211`),
      **4 Karten im 2×2-Raster** (`:214`), Textlink „Laufende Buchhaltung und
      Steuererklärungen → steuerberatung.html" (`:242`), neuer CTA.
- [x] **B-22** `steuern-allgemeines-steuerrecht.html`: neue Texte + **6 FAQ** (Gehalt vs.
      Ausschüttung, Firmenwagen, E-Auto-Viertelregelung, Vorsteuerabzug, Konten in der Türkei,
      Wegzugsbesteuerung). *Verifiziert: 6 `.accordion__trigger`; die Grenzen 70.000/100.000 € und die
      Stichtage 30.06.2025 / 01.01.2031 stehen korrekt in `:274`.*
- [x] **B-23** `steuern-verfahren-streit.html`: 4 H2-Abschnitte (Einspruch, Betriebsprüfung
      inkl. Selbstanzeige-Sperrgrund, Haftungsbescheid, Klage vor dem FG Berlin-Brandenburg)
      + **3 FAQ**. *Verifiziert: `:235` (Sperrgrund), `:236` (Haftungsbescheid); 3 `.accordion__trigger`.*
- [x] **B-24** `steuern-erbschaft-schenkung.html`: 4 H2-Abschnitte + **neuer Abschnitt
      „Erbfälle mit Türkei-Bezug"** (kein DBA für die Erbschaftsteuer, Anrechnung,
      Partnerkanzlei) + **2 FAQ**. *Verifiziert: `:238–239`; 2 `.accordion__trigger`.*
- [x] **B-25** `steuern-steuerstrafrecht.html`: Abschnitte Selbstanzeige / Ermittlungsverfahren /
      Durchsuchung + **2 FAQ**. Notfallnummer siehe B-20. *Verifiziert: 2 `.accordion__trigger`.*

### B5 Steuerberatung — Übersicht und Unterseiten

- [x] **B-26** `steuerberatung.html`: H1 **„Laufende steuerliche Betreuung"** (`:192`),
      neuer Intro mit unbeschränkter Vertretungsbefugnis und dem Hinweis, dass
      Steuerfachangestellte unter Verantwortung der Rechtsanwälte arbeiten (`:209`),
      **4 Karten im 2×2-Raster** (`:213`), neuer CTA.
- [x] **B-27** Werbesatz „Maximieren Sie Ihre Steuervorteile" und der Tippfehler-Satz
      „So bleibt Ihnen den Rücken frei" sind mit dem neuen Text entfallen.
      *Verifiziert: `check-f11.mjs` Regeln „Werbesatz Steuervorteile" und
      „Tippfehler ‚bleibt Ihnen den'" → jeweils 0 Treffer.*
- [x] **B-28** `steuerberatung-lohnbuchfuehrung.html`: neuer Text, Bullets, **1 FAQ**.
- [x] **B-29** `steuerberatung-finanzbuchfuehrung.html`: neuer Text, Bullets, **kein FAQ**
      (entspricht der Vorgabe).
- [x] **B-30** `steuerberatung-jahresabschluss.html`: neuer Text, Bullets, **1 FAQ**.
- [x] **B-31** `steuerberatung-steuererklaerung.html`: neuer Text, Bullets, **1 FAQ**.

### B6 Mandate mit Türkei-Bezug (`tuerkisches-recht.html`)

- [x] **B-32** Seite läuft auf dem aktuellen Template (Bild-Logo, Marken-Token-Farben).
      *Verifiziert: die alte Hexfarbe `#15233B` kommt in der Datei nicht mehr vor; Header,
      Mega-Menü, Footer und Consent entsprechen den übrigen Seiten. URL unverändert.*
      *Vor Go-Live gegen das Live-Staging gegenprüfen — das war dort zuletzt noch das alte Layout.*
- [x] **B-33** Kompletter Text ersetzt: Label „Schwerpunkt der Kanzlei" (`:194`),
      H1 „Recht und Steuern mit Türkei-Bezug", H2 „Zwei Länder, ein Ansprechpartner in Berlin"
      (`:212`), **H3 „Zur Einordnung"** (`:215`, Zulassung in Deutschland, Partnerkanzlei in der
      Türkei), 4 Leistungsblöcke, Abschnitt „Türkçe danışmanlık" (`:258`) mit Button
      „Türkçe sayfaya git" → `tr/index.html` (`:260`), **2 FAQ**, neuer CTA.
- [x] **B-34 BLOCKER (berufsrechtlich)** Alle beanstandeten Werbeaussagen ersatzlos entfernt:
      „Gründung zahlreicher Firmen …", „Spezialgebiet der Kanzlei", „sind wir die richtigen
      Ansprechpartner" sowie die Karte „Türkisches Recht".
      *Verifiziert: `grep -rn "Spezialgebiet|zahlreicher Firmen|richtigen Ansprechpartner" website/`
      → 0 Treffer; `check-f11.mjs` Regel „Label ‚Türkisches Recht'" → 0 Treffer.*

### B7 Karriere (`karriere.html`)

- [x] **B-35** Neuer Text: H1 „Karriere" (`:192`), Subline, Intro.
- [x] **B-36** **Stellenliste auf drei Positionen geändert**: Steuerfachangestellte (m/w/d)
      (`:231`), Werkstudierende (m/w/d) der Rechts- oder Wirtschaftswissenschaften (`:243`),
      Auszubildende zur/zum Rechtsanwaltsfachangestellten (m/w/d) (`:255`) + Hinweiskasten
      „Initiativbewerbung" (`:274–275`).
      **Büromanagement** ist damit **nicht mehr ausgeschrieben**: aus der Übersicht genommen,
      `validThrough` im JobPosting-JSON-LD auf **2026-09-13** gesetzt
      (`karriere-bueromanagement.html:29`; die drei aktiven Anzeigen stehen auf 2026-11-17).
      Die Seite bleibt online, ist aber nur noch über die Sitemap erreichbar — siehe
      `03-Backlog.md`, Punkt F11-N3.
- [x] **B-37** Bewerbung erfolgt per PDF an **info@ra-karaoglan.de**.
      *Verifiziert: `karriere.html:280` sowie in allen vier Detailseiten als Alternative zum
      Formular (`karriere-*.html:312–317`). Die zuvor verwendete Adresse
      `bewerbung@ra-karaoglan.de` kommt nicht mehr vor.*
      Die vier Detailseiten mit Bewerbungsformular bleiben online (Entscheidung siehe Abschnitt I).

### B8 Aktuelles (`aktuelles.html` + Strapi `news-article`)

- [x] **B-38** Intro-Text ersetzt: „Hier informieren wir über Entwicklungen im Recht und
      Steuerrecht … Die Beiträge geben den Stand zum Veröffentlichungsdatum wieder."
      *Verifiziert: `aktuelles.html:209`.*
- [x] **B-39** Beitrag **„Steuerfreiheit in der Türkei nach neuem Gesetz"** ist **depubliziert**
      (nicht gelöscht — Vorentscheidung F-06, die Historie bleibt erhalten und der Beitrag
      lässt sich nach inhaltlicher Prüfung wieder freischalten).
      *Verifiziert am 14.09.2026 im **Produktiv**-Strapi: `news_articles.published_at` für
      `steuerfreiheit-tuerkei-neues-gesetz` ist NULL; live erscheint der Beitrag nicht mehr
      auf `/aktuelles.html`.*
- [x] **B-40** Beitrag **„Vermögensauskunft für deutsche Steuerpflichtige mit Vermögen in der
      Türkei"** ist **offline** (depubliziert), bis der Inhalt geprüft ist — schon der Titel ist
      falsch („Vermögensauskunft" = § 802c ZPO, Zwangsvollstreckung, nicht Steuerrecht).
      *Verifiziert am 14.09.2026: beide Datensätze (`vermoegensauskunft` und
      `vermoegensauskunft-fuer-deutsche-steuerpflichtige-mit-vermoegen-in-der-tuerkei`)
      haben `published_at = NULL`.*
- [x] **B-41** Beitrag **„Abgabefristen für die Steuererklärung 2025"** ist **depubliziert** —
      die Frist für nicht beratene Steuerpflichtige lief am 31.07.2026 ab, der Beitrag war
      damit sachlich überholt. Eine inhaltliche Neufassung (Fristen 2026) ist optional und
      steht als Content-Idee offen.
      *Verifiziert am 14.09.2026: `fristen-steuererklaerung-2025` hat `published_at = NULL`.*
- [ ] **B-42** Beitrag „Unser neuer Bereich Aktuelles ist online": **Datum auf das Launch-Datum**
      setzen. *Offen — Launch-Datum steht noch nicht fest. Der Beitrag (Slug `willkommen`) ist
      als einziger veröffentlicht, `published_at` steht auf dem 04.06.2026. Sobald das
      Launch-Datum feststeht: im Strapi-Admin das Veröffentlichungsdatum umsetzen, danach
      Rebuild (läuft automatisch über den rebuild-listener).*
- [ ] **B-43 KUNDE/Design** **KI-Symbolbilder mit Flaggen und „Finanzsymbolen" ersetzen.**
      *Offen. Die Beiträge liegen in Strapi (`news-article`) — dort ändern, danach Rebuild.*

### B9 Kontakt (`kontakt.html`)

- [x] **B-44** Neue Texte: H1/Subline, Formular-Intro mit den vier Sprachen (`:231`) und der
      Hinweis **„Eine Anfrage über dieses Formular begründet noch kein Mandat. Läuft in den
      nächsten Tagen eine Frist ab, rufen Sie uns bitte zusätzlich an."** (`:235`).
- [x] **B-45** Auswahlfeld **Rechtsgebiet** neu belegt, **12 Einträge**: Handels- und
      Gesellschaftsrecht | Arbeitsrecht | Allgemeines Zivilrecht | Verkehrsunfall | Bußgeld und
      Fahrverbot | Strafrecht | Steuerrecht und Steuerstreit | Erbschaft- und Schenkungsteuer |
      Steuerstrafrecht | Buchhaltung und Steuererklärung | Mandate mit Türkei-Bezug | Sonstiges.
      *Verifiziert: `kontakt.html`, Select im Kontaktformular (12 `<option>` + „Bitte wählen").*
- [x] **B-46** Auswahlfeld **Anliegen** (Terminanfrage), **5 Einträge**: Recht | Steuern |
      Buchhaltung und Steuererklärung | Mandate mit Türkei-Bezug | Sonstiges.
      *Verifiziert: `kontakt.html`, Select im Terminformular.*
- [~] **B-47** Upload-Hinweis neu: „Senden Sie uns zunächst nur die wichtigsten Unterlagen …
      PDF, JPG, PNG oder Word, höchstens 10 MB." *Verifiziert: `kontakt.html:311`;
      das Feld selbst akzeptiert `.pdf,.jpg,.jpeg,.png,.doc,.docx` (`:310`).*
      **Teilweise, weil:** Der Hinweis verspricht einen Upload, den das Frontend derzeit nicht
      liefert — `assets/js/forms.js:114` überspringt `input[type=file]` beim Absenden
      (`if (el.type === 'file') return; /* Dateien in dieser Iteration nicht senden */`).
      Ausgewählte Dateien werden also stillschweigend verworfen. Ein Backend-Lauf arbeitet
      daran, siehe `03-Backlog.md`, Punkt F11-N1.
- [x] **B-48 BLOCKER (Datenschutz)** **Pflicht-Einwilligungs-Checkbox aus allen Formularen
      entfernt** und durch den reinen Hinweistext ersetzt: „Wir verarbeiten Ihre Angaben
      ausschließlich zur Bearbeitung Ihrer Anfrage. Einzelheiten finden Sie in unserer
      Datenschutzerklärung." Rechtsgrundlage ist Art. 6 Abs. 1 lit. b bzw. lit. f DSGVO.
      Betroffen und erledigt: Kontaktformular (`kontakt.html:314`), Terminformular
      (`kontakt.html:432`), die **vier Bewerbungsformulare** (`karriere-*.html`) und das
      türkische Formular (`tr/index.html:285`).
      *Verifiziert: `grep -rn 'name="datenschutz"' website/` → 0 Treffer;
      `check-f11.mjs` Regel „Einwilligungs-Checkbox" → 0 Treffer.*
      Serverseitig nachgezogen: die Pflichtprüfung in
      `cms/src/api/anfrage/controllers/anfrage.js:183–192` verlangt kein Einwilligungs-Flag
      mehr (Kommentar mit Begründung steht im Code).
      Die Validierung in `assets/js/forms.js` wurde entsprechend entschärft.
- [x] **B-49** Bürozeiten: Mo–Do 09:00–12:30 und 13:30–17:00, Fr 09:00–12:30
      (`kontakt.html:475–476`), darunter „Termine auch außerhalb dieser Zeiten nach
      Vereinbarung." (`:479`). Die Zeile „Samstag & Sonntag – geschlossen" ist entfallen —
      Entscheidung siehe Abschnitt I.
- [x] **B-50** Anfahrtstext neu: „… wenige Gehminuten vom U-Bahnhof Adenauerplatz (U7) entfernt.
      Noch näher liegt der U-Bahnhof Konstanzer Straße (U7)." *Verifiziert: `kontakt.html:484`
      (CMS-Anker `data-cms="directions_body"`).*
- [x] **B-51** Kartenkoordinaten gesetzt und der sichtbare Platzhaltertext unter der Karte
      entfernt. *Verifiziert: `kontakt.html:500` (`data-map-src` mit Marker
      `52.49537,13.30941`), `:505` (Adresszeile + OSM-Link), `:508` (Kommentar, der die
      Entfernung des Platzhalters und die Herkunft der Koordinaten dokumentiert).*
      **Achtung:** Der Kundentext nennt 52.4977/13.3067, eingesetzt wurden die geokodierten
      Werte — rund 270 m Abweichung. Entscheidung siehe Abschnitt I.

### B10 Türkische Seite (`tr/index.html`) — vollständiger Ersatztext

- [x] **B-52** **„Karaoglan Hukuk ve Vergi Bürosu" → „Karaoglan Avukatlık Bürosu"**, inklusive
      `<title>` (`:6`), Meta/OG/Twitter (`:7`, `:46`, `:47`, `:54`, `:55`), JSON-LD `name`
      (`:27`), Header- und Footer-`aria-label` (`:66`, `:102`, `:341`) und Copyright.
      *Verifiziert: `check-f11.mjs` Regel „tr: alte Bürobezeichnung" → 0 Treffer.*
- [x] **B-53** Das Wort **„mandan" durch „müvekkil"** ersetzt.
      *Verifiziert: `check-f11.mjs` Regel „tr: ‚mandan'" → 0 Treffer.*
- [x] **B-54** Kompletter türkischer Text ersetzt: H1 „Hukuk ve vergi: tek elden danışmanlık"
      (`:132`), Subline (`:134`), Buttons, Güven satırı, Büro-/Profilblock **inklusive Absatz
      zu Avukat Onur Kuzu** (`:167`), Uzmanlık-Block, 4 Hizmet-Karten, Formular-Abschnitt,
      İletişim, CTA.
- [x] **B-55 BLOCKER (berufsrechtlich)** Entfernt: „Vergi Hukuku Uzman Avukatı", der Absatz zur
      Gestattung 2025, „Büyük ve orta ölçekli … deneyimi", „Türkiye'de ve Almanya'da çok sayıda
      şirket … kuruluşunda deneyimliyiz", „doğru adres biziz" und die Karte „Türk hukuku …
      büromuzun özel uzmanlık alanı".
      *Verifiziert: `check-f11.mjs` Regel „tr: ‚Uzman Avukatı'" → 0 Treffer;
      `grep -rn "doğru adres" website/` → 0 Treffer.*
- [x] **B-56** Türkische Formular-Themen: Hukuk | Vergi | Muhasebe ve beyannameler |
      Türk-Alman konular | Diğer. Checkbox entfernt, Hinweistext „Bilgileriniz yalnızca
      talebinizin işlenmesi amacıyla kullanılır…" gesetzt.
      *Verifiziert: `tr/index.html`, Select mit 5 Optionen; Hinweistext `:285`;
      kein `type="checkbox"` mehr in der Datei.*

---

## C. Impressum (`impressum.html`) — vollständiger Ersatztext

- [x] **C-01** Kasten „Hinweis für den Kunden" gelöscht.
      *Verifiziert: `check-f11.mjs` Regel „Hinweis-Kasten für den Kunden" → 0 Treffer.*
- [x] **C-02 BLOCKER** Abschnitte „Fachanwaltsbezeichnung", „Fachanwaltsordnung (FAO)",
      „Steuerberatende Tätigkeit (Platzhalter)" und „EU-Streitschlichtung" ersatzlos gelöscht.
      *Verifiziert: `check-f11.mjs` Regeln „Fachanwalt" und „EU-Streitschlichtung" →
      je 0 Treffer; die Abschnittsfolge in `impressum.html:198–252` enthält sie nicht mehr.*
- [x] **C-03** Anbieterangaben nach § 5 DDG neu: Anwalts- und Steuerkanzlei Karaoglan,
      Rechtsanwalt Ömer Karaoglan (Inhaber), Rechtsanwalt Onur Kuzu, Wittelsbacherstraße 18,
      10707 Berlin. *Verifiziert: `impressum.html:198–205`
      (CMS-Anker `data-cms-block="provider_address"`).*
- [x] **C-04** Abschnitt „Berufsbezeichnung und zuständige Kammer" für **beide** Anwälte,
      Rechtsanwaltskammer Berlin mit Anschrift, Telefon und Web.
      *Verifiziert: `impressum.html:213` ff.*
- [x] **C-05** Abschnitt „Berufsrechtliche Regelungen" (BRAO, BORA, RVG, EuRAG, CCBE,
      abrufbar über brak.de). *Verifiziert: `impressum.html:224` ff.*
- [x] **C-06** Neuer Abschnitt **„Hilfeleistung in Steuersachen"** mit § 3 Nr. 1 StBerG und dem
      ausdrücklichen Satz **„Eine Bestellung als Steuerberater besteht nicht."**
      *Verifiziert: `impressum.html:227–228` (CMS-Anker `tax_consulting_note`).*
- [ ] **C-07 BLOCKER/KUNDE** **Berufshaftpflichtversicherung**: Name und Anschrift des
      Versicherers sowie räumlicher Geltungsbereich laut Police.
      **Fehlt weiterhin — Pflichtangabe nach § 5 DDG, harter Go-Live-Blocker.**
      *Der Abschnitt ist vorbereitet und markiert: `impressum.html:230–238` mit
      `BITTE PFLEGEN: Name und Anschrift des Versicherers` (`:233`,
      CMS-Anker `data-cms-block="insurer"`) und `BITTE PFLEGEN: räumlicher Geltungsbereich
      laut Police` (`:237`, CMS-Anker `data-cms="insurance_scope"`).*
- [x] **C-08** USt-IdNr. gemäß § 27a UStG: **DE410443322**.
      *Verifiziert: `impressum.html:240–242` (CMS-Anker `tax_id`).*
- [x] **C-09** Verantwortlich für journalistisch-redaktionelle Inhalte (§ 18 Abs. 2 MStV):
      Rechtsanwalt Ömer Karaoglan. *Verifiziert: `impressum.html:244` ff.*
- [x] **C-10** Abschnitt „Außergerichtliche Streitschlichtung": Schlichtungsstelle der
      Rechtsanwaltschaft (§ 191f BRAO) **plus** der Satz, dass keine Teilnahmepflicht und keine
      Teilnahmebereitschaft vor einer Verbraucherschlichtungsstelle besteht.
      *Verifiziert: `impressum.html:247–248`.*
- [x] **C-11** Abschnitt „Hinweis zu den Inhalten".
      *Verifiziert: `impressum.html:250` ff.*

---

## D. Datenschutzerklärung (`datenschutz.html`) — punktuelle Änderungen

Die Vorlage bleibt. Durch die Streichung der bisherigen Ziffer 2 (Datenschutzbeauftragter,
siehe D-03) verschiebt sich die Nummerierung: Das Dokument hat jetzt **15 statt 16 Ziffern**.
Die Fundstellen unten nennen daher die neue Nummer.

- [x] **D-01** Kasten „Hinweis für den Kunden" gelöscht.
      *Verifiziert: `check-f11.mjs` → 0 Treffer.*
- [x] **D-02** Ziffer 1 Verantwortlicher: Anwalts- und Steuerkanzlei Karaoglan, Rechtsanwalt
      Ömer Karaoglan, Wittelsbacherstraße 18, 10707 Berlin, Telefon 030 232582520,
      E-Mail info@ra-karaoglan.de. *Verifiziert: `datenschutz.html:198–206`.*
- [x] **D-03** Ziffer „Datenschutzbeauftragter" komplett gelöscht (Benennungspflicht erst ab
      i. d. R. 20 Personen, § 38 Abs. 1 BDSG).
      *Verifiziert: `grep -c "Datenschutzbeauftragte" website/datenschutz.html` → **0**.*
- [x] **D-04** Ziffer 2 (vormals 3), Satz 2 ersetzt: „Wir verarbeiten personenbezogene Daten nur,
      soweit eine Rechtsgrundlage nach Art. 6 DSGVO besteht. Die jeweilige Rechtsgrundlage
      nennen wir bei den einzelnen Verarbeitungen." *Verifiziert: `datenschutz.html:209`.*
- [ ] **D-05 BLOCKER/KUNDE** Ziffer 3 **Hosting**: Name und Anschrift des Hosters sowie
      Serverstandort fehlen. **Offen.**
      *Vorbereitet und markiert: `datenschutz.html:213`,
      `BITTE PFLEGEN: Name und Anschrift des Hosting-Anbieters sowie Serverstandort`
      (CMS-Anker `data-cms-html="host_provider_block"`). Der Satz zum AV-Vertrag nach
      Art. 28 DSGVO steht bereits.*
- [ ] **D-06 BLOCKER/KUNDE** Ziffer 4 **Server-Logfiles**: Speicherdauer laut Hoster fehlt.
      **Offen.** *Markiert: `datenschutz.html:218`,
      `BITTE PFLEGEN: Speicherdauer der Logfiles laut Hoster`.*
- [x] **D-07** Ziffer 6 Kontaktaufnahme, Absatz 2 ersetzt: Art. 6 Abs. 1 lit. b DSGVO bei
      Mandatsanbahnung, sonst lit. f; besondere Kategorien (z. B. Gesundheitsdaten nach einem
      Unfall) nach **Art. 9 Abs. 2 lit. f DSGVO**. *Verifiziert: `datenschutz.html:225–226`.*
- [~] **D-08 BLOCKER** Neuer Absatz zum Formular-System steht: Verarbeitung über das
      Redaktions- und Anfragesystem der Venture Youngs GmbH (derzeit cms.omer.ventureyoungs.de),
      AV-Vertrag, Verschwiegenheitspflicht. *Verifiziert: `datenschutz.html:227`.*
      **Teilweise, weil:** Vollständige Firmierung und Anschrift des Betreibers sowie die
      finale Live-Adresse des Systems fehlen noch — im Text als `BITTE PFLEGEN` markiert.
- [~] **D-09 KUNDE** Löschfristen: Die berufsrechtliche Frist für Handakten (sechs Jahre nach
      Ablauf des Kalenderjahres der Auftragsbeendigung, § 50 Abs. 1 BRAO) und die
      steuerrechtlichen Fristen stehen. *Verifiziert: `datenschutz.html:228`.*
      **Teilweise, weil:** Die **Löschfrist für Anfragen ohne Mandat** ist noch offen
      (`BITTE PFLEGEN: Löschfrist für Anfragen ohne Mandat, etwa sechs Monate`).
      Ebenfalls offen: Bestätigung der **Aufbewahrungsfrist für Bewerberdaten**
      (`datenschutz.html:235`).
- [x] **D-10** Ziffer 8 Bewerbungen: „§ 26 BDSG in Verbindung mit" gestrichen, ebenso der Zusatz
      „sowie Ihre Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO". Rechtsgrundlage jetzt nur
      Art. 6 Abs. 1 lit. b DSGVO (EuGH, Urt. v. 30.03.2023 – C-34/21).
      *Verifiziert: `datenschutz.html:234`. Passt zur Streichung der Einwilligungs-Checkbox
      in den Bewerbungsformularen (B-48).*
- [ ] **D-11 KUNDE** Ziffer 9 Kartenanzeige: Anschrift des Kartenanbieters, Link auf dessen
      Datenschutzerklärung und — bei Drittlandbezug — die Übermittlungsgrundlage fehlen.
      **Offen.** *Markiert: `datenschutz.html:239`. Der eingebundene Dienst ist korrekt als
      **OpenStreetMap** benannt (nicht mehr Google Maps, siehe A-14).*
- [x] **D-12** Ziffer 13 Aufsichtsbehörde: Berliner Beauftragte für Datenschutz und
      Informationsfreiheit, Alt-Moabit 59-61, 10555 Berlin, Telefon 030 13889-0,
      mailbox@datenschutz-berlin.de. *Verifiziert: `datenschutz.html:260–267`.*
- [ ] **D-13** Ziffer 14 Datensicherheit: Platzhaltersatz löschen, sobald HTTPS mit gültigem
      Zertifikat auf der Live-Domain läuft. **Offen bis Go-Live.**
      *Markiert: `datenschutz.html:271–272` (HTML-Kommentar + `BITTE PFLEGEN`-Hinweis).*
- [ ] **D-14** Ziffer 15: „Stand: [Launch-Datum]" setzen. **Offen — Launch-Datum steht nicht fest.**
      *Markiert: `datenschutz.html:275`, `BITTE PFLEGEN: Stand auf das Launch-Datum setzen`.*

---

## E. Zulieferungen des Kunden (aus dem Anhang „Offene Punkte vor Go-Live")

| Nr. | Punkt | Seite | Blocker | Status 14.09.2026 |
|-----|-------|-------|---------|-------------------|
| E-01 | **Ist Sami Matar angestellt oder externer Dienstleister mit eigenem Büro?** Bei externer Tätigkeit braucht es vor dem ersten Mandantenkontakt eine **Verschwiegenheitsvereinbarung in Textform (§ 43e BRAO)**, und die Teamdarstellung muss die Art der Zusammenarbeit erkennen lassen | Kanzlei | ja | **offen** — im Code als `BITTE PFLEGEN` verankert (`kanzlei.html:321`) |
| E-02 | **Berufshaftpflichtversicherer**: Name, Anschrift, räumlicher Geltungsbereich | Impressum | ja | **offen** (= C-07), Pflichtangabe § 5 DDG |
| E-03 | **Hoster + Serverstandort, Logfile-Speicherdauer, Kartenanbieter-Angaben, Löschfrist für Anfragen** | Datenschutz | ja | **offen** (= D-05, D-06, D-09, D-11) |
| E-04 | **Verschwiegenheitsvereinbarung (§ 43e BRAO) und AV-Vertrag mit Agentur/CMS-Betreiber** | intern | ja | **offen** — betrifft uns direkt: Venture Youngs muss AV-Vertrag + Verschwiegenheitserklärung liefern |
| E-05 | **Zwei Logovarianten** (siehe A-04) | global | ja | **offen** |
| E-06 | **Einwilligung Sami Matar** für Name und Foto, Textform, widerruflich | Kanzlei | ja | **offen** (= B-13) |
| E-07 | Spricht Sami Matar außer Deutsch und Arabisch weitere Sprachen? | Startseite | nein | **offen** — Kurzprofil nennt derzeit „Deutsch und Arabisch" (`index.html:459`) |
| E-08 | **Fotos aller drei Teammitglieder** | Kanzlei, Startseite | nein | **offen** — Bildbereich der Profile ist bis dahin ausgeblendet (`kanzlei.html:264`) |
| E-09 | Aktuelles-Block bleibt ausgeblendet, bis drei geprüfte Beiträge stehen | Startseite, Aktuelles | nein | **umgesetzt als Maßnahme** (`index.html:469–503` auskommentiert), **Sache selbst offen**: es gibt erst zwei Beiträge, beide beanstandet |

---

## F. Rückfragen an den Kunden

- [~] **F-01** **Karriere-Detailseiten.** *Vorentschieden:* Die vier Detailseiten bleiben online
      (URL-Struktur soll unverändert bleiben), werden aber aus der Karriere-Übersicht heraus nur
      noch für die drei ausgeschriebenen Stellen verlinkt. `karriere-bueromanagement.html` ist
      verwaist. **Bestätigung des Inhabers steht aus**, siehe Abschnitt I.
- [~] **F-02** **`links.html`.** *Vorentschieden:* Seite bleibt online und in der Sitemap, nur
      aus Haupt- und Mobilnavigation entfernt (A-10). **Bestätigung steht aus**, Abschnitt I.
- [x] **F-03** **Einwilligungs-Checkbox in den Bewerbungsformularen.** Umgesetzt wie empfohlen:
      dort ebenfalls gestrichen; Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, passend zu D-10.
      *Verifiziert: kein `name="datenschutz"` mehr in `karriere-*.html`.*
- [ ] **F-04** **Notfall-Mobilnummer 0176 70235142.** Bewusst **nicht** veröffentlicht, bis der
      Inhaber sie ausdrücklich freigibt (B-20). **Offen.**
- [ ] **F-05** **Sprachversprechen Arabisch.** Steht jetzt auf Startseite, Kanzlei,
      Steuerberatung und Kontakt — getragen allein von Sami Matar. Hängt an E-01 und E-06.
      Fallen die aus, müssen diese Textstellen mit weg. **Offen.**
- [~] **F-06** **Aktuelles-Beiträge.** *Vorentschieden:* depublizieren, nicht löschen — so bleibt
      die Historie erhalten und ein geprüfter Beitrag lässt sich später wieder freischalten.
      **Bestätigung steht aus**, Abschnitt I.
- [ ] **F-07** **Hero-/Bildmotive.** Eigenes Fotoshooting (Kanzlei, Team, Gebäude) oder kuratierte
      Stockbilder? Betrifft B-06 (Fassadenmotiv) und B-43 (KI-Symbolbilder). **Offen.**

---

## G. Empfohlene Umsetzungsreihenfolge (Rückblick)

Die Reihenfolge wurde am 14.09.2026 so abgearbeitet:

1. **Global zuerst** (A-01 bis A-14) — Firmierung, BGH-Subline, Navigation,
   Fachanwalt-Entfernung, Consent-Korrektur. ✔ erledigt
2. **Rechtsseiten** (C, D, B-48) — die berufs- und datenschutzrechtlichen Blocker.
   ✔ erledigt, soweit ohne Kundenzulieferung möglich
3. **Startseite und Kanzlei** (B-01 bis B-14) — Umbau von Einzel- auf Teamkanzlei. ✔ erledigt
4. **Leistungsseiten** (B-15 bis B-31). ✔ erledigt
5. **Türkei-Seiten** (B-32 bis B-34, B-52 bis B-56). ✔ erledigt
6. **Kontakt, Karriere, Aktuelles** (B-35 bis B-51) inkl. Formularfelder im Backend.
   ✔ erledigt, außer Aktuelles-Beiträge in Strapi (B-39 bis B-43)
7. **Rebuild + Audit**: `scripts/build-from-strapi.mjs`, danach `projekt-auditor` und
   `projekt-security-seo`. ⟳ läuft (Auditor arbeitet parallel an `04-Audit.md`)
8. **Go-Live erst**, wenn alle BLOCKER und die Zulieferungen aus Abschnitt E vorliegen. ✖ offen

---

## H. Umfangsabschätzung (Rückblick)

- Seiten mit vollständigem Textaustausch: **21** (+ türkische Seite + Impressum als Volltext-Ersatz)
- Rein globale Änderungen über **32 HTML-Dateien** + `404.html` + 2 Build-Vorlagen
- Strukturelle Umbauten: Team-Block Startseite, drei Profile auf `kanzlei.html`, Navigation
  mobil, Formularfelder Kontakt/Termin, Kartenraster von drei Übersichtsseiten,
  Impressum-Neubau, 14 Änderungen in der Datenschutzerklärung
- Tatsächlicher Diff: **36 Dateien, +3.765 / −2.290 Zeilen** (`git diff --stat website/`)

---

## I. Vorab getroffene Entscheidungen — der Inhaber kann jede davon kippen

Bei den folgenden Punkten gab der Kundentext keine eindeutige Antwort. Wir haben entschieden,
um nicht zu blockieren. Jede Entscheidung ist umkehrbar; der Aufwand steht dabei.

| # | Punkt | Was wir entschieden haben | Warum | Aufwand einer Umkehr |
|---|-------|---------------------------|-------|----------------------|
| I-1 | **Bewerbungs-E-Mail** | `bewerbung@ra-karaoglan.de` → **`info@ra-karaoglan.de`** auf allen fünf Karriere-Seiten | Der Kundentext nennt ausdrücklich `info@ra-karaoglan.de` als Bewerbungsadresse | gering (Suchen/Ersetzen, 5 Dateien) |
| I-2 | **„Samstag & Sonntag – geschlossen"** | Zeile aus den Bürozeiten **entfernt** | Der Kundentext listet nur Mo–Do und Fr. Die Regel „Was hier nicht steht, fliegt raus" erfasst die Zeile | gering (1 Tabellenzeile in `kontakt.html`) |
| I-3 | **Stelle „Steuerfachangestellte (m/w/d)"** | Übersicht führt sie als **reguläre Stelle**, die verlinkte Detailseite ist aber weiterhin eine **Ausbildungsanzeige** | Der Kundentext nennt sie nicht als Ausbildung, die Bestandsseite schon. Wir haben beides so gelassen, statt zu raten | **Rückfrage nötig:** Sucht die Kanzlei eine erfahrene Kraft oder eine Auszubildende? Je nach Antwort ist die Detailseite neu zu texten (mittlerer Aufwand) |
| I-4 | **„Wirtschaftsprüfung"** | Begriff aus `karriere-werkstudent.html` **entfernt** | Geschützte Berufsbezeichnung nach WPO. Die Kanzlei ist keine Wirtschaftsprüfungsgesellschaft — die Nennung wäre irreführend und berufsrechtlich angreifbar | sollte nicht umgekehrt werden |
| I-5 | **Hero-Alt-Text Startseite** | „Schreibtisch der Kanzlei mit Blick auf die **Fassade eines Berliner Altbaus**" statt nur „Fassade eines Berliner Altbaus" | Das vorhandene Bild zeigt einen Schreibtisch. Ein Alt-Text muss beschreiben, was tatsächlich zu sehen ist | Für ein reines Fassadenmotiv braucht es ein **neues Bild** (Shooting oder Stock) — siehe F-07 |
| I-6 | **Kartenkoordinaten** | **52.49537 / 13.30941** (Geokodierung der Adresse über OpenStreetMap/Nominatim) statt der im Kundentext genannten 52.4977 / 13.3067 | Die genannten Werte liegen rund **270 m** neben der Wittelsbacherstraße 18. Ein Marker, der auf den Nachbarblock zeigt, ist für Mandanten schlechter als einer, der stimmt | gering (zwei Zahlen in `kontakt.html:500` und `:505`) |
| I-7 | **Karriere-Detailseiten und `links.html`** | Bleiben **online**, nur aus der Navigation genommen | „URL-Struktur bleibt unverändert" schlägt „Was hier nicht steht, fliegt raus". Gelöschte URLs kosten Rankings und erzeugen 404er | gering (Löschen + Weiterleitungen) — aber dann bitte mit 301 auf `karriere.html` |
| I-8 | **Aktuelles-Beiträge** | Werden **depubliziert, nicht gelöscht** | Depublizieren ist reversibel. Ein Beitrag, der nur fachlich nachgeschärft werden muss, ist so in Minuten wieder online | gering |
| I-9 | **Stelle „Büromanagement"** | Nicht mehr ausgeschrieben: aus der Übersicht genommen, `validThrough` im JSON-LD auf **2026-09-13** gesetzt, Seite bleibt erreichbar | Der Kundentext nennt nur drei Stellen. Ein abgelaufenes `validThrough` nimmt die Anzeige korrekt aus Google for Jobs, ohne die URL zu töten | gering |
| I-10 | **Notfall-Mobilnummer** | **Nicht veröffentlicht** | Eine private Mobilnummer auf einer öffentlichen Seite ist eine Entscheidung, die nur der Inhaber treffen kann. Die Stellen sind vorbereitet (`BITTE PFLEGEN`) | gering (zwei Textstellen) |

---

## J. Stand der Umsetzung 14.09.2026

### Zahlen

| Abschnitt | Punkte | erledigt `[x]` | teilweise `[~]` | offen `[ ]` |
|-----------|-------:|---------------:|----------------:|------------:|
| A — Global | 14 | 13 | 0 | 1 |
| B — Seiten | 56 | 46 | 3 | 7 |
| C — Impressum | 11 | 10 | 0 | 1 |
| D — Datenschutz | 14 | 7 | 2 | 5 |
| **Summe A–D** | **95** | **76** | **5** | **14** |
| E — Zulieferungen Kunde | 9 | 0 | 1 | 8 |
| F — Rückfragen | 7 | 1 | 3 | 3 |

Das entspricht **80 % der inhaltlichen Punkte (A–D) erledigt**. Die verbleibenden 19 Punkte
in A–D hängen fast vollständig an Angaben, die nur der Inhaber oder sein Versicherer/Hoster
liefern kann — nicht an Umsetzungsaufwand.

### Was den Go-Live blockiert

**Harte Blocker (rechtlich zwingend, ohne sie darf die Seite nicht live):**

1. **C-07 / E-02 — Berufshaftpflichtversicherung.** Name, Anschrift und räumlicher
   Geltungsbereich des Versicherers. Pflichtangabe nach § 5 DDG in Verbindung mit
   § 51 BRAO. Abmahnfähig. *Kundenstatus: „wird gemacht".*
2. **D-05 / D-06 / E-03 — Hoster, Serverstandort, Logfile-Speicherdauer.** Pflichtangaben
   nach Art. 13 DSGVO.
3. **D-11 / E-03 — Kartenanbieter** mit Anschrift, Link auf dessen Datenschutzerklärung und
   Übermittlungsgrundlage bei Drittlandbezug.
4. **D-08 — Formular-System:** vollständige Firmierung und Anschrift des Betreibers sowie die
   finale Live-Adresse des Systems.
5. **D-09 / E-03 — Löschfrist** für Anfragen ohne Mandat, plus Bestätigung der
   Aufbewahrungsfrist für Bewerberdaten.
6. **B-13 / E-06 — Einwilligung von Sami Matar in Textform** für Name, Funktion und Foto.
   Ohne sie darf das Profil nicht online.
7. **E-01 — Klärung, ob Sami Matar angestellt oder externer Dienstleister ist.** Bei externer
   Tätigkeit ist vor dem ersten Mandantenkontakt eine Verschwiegenheitsvereinbarung in Textform
   nach § 43e BRAO nötig, und die Teamdarstellung muss die Art der Zusammenarbeit erkennen lassen.
   Hängt zusammen mit F-05 (Sprachversprechen Arabisch).
8. **E-04 — AV-Vertrag und Verschwiegenheitserklärung** zwischen Kanzlei und Venture Youngs.
   *Das liegt bei uns, nicht beim Kunden.*
9. **A-04 / E-05 — Zwei Logovarianten.** Der Steuerzusatz darf nach der BGH-Entscheidung nie
   ohne Berufsbezeichnung erscheinen. Auf der Website ist das über `.logo__sub--traeger` gelöst;
   für Favicon, Social-Avatar, Stempel und Druck fehlt die kompakte Variante ohne Steuerzusatz.

**Weiche Blocker (vor dem Launch zu erledigen, aber kein Rechtsverstoß):**

10. **D-14 / B-42 — Launch-Datum** für „Stand" in der Datenschutzerklärung und für den
    Aktuelles-Beitrag „Unser neuer Bereich Aktuelles ist online".
11. **D-13 — HTTPS** auf der Live-Domain mit gültigem Zertifikat, danach den Platzhaltersatz
    in Ziffer 14 entfernen.
12. **B-39 bis B-41 — drei beanstandete Aktuelles-Beiträge** im Produktiv-Strapi depublizieren
    bzw. fachlich überarbeiten. B-41 ist lokal noch veröffentlicht und nennt eine Frist,
    die am 31.07.2026 abgelaufen ist.
13. **E-08 — Fotos aller drei Teammitglieder.** Solange sie fehlen, bleibt der Bildbereich
    der Profile ausgeblendet — die Seite funktioniert, wirkt aber unfertig.
14. **B-43 / F-07 — Bildkonzept**: KI-Symbolbilder mit Flaggen und Finanzsymbolen ersetzen,
    Fassadenmotiv für den Hero beschaffen.
15. **B-47 — Datei-Upload der Formulare**: Der Hinweistext verspricht einen Upload, das
    Frontend verwirft Dateien derzeit stillschweigend. Ein Backend-Lauf arbeitet daran
    (`03-Backlog.md`, F11-N1).
16. **Rechtstexte gegen den Strapi-Rebuild absichern** (`03-Backlog.md`, F11-N2): Solange die
    Felder `legal-impressum.content_block` und `legal-datenschutz.body` im Produktiv-Strapi
    nicht auf Fassung 11 gezogen sind, kann der nächste Rebuild Impressum und Datenschutz
    überschreiben. Ein CMS-Lauf arbeitet daran.

**Nicht blockierend, aber offen:** E-07 (weitere Sprachen von Sami Matar), F-01/F-02/F-06
(Bestätigung der vorentschiedenen Punkte, siehe Abschnitt I), A-02 (SEO-Titel über 60 Zeichen).

### Einschätzung

Der Textteil der Fassung 11 ist vollständig eingearbeitet. Die berufsrechtlich kritischen
Punkte — Firmierung, BGH-Auflage, Streichung der Fachanwaltsbezeichnung, unzulässige
Werbeaussagen auf der Türkei-Strecke und im türkischen Text, Einwilligungs-Checkbox — sind
erledigt und maschinell gegengeprüft.

Was bleibt, ist **kein Umsetzungs-, sondern ein Zulieferungsproblem**. Die neun harten Blocker
sind ausnahmslos Angaben, die von außen kommen müssen: vom Versicherer, vom Hoster, von
Sami Matar, vom Grafiker — und in einem Fall (E-04) von uns selbst. Sobald sie vorliegen,
ist der Einbau eine Sache von Stunden, nicht von Tagen. Die Stellen sind im Code bereits
vorbereitet und mit `BITTE PFLEGEN` markiert, sodass sie sich per Suche auffinden lassen:

```
grep -rn "BITTE PFLEGEN" website/
```

**Empfehlung:** Die neun harten Blocker als eine Liste an den Inhaber geben und einen Termin
setzen. Ohne sie ist ein Go-Live-Datum nicht seriös planbar.
