#!/usr/bin/env node
/**
 * ETAPPE 2 — Leistungs-Detailseiten auf das §13-Muster umbauen + FAQ (§20).
 *
 * Ersetzt pro Seite NUR den <main id="main">…</main>-Block und passt
 * <title>/<meta>-Tags an (wo §17 einen Wert liefert). Header/Mobile-Nav/
 * Footer/Consent/<script> bleiben unangetastet.
 *
 * Der bestehende „Leistungsumfang“-Block (Accordion bzw. list-group) und die
 * „Verwandte Leistungen“ jeder Seite werden aus der Originaldatei ausgelesen
 * und wiederverwendet (§13.5 / §19). Nur die Überschrift des Leistungsumfangs
 * wird auf §13-Sprache normalisiert.
 *
 * Texte in intro/lead stammen WÖRTLICH aus §14; die Steuerstreit-FAQ wörtlich
 * aus §20.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WEB = join(ROOT, 'website');

/* ---------------------------------------------------------------------------
   Seiten-Daten (§13 / §14 / §17 / §19 / §20 / §23)
   --------------------------------------------------------------------------- */
const PAGES = [
  /* 1 ------------------------------------------------------------------ */
  {
    file: 'recht-handels-gesellschaftsrecht.html',
    slug: 'hgr',
    cat: { label: 'Recht', href: 'recht.html' },
    crumb: 'Handels- &amp; Gesellschaftsrecht',
    overline: 'Recht',
    h1: 'Gesellschaftsrecht und Vertragsgestaltung für Unternehmer',
    heroSub: 'Von der Gründung bis zur Nachfolge – rechtlich belastbar und steuerlich mitgedacht.',
    lead: 'Wir beraten Unternehmer, Geschäftsführer und Gesellschafter bei Gründung, Vertragsgestaltung, gesellschaftsrechtlichen Strukturfragen und Nachfolge. Ziel ist eine rechtlich belastbare Gestaltung, die wirtschaftliche Interessen schützt und steuerliche Folgen mitdenkt.',
    introP2: 'Wir unterstützen insbesondere bei Rechtsformwahl, Gesellschaftsverträgen, Geschäftsführer-Anstellungsverträgen, Gesellschafterkonflikten, Umstrukturierungen, Unternehmenskauf und Unternehmensnachfolge.',
    audience: [
      'Gründerinnen und Gründer, die die passende Rechtsform wählen möchten',
      'Geschäftsführer und Gesellschafter von Personen- und Kapitalgesellschaften',
      'Unternehmen vor einer Umstrukturierung oder einem Unternehmenskauf',
      'Inhaber, die ihre Nachfolge frühzeitig und geordnet regeln wollen',
    ],
    occasions: [
      'Gründung und Wahl der Rechtsform',
      'Gestaltung und Anpassung von Gesellschaftsverträgen',
      'Geschäftsführer-Anstellungsverträge',
      'Gesellschafterkonflikte und Ausscheiden von Gesellschaftern',
      'Unternehmenskauf und Umstrukturierung',
      'Unternehmensnachfolge und Übergabe',
    ],
    bezug: {
      overline: 'Recht und Steuern',
      h2: 'Gesellschaftsrecht und Steuern zusammen gedacht',
      p: 'Rechtsform, Gesellschaftsvertrag und Nachfolge haben unmittelbare steuerliche Folgen. Wir betrachten die rechtliche Gestaltung deshalb gemeinsam mit der steuerlichen Seite – etwa beim <a href="steuern-allgemeines-steuerrecht.html">allgemeinen Steuerrecht</a> und beim <a href="steuerberatung-jahresabschluss.html">Jahresabschluss</a>.',
    },
    steps: [
      { n: '01', t: 'Anfrage', x: 'Sie schildern Ihr Vorhaben – Gründung, Vertrag, Konflikt oder Nachfolge.' },
      { n: '02', t: 'Erste Einordnung', x: 'Wir prüfen Ausgangslage, Ziele und die rechtlichen wie steuerlichen Rahmenbedingungen.' },
      { n: '03', t: 'Gestaltung', x: 'Wir entwerfen Verträge und Strukturen, die tragfähig sind und Ihre Interessen schützen.' },
      { n: '04', t: 'Umsetzung', x: 'Wir begleiten die Umsetzung und vertreten Sie, falls es zu Auseinandersetzungen kommt.' },
    ],
    faq: [
      { q: 'Welche Rechtsform ist für mein Unternehmen die richtige?', a: 'Das hängt von Haftung, Kapitalbedarf, Gesellschafterstruktur und steuerlichen Folgen ab. Wir prüfen Ihre Situation und ordnen die Vor- und Nachteile der in Betracht kommenden Rechtsformen für Sie ein.' },
      { q: 'Wann ist ein Gesellschaftsvertrag anpassungsbedürftig?', a: 'Bei Gesellschafterwechsel, veränderten Beteiligungen, Nachfolgeplänen oder neuen unternehmerischen Zielen. Ein klar formulierter Vertrag beugt späteren Konflikten vor.' },
      { q: 'Sollte die Nachfolge frühzeitig geregelt werden?', a: 'Eine vorausschauende Gestaltung schafft Klarheit und eröffnet rechtliche wie steuerliche Spielräume, die kurzfristig oft nicht mehr zur Verfügung stehen.' },
    ],
    cta: { h2: 'Gesellschaftsrechtliche Beratung anfragen', ghost: { href: 'steuern-allgemeines-steuerrecht.html', label: 'Zum Steuerrecht' } },
    seo: {
      title: 'Anwalt Gesellschaftsrecht Berlin | Gründung, Verträge, Nachfolge',
      desc: 'Beratung für Unternehmer, Geschäftsführer und Gesellschafter bei Gründung, Gesellschaftsverträgen, Nachfolge und Konflikten.',
    },
  },

  /* 2 ------------------------------------------------------------------ */
  {
    file: 'recht-arbeitsrecht.html',
    slug: 'arb',
    cat: { label: 'Recht', href: 'recht.html' },
    crumb: 'Arbeitsrecht',
    overline: 'Recht',
    h1: 'Arbeitsrechtliche Beratung für Arbeitgeber und Arbeitnehmer',
    heroSub: 'Bei Kündigungen entscheiden Fristen – wir prüfen die Rechtslage zügig.',
    lead: 'Wir beraten Arbeitgeber, Geschäftsführer und Arbeitnehmer in arbeitsrechtlichen Konflikten und Gestaltungsfragen. Im Mittelpunkt stehen klare Verträge, rechtssichere Personalentscheidungen und eine strukturierte Vertretung bei Kündigung, Lohn, Zeugnis, Befristung und arbeitsgerichtlichen Verfahren.',
    introP2: 'Bei Kündigungen gilt: Fristen entscheiden. Wir prüfen die Rechtslage zügig und besprechen die nächsten sinnvollen Schritte.',
    audience: [
      'Arbeitnehmer nach Erhalt einer Kündigung oder eines Aufhebungsvertrags',
      'Arbeitgeber, die Personalentscheidungen rechtssicher umsetzen möchten',
      'Geschäftsführer mit Fragen zum Anstellungsvertrag',
      'Beschäftigte mit offenen Lohn-, Zeugnis- oder Befristungsfragen',
    ],
    occasions: [
      'Kündigung und Kündigungsschutz',
      'Prüfung und Gestaltung von Arbeitsverträgen',
      'Aufhebungsverträge und Abfindungen',
      'Befristung und Betriebsübergang',
      'Ausstehende Lohn- und Gehaltszahlungen',
      'Arbeitszeugnisse und arbeitsgerichtliche Verfahren',
    ],
    bezug: {
      overline: 'Recht und Steuern',
      h2: 'Personal rechtlich und steuerlich sauber abbilden',
      p: 'Arbeitsverhältnisse wirken sich unmittelbar auf Lohnabrechnung, Meldungen und Arbeitgeberpflichten aus. Für die laufende Abwicklung arbeiten wir eng mit unserer <a href="steuerberatung-lohnbuchfuehrung.html">Lohnbuchführung</a> zusammen.',
    },
    steps: [
      { n: '01', t: 'Anfrage', x: 'Sie schildern Ihren Fall – bei einer Kündigung am besten sofort, denn die Fristen laufen.' },
      { n: '02', t: 'Fristen prüfen', x: 'Wir klären zuerst die maßgeblichen Fristen, insbesondere die Drei-Wochen-Frist der Kündigungsschutzklage.' },
      { n: '03', t: 'Strategie besprechen', x: 'Wir bewerten Rechtslage, Beweislage und wirtschaftliche Ziele und besprechen die Optionen.' },
      { n: '04', t: 'Vertretung', x: 'Wir vertreten Sie außergerichtlich und vor dem Arbeitsgericht.' },
    ],
    faq: [
      { q: 'Wie lange habe ich nach einer Kündigung Zeit zu reagieren?', a: 'Gegen eine Kündigung muss in der Regel innerhalb von drei Wochen nach Zugang Klage erhoben werden. Danach gilt die Kündigung meist als wirksam – lassen Sie Ihre Unterlagen deshalb zeitnah prüfen.' },
      { q: 'Habe ich Anspruch auf eine Abfindung?', a: 'Einen gesetzlichen Automatismus gibt es nicht. Ob und in welcher Höhe eine Abfindung in Betracht kommt, hängt vom Einzelfall und der Verhandlungssituation ab. Wir schätzen Ihre Ausgangslage ein.' },
      { q: 'Beraten Sie Arbeitgeber und Arbeitnehmer?', a: 'Wir beraten beide Seiten des Arbeitsverhältnisses – im jeweiligen Mandat selbstverständlich nur eine Partei.' },
    ],
    cta: { h2: 'Arbeitsrechtliche Beratung anfragen', ghost: { href: 'steuerberatung-lohnbuchfuehrung.html', label: 'Zur Lohnbuchführung' } },
    seo: {
      title: 'Anwalt Arbeitsrecht Berlin | Kündigung, Vertrag, Lohn',
      desc: 'Beratung und Vertretung im Arbeitsrecht für Arbeitgeber und Arbeitnehmer. Fristen prüfen, Strategie besprechen.',
    },
  },

  /* 3 ------------------------------------------------------------------ */
  {
    file: 'recht-zivilrecht.html',
    slug: 'ziv',
    cat: { label: 'Recht', href: 'recht.html' },
    crumb: 'Allgemeines Zivilrecht',
    overline: 'Recht',
    h1: 'Zivilrechtliche Beratung und Vertretung',
    heroSub: 'Vertragsstreit, offene Forderung oder Schadensfall – strukturiert durchgesetzt.',
    lead: 'Wir vertreten Ihre Interessen bei Vertragsstreitigkeiten, offenen Forderungen, Schadensfällen und immobilienbezogenen Auseinandersetzungen. Wir prüfen Anspruch, Beweislage und wirtschaftliche Zweckmäßigkeit, bevor wir außergerichtlich oder gerichtlich vorgehen.',
    introP2: 'Im Verkehrsrecht übernehmen wir die Schadensabwicklung gegenüber Versicherern und setzen berechtigte Ansprüche strukturiert durch.',
    audience: [
      'Privatpersonen und Unternehmen mit offenen Forderungen',
      'Vertragsparteien in einer Auseinandersetzung',
      'Geschädigte nach einem unverschuldeten Verkehrsunfall',
      'Eigentümer und Käufer bei immobilienbezogenen Streitfragen',
    ],
    occasions: [
      'Durchsetzung offener Forderungen',
      'Vertragsstreitigkeiten und Leistungsstörungen',
      'Schadensabwicklung nach einem Verkehrsunfall',
      'Grundstücks- und Immobilienrecht',
      'Zwangsvollstreckung',
    ],
    bezug: null,
    steps: [
      { n: '01', t: 'Anfrage', x: 'Sie schildern Sachverhalt und Ziel Ihres Anliegens.' },
      { n: '02', t: 'Anspruch prüfen', x: 'Wir prüfen Anspruch, Beweislage und die wirtschaftliche Zweckmäßigkeit des Vorgehens.' },
      { n: '03', t: 'Außergerichtlich klären', x: 'Wo möglich, setzen wir Ihre Ansprüche außergerichtlich durch.' },
      { n: '04', t: 'Gerichtliche Vertretung', x: 'Bleibt eine Einigung aus, vertreten wir Sie vor Gericht.' },
    ],
    faq: [
      { q: 'Lohnt sich das Vorgehen gegen eine offene Forderung?', a: 'Vor einem Verfahren prüfen wir Anspruch, Beweislage und die wirtschaftliche Zweckmäßigkeit. So vermeiden Sie Kosten für Ansprüche mit geringer Aussicht auf Durchsetzung.' },
      { q: 'Was steht mir nach einem unverschuldeten Verkehrsunfall zu?', a: 'In Betracht kommen unter anderem Reparaturkosten, Wertminderung, Nutzungsausfall und Anwaltskosten. Wir übernehmen die Abwicklung gegenüber der Versicherung.' },
      { q: 'Muss jeder Streit vor Gericht?', a: 'Nein. Viele Auseinandersetzungen lassen sich außergerichtlich klären. Ein Verfahren ist erst dann sinnvoll, wenn eine Einigung nicht erreichbar ist.' },
    ],
    cta: { h2: 'Beratung anfragen', ghost: { href: 'recht-handels-gesellschaftsrecht.html', label: 'Zum Gesellschaftsrecht' } },
    seo: null,
  },

  /* 4 ------------------------------------------------------------------ */
  {
    file: 'recht-strafrecht.html',
    slug: 'str',
    cat: { label: 'Recht', href: 'recht.html' },
    crumb: 'Strafrecht',
    overline: 'Recht',
    h1: 'Strafverteidigung mit Ruhe, Diskretion und Strategie',
    heroSub: 'Von der ersten Vorladung bis zur Hauptverhandlung – jeder Schritt abgestimmt.',
    lead: 'Ein strafrechtlicher Vorwurf verlangt Ruhe, Diskretion und eine klare Strategie. Wir begleiten Beschuldigte vom Ermittlungsverfahren bis zur Hauptverhandlung, beantragen Akteneinsicht und stimmen jeden Schritt mit Ihnen ab.',
    introP2: 'Unser Rat: Äußern Sie sich nicht zur Sache, bevor die Verteidigungsstrategie geklärt ist.',
    audience: [
      'Beschuldigte im Ermittlungsverfahren',
      'Personen nach einer Vorladung oder Durchsuchung',
      'Angeklagte vor der Hauptverhandlung',
      'Geschädigte, die als Nebenkläger auftreten möchten',
    ],
    occasions: [
      'Vorladung als Beschuldigter',
      'Durchsuchung oder Beschlagnahme',
      'Ermittlungsverfahren und Akteneinsicht',
      'Anklage und Hauptverhandlung',
      'Nebenklage als Geschädigter',
    ],
    bezug: null,
    steps: [
      { n: '01', t: 'Sofort Kontakt', x: 'Nehmen Sie nach Vorladung oder Durchsuchung zuerst Kontakt auf – bevor Sie sich äußern.' },
      { n: '02', t: 'Akteneinsicht', x: 'Wir beantragen Akteneinsicht und verschaffen uns ein genaues Bild des Vorwurfs.' },
      { n: '03', t: 'Strategie', x: 'Wir entwickeln die Verteidigungsstrategie und stimmen jeden Schritt mit Ihnen ab.' },
      { n: '04', t: 'Vertretung', x: 'Wir vertreten Sie im Ermittlungsverfahren und in der Hauptverhandlung.' },
    ],
    faq: [
      { q: 'Soll ich mich bei der Polizei zur Sache äußern?', a: 'Sie sind nicht verpflichtet, sich ohne anwaltlichen Beistand zur Sache zu äußern. Wir empfehlen, zunächst Kontakt aufzunehmen und erst nach Klärung der Strategie über eine Äußerung zu entscheiden.' },
      { q: 'Was passiert nach einer Durchsuchung?', a: 'Nach einer Durchsuchung beantragen wir Akteneinsicht, prüfen die Rechtmäßigkeit der Maßnahme und ordnen den Sachstand ein, bevor wir das weitere Vorgehen festlegen.' },
      { q: 'Vertreten Sie auch Geschädigte?', a: 'Ja. Als Geschädigter können Sie sich im Wege der Nebenklage am Verfahren beteiligen – wir vertreten Ihre Interessen dabei.' },
    ],
    cta: { h2: 'Kontakt aufnehmen', ghost: { href: 'steuern-steuerstrafrecht.html', label: 'Zum Steuerstrafrecht' } },
    seo: null,
  },

  /* 5 ------------------------------------------------------------------ */
  {
    file: 'steuern-allgemeines-steuerrecht.html',
    slug: 'ast',
    cat: { label: 'Steuern', href: 'steuern.html' },
    crumb: 'Allgemeines Steuerrecht',
    overline: 'Steuern',
    h1: 'Steuerrechtliche Beratung für Unternehmen und Privatpersonen',
    heroSub: 'Laufende Betreuung, Betriebsprüfung und Gestaltung – vorausschauend gedacht.',
    lead: 'Wir beraten Unternehmen und Privatpersonen in steuerlichen Fragen mit rechtlicher und wirtschaftlicher Bedeutung. Dazu gehören laufende steuerliche Betreuung, Betriebsprüfungen, Rechtsformwahl, Gestaltungsfragen sowie die Prüfung steuerlicher Risiken.',
    introP2: 'Steuerliche Beratung verstehen wir nicht als reine Pflichterfüllung, sondern als Grundlage für vorausschauende Entscheidungen.',
    audience: [
      'Unternehmen mit laufendem steuerlichem Beratungsbedarf',
      'Gründer und Unternehmer bei der Rechtsformwahl',
      'Betriebe vor oder während einer Betriebsprüfung',
      'Privatpersonen mit steuerlich anspruchsvollen Sachverhalten',
    ],
    occasions: [
      'Laufende steuerliche Betreuung',
      'Begleitung bei Betriebsprüfungen',
      'Rechtsformwahl und Gestaltungsberatung',
      'Prüfung steuerlicher Risiken',
      'Fragen der Steuerberatergebühren und -haftung',
    ],
    bezug: {
      overline: 'Recht und Steuern',
      h2: 'Steuerliche Gestaltung braucht ein rechtliches Fundament',
      p: 'Steuerliche Gestaltungen müssen rechtlich tragfähig sein – etwa bei der Rechtsform oder bei Verträgen. Deshalb denken wir das <a href="recht-handels-gesellschaftsrecht.html">Gesellschaftsrecht</a> und das Steuerrecht zusammen. Weicht ein Bescheid ab, geht es weiter im <a href="steuern-verfahren-streit.html">Steuerstreit</a>.',
    },
    steps: [
      { n: '01', t: 'Anfrage', x: 'Sie schildern Ihr steuerliches Anliegen oder Ihren laufenden Betreuungsbedarf.' },
      { n: '02', t: 'Analyse', x: 'Wir sichten Unterlagen und ordnen die steuerlichen und rechtlichen Fragen ein.' },
      { n: '03', t: 'Beratung', x: 'Wir besprechen Handlungsoptionen, Gestaltungsspielräume und Risiken.' },
      { n: '04', t: 'Umsetzung', x: 'Wir übernehmen die laufende Betreuung und begleiten Prüfungen und Verfahren.' },
    ],
    faq: [
      { q: 'Was passiert bei einer Betriebsprüfung?', a: 'Das Finanzamt prüft steuerlich relevante Unterlagen und Sachverhalte. Wir bereiten die Unterlagen vor, begleiten die Kommunikation, prüfen Feststellungen und vertreten Ihre Position.' },
      { q: 'Welche Rechtsform ist steuerlich sinnvoll?', a: 'Die steuerlich günstige Rechtsform hängt von Gewinnsituation, Ausschüttungsverhalten und Haftungsfragen ab. Wir betrachten die steuerliche und die rechtliche Seite gemeinsam.' },
      { q: 'Übernehmen Sie auch die laufende Betreuung?', a: 'Ja. Dazu gehören Finanzbuchführung, Lohnabrechnung, Jahresabschluss und Steuererklärungen sowie die Beratung bei Gestaltungsfragen.' },
    ],
    cta: { h2: 'Beratung anfragen', ghost: { href: 'steuern-verfahren-streit.html', label: 'Zum Steuerstreit' } },
    seo: {
      title: 'Fachanwalt Steuerrecht Berlin | Kanzlei Karaoglan',
      desc: 'Steuerrechtliche Beratung für Unternehmen und Privatpersonen. Betriebsprüfung, Einspruch, Steuerstreit und Gestaltung.',
    },
  },

  /* 6 ------------------------------------------------------------------ */
  {
    file: 'steuern-verfahren-streit.html',
    slug: 'sst',
    cat: { label: 'Steuern', href: 'steuern.html' },
    crumb: 'Steuerverfahren &amp; Steuerstreit',
    overline: 'Steuern',
    h1: 'Steuerstreit, Einspruch und Verfahren vor dem Finanzgericht',
    heroSub: 'Der Einspruch ist fristgebunden – ein Monat ab Bekanntgabe des Bescheids.',
    lead: 'Wenn das Finanzamt anders entscheidet als erwartet, prüfen wir Bescheide, legen Einspruch ein und vertreten Ihre Position gegenüber der Finanzverwaltung und vor dem Finanzgericht.',
    introP2: 'Wir begleiten Einspruchsverfahren, Betriebsprüfungen, tatsächliche Verständigungen sowie Anträge auf verbindliche Auskunft. Entscheidend sind Fristen, Begründung und eine saubere Tatsachengrundlage.',
    audience: [
      'Steuerpflichtige mit einem abweichenden oder geschätzten Bescheid',
      'Unternehmen im Streit über Feststellungen einer Betriebsprüfung',
      'Mandanten, die eine verbindliche Auskunft benötigen',
      'Betroffene vor einem Verfahren am Finanzgericht',
    ],
    occasions: [
      'Einspruch gegen einen Steuerbescheid',
      'Streit über Feststellungen einer Betriebsprüfung',
      'Tatsächliche Verständigung mit der Finanzverwaltung',
      'Antrag auf verbindliche Auskunft',
      'Klageverfahren vor dem Finanzgericht',
    ],
    bezug: null,
    steps: [
      { n: '01', t: 'Bescheid prüfen', x: 'Wir prüfen Ihren Bescheid umgehend – die Einspruchsfrist beträgt in der Regel einen Monat.' },
      { n: '02', t: 'Einspruch', x: 'Wir legen fristgerecht Einspruch ein und begründen ihn auf sauberer Tatsachengrundlage.' },
      { n: '03', t: 'Verfahren', x: 'Wir vertreten Ihre Position gegenüber der Finanzverwaltung.' },
      { n: '04', t: 'Finanzgericht', x: 'Bleibt der Einspruch erfolglos, prüfen wir die Klage vor dem Finanzgericht.' },
    ],
    faq: [
      { q: 'Wann sollte ich gegen einen Steuerbescheid Einspruch einlegen?', a: 'Wenn der Bescheid von der Erklärung abweicht, Besteuerungsgrundlagen geschätzt wurden oder rechtliche Zweifel bestehen. Wichtig ist die Einspruchsfrist.' },
      { q: 'Was passiert bei einer Betriebsprüfung?', a: 'Das Finanzamt prüft steuerlich relevante Unterlagen und Sachverhalte. Wir begleiten die Kommunikation, prüfen Feststellungen und vertreten Ihre Position.' },
      { q: 'Kann man gegen das Finanzamt klagen?', a: 'Ja, nach erfolglosem Einspruch kann eine Klage vor dem Finanzgericht in Betracht kommen. Ob dies sinnvoll ist, hängt vom Einzelfall ab.' },
    ],
    cta: { h2: 'Steuerbescheid prüfen lassen', ghost: { href: 'steuern-steuerstrafrecht.html', label: 'Zum Steuerstrafrecht' } },
    seo: {
      title: 'Steuerbescheid falsch? Einspruch & Finanzgericht Berlin',
      desc: 'Fachanwaltliche Unterstützung bei Einspruch, Betriebsprüfung, Finanzgericht und Streit mit dem Finanzamt.',
    },
  },

  /* 7 ------------------------------------------------------------------ */
  {
    file: 'steuern-erbschaft-schenkung.html',
    slug: 'erb',
    cat: { label: 'Steuern', href: 'steuern.html' },
    crumb: 'Erbschaft- &amp; Schenkungsteuer',
    overline: 'Steuern',
    h1: 'Erbschaftsteuer und Schenkungsteuer rechtssicher gestalten',
    heroSub: 'Vermögen mit Weitblick übertragen – Freibeträge nutzen, Konflikte vermeiden.',
    lead: 'Wir beraten bei Vermögensübertragungen, Nachfolge und steuerlichen Fragen rund um Erbschaft und Schenkung. Ziel ist eine Gestaltung, die steuerliche Belastungen reduziert, familiäre Konflikte vermeidet und Vermögen rechtssicher überträgt.',
    introP2: 'Besonders relevant sind Immobilienvermögen, Unternehmensnachfolge, Freibeträge und Übertragungen zu Lebzeiten.',
    audience: [
      'Erblasser, die ihre Nachfolge zu Lebzeiten planen möchten',
      'Erben mit Fragen zu Bewertung und Steuererklärung',
      'Eigentümer von Immobilien- oder Unternehmensvermögen',
      'Familien, die Vermögen konfliktfrei übertragen wollen',
    ],
    occasions: [
      'Vermögensübertragung zu Lebzeiten',
      'Nutzung und Planung von Freibeträgen',
      'Unternehmensnachfolge',
      'Übertragung von Immobilienvermögen',
      'Erbschaft- und Schenkungsteuererklärungen',
    ],
    bezug: {
      overline: 'Recht und Steuern',
      h2: 'Nachfolge steuerlich und rechtlich absichern',
      p: 'Die steueroptimale Übertragung von Vermögen greift eng in das <a href="steuern-allgemeines-steuerrecht.html">Steuerrecht</a> und – bei Unternehmensnachfolgen – in das Gesellschaftsrecht ein. Wir denken beide Perspektiven zusammen.',
    },
    steps: [
      { n: '01', t: 'Anfrage', x: 'Sie schildern Ihr Vermögen und Ihr Ziel bei der Übertragung.' },
      { n: '02', t: 'Bestandsaufnahme', x: 'Wir erfassen Vermögenswerte, Beteiligte, Freibeträge und die steuerliche Ausgangslage.' },
      { n: '03', t: 'Gestaltung', x: 'Wir entwickeln eine Übertragung, die Freibeträge nutzt und rechtssicher ist.' },
      { n: '04', t: 'Umsetzung', x: 'Wir begleiten die Übertragung und übernehmen die erforderlichen Erklärungen.' },
    ],
    faq: [
      { q: 'Lassen sich Freibeträge mehrfach nutzen?', a: 'Freibeträge bei Schenkungen können in der Regel alle zehn Jahre erneut genutzt werden. Eine frühzeitige, in Etappen geplante Übertragung kann die steuerliche Belastung deshalb spürbar senken.' },
      { q: 'Wann fällt Erbschaft- oder Schenkungsteuer an?', a: 'Ob und in welcher Höhe Steuer anfällt, hängt von Verwandtschaftsgrad, Freibeträgen und dem Wert des übertragenen Vermögens ab. Wir ordnen Ihren Fall ein.' },
      { q: 'Wie wird Immobilienvermögen bewertet?', a: 'Für Immobilien ist der Bedarfswert maßgeblich. Wir übernehmen die Erklärungen zur Feststellung und prüfen die Bewertung des Finanzamts.' },
    ],
    cta: { h2: 'Beratung anfragen', ghost: { href: 'steuern-allgemeines-steuerrecht.html', label: 'Zum Steuerrecht' } },
    seo: null,
  },

  /* 8 ------------------------------------------------------------------ */
  {
    file: 'steuern-steuerstrafrecht.html',
    slug: 'ssr',
    cat: { label: 'Steuern', href: 'steuern.html' },
    crumb: 'Steuerstrafrecht',
    overline: 'Steuern',
    h1: 'Diskrete Beratung im Steuerstrafrecht',
    heroSub: 'Bei einem steuerstrafrechtlichen Vorwurf zählt jeder Schritt – und die Reihenfolge.',
    lead: 'Bei steuerstrafrechtlichen Vorwürfen zählt jeder Schritt. Wir beraten diskret bei Berichtigungen, Selbstanzeige, Ermittlungsverfahren und Verteidigung in Steuerstrafsachen.',
    introP2: 'Eine Selbstanzeige muss vollständig, rechtzeitig und sorgfältig vorbereitet sein. Wir prüfen, ob eine Berichtigung oder Selbstanzeige in Betracht kommt und welche Risiken bestehen.',
    audience: [
      'Steuerpflichtige mit unklaren Sachverhalten aus der Vergangenheit',
      'Betroffene eines steuerstrafrechtlichen Ermittlungsverfahrens',
      'Mandanten, die eine Berichtigung oder Selbstanzeige erwägen',
      'Unternehmer mit Sorge vor steuerstrafrechtlichen Risiken',
    ],
    occasions: [
      'Prüfung einer Berichtigung von Steuererklärungen',
      'Vorbereitung einer Selbstanzeige',
      'Steuerstrafrechtliches Ermittlungsverfahren',
      'Verteidigung in Steuerstrafsachen',
      'Diskrete Einschätzung bestehender Risiken',
    ],
    bezug: {
      overline: 'Recht und Steuern',
      h2: 'Steuerrecht und Strafrecht in einer Hand',
      p: 'Im Steuerstrafrecht treffen zwei Rechtsgebiete aufeinander. Verläuft ein Verfahren auch auf der reinen Steuerseite streitig, geht es parallel im <a href="steuern-verfahren-streit.html">Steuerstreit</a> weiter.',
    },
    steps: [
      { n: '01', t: 'Vertraulicher Kontakt', x: 'Sie schildern uns Ihre Situation diskret – bevor Sie eigene Schritte unternehmen.' },
      { n: '02', t: 'Prüfung', x: 'Wir prüfen, ob eine Berichtigung oder Selbstanzeige in Betracht kommt und welche Risiken bestehen.' },
      { n: '03', t: 'Vorbereitung', x: 'Eine Selbstanzeige bereiten wir vollständig und sorgfältig vor.' },
      { n: '04', t: 'Verteidigung', x: 'In einem Ermittlungsverfahren verteidigen wir Ihre Interessen konsequent.' },
    ],
    faq: [
      { q: 'Wann wirkt eine Selbstanzeige strafbefreiend?', a: 'Eine Selbstanzeige wirkt nur strafbefreiend, wenn sie vollständig und rechtzeitig erfolgt – und bevor die Tat entdeckt ist. Eine unvollständige Selbstanzeige kann ihre Wirkung verlieren.' },
      { q: 'Sollte ich vor einer Selbstanzeige Beratung einholen?', a: 'Ja. Eine Selbstanzeige will sorgfältig vorbereitet sein. Lassen Sie deshalb vor jedem Schritt prüfen, ob und wie eine Berichtigung oder Selbstanzeige sinnvoll ist.' },
      { q: 'Wird meine Anfrage vertraulich behandelt?', a: 'Ihre Anfrage unterliegt der anwaltlichen Verschwiegenheit. Wir beraten Sie diskret und ordnen Ihre Situation zunächst ein, bevor Schritte unternommen werden.' },
    ],
    cta: { h2: 'Vertrauliche Beratung anfragen', ghost: { href: 'steuern-verfahren-streit.html', label: 'Zum Steuerstreit' } },
    seo: {
      title: 'Anwalt Steuerstrafrecht Berlin | Selbstanzeige & Verteidigung',
      desc: 'Diskrete Beratung bei Selbstanzeige, Berichtigung und steuerstrafrechtlichen Ermittlungsverfahren.',
    },
  },

  /* 9 ------------------------------------------------------------------ */
  {
    file: 'steuerberatung-lohnbuchfuehrung.html',
    slug: 'lbf',
    cat: { label: 'Steuerberatung', href: 'steuerberatung.html' },
    crumb: 'Lohnbuchführung',
    overline: 'Steuerberatung',
    h1: 'Lohnbuchführung für Arbeitgeber',
    heroSub: 'Abrechnungen, Meldungen und Fristen – zuverlässig, fristgerecht und digital.',
    lead: 'Wir übernehmen die laufende Lohn- und Gehaltsabrechnung für Arbeitgeber – zuverlässig, fristgerecht und digital. Dazu gehören Stammdaten, Abrechnungen, Meldungen an Krankenkassen und Finanzamt, Auswertungen und Bescheinigungen.',
    introP2: 'So behalten Sie Personalaufwand, Fristen und Arbeitgeberpflichten im Blick.',
    audience: [
      'Arbeitgeber mit laufendem Abrechnungsbedarf',
      'Unternehmen, die ihre Lohnbuchführung auslagern möchten',
      'Betriebe mit wechselnden Personalständen',
      'Arbeitgeber, die digital und papierlos arbeiten wollen',
    ],
    occasions: [
      'Monatliche Lohn- und Gehaltsabrechnung',
      'Meldungen an Krankenkassen und Finanzamt',
      'Bescheinigungen für Arbeitnehmer',
      'Sonder- und statistische Auswertungen',
      'Begleitung von SGB-Prüfungen',
    ],
    bezug: {
      overline: 'Recht und Steuern',
      h2: 'Abrechnung und Arbeitsrecht greifen ineinander',
      p: 'Lohnabrechnung und Arbeitgeberpflichten hängen eng mit dem <a href="recht-arbeitsrecht.html">Arbeitsrecht</a> zusammen – etwa bei Verträgen, Befristungen oder Beendigungen. Bei rechtlichen Fragen arbeiten beide Bereiche zusammen.',
    },
    steps: [
      { n: '01', t: 'Anfrage', x: 'Sie schildern Ihren Abrechnungsbedarf und Ihre Mitarbeiterstruktur.' },
      { n: '02', t: 'Einrichtung', x: 'Wir übernehmen Stammdaten und richten die digitale Zusammenarbeit ein.' },
      { n: '03', t: 'Laufende Abrechnung', x: 'Wir rechnen ab, melden fristgerecht und stellen Ihnen die Auswertungen bereit.' },
    ],
    faq: [
      { q: 'Wie läuft die Zusammenarbeit digital ab?', a: 'Über „Unternehmen Online“ übermitteln Sie Daten papierlos. Sie behalten jederzeit den Überblick über Abrechnungen und Auswertungen – das spart Wege und beschleunigt Abläufe.' },
      { q: 'Welche Meldungen übernehmen Sie?', a: 'Wir übernehmen die Meldungen an Krankenkassen und Finanzamt, erstellen Bescheinigungen und stellen die Zahlungsdaten auf Wunsch bereit.' },
      { q: 'Begleiten Sie auch SGB-Prüfungen?', a: 'Ja. Wir bereiten die erforderlichen Unterlagen vor und begleiten die Prüfung.' },
    ],
    cta: { h2: 'Beratung anfragen', ghost: { href: 'recht-arbeitsrecht.html', label: 'Zum Arbeitsrecht' } },
    seo: null,
  },

  /* 10 ----------------------------------------------------------------- */
  {
    file: 'steuerberatung-finanzbuchfuehrung.html',
    slug: 'fbf',
    cat: { label: 'Steuerberatung', href: 'steuerberatung.html' },
    crumb: 'Finanzbuchführung',
    overline: 'Steuerberatung',
    h1: 'Finanzbuchführung mit Blick auf Zahlen und Entscheidungen',
    heroSub: 'Belege, Buchungen und Meldungen – aufbereitet für unternehmerische Entscheidungen.',
    lead: 'Wir übernehmen die laufende Finanzbuchführung Ihres Unternehmens und bereiten Zahlen so auf, dass sie nicht nur der Pflichterfüllung dienen, sondern unternehmerische Entscheidungen unterstützen.',
    introP2: 'Dazu gehören Belegprüfung, Buchung laufender Geschäftsvorfälle, Umsatzsteuervoranmeldungen, offene Posten, Kostenstellen und unterjähriges Controlling.',
    audience: [
      'Unternehmen mit laufendem Buchhaltungsbedarf',
      'Gründer, die von Beginn an saubere Zahlen möchten',
      'Betriebe, die unterjährig steuern wollen',
      'Unternehmer, die ihre Buchhaltung auslagern möchten',
    ],
    occasions: [
      'Belegprüfung und laufende Buchung',
      'Umsatzsteuervoranmeldungen und zusammenfassende Meldungen',
      'Offene-Posten-Buchführung und Mahnwesen',
      'Kostenstellenrechnung',
      'Unterjähriges Controlling',
    ],
    bezug: {
      overline: 'Recht und Steuern',
      h2: 'Grundlage für einen reibungslosen Jahresabschluss',
      p: 'Eine saubere Finanzbuchführung ist die Basis für den <a href="steuerberatung-jahresabschluss.html">Jahresabschluss</a>. Wer unterjährig ordentlich bucht, erspart sich am Jahresende Aufwand und gewinnt Zeit für die Auswertung.',
    },
    steps: [
      { n: '01', t: 'Anfrage', x: 'Sie schildern Ihren Buchhaltungsbedarf und Ihre bisherige Arbeitsweise.' },
      { n: '02', t: 'Einrichtung', x: 'Wir richten die digitale Belegübermittlung ein und stimmen die Abläufe ab.' },
      { n: '03', t: 'Laufende Buchung', x: 'Wir prüfen Belege, buchen Geschäftsvorfälle und übermitteln die Meldungen.' },
      { n: '04', t: 'Auswertung', x: 'Wir bereiten die Zahlen auf und besprechen sie mit Blick auf Ihre Entscheidungen.' },
    ],
    faq: [
      { q: 'Wie reiche ich meine Belege ein?', a: 'Über „Unternehmen Online“ übermitteln Sie Belege papierlos. Wir prüfen sie, buchen die Geschäftsvorfälle und kontrollieren die Sachverhalte auf Plausibilität.' },
      { q: 'Übernehmen Sie die Umsatzsteuervoranmeldung?', a: 'Ja. Wir übermitteln die Umsatzsteuervoranmeldung an das Finanzamt und die zusammenfassenden Meldungen an das Bundeszentralamt für Steuern.' },
      { q: 'Liefert die Buchhaltung mehr als Pflichtmeldungen?', a: 'Mit Kostenstellenrechnung, Offene-Posten-Verwaltung und unterjährigem Controlling erkennen Sie frühzeitig, wie sich Ihr Unternehmen entwickelt.' },
    ],
    cta: { h2: 'Beratung anfragen', ghost: { href: 'steuerberatung-jahresabschluss.html', label: 'Zum Jahresabschluss' } },
    seo: null,
  },

  /* 11 ----------------------------------------------------------------- */
  {
    file: 'steuerberatung-jahresabschluss.html',
    slug: 'ja',
    cat: { label: 'Steuerberatung', href: 'steuerberatung.html' },
    crumb: 'Jahresabschluss',
    overline: 'Steuerberatung',
    h1: 'Jahresabschluss, EÜR und betriebliche Steuererklärungen',
    heroSub: 'Als Bilanz oder Einnahme-Überschussrechnung – Grundlage für Finanzamt und Planung.',
    lead: 'Wir erstellen Jahresabschlüsse, Einnahme-Überschussrechnungen und betriebliche Steuererklärungen. Dabei betrachten wir den Abschluss nicht nur als Pflicht gegenüber Finanzamt und Bundesanzeiger, sondern als Grundlage für Banken, Investoren und unternehmerische Planung.',
    introP2: 'Die Ergebnisse besprechen wir verständlich und mit Blick auf steuerliche Gestaltungsmöglichkeiten.',
    audience: [
      'Bilanzierende Unternehmen und Kapitalgesellschaften',
      'Einnahme-Überschussrechner und Freiberufler',
      'Unternehmen mit Berichtspflichten gegenüber Banken oder Investoren',
      'Betriebe, die ihre Zahlen für Entscheidungen nutzen möchten',
    ],
    occasions: [
      'Handels- und Steuerbilanz mit GuV',
      'Einnahme-Überschussrechnung (EÜR)',
      'Betriebliche Steuererklärungen',
      'E-Bilanz und Übermittlung an den Bundesanzeiger',
      'Jahresabschlussbesprechung',
    ],
    bezug: {
      overline: 'Recht und Steuern',
      h2: 'Vom laufenden Buchen zum belastbaren Abschluss',
      p: 'Ein präziser Abschluss baut auf einer sauberen <a href="steuerberatung-finanzbuchfuehrung.html">Finanzbuchführung</a> auf. Steuerliche Gestaltungsfragen ordnen wir gemeinsam mit dem <a href="steuern-allgemeines-steuerrecht.html">allgemeinen Steuerrecht</a> ein.',
    },
    steps: [
      { n: '01', t: 'Anfrage', x: 'Sie schildern Ihre Unternehmensform und Ihren Bedarf – Bilanz oder EÜR.' },
      { n: '02', t: 'Aufbereitung', x: 'Wir sichten Buchführung und Unterlagen und stimmen offene Punkte ab.' },
      { n: '03', t: 'Erstellung', x: 'Wir erstellen den Abschluss und die betrieblichen Steuererklärungen.' },
      { n: '04', t: 'Besprechung', x: 'Wir ordnen die Ergebnisse ein – mit Blick auf Gestaltungsmöglichkeiten.' },
    ],
    faq: [
      { q: 'Bilanz oder Einnahme-Überschussrechnung – was gilt für mich?', a: 'Das hängt von Rechtsform, Umsatz und gesetzlichen Vorgaben ab. Wir erstellen den Abschluss in der für Sie zutreffenden Form – als Handels- und Steuerbilanz mit GuV oder als EÜR.' },
      { q: 'Übernehmen Sie auch die Übermittlung an die Behörden?', a: 'Ja. Wir übermitteln die Abschlussdaten als E-Bilanz an die Finanzverwaltung und die Auswertungen an den Bundesanzeiger.' },
      { q: 'Was bringt die Jahresabschlussbesprechung?', a: 'In der Besprechung ordnen wir die Zahlen verständlich ein – etwa zu Tantieme, Gewinnverwendung und steuerlichen Gestaltungsmöglichkeiten.' },
    ],
    cta: { h2: 'Beratung anfragen', ghost: { href: 'steuerberatung-finanzbuchfuehrung.html', label: 'Zur Finanzbuchführung' } },
    seo: null,
  },

  /* 12 ----------------------------------------------------------------- */
  {
    file: 'steuerberatung-steuererklaerung.html',
    slug: 'se',
    cat: { label: 'Steuerberatung', href: 'steuerberatung.html' },
    crumb: 'Steuererklärung',
    overline: 'Steuerberatung',
    h1: 'Private Steuererklärung und Bescheidprüfung',
    heroSub: 'Erklärung erstellen, Belege prüfen, Bescheid kontrollieren – vollständig und fristgerecht.',
    lead: 'Wir erstellen private Einkommensteuererklärungen, prüfen Steuerbescheide und übernehmen steuerliche Anträge. Dabei achten wir auf Vollständigkeit, Nachweise, Fristen und rechtssichere Gestaltungsspielräume.',
    introP2: 'Wenn ein Bescheid von der Erklärung abweicht, prüfen wir die Erfolgsaussichten eines Einspruchs.',
    audience: [
      'Privatpersonen mit Erklärungspflicht oder Erstattungsanspruch',
      'Steuerpflichtige mit Einkünften aus Vermietung oder Kapitalvermögen',
      'Mandanten, die einen Bescheid prüfen lassen möchten',
      'Steuerpflichtige mit Bedarf an steuerlichen Anträgen',
    ],
    occasions: [
      'Erstellung der Einkommensteuererklärung',
      'Einkünfte aus Vermietung und Verpachtung',
      'Einkünfte aus Kapitalvermögen',
      'Empfang und Prüfung des Steuerbescheids',
      'Anträge auf Stundung, Fristverlängerung oder Herabsetzung von Vorauszahlungen',
    ],
    bezug: null,
    steps: [
      { n: '01', t: 'Anfrage', x: 'Sie schildern Ihre Situation und übergeben Ihre Unterlagen.' },
      { n: '02', t: 'Belege prüfen', x: 'Wir prüfen Ihre Belege auf Vollständigkeit und Richtigkeit.' },
      { n: '03', t: 'Erklärung', x: 'Wir erstellen die Erklärung und übermitteln sie elektronisch.' },
      { n: '04', t: 'Bescheidprüfung', x: 'Auf Wunsch prüfen wir den Bescheid und legen bei Abweichung fristgerecht Einspruch ein.' },
    ],
    faq: [
      { q: 'Was passiert, wenn der Bescheid von der Erklärung abweicht?', a: 'Wir klären die Gründe der Abweichung und prüfen die Erfolgsaussichten eines Einspruchs. Wo es sinnvoll ist, legen wir fristgerecht Einspruch ein.' },
      { q: 'Welche Einkünfte berücksichtigen Sie?', a: 'Wir berücksichtigen unter anderem Einkünfte aus Vermietung und Verpachtung sowie aus Kapitalvermögen und achten auf Vollständigkeit und Nachweise.' },
      { q: 'Können Sie Fristen verlängern oder Vorauszahlungen anpassen?', a: 'Wir stellen steuerliche Anträge – etwa auf Stundung von Steuerschulden, Verlängerung von Fristen oder Herabsetzung von Vorauszahlungen.' },
    ],
    cta: { h2: 'Steuerbescheid prüfen lassen', ghost: { href: 'steuern-verfahren-streit.html', label: 'Zum Steuerstreit' } },
    seo: null,
  },
];

