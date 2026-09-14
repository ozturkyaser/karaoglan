# Arbeitsanweisung — Einarbeitung Kundenfassung 11 (Stand 14.09.2026)

Projekt: /Users/yaserozturk/Kundenprojekte/omerkara
Umsetzung: statische Seiten in `website/` (Vanilla HTML/CSS/JS, Designsystem in
`website/assets/css/{tokens,base,components,pages}.css`).

## Ausgangslage
Der Kunde (Anwaltskanzlei Karaoglan, Berlin) hat eine komplett neue Textfassung
der gesamten Website geliefert. Der aufbereitete Volltext liegt in
`.tmp-docx/f11/<abschnitt>.txt`, die Gesamtdatei in `.tmp-docx/w11.txt`.
Diese Texte **ersetzen die bestehenden Staging-Texte vollständig**.
Grundsatz des Kunden: „Was hier nicht steht, fliegt raus."

## Lesehilfe für die Quelltexte
- `<<COLOR>>` und `<<HL>>` sind Formatierungsreste aus dem Word-Dokument — **ignorieren**,
  niemals in die Seite übernehmen.
- `[Listenabsatz]` = Listenpunkt (`<li>`).
- `[TECH] …` = Anweisung an die Entwicklung, **kein Seitentext**. Umsetzen, nicht anzeigen.
- `[ERGÄNZEN: …]` = Angabe fehlt noch vom Inhaber. Dort einen sichtbaren Marker
  `BITTE PFLEGEN: …` setzen (nicht raten, nicht erfinden) — außer die Aufgabe sagt es anders.
- `[PRÜFEN: …]` = Rückfrage an den Inhaber. Inhalt weglassen oder als BITTE-PFLEGEN markieren.
- `H1`, `H2`, `H3` vor einer Zeile geben die Überschriftenebene an.
- „Karte | X" = eine Karten-Komponente mit Titel X.
- „FAQ" leitet Frage/Antwort-Paare ein (Frage, darunter Antwort).

## Harte Regeln
1. **Nur Inhalte tauschen, Gerüst behalten.** HTML-Struktur, CSS-Klassen, Komponenten,
   `data-cms-*`-Anker, Reveal-/Animations-Attribute, Breadcrumbs, Schema.org-Blöcke
   bleiben erhalten. Keine neuen CSS-Klassen erfinden — nur vorhandene aus
   `components.css` / `pages.css` verwenden. CSS-Dateien nicht anfassen.
2. **„Fachanwalt" ist ersatzlos zu streichen** — in Fließtext, Überschriften, Badges,
   Titles, Meta-Descriptions, og:/twitter:-Tags und JSON-LD (`jobTitle` → `"Rechtsanwalt"`).
   Kein Ersatzbegriff außer dort, wo der Quelltext „Tätigkeitsschwerpunkt Steuerrecht"
   bzw. „Steuerrecht ist ein Schwerpunkt der Kanzlei" ausdrücklich vorgibt.
3. **Firmierung** ist bereits global auf „Anwalts- und Steuerkanzlei Karaoglan" umgestellt.
   Kurzform in SEO-Titeln: „Kanzlei Karaoglan".
4. **Bereits global erledigt — nicht erneut anfassen:** Header-Logo-Subline
   („Rechtsanwälte Karaoglan und Kuzu"), Footer (Claim, Berufsträgerzeile, Links),
   Haupt- und Mobilnavigation, Mega-Menü-Labels, Copyright.
5. **SEO-Kopf mitziehen:** `<title>`, `<meta name="description">`, `og:title`,
   `og:description`, `twitter:title`, `twitter:description` und ggf. JSON-LD auf die
   im Quelltext genannten Werte setzen. Canonical/hreflang/URLs bleiben unverändert —
   **die URL-Struktur ändert sich nicht, es entstehen keine neuen Seiten.**
6. **Label „Türkisches Recht"** überall ersetzen: in Navigation/Breadcrumb „Türkei-Bezug",
   in Fließtext, Footer und Formularen „Mandate mit Türkei-Bezug".
7. Telefonnummer überall einheitlich: sichtbar `030 232582520`, Link `tel:+4930232582520`.
   E-Mail: `info@ra-karaoglan.de`. Adresse: Wittelsbacherstraße 18, 10707 Berlin.
8. **Die Notfall-Mobilnummer 0176 70235142 NICHT veröffentlichen.** Sie steht zwar im
   Kundentext, ist aber vom Inhaber noch nicht freigegeben. Statt der Nummer an diesen
   Stellen den Satz ohne Nummer formulieren und im HTML einen Kommentar
   `<!-- BITTE PFLEGEN: Notfallnummer außerhalb der Bürozeiten erst nach Freigabe eintragen -->`
   hinterlassen.
9. Deutsche Typografie: „…" für Anführungszeichen, Gedankenstrich –, `&amp;` in HTML.
10. Am Ende **muss die Seite valide sein**: keine offenen Tags, keine kaputten Einrückungen.
    Prüfe dein Ergebnis mit `node -e` + cheerio (ist in devDependencies) oder mit
    `node scripts/shot.mjs "file:///…/website/<datei>.html" /tmp/<datei>.png 1440`
    und sieh dir den Screenshot an.

## Was du NICHT tust
- Keine Arbeit an Dateien, die dir nicht zugewiesen sind (parallel arbeiten andere daran).
- Keine Änderungen an `assets/css/*`, `assets/js/*`, `scripts/*`, `cms/*` — außer die
  Aufgabe nennt sie ausdrücklich.
- Keine neuen Seiten, keine URL-Änderungen, keine Umbenennung von Dateien.

## Abschluss
Melde in deinem Bericht knapp: welche Dateien geändert, welche Punkte aus dem Quelltext
umgesetzt, welche `BITTE PFLEGEN`-Marker du gesetzt hast und was du bewusst offen
gelassen hast.
