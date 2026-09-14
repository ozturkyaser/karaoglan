#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Fügt die markenkonformen Content-Bild-Splits in die Hauptseiten ein.
Jede Ersetzung wird per Assertion abgesichert (Anker muss genau 1x vorkommen).
Idempotenz: bricht sauber ab, wenn ein Anker bereits ersetzt wurde.
"""
import sys, pathlib

WEB = pathlib.Path(__file__).resolve().parent.parent / "website"

def fig(name, alt, reverse=False, accent=False):
    cls = "split__media content-figure" + (" content-figure--accent" if accent else "")
    return (
        f'          <figure class="{cls}">\n'
        f'            <div class="content-figure__frame">\n'
        f'              <img src="assets/img/{name}.jpg"\n'
        f'                   srcset="assets/img/{name}-mobil.jpg 560w, assets/img/{name}.jpg 800w"\n'
        f'                   sizes="(max-width: 959px) 100vw, 40vw"\n'
        f'                   width="800" height="600"\n'
        f'                   alt="{alt}"\n'
        f'                   loading="lazy" decoding="async">\n'
        f'            </div>\n'
        f'          </figure>\n'
    )

edits = []  # (file, old, new)

# ---------------------------------------------------------------------------
# index.html — Sektion 3 „Die Kanzlei" → Text+Bild-Split (Bild rechts)
# ---------------------------------------------------------------------------
idx_s3_old = """    <section class="section">
      <div class="container container--text">
        <div class="reveal">
          <div class="brand-rule" aria-hidden="true"><span class="brand-rule__dot"></span></div>
          <span class="overline">Die Kanzlei</span>
          <p class="lead mt-sm">Die Kanzlei Karaoglan berät Mandanten in rechtlichen und steuerlichen Fragen, die wirtschaftliche Bedeutung haben. Unser Ansatz verbindet juristische Präzision mit steuerlichem Verständnis.</p>
          <p class="mt-md">Rechtliche Entscheidungen haben häufig steuerliche Folgen. Steuerliche Gestaltungen müssen rechtlich belastbar sein. Deshalb betrachten wir Sachverhalte nicht isoliert, sondern im Zusammenhang mit Haftung, Liquidität, Verträgen, Vermögen und langfristiger Planung.</p>
          <p class="mt-md">Wir beraten persönlich, diskret und mit klarem Blick auf die nächsten Schritte.</p>
        </div>
      </div>
    </section>"""
idx_s3_new = """    <section class="section">
      <div class="container">
        <div class="split reveal">
          <div class="split__body">
            <div class="brand-rule" aria-hidden="true"><span class="brand-rule__dot"></span></div>
            <span class="overline">Die Kanzlei</span>
            <p class="lead mt-sm">Die Kanzlei Karaoglan berät Mandanten in rechtlichen und steuerlichen Fragen, die wirtschaftliche Bedeutung haben. Unser Ansatz verbindet juristische Präzision mit steuerlichem Verständnis.</p>
            <p class="mt-md">Rechtliche Entscheidungen haben häufig steuerliche Folgen. Steuerliche Gestaltungen müssen rechtlich belastbar sein. Deshalb betrachten wir Sachverhalte nicht isoliert, sondern im Zusammenhang mit Haftung, Liquidität, Verträgen, Vermögen und langfristiger Planung.</p>
            <p class="mt-md">Wir beraten persönlich, diskret und mit klarem Blick auf die nächsten Schritte.</p>
          </div>
""" + fig("content-kanzlei-buecher",
          "Gebundene juristische Kommentare in Grün und Bordeaux mit einer Messing-Bankerlampe und Lesebrille auf einem Kanzlei-Schreibtisch",
          accent=True) + """        </div>
      </div>
    </section>"""
edits.append(("index.html", idx_s3_old, idx_s3_new))

# ---------------------------------------------------------------------------
# index.html — Sektion 5 „Recht und Steuern zusammen denken" → Split (Bild links)
# ---------------------------------------------------------------------------
idx_s5_old = """        <div class="section__head reveal">
          <div class="brand-rule" aria-hidden="true"><span class="brand-rule__dot"></span></div>
          <span class="overline">Beratungsansatz</span>
          <h2>Recht und Steuern zusammen denken</h2>
          <p>Viele rechtliche Entscheidungen wirken sich steuerlich aus. Umgekehrt müssen steuerliche Gestaltungen rechtlich tragfähig sein. Die Kanzlei Karaoglan verbindet beide Perspektiven und entwickelt Lösungen, die rechtlich belastbar und wirtschaftlich sinnvoll sind.</p>
        </div>"""
idx_s5_new = """        <div class="split split--reverse reveal">
          <div class="split__body">
            <div class="brand-rule" aria-hidden="true"><span class="brand-rule__dot"></span></div>
            <span class="overline">Beratungsansatz</span>
            <h2>Recht und Steuern zusammen denken</h2>
            <p>Viele rechtliche Entscheidungen wirken sich steuerlich aus. Umgekehrt müssen steuerliche Gestaltungen rechtlich tragfähig sein. Die Kanzlei Karaoglan verbindet beide Perspektiven und entwickelt Lösungen, die rechtlich belastbar und wirtschaftlich sinnvoll sind.</p>
          </div>
