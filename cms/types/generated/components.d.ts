import type { Schema, Struct } from '@strapi/strapi';

export interface AnfrageAnhang extends Struct.ComponentSchema {
  collectionName: 'components_anfrage_anhaenge';
  info: {
    description: 'Metadaten einer zur Anfrage hochgeladenen Datei. Die Datei selbst liegt NICHT in der Medienbibliothek und NICHT im \u00F6ffentlichen uploads-Ordner, sondern in der privaten Ablage cms/.private-uploads/anfragen/. Herunterladen nur \u00FCber die Aktion \u201EAnh\u00E4nge (vertraulich)\u201C im Edit-View \u2014 die verlangt einen Admin-Login.';
    displayName: 'Anhang (vertraulich)';
    icon: 'paperClip';
  };
  attributes: {
    ablage: Schema.Attribute.String;
    dateiname: Schema.Attribute.String;
    groesse_bytes: Schema.Attribute.Integer;
    typ: Schema.Attribute.String;
  };
}

export interface BlocksAccordionGroup extends Struct.ComponentSchema {
  collectionName: 'components_blocks_accordion_groups';
  info: {
    description: 'Aufklappbarer Block: Gruppentitel + Liste von Bullet-Items. Wird auf den 12 Leistungs-Detailseiten verwendet (z. B. \u201EBeratung & Vertretung\u201C, \u201EVertr\u00E4ge & Vertragsgestaltung\u201C, \u201EBesondere Konstellationen\u201C).';
    displayName: 'Akkordeon-Gruppe';
  };
  attributes: {
    group_title: Schema.Attribute.String & Schema.Attribute.Required;
    intro: Schema.Attribute.Text;
    items: Schema.Attribute.Component<'blocks.repeater-item', true>;
  };
}