/* ---------------------------------------------------------------------------
   Bausteine
   --------------------------------------------------------------------------- */
const li = (items) => items.map((i) => `            <li>${i}</li>`).join('\n');

function heroBlock(p) {
  const sub = p.heroSub
    ? `\n        <p class="page-hero__sub">${p.heroSub}</p>`
    : '';
  return `    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Brotkrümelnavigation">
          <ol>
            <li><a href="index.html">Startseite</a></li>
            <li><span class="breadcrumb__sep" aria-hidden="true">&rsaquo;</span><a href="${p.cat.href}">${p.cat.label}</a></li>
            <li><span class="breadcrumb__sep" aria-hidden="true">&rsaquo;</span><span aria-current="page">${p.crumb}</span></li>
          </ol>
        </nav>
        <h1 class="page-hero__title">${p.h1}</h1>${sub}
      </div>
    </section>`;
}

function introBlock(p) {
  return `    <section class="section">
      <div class="container container--text">
        <div class="detail-intro reveal">
          <span class="overline">${p.overline}</span>
          <p class="lead">${p.lead}</p>
          <p class="mt-md">${p.introP2}</p>
        </div>
      </div>
    </section>`;
}

function audienceBlock(p) {
  return `    <section class="section section--alt">
      <div class="container container--content">
        <div class="section__head reveal">
          <span class="overline">Zielgruppe</span>
          <h2>Für wen ist diese Leistung relevant?</h2>
        </div>
        <ul class="check-list reveal">
${li(p.audience)}
        </ul>
      </div>
    </section>`;
}

