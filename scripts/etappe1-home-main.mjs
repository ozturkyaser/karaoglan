#!/usr/bin/env node
/**
 * Ersetzt den <main>-Inhalt der Startseite (index.html) durch die neue
 * 10-Block-Struktur (Briefing §4–§11). Header/Footer/Nav bleiben unangetastet.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(ROOT, 'website', 'index.html');

const ARROW = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`;

const MAIN = `<main id="main">

    <!-- ===================================================================
         1 · HERO  (grünes Marken-Band)
         =================================================================== -->
    <section class="home-hero">
      <div class="container home-hero__grid">
        <div class="home-hero__content reveal">
          <span class="overline overline--on-dark">Rechts- und Steuerkanzlei Berlin</span>
          <h1 class="home-hero__title">Rechtliche und steuerliche Beratung für unternehmerische Entscheidungen</h1>
          <p class="home-hero__lead">Die Kanzlei Karaoglan verbindet anwaltliche Beratung mit steuerrechtlichem Verständnis. Wir unterstützen Unternehmer, Geschäftsführer, Gesellschafter und Privatpersonen bei rechtlichen und steuerlichen Fragen mit wirtschaftlicher Bedeutung.</p>
          <div class="btn-group">
            <a class="btn btn--on-brand" href="kontakt.html">Anliegen vertraulich schildern</a>
            <a class="btn btn--ghost-light" href="#leistungen">Leistungen ansehen</a>
          </div>
          <p class="home-hero__meta">Persönliche Beratung &middot; Fachanwalt für Steuerrecht &middot; Deutsch und Türkisch &middot; Kanzlei in Berlin</p>
        </div>
        <aside class="home-hero__mark reveal" data-reveal-delay="120" aria-hidden="true">
          <div class="brand-plate">
            <span class="brand-plate__label">Kanzlei Karaoglan</span>
            <div class="brand-plate__tags">
              <span>Recht</span>
              <span class="brand-plate__plus">+</span>
              <span>Steuern</span>
            </div>
            <p class="brand-plate__foot">Zwei Perspektiven, eine Beratung — rechtlich belastbar und wirtschaftlich sinnvoll.</p>
          </div>
        </aside>
      </div>
    </section>

    <!-- ===================================================================
         2 · VERTRAUENSLEISTE
         =================================================================== -->
    <section class="trust-strip" aria-label="Auf einen Blick">
      <ul class="container trust-strip__grid">
        <li class="trust-strip__item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 4v6c0 4.5-3.5 7.5-8 9-4.5-1.5-8-4.5-8-9V7z"/></svg>
          Rechtsanwalt &amp; Fachanwalt für Steuerrecht
        </li>
        <li class="trust-strip__item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20"/><path d="M2 7h20"/><path d="M5 7l-3 5a4 4 0 0 0 6 0z"/><path d="M19 7l3 5a4 4 0 0 1-6 0z"/></svg>
          Recht und Steuern aus einer Hand
        </li>
        <li class="trust-strip__item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
          Beratung auf Deutsch und Türkisch
        </li>
        <li class="trust-strip__item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9z"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>
          Persönlich, diskret und strukturiert
        </li>
      </ul>
    </section>

    <!-- ===================================================================
         3 · KURZPOSITIONIERUNG
         =================================================================== -->
    <section class="section">
      <div class="container container--text">
        <div class="reveal">
          <div class="brand-rule" aria-hidden="true"><span class="brand-rule__dot"></span></div>
          <span class="overline">Die Kanzlei</span>
          <p class="lead mt-sm">Die Kanzlei Karaoglan berät Mandanten in rechtlichen und steuerlichen Fragen, die wirtschaftliche Bedeutung haben. Unser Ansatz verbindet juristische Präzision mit steuerlichem Verständnis.</p>
          <p class="mt-md">Rechtliche Entscheidungen haben häufig steuerliche Folgen. Steuerliche Gestaltungen müssen rechtlich belastbar sein. Deshalb betrachten wir Sachverhalte nicht isoliert, sondern im Zusammenhang mit Haftung, Liquidität, Verträgen, Vermögen und langfristiger Planung.</p>
          <p class="mt-md">Wir beraten persönlich, diskret und mit klarem Blick auf die nächsten Schritte.</p>
        </div>
      </div>
    </section>

    <!-- ===================================================================
         4 · LEISTUNGSBEREICHE
         =================================================================== -->
    <section class="section section--alt" id="leistungen">
      <div class="container">
        <div class="section__head reveal">
          <span class="overline">Leistungen</span>
          <h2>Beratungsbereiche der Kanzlei</h2>
          <p>Vier Schwerpunkte — rechtlich und steuerlich gedacht, für Unternehmen und Privatpersonen.</p>
        </div>
        <div class="grid grid--2">
          <a class="card is-link reveal" href="recht-handels-gesellschaftsrecht.html">
            <span class="card__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/></svg></span>
            <h3 class="card__title">Für Unternehmer</h3>
            <p class="card__text">Gesellschaftsrecht, Vertragsgestaltung, Arbeitsrecht, Steuerrecht, Betriebsprüfung, Jahresabschluss und laufende steuerliche Beratung.</p>
            <span class="link-arrow card__cta">Unternehmerberatung ansehen ${ARROW}</span>
          </a>
          <a class="card is-link reveal" data-reveal-delay="80" href="steuern.html">
            <span class="card__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></span>
            <h3 class="card__title">Steuerrecht &amp; Steuerstreit</h3>
            <p class="card__text">Beratung bei Steuerbescheiden, Einspruchsverfahren, Betriebsprüfungen, Finanzgerichtsverfahren, Erbschaftsteuer, Schenkungsteuer und Steuerstrafrecht.</p>
            <span class="link-arrow card__cta">Steuerrecht ansehen ${ARROW}</span>
          </a>
          <a class="card card--feature is-link reveal" data-reveal-delay="120" href="tuerkisches-recht.html">
            <span class="card__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg></span>
            <h3 class="card__title">Deutsch-türkischer Wirtschaftsverkehr</h3>
            <p class="card__text">Beratung bei rechtlichen und steuerlichen Fragen mit Bezug zu Deutschland und der Türkei.</p>
            <span class="link-arrow card__cta">Mehr erfahren ${ARROW}</span>
          </a>
          <a class="card is-link reveal" data-reveal-delay="160" href="recht.html">
            <span class="card__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span>
            <h3 class="card__title">Privatpersonen</h3>
            <p class="card__text">Beratung bei Steuererklärungen, Bescheidprüfung, Erbschaft, Schenkung, zivilrechtlichen Konflikten und strafrechtlichen Verfahren.</p>
            <span class="link-arrow card__cta">Leistungen für Privatpersonen ${ARROW}</span>
          </a>
        </div>
      </div>
    </section>

    <!-- ===================================================================
         5 · RECHT UND STEUERN ZUSAMMEN DENKEN
         =================================================================== -->
    <section class="section">
      <div class="container">
        <div class="section__head reveal">
          <div class="brand-rule" aria-hidden="true"><span class="brand-rule__dot"></span></div>
          <span class="overline">Beratungsansatz</span>
          <h2>Recht und Steuern zusammen denken</h2>
          <p>Viele rechtliche Entscheidungen wirken sich steuerlich aus. Umgekehrt müssen steuerliche Gestaltungen rechtlich tragfähig sein. Die Kanzlei Karaoglan verbindet beide Perspektiven und entwickelt Lösungen, die rechtlich belastbar und wirtschaftlich sinnvoll sind.</p>
        </div>
        <div class="usp-grid">
          <div class="feature reveal">
            <span class="feature__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/></svg></span>
            <h3>Verträge &amp; Strukturen</h3>
            <p class="feature__text">Wir prüfen rechtliche Gestaltung und steuerliche Folgen gemeinsam.</p>
          </div>
          <div class="feature reveal" data-reveal-delay="80">
            <span class="feature__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20"/><path d="M2 7h20"/><path d="M5 7l-3 5a4 4 0 0 0 6 0z"/><path d="M19 7l3 5a4 4 0 0 1-6 0z"/></svg></span>
            <h3>Steuerstreit &amp; Verfahren</h3>
            <p class="feature__text">Wir vertreten Ihre Interessen gegenüber Finanzamt und Finanzgericht.</p>
          </div>
          <div class="feature reveal" data-reveal-delay="160">
            <span class="feature__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></span>
            <h3>Unternehmerische Entscheidungen</h3>
            <p class="feature__text">Wir beraten mit Blick auf Haftung, Liquidität, Nachfolge und langfristige Planung.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ===================================================================
         6 · DEUTSCH-TÜRKISCHER WIRTSCHAFTSVERKEHR  (grüne Teaser-Sektion)
         =================================================================== -->
    <section class="section section--dark">
      <div class="container detr-grid">
        <div class="reveal">
          <div class="brand-rule" aria-hidden="true"><span class="brand-rule__dot"></span></div>
          <span class="overline overline--on-dark">Schwerpunkt</span>
          <h2>Deutsch-türkischer Wirtschaftsverkehr</h2>
          <p class="lead mt-sm">Beratung bei rechtlichen und steuerlichen Fragen mit Bezug zu Deutschland und der Türkei — für Unternehmen und Privatpersonen, auf Deutsch und Türkisch.</p>
          <a class="btn btn--on-brand mt-md" href="tuerkisches-recht.html">Mehr erfahren</a>
        </div>
        <ul class="check-list reveal" data-reveal-delay="120">
          <li>Gesellschaftsrechtliche Gestaltung mit Türkei-Bezug</li>
          <li>Grenzüberschreitende Verträge und Warenverkehr</li>
          <li>Steuerliche Fragen bei Vermögen in beiden Ländern</li>
        </ul>
      </div>
    </section>

    <!-- ===================================================================
         7 · ARBEITSWEISE
         =================================================================== -->
    <section class="section">
      <div class="container">
        <div class="section__head reveal">
          <span class="overline">Arbeitsweise</span>
          <h2>Klarer Ablauf. Persönliche Beratung. Diskrete Kommunikation.</h2>
        </div>
        <div class="steps">
          <div class="step reveal">
            <span class="step__num">01</span>
            <h3 class="step__title">Anfrage</h3>
            <p class="step__text">Sie schildern Ihr Anliegen vertraulich über das Kontaktformular oder telefonisch.</p>
          </div>
          <div class="step reveal" data-reveal-delay="80">
            <span class="step__num">02</span>
            <h3 class="step__title">Erste Einordnung</h3>
            <p class="step__text">Wir prüfen Zuständigkeit, Dringlichkeit, Fristen und benötigte Unterlagen.</p>
          </div>
          <div class="step reveal" data-reveal-delay="120">
            <span class="step__num">03</span>
            <h3 class="step__title">Beratungsgespräch</h3>
            <p class="step__text">Wir besprechen Sachverhalt, Risiken, Handlungsoptionen und Kostenrahmen.</p>
          </div>
          <div class="step reveal" data-reveal-delay="160">
            <span class="step__num">04</span>
            <h3 class="step__title">Strategie und Umsetzung</h3>
            <p class="step__text">Wir vertreten Ihre Interessen außergerichtlich, gegenüber Behörden oder vor Gericht.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ===================================================================
         8 · PROFIL ÖMER KARAOGLAN
         =================================================================== -->
    <section class="section section--alt">
      <div class="container container--content">
        <div class="profile reveal">
          <div class="profile__media">
            <div class="portrait-ph portrait-ph--signet" role="img" aria-label="Rechtsanwalt Ömer Karaoglan">
              <span class="portrait-ph__initials" aria-hidden="true">ÖK</span>
            </div>
          </div>
          <div class="profile__body">
            <div class="brand-rule" aria-hidden="true"><span class="brand-rule__dot"></span></div>
            <span class="overline">Die Person</span>
            <h2>Rechtsanwalt Ömer Karaoglan</h2>
            <p class="mt-md">Ömer Karaoglan ist Rechtsanwalt und Fachanwalt für Steuerrecht. Seine Beratung verbindet juristische Analyse mit steuerlichem Verständnis — insbesondere bei unternehmerischen, vermögensbezogenen und deutsch-türkischen Sachverhalten.</p>
            <ul class="check-list mt-md">
              <li>Rechtsanwalt seit 2021</li>
              <li>Fachanwalt für Steuerrecht seit 2025</li>
              <li>Beratung auf Deutsch und Türkisch</li>
              <li>Schwerpunkt: Recht, Steuerrecht und wirtschaftliche Beratung</li>
            </ul>
            <a class="btn btn--secondary mt-lg" href="kanzlei.html">Mehr über die Kanzlei</a>
          </div>
        </div>
      </div>
    </section>

    <!-- ===================================================================
         9 · AKTUELLES / FACHBEITRÄGE
         =================================================================== -->
    <section class="section">
      <div class="container">
        <div class="section__head reveal">
          <span class="overline">Aktuelles</span>
          <h2>Fachbeiträge aus Recht und Steuern</h2>
          <p>Kurze Einordnungen zu Fragen, die in der Beratung immer wieder auftauchen.</p>
        </div>
        <div class="grid grid--3">
          <a class="card is-link reveal" href="aktuelles.html">
            <span class="overline">Steuern</span>
            <h3 class="card__title">Einspruch gegen den Steuerbescheid</h3>
            <p class="card__text">Wann sich eine anwaltliche Prüfung lohnt — und worauf es bei der Einspruchsfrist ankommt.</p>
            <span class="link-arrow card__cta">Zum Beitrag ${ARROW}</span>
          </a>
          <a class="card is-link reveal" data-reveal-delay="80" href="aktuelles.html">
            <span class="overline">Unternehmer</span>
            <h3 class="card__title">Betriebsprüfung vorbereiten</h3>
            <p class="card__text">Was Unternehmer vor einer Betriebsprüfung ordnen und bereitstellen sollten.</p>
            <span class="link-arrow card__cta">Zum Beitrag ${ARROW}</span>
          </a>
          <a class="card is-link reveal" data-reveal-delay="120" href="aktuelles.html">
            <span class="overline">Recht &amp; Steuern</span>
            <h3 class="card__title">GmbH-Gründung: rechtlich und steuerlich</h3>
            <p class="card__text">Die wichtigsten rechtlichen und steuerlichen Punkte bei der Gründung einer GmbH.</p>
            <span class="link-arrow card__cta">Zum Beitrag ${ARROW}</span>
          </a>
        </div>
        <div class="reveal mt-lg">
          <a class="link-arrow" href="aktuelles.html">Alle Beiträge ansehen ${ARROW}</a>
        </div>
      </div>
    </section>

    <!-- ===================================================================
         10 · KONTAKT-CTA
         =================================================================== -->
    <section class="cta-band">
      <div class="container cta-band__inner reveal">
        <span class="overline overline--on-dark">Kontakt</span>
        <h2>Kontakt aufnehmen</h2>
        <p>Schildern Sie uns Ihr Anliegen vertraulich. Wir prüfen Ihre Anfrage und melden uns mit einer Einschätzung zum weiteren Vorgehen.</p>
        <div class="btn-group">
          <a class="btn btn--on-brand" href="kontakt.html">Anliegen vertraulich schildern</a>
          <a class="btn btn--ghost-light" href="steuern.html">Zum Steuerrecht</a>
        </div>
        <a class="cta-band__phone" href="tel:+4930232582520">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          030 232582520
        </a>
      </div>
    </section>

  </main>`;

let html = await readFile(FILE, 'utf8');
const re = /<main id="main">[\s\S]*?<\/main>/;
if (!re.test(html)) { console.error('Kein <main>-Block gefunden!'); process.exit(1); }
html = html.replace(re, MAIN);
await writeFile(FILE, html, 'utf8');
console.log('✓ index.html <main> ersetzt (10-Block-Struktur).');
