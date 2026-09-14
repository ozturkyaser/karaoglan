# CMS-Sicherung Fassung-11-Lauf (2026-09-14)

- `cms-backup-VOR-sync-2026-09-14.json`  — vollständiger Strapi-Stand (Entwurfssicht,
  `populate=*`) unmittelbar VOR dem Nachziehen auf Fassung 11.
- `cms-backup-NACH-sync-2026-09-14.json` — Stand danach.
- `backup.mjs` — erzeugt eine neue Sicherung:
  `T=<full-access-token> node .tmp-f11cms/backup.mjs`

Zum Zurückrollen einzelner Felder: den Wert aus der VOR-Datei nehmen und per
`PUT /api/<uid>` bzw. `PUT /api/<uid>/<documentId>?status=published` zurückschreiben.