function occasionsBlock(p) {
  return `    <section class="section">
      <div class="container container--content">
        <div class="section__head reveal">
          <span class="overline">Anlässe</span>
          <h2>Typische Beratungsanlässe</h2>
        </div>
        <ul class="check-list check-list--2col reveal">
${li(p.occasions)}
        </ul>
      </div>
    </section>`;
}

function bezugBlock(p) {
  if (!p.bezug) return '';
  return `    <section class="section">
      <div class="container container--text">
        <div class="reveal">
          <div class="brand-rule" aria-hidden="true"><span class="brand-rule__dot"></span></div>
          <span class="overline">${p.bezug.overline}</span>
          <h2>${p.bezug.h2}</h2>
          <p class="mt-md">${p.bezug.p}</p>
        </div>
      </div>
    </section>`;
}

function stepsBlock(p) {
  const steps = p.steps
    .map(
      (s, i) => `          <div class="step reveal"${i ? ` data-reveal-delay="${i * 60}"` : ''}>
            <span class="step__num">${s.n}</span>
            <h3 class="step__title">${s.t}</h3>
            <p class="step__text">${s.x}</p>
          </div>`
    )
    .join('\n');
  return `    <section class="section">
      <div class="container">
        <div class="section__head reveal">
          <span class="overline">Ablauf</span>
          <h2>So läuft die Zusammenarbeit</h2>
        </div>
        <div class="steps">
${steps}
        </div>
      </div>
    </section>`;
}