""" + fig("content-beratung-vertrag",
          "Bronzene Justitia-Waage im Gleichgewicht neben einem Messing-Füller auf einer dunkelgrünen Schreibunterlage – Sinnbild für die Verbindung von Recht und Steuern") + """        </div>"""
edits.append(("index.html", idx_s5_old, idx_s5_new))

# ---------------------------------------------------------------------------
# kanzlei.html — „Willkommen" (Prosa-Wand) → Split (Bild rechts)
# ---------------------------------------------------------------------------
kz_old = """        <div class="prose reveal">
          <span class="overline">Willkommen</span>
          <h2>Recht und Steuern – ganzheitliche Beratung aus einer Hand</h2>
          <p>Herzlich willkommen! Ich freue mich sehr über Ihr Interesse an der Rechts- und Steuerkanzlei Karaoglan. Ich berate und vertrete Sie gerne in betrieblichen und privaten Rechts-, Steuer- und Gestaltungsfragen.</p>
          <p>Die Verknüpfung zwischen rechtlicher und steuerlicher Beratung erlaubt es mir, Ihnen auf Ihre individuellen Interessen und Bedürfnisse zugeschnittene Lösungen anzubieten. Dabei setze ich mich – je nach Ihrem persönlichen Bedarf – für eine außergerichtliche und zügige Lösung Ihres Anliegens ein, vertrete Sie aber auch konsequent und effektiv vor Gerichten und gegenüber Behörden.</p>
          <p>Durch die Kooperation mit spezialisierten Kolleginnen und Kollegen sowie mit Steuerberatern, Wirtschaftsprüfern und Experten aus anderen Bereichen ist darüber hinaus eine umfassende Betreuung meiner Mandanten gewährleistet. In jedem Fall lege ich großen Wert auf den persönlichen Kontakt und den vertrauensvollen Umgang mit meinen Mandanten.</p>
        </div>"""
kz_new = """        <div class="split reveal">
          <div class="split__body prose">
            <span class="overline">Willkommen</span>
            <h2>Recht und Steuern – ganzheitliche Beratung aus einer Hand</h2>
            <p>Herzlich willkommen! Ich freue mich sehr über Ihr Interesse an der Rechts- und Steuerkanzlei Karaoglan. Ich berate und vertrete Sie gerne in betrieblichen und privaten Rechts-, Steuer- und Gestaltungsfragen.</p>
            <p>Die Verknüpfung zwischen rechtlicher und steuerlicher Beratung erlaubt es mir, Ihnen auf Ihre individuellen Interessen und Bedürfnisse zugeschnittene Lösungen anzubieten. Dabei setze ich mich – je nach Ihrem persönlichen Bedarf – für eine außergerichtliche und zügige Lösung Ihres Anliegens ein, vertrete Sie aber auch konsequent und effektiv vor Gerichten und gegenüber Behörden.</p>
            <p>Durch die Kooperation mit spezialisierten Kolleginnen und Kollegen sowie mit Steuerberatern, Wirtschaftsprüfern und Experten aus anderen Bereichen ist darüber hinaus eine umfassende Betreuung meiner Mandanten gewährleistet. In jedem Fall lege ich großen Wert auf den persönlichen Kontakt und den vertrauensvollen Umgang mit meinen Mandanten.</p>
          </div>
""" + fig("content-kanzlei-werte",
          "Dunkelgrüne Ledermappe mit Messing-Ecken, ein Messing-Stiftehalter und eine schlichte Vase mit grünem Zweig auf hellem Tisch – ruhiges Sinnbild für das Selbstverständnis der Kanzlei") + """        </div>"""
edits.append(("kanzlei.html", kz_old, kz_new))

# ---------------------------------------------------------------------------
# karriere.html — Intro → Split (Bild links)
# ---------------------------------------------------------------------------
kr_old = """        <div class="section__intro reveal">
          <span class="overline">Arbeiten bei uns</span>
          <h2>Werden Sie Teil unseres Teams</h2>
          <p>Wir bilden in mehreren Berufen aus und bieten Werkstudierenden einen praxisnahen Einblick in die Wirtschaftsprüfung, die Steuer- und die Rechtsberatung. Bei uns übernehmen Sie von Anfang an Verantwortung, lernen von erfahrenen Kolleginnen und Kollegen und arbeiten in einer persönlichen, wertschätzenden Atmosphäre.</p>
        </div>"""
kr_new = """        <div class="split split--reverse reveal">
          <div class="split__body">
            <span class="overline">Arbeiten bei uns</span>
            <h2>Werden Sie Teil unseres Teams</h2>
            <p>Wir bilden in mehreren Berufen aus und bieten Werkstudierenden einen praxisnahen Einblick in die Wirtschaftsprüfung, die Steuer- und die Rechtsberatung. Bei uns übernehmen Sie von Anfang an Verantwortung, lernen von erfahrenen Kolleginnen und Kollegen und arbeiten in einer persönlichen, wertschätzenden Atmosphäre.</p>
          </div>
