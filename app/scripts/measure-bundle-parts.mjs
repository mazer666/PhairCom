/**
 * Measures the parts of the bundle and the price of the texts of a group
 * (PERF-01).
 *
 * The script reads the report of the build and builds the application once
 * per group with the texts of that group emptied, so that the difference of
 * the size of the built file is the price of those texts. The builds of the
 * measurement go into the build folder and leave the published bundle alone.
 *
 * The report is written to app/build/bundle-parts.json.
 *
 * Usage: npm run build && node scripts/measure-bundle-parts.mjs
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = fileURLToPath(new URL("../", import.meta.url));
const bundlePath = join(appRoot, "dist-app", "index.html");
const reportPath = join(appRoot, "build", "bundle-report.json");
const resultPath = join(appRoot, "build", "bundle-parts.json");

/** The groups of modules whose price is measured. */
const GROUPS = [
  {
    key: "three-extra-interface-languages",
    name: "the three extra interface catalogues (fr, it, es)",
    modules: ["src/ui/texts-catalog-fr.ts", "src/ui/texts-catalog-it.ts", "src/ui/texts-catalog-es.ts"],
  },
  {
    key: "english-interface-language",
    name: "the English interface catalogue",
    modules: ["src/ui/texts-catalog-en.ts"],
  },
  {
    key: "help-texts",
    name: "the help texts of the four extra languages",
    modules: [
      "src/ui/help-texts/en.ts",
      "src/ui/help-texts/fr.ts",
      "src/ui/help-texts/it.ts",
      "src/ui/help-texts/es.ts",
    ],
  },
  {
    key: "symbol-texts",
    name: "the names and the sentences of the symbols in the four extra languages",
    modules: [
      "src/symbols/locale-texts/en.ts",
      "src/symbols/locale-texts/fr.ts",
      "src/symbols/locale-texts/it.ts",
      "src/symbols/locale-texts/es.ts",
    ],
  },
];

/** The size of a file in bytes. */
function sizeOf(path) {
  return existsSync(path) ? statSync(path).size : 0;
}

/** Builds the application with the texts of the given modules emptied. */
function buildWithout(group) {
  const outDir = join("build", "ablation-" + group.key);
  execFileSync("npx", ["vite", "build", "--outDir", outDir, "--emptyOutDir"], {
    cwd: appRoot,
    env: { ...process.env, PHAIRCOM_EMPTY_TEXTS_IN: group.modules.join(",") },
    stdio: "pipe",
  });
  return sizeOf(join(appRoot, outDir, "index.html"));
}

/** The report of the build, or an empty one when the build did not run. */
function readReport() {
  if (!existsSync(reportPath)) {
    return { scriptBytes: 0, modulesBytes: 0, parts: [] };
  }
  return JSON.parse(readFileSync(reportPath, "utf8"));
}

if (!existsSync(bundlePath)) {
  console.error("The bundle is missing. Run npm run build first.");
  process.exit(1);
}

const baseline = sizeOf(bundlePath);
const report = readReport();
const measurements = [];
for (const group of GROUPS) {
  const size = buildWithout(group);
  measurements.push({
    name: group.name,
    modules: group.modules,
    bytes: baseline - size,
    kiB: Math.round(((baseline - size) / 1024) * 100) / 100,
  });
}

const result = {
  bundleBytes: baseline,
  bundleKiB: Math.round((baseline / 1024) * 100) / 100,
  scriptKiB: Math.round((report.scriptBytes / 1024) * 100) / 100,
  modules: report.parts,
  measurements,
};
mkdirSync(join(appRoot, "build"), { recursive: true });
writeFileSync(resultPath, JSON.stringify(result, null, 2) + "\n");

console.log("bundle: " + result.bundleKiB + " KiB, script: " + result.scriptKiB + " KiB");
console.log("");
console.log("the price of the texts of a group in the built file:");
for (const measurement of measurements) {
  console.log("  " + measurement.kiB + " KiB\t" + measurement.name);
}
console.log("");
console.log("the largest modules before the minification:");
for (const part of report.parts.slice(0, 12)) {
  console.log("  " + (Math.round((part.bytes / 1024) * 100) / 100) + " KiB\t" + part.module);
}
console.log("");
console.log("report: " + resultPath);
