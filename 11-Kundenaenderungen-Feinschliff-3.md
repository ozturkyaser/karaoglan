# Kunden-Änderungswünsche — „Internetseite – Feinschliff 3"

**Quelle:** `_uploads/mu5yett4-0-Internetseite_-_Feinschliff_3.rtf` (hochgeladen 17.09.2026)
**Erfasst und umgesetzt am:** 17.09.2026
**Bezug:** `09-Kundenaenderungen-Fassung-11.md`, `10-Offene-Zulieferungen-Inhaber.md`, `03-Backlog.md`, `website/`
**Gegenprobe:** `node scripts/check-f12.mjs` (neu) und `node scripts/check-f11.mjs` (angepasst)

---

## 0. Wie das Dokument zu lesen ist

Das RTF ist **kein Fließtext-Auftrag, sondern ein markiertes Arbeitsdokument**. Entscheidend
ist die Formatierung, die beim reinen Text-Export verloren geht: Das Dokument enthält
**neun durchgestrichene Passagen**. Durchgestrichen heißt: *das will der Mandant doch nicht*.

Ausgelesen wurden die Streichungen direkt aus dem RTF-Quelltext (`\strike`-Läufe), nicht aus
der Textvorschau — die Vorschau zeigt gestrichenen und gültigen Text identisch an. Wer das
Dokument nur per Copy-&-Paste liest, setzt fünf Streichungen als neuen Text um. Merksatz für
den nächsten Durchgang: **RTF/DOCX des Mandanten immer auf `\strike` bzw. `<w:strike>` prüfen.**

Zweite Leseregel: Das Dokument ist aus einer **älteren** eigenen Textfassung des Mandanten
fortgeschrieben. An einzelnen Stellen steht darin noch die alte Firmierung
„Rechts- und Steuerkanzlei Karaoglan". Das ist **kein Widerruf** der Fassung-11-Entscheidung —
die Umbenennung in „Anwalts- und Steuerkanzlei Karaoglan" beruht auf der BGH-Firmierungsauflage
(A-01, BLOCKER) und bleibt. Übernommen wurde deshalb der *Satzbau* des Mandanten, nicht die
alte Firmierung.

---

## 1. Die neun Streichungen

| # | Gestrichene Passage | Stand vorher | Umsetzung |
|---|---|---|---|
| **F12-1** | „Rechtsanwälte KARAOGLAN und KUZU" (Zusatz am Logo) | stand als `.logo__sub--traeger` in Header, Mobilnavigation **und** Footer | **entfernt in Header + Mobilnavigation** auf allen 31 Seiten. **Im Footer bleibt sie stehen** — siehe § 3. |
| **F12-2** | „Fachanwalt für Steuerrecht" | war bereits mit Fassung 11 ersatzlos gestrichen | **nichts zu tun.** Der Mandant hat die Streichung in seinem Dokument nachgezogen. Die heutige Vertrauensleiste trägt die in Fassung 11 ausdrücklich vorgegebene Ersatzformulierung „Tätigkeitsschwerpunkt Steuerrecht" — die **bleibt** (siehe Rückfrage R-2). |
| **F12-3** | „Mietrecht: Mieterhöhung, Betriebskosten und Mängel" | Listenpunkt auf `recht-zivilrecht.html` | **entfernt.** Mietrecht wird nicht mehr als Leistung beworben. |
| **F12-4** | Kasten „Zielgruppe / Für wen ist diese Leistung relevant?" mit vier Punkten | war **nie gebaut** | **nichts zu tun** — der Kasten wird auch nicht nachgebaut. `check-f12.mjs` hält das fest, damit er nicht versehentlich später entsteht. |
| **F12-5** | „Steuerberatung" | eigene Spalte im Mega-Menü, Gruppe in der Mobilnavigation, Footer-Link, Brotkrümel- und Overline-Label auf fünf Seiten | **als Navigations- und Bereichslabel vollständig entfernt** — siehe § 2. |

(Die Streichungen F12-4 umfassen fünf einzelne `\strike`-Läufe: Überschrift plus vier
Aufzählungspunkte. Zusammen mit F12-1, F12-2, F12-3 und F12-5 ergibt das die neun Läufe.)

---

## 2. „Steuerberatung" — der größte Eingriff

Der Mandant hat das Label gestrichen und gleichzeitig skizziert, wo die Inhalte künftig hängen:

