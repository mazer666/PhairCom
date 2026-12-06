/**
 * Writes the artwork of the pilot into a JSON file for the proof sheets.
 *
 * The script is run by `scripts/build-symbol-sheet.py`. It uses the same
 * renderer as the application, so the sheet cannot show a different picture
 * than the app shows.
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CONCEPT_ART } from "../symbols/geometry/concepts.js";
import { LINE_ART } from "../symbols/geometry/line-art-all.js";
import { CROSS_CONTEXT_SEEDS, SITUATION_SEEDS } from "../symbols/starter-pack.js";

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(here, "../../../build/symbol-artwork.json");

const labels = new Map<string, string>();
for (const seed of [...CROSS_CONTEXT_SEEDS, ...SITUATION_SEEDS]) {
  labels.set(seed.id, seed.label);
}

const records = CONCEPT_ART.map((art) => ({
  id: art.id,
  label: labels.get(art.id) ?? art.id,
  shapes: art.shapes,
}));

const lineArt = LINE_ART.map((art) => ({
  id: art.id,
  label: labels.get(art.id) ?? art.id,
  shapes: art.shapes,
}));

mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, JSON.stringify(records, null, 2), "utf8");
writeFileSync(resolve(dirname(target), "symbol-line-art.json"), JSON.stringify(lineArt, null, 2), "utf8");
console.log("artwork written", target, records.length, "line art", lineArt.length);