""" + fig("content-karriere-arbeitsplatz",
          "Einladender, aufgeräumter Kanzlei-Arbeitsplatz aus warmem Holz mit Messing-Schreibtischlampe, Notizbuch und Grünpflanze bei Tageslicht") + """        </div>"""
edits.append(("karriere.html", kr_old, kr_new))

# ---------------------------------------------------------------------------
# recht.html / steuern.html / steuerberatung.html — neue Split-Sektion vor CTA
# ---------------------------------------------------------------------------
CTA_ANCHOR = """    <!-- PARTIAL: CTA-BAND -->
    <section class="cta-band">"""

def insert_section(overline, h2, paras, checks, name, alt, reverse):
    body = (
        '          <div class="split__body">\n'
        '            <div class="brand-rule" aria-hidden="true"><span class="brand-rule__dot"></span></div>\n'
        f'            <span class="overline">{overline}</span>\n'
        f'            <h2>{h2}</h2>\n'
        + "".join(f'            <p class="mt-md">{p}</p>\n' for p in paras)
        + '            <ul class="check-list mt-md">\n'
        + "".join(f'              <li>{c}</li>\n' for c in checks)
        + '            </ul>\n'
        '          </div>\n'
    )
    scls = "split split--reverse reveal" if reverse else "split reveal"
    section = (
        '    <section class="section section--alt">\n'
        '      <div class="container">\n'
        f'        <div class="{scls}">\n'
        + body
        + fig(name, alt, reverse=reverse)
        + '        </div>\n'
        '      </div>\n'
        '    </section>\n\n'
    )
    return section + CTA_ANCHOR

edits.append(("recht.html", CTA_ANCHOR, insert_section(
    "Ein Ansprechpartner",
    "Recht und Steuern aus einer Hand",
    ["Rechtliche Fragen enden selten an der Grenze zum Steuerrecht. Weil beide Bereiche in der Kanzlei Karaoglan zusammenlaufen, prüfen wir Ihre Angelegenheit von Anfang an in ihrem vollen Zusammenhang – juristisch belastbar und wirtschaftlich durchdacht."],
    ["Ein fester Ansprechpartner für Recht und Steuern",
     "Persönliche, diskrete Beratung",
     "Klarer Blick auf Fristen und die nächsten Schritte"],
    "content-recht-akte",
    "In dunkelgrünem Leder gebundene Gesetzbände neben einem hölzernen Richterhammer auf warmem Holz",
    reverse=True)))

edits.append(("steuern.html", CTA_ANCHOR, insert_section(
    "Steuerstreit & Verfahren",
    "Klarheit bei Bescheiden und Prüfungen",
    ["Ein Steuerbescheid ist keine endgültige Entscheidung. Wir prüfen, ob sich ein Einspruch lohnt, begleiten Betriebsprüfungen und vertreten Ihre Interessen im Verfahren gegenüber Finanzamt und Finanzgericht."],
    ["Prüfung von Steuerbescheiden",
     "Begleitung bei Betriebsprüfungen",
     "Vertretung im Einspruchs- und Klageverfahren"],
    "content-steuern-belege",
    "Cremefarbene Belege und ein dunkelgrüner Aktenordner neben einem Messing-Rechner auf einem Schreibtisch",
    reverse=False)))

edits.append(("steuerberatung.html", CTA_ANCHOR, insert_section(
    "Laufende Betreuung",
    "Ihre Buchhaltung in verlässlichen Händen",
    ["Von der laufenden Finanz- und Lohnbuchführung bis zum Jahresabschluss und zur Steuererklärung: Wir übernehmen die wiederkehrenden Pflichten zuverlässig und termingerecht – damit Sie den Kopf für Ihr Unternehmen frei haben."],
    ["Finanz- und Lohnbuchführung",
     "Jahresabschluss und Steuererklärung",
     "Termingerecht und nachvollziehbar"],
    "content-steuerberatung-bilanz",
    "Ein aufgeschlagenes Kontobuch, ein Füllfederhalter und eine dampfende Espressotasse aus dunkelgrünem Porzellan im warmen Morgenlicht",
    reverse=True)))

# ---------------------------------------------------------------------------
# Anwenden
# ---------------------------------------------------------------------------
errors = []
for fname, old, new in edits:
    p = WEB / fname
    txt = p.read_text(encoding="utf-8")
    n = txt.count(old)
    if n != 1:
        errors.append(f"{fname}: Anker {n}x gefunden (erwartet 1) — übersprungen")
        continue
    p.write_text(txt.replace(old, new, 1), encoding="utf-8")
    print(f"OK  {fname}: 1 Ersetzung")

if errors:
    print("\nWARNUNGEN:")
    for e in errors:
        print("  ! " + e)
    sys.exit(1)
print("\nAlle Ersetzungen erfolgreich.")
