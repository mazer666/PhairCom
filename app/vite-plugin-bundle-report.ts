/**
 * Writes a report of the parts of the bundle and can measure the price of
 * the texts of a group of modules (PERF-01).
 *
 * The build produces one file, so the size of the bundle is the sum of all
 * its parts. The plugin names every module with its share, so that a
 * decision about the space is made with numbers and not with a feeling.
 *
 * For the measurement the plugin can empty every text of the modules of a
 * group: the build stays valid and the difference of the size of the built
 * file is the price of those texts. The group is named in the environment
 * variable PHAIRCOM_EMPTY_TEXTS_IN, with the endings of the paths of the
 * modules, separated by a comma.
 *
 * The plugin writes only into the build folder and changes nothing in the
 * application.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, relative } from "node:path";
import type { Plugin } from "vite";

/** One module of the built file. */
export interface BundlePart {
  /** The path of the module, relative to the root of the application. */
  module: string;
  /** The bytes of the module before the minification. */
  bytes: number;
}

/** The report of one build. */
export interface BundleReport {
  /** The bytes of the script of the built file, after the minification. */
  scriptBytes: number;
  /** The bytes of the modules before the minification, all together. */
  modulesBytes: number;
  /** Every module with its share, the largest first. */
  parts: BundlePart[];
}

/** The modules whose texts are left out in a measurement build. */
export function emptiedModules(): string[] {
  const given = process.env["PHAIRCOM_EMPTY_TEXTS_IN"] ?? "";
  return given
    .split(",")
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

/** Empties every text of a module, so that the build measures its price. */
function emptyTexts(code: string): string {
  return code.replace(/"(?:[^"\\\n]|\\.)*"/g, '""');
}

/**
 * Writes the report of the modules of the bundle into the given file.
 *
 * The plugin runs before the plugin that inlines the script into the page,
 * so that the modules are still visible as they are.
 */
export function bundleReportPlugin(target: string, root: string): Plugin {
  const emptied = emptiedModules();
  return {
    name: "phaircom-bundle-report",
    transform(code: string, id: string) {
      const match = emptied.find((name) => id.endsWith(name));
      if (match === undefined) {
        return null;
      }
      return { code: emptyTexts(code), map: null };
    },
    generateBundle(_options, bundle) {
      const parts: BundlePart[] = [];
      let modulesBytes = 0;
      let scriptBytes = 0;
      for (const file of Object.values(bundle)) {
        if (file.type !== "chunk") {
          continue;
        }
        scriptBytes += file.code.length;
        const modules =
          (file as unknown as { modules?: Record<string, { renderedLength?: number }> }).modules ?? {};
        for (const [moduleId, entry] of Object.entries(modules)) {
          const bytes = entry.renderedLength ?? 0;
          if (bytes === 0) {
            continue;
          }
          modulesBytes += bytes;
          parts.push({ module: relative(root, moduleId), bytes });
        }
      }
      parts.sort((left, right) => right.bytes - left.bytes);
      const report: BundleReport = { scriptBytes, modulesBytes, parts };
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, JSON.stringify(report, null, 2) + "\n");
    },
  };
}