> → Recht → Steuern
> &nbsp;&nbsp;&nbsp;&nbsp;→ Steuererklärungen
> → Für Unternehmer (Lohnbuchführung, Finanzbuchführung, Jahresabschluss etc.)
> *Hier einfach Buttons wie bei Handels- & Gesellschaftsrecht statt Text, weil der Text bei
> Lohnbuchführung, Finanzbuchführung, Jahresabschluss nicht ausführlich ist*
> ~~→ Steuerberatung~~

Das passt zur berufsrechtlichen Lage: Die Kanzlei ist **nicht als Steuerberater bestellt**
(so steht es auch im Impressum). Ein eigener Menübereich „Steuerberatung" erzeugt genau die
Anmutung, die Fassung 11 schon per Prüfregel ausgeschlossen hat.

**Umgesetzt:**

- Mega-Menü: Spalte „Steuerberatung" entfernt → drei Spalten (Recht · Steuern · Türkei-Bezug).
  CSS `grid-template-columns` von `repeat(4, 1fr)` auf `repeat(3, 1fr)`, Menübreite
  1080 px → 860 px (`assets/css/components.css`).
- Mobilnavigation: Gruppe „Steuerberatung" samt Übersichtslink entfernt.
- Footer, Spalte „Leistungen": Eintrag „Steuerberatung" entfernt (bleibt: Recht, Steuern, Türkei-Bezug).
- **„Steuererklärung" hängt jetzt unter „Steuern"** — in Mega-Menü und Mobilnavigation.
- Brotkrümel der vier Unterseiten: Zwischenstufe „Steuerberatung" → **„Steuern"** (`steuern.html`),
  gleichlautend in der JSON-LD-`BreadcrumbList`.
- Overline über dem Fließtext dieser Seiten: „Steuerberatung" → **„Steuern & Buchhaltung"**
  (Formulierung aus dem Kundendokument selbst, dort die Überschrift über Sami Matars Profil).
- „Verwandte Leistungen" auf `recht-handels-gesellschaftsrecht.html` und
  `steuern-allgemeines-steuerrecht.html`: Kachel „Steuerberatung" → **„Laufende steuerliche Betreuung"**
  (= H1 der Zielseite).
- Neuer Abschnitt **„Für Unternehmer"** auf `steuerberatung-steuererklaerung.html` mit drei
  anklickbaren Karten im Stil von Handels- & Gesellschaftsrecht → Lohnbuchführung,
  Finanzbuchführung, Jahresabschluss.

**Beim Sichttest aufgefallen:** Das KI-Bild im Kopfbereich von `kanzlei.html` zeigt Aktenordner
mit den aufgedruckten Wörtern „STEUERBERATUNG / STEUERSTRATEGIE / STEUERPLANUNG". Das Wort steht
damit weiter im Bild, obwohl es aus der Navigation entfernt wurde. Ein Bild lässt sich nicht
umtexten — das gehört zum ohnehin offenen Punkt **B-43 / F-07** (Ersatz der KI-Symbolbilder).

**Bewusst *nicht* getan:** Keine Seite gelöscht, keine URL geändert, keine Weiterleitung gesetzt.
`steuerberatung.html` und die drei dünnen Unterseiten bleiben online und in der Sitemap —
Fassung 11 schreibt „URL-Struktur bleibt unverändert" fest. `steuerberatung.html` ist ab sofort
**nicht mehr im Menü** verlinkt (gleiche Behandlung wie `links.html`), die drei Unterseiten
werden über die neuen Buttons erreicht.

---

## 3. Der Logo-Zusatz und die BGH-Auflage

Die gestrichene Zeile „Rechtsanwälte Karaoglan und Kuzu" ist kein gewöhnlicher Designzusatz:
Sie ist eines der beiden Pflichtelemente aus **A-03 (BLOCKER)**, mit denen die
BGH-Firmierungsauflage (BGH, Urt. v. 19.04.2001 – I ZR 46/99) erfüllt wird. Wer sich
„Steuerkanzlei" nennt, muss die dahinterstehenden Berufsträger erkennbar machen.

Der Mandant hat die Zeile **am Kopf-Logo** gestrichen — mehr zeigt sein Dokument an dieser
Stelle nicht. Umgesetzt wurde deshalb der kleinstmögliche Eingriff:

- **entfernt** aus Kopfzeile und Mobilnavigation (dort stand sie sichtbar am Logo),
- **erhalten** im Footer-Logo **und** in der Berufsträgerzeile
  „Rechtsanwalt Ömer Karaoglan | Rechtsanwalt Onur Kuzu" direkt darunter,
