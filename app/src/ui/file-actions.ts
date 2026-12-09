/**
 * File actions of the preparation workspace (INT-01, LOC-01, EDU-03).
 *
 * The module owns the file dialogs, the confirmation of a lossy import and
 * the wording of the messages. It never writes to the storage itself: it
 * hands the new state back to the application (LOC-01).
 */

import { createBackup, parseBackup, restoreBackup } from "../data/backup.js";
import { buildDocx, docxFileName } from "../export/docx.js";
import { routinePictures, totalPictureBytes } from "./symbol-pictures.js";
import { EXPORT_MAX_PICTURE_BYTES } from "./file-budgets.js";
import { symbolStyleOf } from "./symbol-settings.js";
import { downloadFile, exportBoardFile, importPackageText } from "./package-transfer.js";
import { readFileText } from "./file-intake.js";
import { FILE_BUDGETS } from "./file-budgets.js";
import { text } from "./texts.js";
import type { AppState, Board, Routine } from "../core/types.js";
import type { EditorAction } from "./access-policy.js";

/** What the file actions need from the application. */
export interface FileActionDeps {
  /** The state the application currently holds. */
  state(): AppState;
  /** Takes over a new state and stores it. */
  update(next: AppState): void;
  /** Reports a message to the person. */
  notify(message: string): void;
  /** Asks whether an action is allowed while the editor is protected. */
  allowed(action: EditorAction): boolean;
  /** The reason of a refusal, in plain words. */
  refusalReason(action: EditorAction): string | null;
  /** Asks the person to confirm a step that can lose data. */
  confirm(question: string): boolean;
  /** The routine the person works on. */
  selectedRoutine(): Routine | null;
  /** The board that is shown. */
  currentBoard(): Board | undefined;
}

/** The file actions of the preparation workspace. */
export interface FileActions {
  exportBackup(): void;
  importBackupFile(file: File): Promise<void>;
  exportDocx(): Promise<void>;
  exportPackage(): void;
  importPackageFile(file: File): Promise<void>;
}

/** Builds the file actions. */
export function createFileActions(deps: FileActionDeps): FileActions {
  /**
   * Writes a backup of the whole state (LOC-01).
   *
   * The backup carries the envelope of the documented format, so a restore
   * can check it again before anything is changed (LOC-02).
   */
  function exportBackup(): void {
    const envelope = createBackup(deps.state(), { scope: "full" });
    downloadFile(envelope.name + ".phy", JSON.stringify(envelope, null, 2), "application/json");
    deps.notify("Sicherung erstellt: " + envelope.name);
  }

  /**
   * Reads a backup.
   *
   * A backup that does not fit is refused without a change, so the current
   * board stays available (LOC-03).
   */
  async function importBackupFile(file: File): Promise<void> {
    const locale = deps.state().preferences.locale;
    const read = await readFileText(file, { budget: FILE_BUDGETS.backup, locale });
    if (!read.ok) {
      deps.notify(read.reason);
      return;
    }
    const parsed = parseBackup(read.text);
    if (!parsed.ok) {
      deps.notify(parsed.reason);
      return;
    }
    const result = restoreBackup(parsed.envelope, deps.state());
    if (!result.ok) {
      deps.notify(result.reason ?? "Die Sicherung wurde nicht übernommen.");
      return;
    }
    deps.update(result.state);
    deps.notify("Sicherung eingelesen. Vorhandene Kopien bleiben erhalten.");
  }

  /**
   * Writes the prepared routine as an editable Word file (EDU-03).
   *
   * The steps that carry a symbol bring their picture with them (SYM-01).
   */
  async function exportDocx(): Promise<void> {
    const routine = deps.selectedRoutine();
    if (routine === null) {
      return;
    }
    const concepts = deps.state().packs[0]?.concepts ?? [];
    const pictures = await routinePictures(
      routine,
      concepts,
      symbolStyleOf(deps.state().preferences),
    );
    if (totalPictureBytes(pictures) > EXPORT_MAX_PICTURE_BYTES) {
      deps.notify(text("intake.exportTooLarge", deps.state().preferences.locale));
      return;
    }
    downloadFile(
      docxFileName(routine),
      buildDocx(routine, pictures),
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    );
    deps.notify("Word-Datei erstellt.");
  }

  /** Writes the board as a package of the documented format (INT-01). */
  function exportPackage(): void {
    const board = deps.currentBoard();
    if (board === undefined) {
      return;
    }
    deps.notify("Tafel exportiert: " + exportBoardFile(board));
  }

  /**
   * Reads a package of a board or a routine (INT-01).
   *
   * A package that would lose cells is only taken over after the person
   * confirms it, because the loss cannot be undone (INT-02, REL-04).
   */
  async function importPackageFile(file: File): Promise<void> {
    if (!deps.allowed("import-package")) {
      deps.notify(deps.refusalReason("import-package") ?? "Der Editor ist geschützt.");
      return;
    }
    const locale = deps.state().preferences.locale;
    const read = await readFileText(file, { budget: FILE_BUDGETS.nativePackage, locale });
    if (!read.ok) {
      deps.notify(read.reason);
      return;
    }
    const first = importPackageText(read.text, deps.state());
    if (!first.ok && first.hasErrors) {
      deps.notify(first.reason);
      return;
    }
    if (first.needsConfirmation) {
      await takeOverLossyPackage(read.text, first.reason);
      return;
    }
    if (!first.ok) {
      deps.notify(first.reason);
      return;
    }
    deps.update(first.state ?? deps.state());
    deps.notify("Paket übernommen.");
  }

  /** Asks for the confirmation and takes the package over afterwards. */
  async function takeOverLossyPackage(text: string, reason: string): Promise<void> {
    const confirmed = deps.confirm(reason + "\n\nTrotzdem übernehmen?");
    if (!confirmed) {
      deps.notify("Import abgebrochen. Es wurde nichts verändert.");
      return;
    }
    const second = importPackageText(text, deps.state(), true);
    if (!second.ok) {
      deps.notify(second.reason);
      return;
    }
    deps.update(second.state ?? deps.state());
    deps.notify("Paket übernommen.");
  }

  return { exportBackup, importBackupFile, exportDocx, exportPackage, importPackageFile };
}