function faqBlock(p) {
  const items = p.faq
    .map((f, i) => {
      const id = `ac-faq-${p.slug}-${i + 1}`;
      const open = i === 0;
      return `          <div class="accordion__item">
            <h3 class="accordion__header">
              <button class="accordion__trigger" type="button" aria-expanded="${open}" aria-controls="${id}">
                ${f.q}
                <span class="accordion__icon" aria-hidden="true"></span>
              </button>
            </h3>
            <div class="accordion__panel${open ? ' is-open' : ''}" id="${id}" role="region">
              <div class="accordion__panel-inner">
                <p>${f.a}</p>
              </div>
            </div>
          </div>`;
    })
    .join('\n');
  return `    <section class="section section--alt">
      <div class="container container--content">
        <div class="section__head reveal">
          <span class="overline">Häufige Fragen</span>
          <h2>FAQ</h2>
        </div>
        <div class="accordion reveal">
${items}
        </div>
      </div>
    </section>`;
}

function ctaBlock(p) {
  return `    <!-- PARTIAL: CTA-BAND -->
    <section class="cta-band">
      <div class="container cta-band__inner reveal">
        <span class="overline overline--on-dark">Kontakt</span>
        <h2>${p.cta.h2}</h2>
        <p>Wir prüfen Ihre Anfrage und melden uns mit einer Einschätzung zum weiteren Vorgehen.</p>
        <div class="btn-group">
          <a class="btn btn--on-brand" href="kontakt.html">Anliegen vertraulich schildern</a>
          <a class="btn btn--ghost-light" href="${p.cta.ghost.href}">${p.cta.ghost.label}</a>
        </div>
        <a class="cta-band__phone" href="tel:+4930232582520">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          030 232582520
        </a>
      </div>
    </section>`;
}