- **erhalten** in `og:site_name` und im Impressum.

Damit nennt **weiterhin jede einzelne Seite** die Berufsträger — die Auflage bleibt erfüllt,
der optische Wunsch ist umgesetzt. `check-f11.mjs` prüft die Subline jetzt gezielt **im Footer**
statt irgendwo im Dokument, damit die Pflichtprüfung nicht stillschweigend durchrutscht.

> **Zu wissen für den Inhaber:** Das ist eine bewusste Abwägung, keine Formalie. Wenn der
> Mandant den Zusatz auch aus dem Footer haben will, ist das eine Frage an seine
> Rechtsanwaltskammer, nicht an uns — dann bliebe nur noch das Impressum als Fundstelle.

---

## 4. Textliche Feinschliffe (nicht gestrichen, sondern neu formuliert)

### 4.1 `index.html`

| Stelle | Neu |
|---|---|
| „Aus einer Hand", Absatz 1 | „Herzlich willkommen in der Anwalts- und Steuerkanzlei Karaoglan. Wir beraten und vertreten Sie in betrieblichen und privaten Rechts-, Steuer- und Gestaltungsfragen." |
| „Aus einer Hand", Schluss | Die zwei kurzen Absätze („Wo es sinnvoll ist …", „Für Spezialfragen …") ersetzt durch den Absatz zur Verknüpfung von Recht und Steuern samt Zusammenarbeit mit Steuerberatern und Wirtschaftsprüfern. Der Absatz mit den konkreten Beispielen (Aufhebungsvertrag, GmbH-Anteile) **bleibt** — er widerspricht nichts und trägt die Seite. |
| Untertitel „Beratungsbereiche der Kanzlei" | „Rechtliche und steuerliche Beratung für Unternehmen und Privatpersonen. Wir beraten vorausschauend, entwickeln tragfähige Lösungen und vertreten Ihre Interessen konsequent – außergerichtlich sowie vor Gerichten und Behörden." (vorher: „Vier Schwerpunkte für Unternehmen und Privatpersonen.") |
| Karriere-Teaser | „Wir suchen qualifizierte und engagierte Verstärkung für unser Team – insbesondere im Bereich Steuern und Buchhaltung. Sie erwartet ein modernes Arbeitsumfeld …" |
| Karte „Steuerliches Fachwissen" | „… Wir zeigen Ihnen nicht nur Pflichten auf, sondern auch Wege, Ihre steuerliche Situation rechtssicher zu gestalten." |
| Team-Teaser Ömer Karaoglan | „Steuerrecht, Gesellschaftsrecht und Strafrecht sowie Sachverhalte mit Türkei-Bezug." |
| Team-Teaser Sami Matar | „Spricht Deutsch, Arabisch und Englisch." |

### 4.2 `kanzlei.html`

- Die drei Absätze unter „Recht und Steuern zusammen gedacht" wörtlich nach Kundenfassung.
- **Ömer Karaoglan:** „Seine Schwerpunkte liegen im Steuer- und Gesellschaftsrecht sowie im
  **Strafrecht**." — bisher stand dort „… und der deutsch-türkische Rechts- und
  Wirtschaftsverkehr". Siehe Rückfrage R-3.
- **Onur Kuzu:** „… im Arbeitsrecht, im Zivilrecht und im **Verkehrsrecht**" (bisher
  „Unfallregulierung"); Referendariat jetzt ausdrücklich **mit Station am Amtsgericht Wedding**.
- **Sami Matar:** spricht „Deutsch, Arabisch **und Englisch**" — in Fließtext und Stationen-Liste.
  Damit ist der offene Punkt **E-07** aus `10-Offene-Zulieferungen-Inhaber.md` beantwortet.

### 4.2b `recht-zivilrecht.html`

Der Abbinder unter der Leistungsliste lautet neu nach Kundenfassung:
„Auch in weiteren Rechtsgebieten stehen wir Ihnen nach vorheriger Prüfung des jeweiligen
Anliegens gerne zur Verfügung." Der bisherige Satz stellte in Aussicht, ein Mandat abzulehnen
(„… ob Sie bei einer spezialisierten Kanzlei besser aufgehoben sind") — die Kundenfassung ist
einladender und bleibt trotzdem unter Vorbehalt der Prüfung.

### 4.3 `steuern-steuerstrafrecht.html` — vollständig ersetzt

Der Mandant hat diese Seite ausdrücklich komplett neu geschrieben („Ersetzt den bisherigen Text
vollständig. Reihenfolge der Abschnitte beachten."):

- **SEO-Title:** „Steuerstrafrecht Berlin | Verteidigung und Selbstanzeige | Kanzlei Karaoglan";
  neue Meta-Description; beides in `og:*` und `twitter:*` nachgezogen.
- **Subline:** „Verteidigung, wenn aus einer Steuersache ein Strafverfahren wird."
- **Neue Abschnittsreihenfolge:** Der Vorwurf der Steuerhinterziehung → Ermittlungsverfahren →
  Durchsuchung → Selbstanzeige (vorher: Selbstanzeige → Ermittlungsverfahren → Durchsuchung).
- **Die Notfall-Mobilnummer 0176 70235142 ist freigegeben** — aber **nur auf dieser Seite**.
  Damit ist der offene Punkt **B-20 / F-04** für diese Seite entschieden; für Kontaktseite,
  Footer und `recht-strafrecht.html` gilt er weiter als offen (Rückfrage R-4).
  `check-f11.mjs` kennt jetzt diese eine erlaubte Fundstelle.

### 4.4 Sprachumschalter „DE | TR + ENG"

Die erste Zeile des Kundendokuments zeigt den Umschalter neu als **„DE | TR + ENG"**; bisher
gab es nur DE und TR. Passend dazu steht jetzt in **jedem** Personenprofil „berät auf Deutsch,
Türkisch und Englisch".

Umgesetzt: Der Umschalter trägt auf allen 32 Seiten **DE | TR | ENG**, `hreflang="en"` ist
gesetzt, und es gibt eine **englische Seite** `website/en/index.html` — aufgebaut wie die
türkische Einzelseite, mit Verweis auf die deutschen Detailseiten. `sitemap.xml` enthält den
Eintrag `https://www.ra-karaoglan.de/en/` und in allen Alternate-Blöcken `hreflang="en"`
(30 URLs, XML valide). Siehe Rückfrage R-1 zur Beschriftung.

Berufsrechtlich geprüft: Die englische Seite nennt die Kanzlei **nicht** „tax advisor" oder
„tax consultant", sondern schreibt „As lawyers (Rechtsanwälte) we are entitled to provide
unrestricted assistance in tax matters under section 3 no. 1 of the German Tax Advisory Act
(Steuerberatungsgesetz). We are not appointed as tax advisers (Steuerberater)." Die
Vertrauensleiste sagt „Focus of practice: tax law" — kein „specialist lawyer", kein
Fachanwaltstitel. Das Kontaktformular nutzt denselben Mechanismus wie die deutschen Seiten
(`data-anfrage-art="termin"` → `/api/anfragen`), also kein zusätzlicher Serverbaustein.
Impressum und Datenschutz verlinken auf die deutschen Fassungen.

---

## 4.5 Zwei Funde nebenbei — beide repariert

Beim Bau der englischen Seite sind zwei Dinge aufgefallen, die nichts mit Feinschliff 3 zu tun
haben, aber real Schaden anrichten. Beide sind behoben:

**Das türkische Kontaktformular hat nie etwas gesendet.** `website/tr/index.html` trug kein
`data-anfrage-art` und kein `<meta name="cms-api-base">`. `assets/js/forms.js` behandelt solche
Formulare als Demo: Es validiert, zeigt „Talebiniz için teşekkür ederiz!" — und verwirft die
Eingabe. Ein türkischsprachiger Mandant bekam also eine Erfolgsmeldung, die Kanzlei nie eine
Anfrage. Zusätzlich hieß das Betrefffeld `konu`; dieses Attribut kennt das Strapi-Schema
`anfrage` nicht. Repariert: API-Basis im `<head>`, `data-anfrage-art="termin"`, Feldname
`anliegen`, dazu die Fehlerbox mit Telefon-/E-Mail-Rückfallweg, die die deutschen Formulare
schon haben. Die englische Seite ist von vornherein richtig verdrahtet.

> **Bitte einmal testen:** Nach dem Deploy eine Probeanfrage über die türkische **und** die
> englische Seite abschicken und im Strapi-Admin unter „Anfragen" nachsehen. Wir haben bewusst
> keine Testanfrage in die Live-Datenbank geschrieben.

**Die englische Seite wäre nie live gegangen.** `scripts/build-from-strapi.mjs` reicht nur
explizit gelistete Dateien nach `dist/` durch, und `post-deploy.sh` spiegelt `dist/` mit
`rsync --delete`. `en/index.html` stand in keiner Liste — die Seite hätte lokal existiert und
wäre beim ersten Deploy gelöscht worden. `buildPassThrough()` reicht sie jetzt mit durch
(die türkische Seite läuft über die eigene Funktion `buildTrLanding()`).

---

## 5. Rückfragen an den Inhaber

| # | Frage | Was wir vorerst getan haben |
|---|---|---|
| **R-1** | Ist „**DE \| TR + ENG**" als *drei* Sprachen gemeint (so umgesetzt) oder soll die türkische Seite zusätzlich Englisch tragen und der eine Link „TR + ENG" heißen? | Drei getrennte Einträge **DE \| TR \| ENG** plus eigene englische Startseite. Die Beschriftung ist in einer Zeile pro Seite geändert, falls es anders gemeint war. |
| **R-2** | Der Mandant streicht „**Fachanwalt für Steuerrecht**". Die Vertrauensleiste trägt seit Fassung 11 die von ihm selbst vorgegebene Ersatzformulierung „Tätigkeitsschwerpunkt Steuerrecht". Soll die Kachel bleiben oder ganz entfallen? | **Bleibt.** Fassung 11 schreibt die Ersatzformulierung ausdrücklich vor; die Streichung zielt auf den unzulässigen Titel, nicht auf die Kachel. |
| **R-3** | Bei Ömer Karaoglan ersetzt „**Strafrecht**" den bisherigen dritten Schwerpunkt „deutsch-türkischer Rechts- und Wirtschaftsverkehr". Soll der Türkei-Bezug als Schwerpunkt wirklich aus dem Profil verschwinden? | Kundentext **wörtlich übernommen**. Der Türkei-Bezug bleibt als eigener Menü- und Seitenbereich bestehen, steht aber nicht mehr in seiner Schwerpunktaufzählung. |
| **R-4** | Die **Mobilnummer** ist jetzt für die Steuerstrafrecht-Seite freigegeben. Auch für `recht-strafrecht.html`, Kontaktseite und Footer? | Nur auf der Steuerstrafrecht-Seite, wie im Dokument angegeben. |
| **R-5** | `steuerberatung.html` („Laufende steuerliche Betreuung") ist jetzt **unverlinkt** online, wie `links.html`. Soll die Seite bleiben, in „Steuern" eingehängt oder abgeschaltet werden? | Bleibt online und in der Sitemap, aus dem Menü genommen. |

---

## 6. Prüfung

```
node scripts/check-f11.mjs     # Fassung-11-Regeln, inkl. der neuen Mobilnummern-Ausnahme
node scripts/check-f12.mjs     # Zielzustand Feinschliff 3 (14 Prüfungen)
node scripts/check-f12.mjs dist  # dasselbe gegen die gebaute Ausgabe
```

`check-f12.mjs` prüft: Kopf-Logo ohne Träger-Subline · Footer-Logo mit Subline · kein
Mietrecht-Leistungspunkt · kein Zielgruppen-Kasten · „Steuerberatung" weder als Menüspalte,
Mobilgruppe, Footer-Link, Overline noch als Brotkrümel · Steuererklärung im Steuern-Menü ·
H2-Reihenfolge auf der Steuerstrafrecht-Seite · Mobilnummer dort vorhanden · ENG im
Sprachumschalter · `hreflang="en"` · englische Seite vorhanden.

---

## 7. Was noch ansteht

- **CMS-Abgleich:** `scripts/build-from-strapi.mjs` überschreibt gepflegte CMS-Felder gegen
  `website/`. Vor dem nächsten Rebuild muss `cms/scripts/sync-f11-to-cms.mjs` (arbeitet generisch
  über dieselben Selektoren) gegen das Produktiv-Strapi laufen — sonst fällt der Build an den
  geänderten Textstellen auf die alte CMS-Fassung zurück.
- **Englische Seite** ist eine Einzelseite. Ob die Detailseiten übersetzt werden sollen, ist
  eine eigene Entscheidung (Aufwand + Pflegeaufwand bei jeder künftigen Textänderung).
- Die offenen Punkte aus `10-Offene-Zulieferungen-Inhaber.md` bleiben bestehen, **außer** E-07
  (Sprachen Sami Matar) und B-20/F-04 (Mobilnummer, für die Steuerstrafrecht-Seite entschieden).
