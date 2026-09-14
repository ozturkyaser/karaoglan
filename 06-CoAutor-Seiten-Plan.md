# Plan — Co-Autor erstellt per Eingabe ganze neue Website-Seiten

**Kunde:** omerkara (RA/StB Ömer Karaoglan)
**Auftrag (Inhaber, 2026-06-17, erneut präzisiert):** Der Kunde tippt dem Co-Autor
etwas wie *„Erstelle eine neue 'Errungenschaften'-Seite, auf der alle meine bisher
in meinem Sinne abgelaufenen Fälle aufgelistet werden"* ein — mit **„Seite" ist eine
fertige Website-Seite (HTML/CSS/JS) gemeint**. Der Co-Autor soll die Seite **anlegen
und mit Inhalt füllen**, und auf den **bestehenden Seiten** sollen an passenden Stellen
**Buttons auf die neue Seite verweisen**. Frage des Inhabers: Kann eine Seite in Strapi
„virtuell" existieren (in Strapi vorhanden, aber **nicht** als HTML-Datei auf der Platte)?
**Status:** Nur Plan — keine Umsetzung. Wartet auf Inhaber-Freigabe.
**Bezug:** `scripts/build-from-strapi.mjs` (Builder), `cms/src/api/*` (Content-Types),
`cms/src/api/nav-item/...` (Navigation), `cms/src/plugins/ai-rewrite/server/tools.js`
(`create_entry`/`update_entry`/`publish_entry`), Memory [[news-bereich-aktuelles]],
[[static-frontend-auto-rebuild]], [[legal-pages-cms-wiring]], [[strapi-build-oom-venture-demo]].

---

## 0. Ja — ich verstehe den Wunsch. Und die gute Nachricht zur „virtuellen Datei"

Der Kunde will **keine** Datentypen im Hintergrund basteln. Er will in einem Satz eine
**ganze neue, sichtbare Unterseite** entstehen lassen und von woanders darauf verlinken.

**Zur Kernfrage „virtuelle Seite in Strapi ohne HTML-Datei":** Genau so funktioniert die
Seite hier — und das Muster ist im Projekt **schon gebaut**. Beim News-Bereich „Aktuelles"
existiert jeder Beitrag nur als **Datensatz in Strapi**. Eine echte HTML-Datei
(`aktuelles-<slug>.html`) entsteht **erst beim Build** aus einer generischen Vorlage
(`website/_aktuelles-detail.html`) — automatisch nach jedem Veröffentlichen
(Auto-Rebuild, ~10–15 s, [[static-frontend-auto-rebuild]]).

→ **Die Seite „lebt" in Strapi als Daten; die HTML-Datei wird nur zum Auslieferzeitpunkt
materialisiert.** Das ist exakt die „virtuelle Datei", die der Inhaber meint — nur dass
sie am Ende doch als statische, schnelle, suchmaschinen­freundliche Datei ausgeliefert
wird (gut für eine Kanzlei).

**Bewusst NICHT empfohlen:** den Co-Autor frei HTML/CSS/JS-Dateien auf die Platte
schreiben lassen. Das würde (a) die einheitliche Kanzlei-CI zerstören, (b) ein
XSS-/Sicherheitsrisiko schaffen (berufsrechtlich sensible Kanzlei), (c) beim nächsten
Deploy via `rsync --delete` verschwinden. Wir liefern denselben Nutzen **sicher**.

---

## 1. Warum der vorige Plan (Content-Type-Builder) hier nicht der richtige Hebel ist

Der vorige `06`-Plan drehte sich um das **Anlegen neuer Datentypen** im
Content-Type-Builder — und musste ehrlich einräumen (§5 alt): ein so erfundener Typ
erscheint **nicht** auf der öffentlichen Website. Genau die Website-Sichtbarkeit ist aber
jetzt der **eigentliche Kundenwunsch**.

**Das Beispiel des Inhabers braucht den Content-Type-Builder gar nicht.** „Eine
Errungenschaften-Seite mit einer Liste von Fällen" ist kein neuer *Datentyp*, sondern ein
neuer *Inhalt* in einem **generischen Seiten-Typ**. Wir bauen also **einmalig** durch einen
Entwickler einen generischen „Seite"-Baukasten plus einen generischen Renderer — und ab
dann legt der Co-Autor **beliebig viele** neue Seiten an, **ohne** je wieder einen
Entwickler oder einen riskanten Live-Schema-Eingriff zu brauchen.

Das entschärft alle Härten des vorigen Plans auf einen Schlag: **kein** Aufweichen der
Schema-Sperre, **kein** Live-Restart, **kein** OOM-gefährdeter Admin-Build, **kein**
Schema-vs-`rsync`-Persistenzproblem. Die Werkzeuge `create_entry`/`update_entry`/
`publish_entry` des Companions funktionieren **heute schon** generisch auf jedem
Content-Type (`tools.js:216/230/258`).

---

## 2. Lösung — Generischer „Custom-Page"-Baukasten + einmaliger Renderer

