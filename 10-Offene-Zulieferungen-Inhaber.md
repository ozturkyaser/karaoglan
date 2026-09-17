# Offene Punkte — was nur vom Inhaber / Mandanten kommen kann

**Stand:** 17.09.2026, nach Einarbeitung des Kundendokuments „Internetseite – Feinschliff 3"
(vorheriger Stand: 14.09.2026, Livegang der Textfassung 11 auf https://omer.ventureyoungs.de)
**Bezug:** `09-Kundenaenderungen-Fassung-11.md` (dort die vollständige Begründung je Punkt),
`11-Kundenaenderungen-Feinschliff-3.md` (Rückfragen R-1 bis R-5), `03-Backlog.md`

Alles, was wir aus eigener Kraft umsetzen konnten, ist umgesetzt und live. Was hier steht,
hängt an einer Auskunft, einer Datei oder einer Freigabe von außen. Die Punkte sind nach
Dringlichkeit sortiert, nicht nach Nummer.

---

## 1. Echte Go-Live-Blocker (rechtlich zwingend)

Ohne diese vier Punkte darf die Seite nicht unter der Kanzlei-Domain an den Start.

| # | Was wir brauchen | Warum | Wohin es gehört |
|---|---|---|---|
| **C-07 / E-02** | **Berufshaftpflichtversicherung**: Name und vollständige Anschrift des Versicherers sowie der räumliche Geltungsbereich | Pflichtangabe nach § 5 DDG (früher § 5 TMG). Fehlt sie, ist das Impressum unvollständig und abmahnfähig. | Impressum, Ziffer „Berufshaftpflichtversicherung" |
| **D-05 / D-06 / E-03** | **Hoster**: Name und Anschrift, Serverstandort, **Speicherdauer der Server-Logfiles** laut Hoster | Die Datenschutzerklärung muss benennen, wer die Daten technisch verarbeitet und wie lange Logfiles liegen. | Datenschutz, Ziffern 3 und 4 |
| **D-11** | **Bestätigung, dass die Karte zum Start OpenStreetMap bleibt** | Die Karte lädt bereits erst nach Einwilligung (2-Klick). Anschrift der OpenStreetMap Foundation und den Link auf deren Datenschutzerklärung tragen **wir** nach — dazu müssen wir nur wissen, dass der Anbieter beim Start derselbe ist. Zusätzlich ist die Grundlage für die Übermittlung ins Vereinigte Königreich zum Launch-Zeitpunkt zu prüfen. | Datenschutz, Ziffer 9 |
| **B-13 / E-06** | **Einwilligung in Textform von Sami Matar** für Name, Funktion und Foto — mit Hinweis auf die jederzeitige Widerrufbarkeit | Ohne Einwilligung darf das Profil nicht online. Es steht aktuell online (ohne Foto). | Kanzlei-Seite |

Eng damit verbunden: **E-01** — ist Sami Matar **angestellt** oder **externer Dienstleister**?
Bei externer Tätigkeit ist vor dem ersten Mandantenkontakt eine Verschwiegenheitsvereinbarung
in Textform nach § 43e BRAO nötig, und die Teamdarstellung muss die Art der Zusammenarbeit
erkennen lassen. Davon hängt außerdem **F-05** ab: das Sprachversprechen „Arabisch" steht auf
vier Seiten und wird allein von ihm getragen — fällt er weg, müssen diese Stellen mit raus.

**E-04 betrifft uns selbst:** Venture Youngs muss dem Mandanten einen **AV-Vertrag** und eine
**Verschwiegenheitserklärung** liefern (Agentur/CMS-Betreiber verarbeitet Mandantendaten).
Das ist keine Zulieferung des Inhabers, sondern unsere Hausaufgabe vor dem Go-Live.

---

## 2. Freigaben — eine Entscheidung, kein Aufwand

| # | Frage | Aktueller Behelf |
|---|---|---|
| **B-20 / F-04** | **Notfall-Mobilnummer 0176 70235142 veröffentlichen — ja oder nein?** | **Teilweise entschieden (Feinschliff 3, 17.09.2026):** Der Mandant hat die Nummer für `steuern-steuerstrafrecht.html` ausdrücklich freigegeben — sie steht dort im Abschnitt „Durchsuchung" als `tel:`-Link. Für `recht-strafrecht.html`, Kontaktseite und Footer bleibt die Frage offen; dort steht weiterhin nur der Festnetzanschluss. |
| **D-14 / B-42** | **Launch-Datum** der echten Seite | Datenschutz trägt „Stand: [Launch-Datum]" als Platzhalter; der Aktuelles-Beitrag „Unser neuer Bereich Aktuelles ist online" steht auf dem 04.06.2026 und müsste auf den Launch umdatiert werden. |
| **F-01** | Bleiben die **vier Karriere-Detailseiten** online, obwohl `karriere-bueromanagement.html` derzeit unverlinkt ist? | Vorentschieden: ja, bleiben online (URL-Struktur unverändert), aus der Übersicht nur die drei ausgeschriebenen Stellen verlinkt. |
| **F-02** | Bleibt **`links.html`** aus der Hauptnavigation draußen? | Vorentschieden und umgesetzt: Seite bleibt online und in der Sitemap, ist aber nicht mehr im Menü. **Achtung:** Das weicht von der Menü-Reihenfolge ab, die du zuvor per Screenshot vorgegeben hattest (dort war „Links" enthalten) — die Kundenfassung 11 verlangt die Entfernung. Sag kurz Bescheid, welche der beiden Vorgaben gilt. |
| **F-06** | Die drei beanstandeten **Aktuelles-Beiträge** wurden **depubliziert, nicht gelöscht**. | Umgesetzt und live geprüft. So bleibt die Historie erhalten und ein inhaltlich geprüfter Beitrag lässt sich per Klick wieder freischalten. |

---

## 3. Material — Dateien, die geliefert werden müssen

| # | Was | Wirkung heute |
|---|---|---|
| **E-08 / B-12** | **Fotos aller drei Teammitglieder** (Ömer Karaoglan, Onur Kuzu, Sami Matar) | Der Bildbereich der Profile ist ausgeblendet, bis echte Fotos da sind — kein Platzhalter, kein leerer Rahmen. |
| **A-04 / E-05** | **Zwei Logovarianten**: (a) volle Variante „Anwalts- und Steuerkanzlei Karaoglan" mit Subline „Rechtsanwälte Karaoglan und Kuzu" für Header, Briefkopf, Schild, Visitenkarte; (b) kompakte Wortmarke **ohne Steuerzusatz** für Favicon, Stempel, Social-Avatar | Behelf: bestehende Logo-Grafik plus die HTML-Subline. Das erfüllt die BGH-Auflage auf der Website, **nicht** für Favicon, Social-Avatar und Druck. |
| **B-43 / F-07** | **Ersatz für die beiden KI-Symbolbilder** mit Flaggen und „Finanzsymbolen" — und grundsätzlich: eigenes Fotoshooting oder kuratierte Stockbilder? | Die Bilder liegen in Strapi und sind dort austauschbar; nach dem Tausch baut sich die Seite automatisch neu. |
| ~~**E-07**~~ | ~~Spricht Sami Matar außer **Deutsch und Arabisch** weitere Sprachen?~~ | **Erledigt (Feinschliff 3, 17.09.2026):** Deutsch, Arabisch **und Englisch**. Auf Startseite und Kanzlei-Seite (Fließtext und Stationen-Liste) nachgezogen. |

---

## 4. Erledigt sich von selbst beim echten Go-Live

- **D-13** — der Platzhaltersatz zur Datensicherheit fällt weg, sobald HTTPS mit gültigem
  Zertifikat auf der **echten** Kanzlei-Domain läuft (auf der Demo-Domain läuft es bereits).
- **E-09** — der Aktuelles-Block auf der Startseite bleibt ausgeblendet, bis drei geprüfte
  Beiträge stehen. Derzeit ist genau einer veröffentlicht.

---

## Was bereits läuft und nichts mehr braucht

- Textfassung 11 vollständig auf allen 31 Seiten, live geprüft: keine Fachanwalts-Aussage,
  keine alte Firmierung, BGH-Berufsträgerzeilen auf jeder Seite.
- Impressum und Datenschutz in der neuen Fassung, Formulare ohne Einwilligungs-Checkbox.
- Die drei beanstandeten Aktuelles-Beiträge sind offline.
- CMS läuft, Inhalte sind im Admin pflegbar, ein Publish baut die Seite automatisch neu.
