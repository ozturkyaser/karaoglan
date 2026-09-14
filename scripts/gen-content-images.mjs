#!/usr/bin/env node
/**
 * gen-content-images.mjs
 * -----------------------------------------------------------------------------
 * Erzeugt markenkonforme CONTENT-Bilder (Still-Life, ohne Menschen) für die
 * textlastigen Inhaltsabschnitte der Kanzlei-Website und legt pro Motiv eine
 * Desktop- und eine Mobil-JPG unter website/assets/img/ ab.
 *
 * Stil (identisch zur bestehenden Hero-Bildwelt, 02-Designsystem.md §7):
 *   warmes Tageslicht · Waldgrün / Messinggold / Creme · ruhige Kanzlei-/
 *   Business-Stillleben · KEINE Gesichter/Menschen · KEIN Text/Logo im Bild.
 *
 * API-Key: ~/Marketing/.config.json  → geminiApiKey (+ optional geminiImageModel).
 * Konvertierung: macOS `sips` (dynamischer 4:3-Crop + JPEG).
 *
 * Aufruf:  node scripts/gen-content-images.mjs [motiv-name ...]   (leer = alle)
 *          --regen   erzwingt Neu-Generierung (sonst wird ein bereits in
 *                    .tmp-content-img/ liegendes PNG wiederverwendet)
 */
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const pExec = promisify(execFile);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const IMG_DIR = path.join(ROOT, "website", "assets", "img");
const TMP_DIR = path.join(ROOT, ".tmp-content-img");

const STYLE =
  "Elegante, ruhige Still-Life-Fotografie für eine seriöse deutsche Rechts- und " +
  "Steuerkanzlei. Warmes, weiches Tageslicht von der Seite, geringe Schärfentiefe. " +
  "Farbwelt: tiefes Waldgrün, Messing-/Gold-Akzente, cremeweiß, warmes Holz. " +
  "Hochwertig, zurückhaltend, editorial. Querformat, ausgewogene Komposition mit " +
  "ruhiger Fläche für Text. KEINE Menschen, keine Gesichter, keine Hände. " +
  "KEIN Text, keine lesbaren Buchstaben, keine Logos, keine Wasserzeichen, keine Flaggen.";

const MOTIVE = {
  "content-kanzlei-buecher":
    "Ein aufgeräumter Stapel gebundener juristischer Kommentare in Dunkelgrün und " +
    "Bordeaux auf einem warmen Holzschreibtisch, daneben eine Lesebrille und eine " +
    "matt glänzende Messing-Bankerlampe. Buchrücken ohne lesbare Beschriftung.",
  "content-beratung-vertrag":
    "Eine kleine bronzene Justitia-Waage im Gleichgewicht auf einer dunkelgrünen " +
    "Leder-Schreibunterlage, daneben ein edler Füllfederhalter aus Messing, warmes " +
    "Seitenlicht auf Holz. Vollständig ohne Papier, ohne Dokumente, ohne jede Schrift.",
  "content-recht-akte":
    "Zwei in dunkelgrünem Leder gebundene Gesetzbände neben einem hölzernen " +
    "Richterhammer und einem kleinen Messing-Detail auf warmem Holz, weiches " +
    "Seitenlicht. Buchrücken ohne lesbare Schrift.",
  "content-steuern-belege":
    "Ordentlich gestapelte cremefarbene Dokumente und ein dunkelgrüner Aktenordner " +
    "neben einem klassischen Messing-Rechner auf einem Holzschreibtisch, warmes " +
    "Tageslicht. Belege ohne lesbare Zahlen oder Text.",
  "content-steuerberatung-bilanz":
    "Ein aufgeschlagenes Kontobuch mit ruhigen, unscharfen Linien und Spalten, " +
    "daneben ein Füllfederhalter und eine dampfende Espressotasse aus dunkelgrünem " +
    "Porzellan, warmes Morgenlicht. Keine lesbaren Zahlen oder Buchstaben.",
  "content-kanzlei-werte":
    "Eine geschlossene Mappe aus dunkelgrünem Leder mit Messing-Ecke, daneben ein " +
    "Stifthalter aus Messing und eine schlichte Vase mit einem Zweig, auf hellem " +
    "cremefarbenem Tisch, sehr ruhig und aufgeräumt, warmes Licht.",
  "content-karriere-arbeitsplatz":
    "Ein einladender, aufgeräumter Kanzlei-Arbeitsplatz aus warmem Holz mit leerem " +
    "Stuhl, Notizbuch, Messing-Schreibtischlampe und einer kleinen Grünpflanze, " +
    "helles Tageslicht durch ein Fenster. Menschenleer, ruhig, hochwertig.",
};

