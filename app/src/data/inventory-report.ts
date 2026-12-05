/**
 * Published data inventory of the browser profile (PRV-01).
 *
 * The document is rendered from the inventory of the data layer, so the
 * published list and the code cannot drift apart. The test that compares
 * both is the gate; nobody edits the document by hand.
 */

import { describeKey, storageKeyNames } from "./inventory.js";
import { INVENTORY_PATHS } from "./inventory.js";

/** Path of the published document, relative to the repository root. */
export const INVENTORY_DOCUMENT = "docs/05-quality/DATA-INVENTORY.md";

function row(cells: readonly string[]): string {
  return "| " + cells.join(" | ") + " |";
}

/** Renders one table with a header row and a separator row. */
function table(header: readonly string[], rows: readonly (readonly string[])[]): string[] {
  return [row(header), row(header.map(() => "---")), ...rows.map(row)];
}

/** The rows of the paths of the profile. */
function pathRows(): string[][] {
  return INVENTORY_PATHS.map((entry) => [
    entry.path,
    entry.contents,
    entry.dataClass,
    entry.purpose,
    entry.retention,
    entry.leavesDevice ? "yes" : "no",
  ]);
}

/** The rows of the concrete keys of the local store. */
function keyRows(): string[][] {
  const names = storageKeyNames();
  const keys = [
    names.state,
    names.snapshot,
    names.pending,
    names.settings,
    names.backupPrefix + "<file>",
    names.cachePrefix + "<resource>",
    names.sessionPrefix + "<session>",
  ];
  return keys.map((key) => {
    const described = describeKey(key);
    return [
      key,
      described?.dataClass ?? "-",
      described?.purpose ?? "-",
      described?.retention ?? "-",
    ];
  });
}

/** The parts of the document that describe the paths. */
function pathSections(): string[] {
  return [
    "## Paths",
    "",
    "Every path the app can write to, with its data class, its purpose and how long the data is kept.",
    "",
    ...table(
      ["Path", "Content", "Data class", "Purpose", "Retention", "Leaves the device"],
      pathRows(),
    ),
    "",
    "## Keys in the local store",
    "",
    "The concrete keys of the local storage of the browser. A key that does not belong to the app is never reported as app data.",
    "",
    ...table(["Key", "Data class", "Purpose", "Retention"], keyRows()),
  ];
}

/** The parts of the document that describe the boundaries and the evidence. */
function boundarySections(): string[] {
  return [
    "## What the app never stores",
    "",
    "- No account, no identifier of a person and no telemetry.",
    "- No speech history: the utterance in the sentence bar exists for the session only.",
    "- No live content, no external address and no remotely loaded resource (SEC-01).",
    "- No photograph of a person; the artwork of a symbol is a reference with its provenance.",
    "",
    "## What leaves the device",
    "",
    "Only what the person exports: a board package, a Word file or a backup file. The visible notice before the export names the content and the destination (PRV-02). The offline preparation caches the application shell only; the board data stays in the local storage of the page (PLT-02).",
    "",
    "## Person-related evidence",
    "",
    "None. The project evidence contains no personal data; the evidence records hold technical runs only, and the moderated section is empty.",
    "",
  ];
}

/**
 * The published inventory.
 *
 * Every path of the current profile appears with its data class, its
 * purpose and its retention period. The document also states what the app
 * never stores, so the inventory is not read as an excuse for collecting
 * more (PRV-01).
 */
export function inventoryMarkdown(): string {
  return [
    "# PhairCom · Data inventory of the browser profile",
    "",
    "**Status:** published inventory of every storage and export path of the M1 browser profile (PRV-01), 5 December 2026.",
    "",
    "Rendered from `app/src/data/inventory.ts` by `inventoryMarkdown()`. The test `app/tests/data/inventory-report.test.ts` fails when this document and the code differ, so the document is never edited by hand.",
    "",
    ...pathSections(),
    "",
    ...boundarySections(),
  ].join("\n");
}