### Baustein 1 — Neuer Collection-Type `custom-page` (einmalig durch Entwickler)
Eine Sammlung, in der **jeder Eintrag = eine Website-Seite** ist. Felder (Entwurf):

| Feld | Typ | Zweck |
|---|---|---|
| `title` | string (required) | H1 + `<title>` |
| `slug` | uid (aus title) | ergibt `<slug>.html` (z. B. `errungenschaften.html`) |
| `hero_overline` | string | Etikett über der H1 |
| `intro` | text | Lead-Absatz |
| `blocks` | **Dynamic Zone** | flexibler Inhalt (s. u.) |
| `seo` | component `seo.seo-meta` | Meta-Title/Description (wie bei News) |
| `nav_label` | string (optional) | wenn gesetzt → automatisch in die Navigation |
| `nav_area` | enum (optional) | header / footer-* / mega-menu — wohin der Link soll |

**Block-Typen in der Dynamic Zone** (decken den Kundenfall ab, ohne Freihand-HTML):
- `rich-text` (Fließtext), `card-grid` (Kachel-Liste — z. B. „abgeschlossene Fälle"),
  `table` (Tabelle), `accordion` (FAQ — Komponente existiert bereits:
  `components/blocks/accordion-group.json`), `cta-band` (Abschluss-Aufruf),
  `feature-list` (Aufzählung mit Icons).
- Eine „Errungenschaften"-Seite = `intro` + ein `card-grid`/`table` mit den Fällen.

### Baustein 2 — Generische Vorlage `website/_custom-page.html`
Ein einziges HTML-Skelett in Kanzlei-CI (Header/Footer kommen ohnehin global aus
`injectGlobals`). Pro Block-Typ ein kleines Markup-Teilstück — analog zu
`_aktuelles-detail.html`.

### Baustein 3 — Generischer `buildCustomPages(shared)` in `build-from-strapi.mjs`
Einmalig ergänzt, neben `buildNews` (`build-from-strapi.mjs:754`) und im `main()`-Lauf
(`:1067 ff.`) registriert. Lädt alle veröffentlichten `custom-page`-Einträge, klont das
Skelett, rendert die Blocks und schreibt `<slug>.html`. Danach gilt: **jede** künftige
KI-Seite wird **automatisch** mitgebaut — ohne weiteren Entwickler-Eingriff.

→ Damit ist die „virtuelle Seite" real: Daten in Strapi, Datei beim Auto-Rebuild.

---

## 3. Buttons auf bestehenden Seiten → das ist schon fast gelöst

Der Inhaber will Verweise von bestehenden Seiten auf die neue Seite. Dafür gibt es zwei
Wege, beide ohne neue Mechanik:

**(A) Navigation (empfohlen, voll automatisch).** Die Navigation ist bereits
CMS-getrieben: `nav-item`-Einträge mit `target_slug` werden auf **allen** Seiten in
Header/Footer/Mega-Menü gerendert (`injectGlobals`, `build-from-strapi.mjs:298`). Setzt der
Co-Autor beim Anlegen `nav_label` + `nav_area` (oder legt direkt einen `nav-item` via
`create_entry` an), erscheint der Link **site-weit** auf jeder bestehenden Seite. Genau das
meint „Buttons an passenden Stellen".

**(B) Inline-CTA auf einer bestimmten Seite (optional).** Soll z. B. mitten auf der
Startseite ein Button „Unsere Errungenschaften" stehen, braucht die jeweilige
Bestandsseite eine **CMS-pflegbare Verweis-Stelle**. Heute sind die Bestandsseiten
(`buildHome`, `buildKanzlei` …) fest verdrahtet. Sauberster Weg: ein optionaler
`related_cta`-Block (Ziel-Slug + Button-Text) pro Bestandsseite, den der Renderer an
definierter Stelle einsetzt. Das ist etwas mehr Entwickler-Arbeit pro Bestandsseite und
sollte **kuratiert** bleiben, damit das Layout konsistent bleibt — daher als optionaler
Ausbau ausgewiesen, nicht als Pflicht.

---

## 4. Was der Co-Autor dann tatsächlich tut (Ablauf am Beispiel)

Kunde tippt: *„Erstelle eine 'Errungenschaften'-Seite mit meinen erfolgreich
abgeschlossenen Fällen und verlinke sie im Footer."* Der Companion:
1. `create_entry` auf `custom-page`: `title='Errungenschaften'`, `slug='errungenschaften'`,
   `intro=…`, `blocks=[card-grid mit den Fällen]`, `nav_label='Errungenschaften'`,
   `nav_area='footer-kanzlei'`.
2. `publish_entry` → Auto-Rebuild materialisiert `errungenschaften.html` **und** den
   Footer-Link auf allen Seiten.
3. Meldung an den Kunden: „Seite erstellt und im Footer verlinkt — in ~15 s live."

Inhaltliche Fälle kann der Kunde diktieren oder vom Co-Autor formulieren lassen
(generische Tool-Nutzung, [[news-bereich-aktuelles]]). Kein Schema-Eingriff, kein Restart.

---

## 5. Leitplanken (berufsrechtlich sensible Kanzlei)

- **Keine Freihand-HTML/JS** durch die KI — nur die definierten Block-Typen
  (kein Skript-Injektion, CI bleibt konsistent).
- **Schutzfelder bleiben tabu:** Impressum/Datenschutz/Kontaktdaten/Stammdaten bleiben
  hart gesperrt ([[legal-pages-cms-wiring]], `global-setting` = HART-GESPERRT).
- **Reservierte Slugs sperren:** der Co-Autor darf keine `custom-page` mit Slug bestehender
  Seiten anlegen (`index`, `kanzlei`, `kontakt`, `impressum`, `datenschutz`, `recht*`,
  `steuer*`, `aktuelles*` …) — sonst würde er eine kuratierte Seite überbauen.
- **Audit-Log** greift für jede `create/update/publish`-Aktion bereits (`persistAuditTrail`).
- **Optional:** Veröffentlichung neuer Seiten an die Admin-Rolle binden, Redakteure nur
  Entwurf.

---

## 6. Umsetzungsschritte (wenn freigegeben — NOCH NICHT ausführen)

1. **`custom-page`-Collection** + Block-Komponenten im Repo anlegen
   (`cms/src/api/custom-page/...`, `cms/src/components/blocks/...`). Versioniert im Repo —
   kein Live-CTB nötig.
2. **Vorlage** `website/_custom-page.html` in Kanzlei-CI erstellen.
3. **`buildCustomPages(shared)`** in `build-from-strapi.mjs` ergänzen + in `loadShared`
   (`:384`) und `main()` (`:1067`) einhängen; Block-Renderer je Typ.
4. **Companion-Prompt** (`companion-prompt.js`) ergänzen: wann eine neue Seite (statt
   neuer Eintrag) sinnvoll ist, welche Blocks es gibt, Slug-/Schutzregeln, dass
   `nav_label`/`nav_area` automatisch verlinkt.
5. **Reservierte-Slug-Guard** im Companion (`create_entry`/`update_entry` auf
   `custom-page`).
6. **Optional (Baustein 3B):** `related_cta`-Block für ausgewählte Bestandsseiten.
7. **Rollout** nach bekanntem Muster: Repo→Droplet, `companions.sh`, **einmaliger**
   Strapi-Neustart (legt `custom_pages`-Tabelle an — wie bei News), Frontend-Rebuild.
   **Gezielt**, kein Voll-Seed ([[news-bereich-aktuelles]]). OOM beachten
   ([[strapi-build-oom-venture-demo]]); ein Admin-Build ist **nicht** nötig, da nur ein
   normaler Content-Type dazukommt.
8. **Smoke-Test:** über den Companion eine Test-Seite anlegen + verlinken, veröffentlichen,
   prüfen dass `<slug>.html` + Navigationslink live erscheinen, Deploy-Persistenz (Repo).
9. **Kurz-Schulung:** „Seite per Co-Autor beschreiben → veröffentlichen → ist verlinkt live."

---

## 7. Abgrenzung — was dieser Weg liefert / nicht liefert

- **Liefert:** Der Kunde lässt per Eingabe **vollwertige, sichtbare, verlinkte**
  Unterseiten in Kanzlei-CI entstehen — beliebig viele, ohne Entwickler, ohne Schema-Risiko.
  Das ist exakt das Beispiel des Inhabers.
- **Liefert nicht:** völlig frei gestaltete Layouts mit beliebigem HTML/CSS/JS pro Seite.
  Das ist bewusst ausgeschlossen (CI, Sicherheit, Kanzlei). Wer ein neues Layout-Muster
  will, bekommt es als **neuen Block-Typ** (einmalig vom Entwickler), den dann wieder alle
  KI-Seiten nutzen können.
- **Inline-Buttons mitten auf einzelnen Bestandsseiten** (Baustein 3B) sind ein optionaler
  Ausbau; die **site-weite Verlinkung über die Navigation** (3A) ist sofort dabei.

---

## 8. Entscheidungen für den Inhaber

1. **Diesen Weg umsetzen?** (Empfehlung **ja** — er trifft den Kundenwunsch direkt und
   sicher, ganz ohne Live-Schema-Eingriff.)
2. **Block-Umfang v1:** Reichen `rich-text`, `card-grid`, `table`, `accordion`, `cta-band`,
   `feature-list`? Fehlt ein Muster, das du beim Kunden erwartest?
3. **Inline-Buttons (3B):** Nur Navigation (3A, automatisch) — oder zusätzlich pro
   ausgewählter Bestandsseite ein platzierter CTA-Button (mehr Kuratierungsaufwand)?
4. **Veröffentlichungsrecht:** Darf jeder Companion-Nutzer neue Seiten veröffentlichen,
   oder nur Admin (Redakteure nur Entwurf)?

Nach deiner Entscheidung setze ich den gewählten Pfad um und rolle ihn nach dem bekannten
Muster aufs Live-System aus.