async function readKey() {
  const cfgPath = path.join(os.homedir(), "Marketing", ".config.json");
  const cfg = JSON.parse(await fs.readFile(cfgPath, "utf8"));
  if (!cfg.geminiApiKey) throw new Error("geminiApiKey fehlt in ~/Marketing/.config.json");
  return { apiKey: cfg.geminiApiKey, model: cfg.geminiImageModel || "gemini-2.5-flash-image" };
}

async function generate(apiKey, model, prompt) {
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}` +
    `:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseModalities: ["IMAGE"] },
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Gemini HTTP ${res.status}: ${body.slice(0, 200)}`);
  }
  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const img = parts.find((p) => p?.inlineData?.data);
  if (!img) throw new Error("Kein Bild in der Gemini-Antwort");
  return Buffer.from(img.inlineData.data, "base64");
}

async function dims(file) {
  const { stdout } = await pExec("sips", ["-g", "pixelWidth", "-g", "pixelHeight", file]);
  const w = Number(stdout.match(/pixelWidth:\s*(\d+)/)?.[1]);
  const h = Number(stdout.match(/pixelHeight:\s*(\d+)/)?.[1]);
  return { w, h };
}

// Mittig auf 4:3 zuschneiden (dynamisch anhand der echten Quellgröße, nie größer
// als die Quelle → keine schwarzen Ränder) und als JPEG in Ziel-Breite ausgeben.
async function toJpg(srcPng, outPath, width) {
  const height = Math.round((width * 3) / 4);
  const { w, h } = await dims(srcPng);
  let cropW = w, cropH = Math.round((w * 3) / 4);
  if (cropH > h) { cropH = h; cropW = Math.round((h * 4) / 3); }
  const cropped = srcPng.replace(/\.png$/, `-crop-${width}.png`);
  await pExec("sips", ["-c", String(cropH), String(cropW), srcPng, "--out", cropped]); // -c: HÖHE BREITE
  await pExec("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "82",
    "-Z", String(width), cropped, "--out", outPath]);
  await fs.rm(cropped, { force: true });
  return { width, height };
}

async function exists(p) { try { await fs.access(p); return true; } catch { return false; } }

async function main() {
  const args = process.argv.slice(2);
  const regen = args.includes("--regen");
  const wanted = args.filter((a) => !a.startsWith("--"));
  const names = wanted.length ? wanted : Object.keys(MOTIVE);
  const { apiKey, model } = await readKey();
  await fs.mkdir(TMP_DIR, { recursive: true });
  await fs.mkdir(IMG_DIR, { recursive: true });

  const done = [];
  for (const name of names) {
    const motiv = MOTIVE[name];
    if (!motiv) { console.error(`  ! unbekanntes Motiv: ${name}`); continue; }
    const png = path.join(TMP_DIR, `${name}.png`);
    process.stdout.write(`→ ${name} … `);
    try {
      if (regen || !(await exists(png))) {
        const buf = await generate(apiKey, model, `${motiv}\n\n${STYLE}`);
        await fs.writeFile(png, buf);
        process.stdout.write("generiert, ");
      } else {
        process.stdout.write("PNG vorhanden, ");
      }
      const d = await toJpg(png, path.join(IMG_DIR, `${name}.jpg`), 800);
      await toJpg(png, path.join(IMG_DIR, `${name}-mobil.jpg`), 560);
      console.log(`ok (${d.width}x${d.height} + mobil)`);
      done.push(name);
    } catch (e) {
      console.log(`FEHLER: ${e.message}`);
    }
  }
  console.log(`\nFertig: ${done.length}/${names.length} Motive → ${IMG_DIR}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