export interface BlocksCard extends Struct.ComponentSchema {
  collectionName: 'components_blocks_cards';
  info: {
    description: 'Einzelne Kachel im Kachel-Raster (Card-Grid). Z. B. ein abgeschlossenes Mandat, eine Leistung oder ein Themenfeld: Titel + Beschreibungstext, optional mit Link auf eine andere Seite.';
    displayName: 'Kachel';
  };
  attributes: {
    link_label: Schema.Attribute.String;
    link_slug: Schema.Attribute.String;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface BlocksCardGrid extends Struct.ComponentSchema {
  collectionName: 'components_blocks_card_grids';
  info: {
    description: 'Raster aus Kacheln (z. B. abgeschlossene Mandate, Leistungen, Themen). Optionaler Gruppentitel + Einleitung, darunter mehrere Kacheln. Ideal f\u00FCr eine \u201EErrungenschaften\u201C-Liste.';
    displayName: 'Kachel-Raster';
  };
  attributes: {
    cards: Schema.Attribute.Component<'blocks.card', true>;
    group_title: Schema.Attribute.String;
    intro: Schema.Attribute.Text;
  };
}

export interface BlocksContentFigure extends Struct.ComponentSchema {
  collectionName: 'components_blocks_content_figures';
  info: {
    description: 'Text-neben-Bild-Block (content-figure) im Wechsel: ein gerahmtes Foto mit optionaler Bildunterschrift, daneben \u00DCberschrift und Flie\u00DFtext. Wird auf Startseite, Recht, Steuern, Steuerberatung, Kanzlei und Karriere verwendet. Reihenfolge in der Liste = Reihenfolge der Bildbl\u00F6cke auf der Seite (von oben nach unten).';
    displayName: 'Bild-Text-Block';
  };
  attributes: {
    body: Schema.Attribute.RichText;
    caption: Schema.Attribute.String;
    heading: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'>;
    image_alt: Schema.Attribute.String;
    layout: Schema.Attribute.Enumeration<['image-right', 'image-left']> &
      Schema.Attribute.DefaultTo<'image-right'>;
  };
}

export interface BlocksCtaBand extends Struct.ComponentSchema {
  collectionName: 'components_blocks_cta_bands';
  info: {
    description: 'Dunkles Aufruf-Band am Ende eines Abschnitts (Call-to-Action). \u00DCberschrift + Text + ein Button, der auf eine andere Seite verlinkt. Z. B. \u201ESie haben ein \u00E4hnliches Anliegen? \u2014 Termin anfragen\u201C.';
    displayName: 'CTA-Band';
  };
  attributes: {
    body: Schema.Attribute.Text;
    button_slug: Schema.Attribute.String;
    button_text: Schema.Attribute.String;
    headline: Schema.Attribute.String & Schema.Attribute.Required;
    overline: Schema.Attribute.String;
  };
}

export interface BlocksFeatureList extends Struct.ComponentSchema {
  collectionName: 'components_blocks_feature_lists';
  info: {
    description: 'Liste von Punkten mit Haken-Symbol (z. B. Vorteile, Leistungsumfang, Argumente). Optionaler Gruppentitel + mehrere Eintr\u00E4ge (Haupttext, optional Untertext).';
    displayName: 'Aufz\u00E4hlungsliste';
  };
  attributes: {
    group_title: Schema.Attribute.String;
    items: Schema.Attribute.Component<'blocks.repeater-item', true>;
  };
}

export interface BlocksRepeaterItem extends Struct.ComponentSchema {
  collectionName: 'components_blocks_repeater_items';
  info: {
    description: 'Generischer Listen-Eintrag (Haupttext + optionaler Untertext). Wird f\u00FCr Trust-Marker, USP-Punkte, Karriere-Vorteile, B\u00FCrozeiten-Tabelle und Werdegangs-Stationen verwendet.';
    displayName: 'Listen-Eintrag';
  };
  attributes: {
    detail: Schema.Attribute.Text;
    text: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface BlocksRichText extends Struct.ComponentSchema {
  collectionName: 'components_blocks_rich_texts';
  info: {
    description: 'Frei formatierter Flie\u00DFtext-Block (\u00DCberschriften, Abs\u00E4tze, Listen, Fettung). Wird im Inhaltsbereich der Seite als Prosa dargestellt.';
    displayName: 'Flie\u00DFtext';
  };
  attributes: {
    body: Schema.Attribute.RichText & Schema.Attribute.Required;
  };
}

export interface BlocksTableBlock extends Struct.ComponentSchema {
  collectionName: 'components_blocks_table_blocks';
  info: {
    description: 'Tabellen-Block mit bis zu drei Spalten. Die ERSTE Zeile gilt als Kopfzeile (Spalten\u00FCberschriften), alle weiteren als Datenzeilen. Geeignet z. B. f\u00FCr Geb\u00FChren-, Termin- oder Fakten-\u00DCbersichten.';
    displayName: 'Tabelle';
  };
  attributes: {
    caption: Schema.Attribute.String;
    rows: Schema.Attribute.Component<'blocks.table-row', true>;
  };
}

export interface BlocksTableRow extends Struct.ComponentSchema {
  collectionName: 'components_blocks_table_rows';
  info: {
    description: 'Eine Zeile der Tabelle mit bis zu drei Spalten (col_a / col_b / col_c). Die erste Zeile des Tabellen-Blocks wird als Kopfzeile dargestellt, alle weiteren als Datenzeilen. Nicht ben\u00F6tigte Spalten einfach leer lassen.';
    displayName: 'Tabellenzeile';
  };
  attributes: {
    col_a: Schema.Attribute.String;
    col_b: Schema.Attribute.String;
    col_c: Schema.Attribute.String;
  };
}

export interface SeoSeoMeta extends Struct.ComponentSchema {
  collectionName: 'components_seo_seo_metas';
  info: {
    description: 'SEO-Block je Seite: Browser-Title, Meta-Description, Social-Bild, Canonical und Indexierungs-Schalter. Wird in jeden Single-Type / Collection-Type eingebaut.';
    displayName: 'SEO-Daten';
  };
  attributes: {
    canonical: Schema.Attribute.String;
    description: Schema.Attribute.Text &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 320;
      }>;
    no_index: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    og_image: Schema.Attribute.Media<'images'>;
    title: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 120;
      }>;
  };
}

declare module '@strapi/strapi' {
  export module Public {
    export interface ComponentSchemas {
      'anfrage.anhang': AnfrageAnhang;
      'blocks.accordion-group': BlocksAccordionGroup;
      'blocks.card': BlocksCard;
      'blocks.card-grid': BlocksCardGrid;
      'blocks.content-figure': BlocksContentFigure;
      'blocks.cta-band': BlocksCtaBand;
      'blocks.feature-list': BlocksFeatureList;
      'blocks.repeater-item': BlocksRepeaterItem;
      'blocks.rich-text': BlocksRichText;
      'blocks.table-block': BlocksTableBlock;
      'blocks.table-row': BlocksTableRow;
      'seo.seo-meta': SeoSeoMeta;
    }
  }
}
