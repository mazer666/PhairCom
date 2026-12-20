/**
 * The package of a board or a routine: writing it and reading it
 * (INT-01, INT-03).
 *
 * Invariants:
 * - A package is checked completely before anything is written, and a field
 *   that the format cannot represent asks for a confirmation before the
 *   loss (INT-01, INT-03).
 * - The editor in protection refuses the import with a reason (PRV-02).
 */

import type { Board, Routine } from "../core/types.js";
import { exportNotice } from "./export-notice.js";
import { exportBoardFile, exportRoutineFile, importPackageText } from "./package-transfer.js";
import { createReporter, readingNotice } from "./file-transfer-notice.js";
import { readFileText } from "./file-intake.js";
import { FILE_BUDGETS } from "./file-budgets.js";
import type { WorkspaceDeps } from "./workspace-deps.js";

/** What the application can call about the package. */
export interface PackageActions {
  /** Writes the board as a package (INT-01). */
  exportPackage(): void;
  /** Writes the open routine as a package with its state (INT-01, EDU-04). */
  exportRoutinePackage(): void;
  /** Reads a package of a board or a routine (INT-01, INT-03). */
  importPackageFile(file: File): Promise<void>;
}

/** Writes the board as a package of the documented format (INT-01). */
function exportPackage(deps: WorkspaceDeps, report: (message: string) => void): void {
  const board: Board | undefined = deps.currentBoard();
  if (board === undefined) {
    return;
  }
  const name = exportBoardFile(board);
  const noticeText = exportNotice("board", {
    destination: "in die Datei, die du im Speichern-dialog auswählst",
    board,
  });
  report(noticeText.text + " Datei: " + name);
}

/**
 * Writes the routine that is worked on as a package (INT-01, EDU-04).
 *
 * The package carries the state of the routine, so a second program reads
 * the same lifecycle that the application shows.
 */
function exportRoutinePackage(deps: WorkspaceDeps, report: (message: string) => void): void {
  const id = deps.selectedRoutineId();
  const routine: Routine | undefined = deps.state().routines.find((entry) => entry.id === id);
  if (routine === undefined) {
    return;
  }
  const name = exportRoutineFile(routine);
  const noticeText = exportNotice("routine", {
    destination: "in die Datei, die du im Speichern-dialog auswählst",
    routine,
  });
  report(noticeText.text + " Datei: " + name);
}

/** Asks for the confirmation and takes the package over afterwards. */
async function takeOverLossyPackage(
  deps: WorkspaceDeps,
  report: (message: string) => void,
  text: string,
  reason: string,
): Promise<void> {
  if (!deps.confirm(reason + "\n\nTrotzdem übernehmen?")) {
    report("Import abgebrochen. Es wurde nichts verändert.");
    return;
  }
  const second = importPackageText(text, deps.state(), true);
  if (!second.ok) {
    report(second.reason);
    return;
  }
  deps.update(second.state ?? deps.state());
  report("Paket übernommen.");
}

/** The result of reading a package file. */
export type PackageRead =
  | { ok: true; text: string }
  | { ok: false; reason: string };

/**
 * Reads a package file inside the budget of the path.
 *
 * A file above the budget is refused with a named reason, before a single
 * byte of it is read (INT-01, INT-03).
 */
export async function readPackageFile(file: File, locale: string): Promise<PackageRead> {
  const read = await readFileText(file, { budget: FILE_BUDGETS.nativePackage, locale });
  if (!read.ok) {
    return { ok: false, reason: read.reason };
  }
  return { ok: true, text: read.text };
}

/** Reads a package of a board or a routine (INT-01, INT-03). */
async function importPackageFile(
  deps: WorkspaceDeps,
  report: (message: string) => void,
  file: File,
): Promise<void> {
  if (!deps.allowed("import-package")) {
    report(deps.refusalReason("import-package") ?? "Der Editor ist geschützt.");
    return;
  }
  const locale = deps.state().preferences.locale;
  report(readingNotice(locale));
  const read = await readPackageFile(file, locale);
  if (!read.ok) {
    report(read.reason);
    return;
  }
  const first = importPackageText(read.text, deps.state());
  if (!first.ok && first.hasErrors) {
    report(first.reason);
    return;
  }
  if (first.needsConfirmation) {
    await takeOverLossyPackage(deps, report, read.text, first.reason);
    return;
  }
  if (!first.ok) {
    report(first.reason);
    return;
  }
  deps.update(first.state ?? deps.state());
  report("Paket übernommen.");
}

/** Wires the package actions. */
export function createPackageActions(deps: WorkspaceDeps): PackageActions {
  const report = createReporter(deps);
  return {
    exportPackage: () => exportPackage(deps, report),
    exportRoutinePackage: () => exportRoutinePackage(deps, report),
    importPackageFile: (file: File) => importPackageFile(deps, report, file),
  };
}