/* Extrahiert den bestehenden „Leistungsumfang“-Block (section--alt +
   container--content: Accordion bzw. list-group) und normalisiert nur die
   Überschrift auf §13-Sprache. */
function extractSupport(html) {
  const re = /<section class="section section--alt">\s*<div class="container container--content">[\s\S]*?<\/section>/;
  const m = html.match(re);
  if (!m) throw new Error('Leistungsumfang-Block (container--content) nicht gefunden');
  let block = m[0];
  block = block.replace(
    /<div class="section__head reveal">[\s\S]*?<\/div>/,
    `<div class="section__head reveal">
          <span class="overline">Leistungsumfang</span>
          <h2>Wie wir Sie unterstützen</h2>
        </div>`
  );
  return block.replace(/\n/g, '\n');
}

/* Extrahiert die bestehende „Verwandte Leistungen“-Sektion (section--alt +
   container mit .related). */
function extractRelated(html) {
  const re = /<section class="section section--alt">\s*<div class="container">\s*<div class="section__head reveal">[\s\S]*?<div class="related reveal">[\s\S]*?<\/section>/;
  const m = html.match(re);
  if (!m) throw new Error('Verwandte-Leistungen-Block nicht gefunden');
  // Plain section, damit FAQ (--alt) → Verwandte (plain) → CTA (dark) sauber
  // alterniert (§26: einheitliche Abstände / ruhige Übergänge).
  return m[0].replace('<section class="section section--alt">', '<section class="section">');
}

/* Setzt <title>/<meta> gemäß §17 (nur wenn seo vorhanden). */
function applySeo(html, seo) {
  if (!seo) return html;
  const t = seo.title;
  const d = seo.desc;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${t}</title>`);
  html = html.replace(
    /<meta name="description" content="[\s\S]*?">/,
    `<meta name="description" content="${d}">`
  );
  html = html.replace(
    /<meta property="og:title" content="[\s\S]*?">/,
    `<meta property="og:title" content="${t}">`
  );
  html = html.replace(
    /<meta property="og:description" content="[\s\S]*?">/,
    `<meta property="og:description" content="${d}">`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[\s\S]*?">/,
    `<meta name="twitter:title" content="${t}">`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[\s\S]*?">/,
    `<meta name="twitter:description" content="${d}">`
  );
  return html;
}

/* ---------------------------------------------------------------------------
   Lauf
   --------------------------------------------------------------------------- */
const mainRe = /<main id="main">[\s\S]*?<\/main>/;

for (const p of PAGES) {
  const file = join(WEB, p.file);
  let html = await readFile(file, 'utf8');

  const support = extractSupport(html);
  const related = extractRelated(html);

  const main = `<main id="main">
${heroBlock(p)}

${introBlock(p)}

${audienceBlock(p)}

${occasionsBlock(p)}

${support}

${bezugBlock(p) ? bezugBlock(p) + '\n\n' : ''}${stepsBlock(p)}

${faqBlock(p)}

${related}

${ctaBlock(p)}
  </main>`;

  if (!mainRe.test(html)) {
    console.error(`✗ ${p.file}: kein <main>-Block gefunden`);
    process.exitCode = 1;
    continue;
  }
  html = html.replace(mainRe, main);
  html = applySeo(html, p.seo);

  await writeFile(file, html, 'utf8');
  console.log(`✓ ${p.file}${p.seo ? ' (SEO §17)' : ''}`);
}

console.log(`\nFertig – ${PAGES.length} Leistungsseiten auf §13-Muster umgebaut.`);
