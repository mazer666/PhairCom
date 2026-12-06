/**
 * The file actions of the browser profile (INT-01, LOC-02, PRV-02).
 *
 * The module owns the file dialogs, the visible notice about what leaves the
 * device, the decision about a restore and the local reset. It never writes
 * to the storage itself: it hands the new state back to the application
 * (LOC-01).
 *
 * Invariants:
 * - A restore shows what it would replace before anything is replaced, and
 *   the default keeps everything that already exists (LOC-02).
 * - Every export names the data class and the destination of the file
 *   before the file is written (PRV-02).
 * - A reset is refused while the editor is protected (PRV-02).
 */

import { createBackup, inspectBackup, parseBackup, restoreBackup } from "../data/backup.js";
import { buildDocx, docxFileName } from "../export/docx.js";
import type { Board, Routine } from "../core/types.js";
import { exportNotice, printNotice } from "./export-notice.js";
import { planReset } from "./reset.js";
import { restorePreview } from "./restore-preview.js";
import type { RestoreDecision } from "./restore-preview.js";
import { routinePictures } from "./symbol-pictures.js";
import { symbolStyleOf } from "./symbol-settings.js";
import { downloadFile, exportBoardFile, importPackageText } from "./package-transfer.js";
import type { WorkspaceDeps } from "./workspace-deps.js";

/**
 * The notice while a file is read; the reason follows a moment later (INT-03).
 */
const READING_NOTICE = "Die Datei wird gelesen und als JSON-Datei geprüft.";

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

/** The backup that waits for the decision of the person. */
interface PendingRestore {
  /** The envelope as it was read from the file. */
  envelope: unknown;
  /** The preview that names what a restore would replace. */
  text: string;
  /** True when the backup holds items that already exist. */
  hasReplacements: boolean;
}

/** The file actions the application can call from more than one place. */
export interface FileTransferActions {
  /** Writes a backup of the whole state (LOC-01). */
  exportBackup(): void;
  /** Writes the routine as an editable Word file (EDU-03). */
  exportDocx(): Promise<void>;
  /** Writes the board as a package (INT-01). */
  exportPackage(): void;
  /** Reads a backup and asks what should happen (LOC-02). */
  importBackupFile(file: File): Promise<void>;
  /** Reads a package of a board or a routine (INT-01, INT-03). */
  importPackageFile(file: File): Promise<void>;
  /** Empties the installation (PRV-02). */
  resetApp(): void;
}

/** The file view of the application. */
export interface FileTransferView {
  /** Draws the decision bar again; the application calls it after every change. */
  draw(): void;
  /** The actions, so the settings page can offer them as well. */
  actions: FileTransferActions;
}

/**
 * Wires the file actions.
 *
 * The returned view draws the decision bar again; the application calls it
 * after every change of the state.
 */
export function createFileTransferView(deps: WorkspaceDeps): FileTransferView {
  const decisionBar = element<HTMLDivElement>("restore-decision");
  const decisionText = element<HTMLParagraphElement>("restore-text");
  const keepButton = element<HTMLButtonElement>("restore-keep");
  const replaceButton = element<HTMLButtonElement>("restore-replace");
  const cancelButton = element<HTMLButtonElement>("restore-cancel");
  const importInput = element<HTMLInputElement>("import-backup");
  const packageInput = element<HTMLInputElement>("import-package");

  let pending: PendingRestore | null = null;

  function selectedRoutine(): Routine | null {
    const id = deps.selectedRoutineId();
    if (id === null) {
      return null;
    }
    return deps.state().routines.find((routine) => routine.id === id) ?? null;
  }

  function currentBoard(): Board | undefined {
    return deps.currentBoard();
  }

  /** Shows the visible notice. */
  function report(message: string): void {
    deps.notify(message);
  }

  /** Writes a backup of the whole installation (LOC-01). */
  function exportBackup(): void {
    const envelope = createBackup(deps.state(), { scope: "full" });
    const noticeText = exportNotice("backup", {
      destination: "in die Datei, die du im Speichern-dialog auswählst",
      backup: {
        scope: envelope.scope,
        name: envelope.name,
        counts: {
          boards: envelope.items.boards.length,
          routines: envelope.items.routines.length,
          packs: envelope.items.packs.length,
          settings: envelope.items.settings === undefined ? 0 : 1,
        },
      },
    });
    downloadFile(envelope.name + ".phy", JSON.stringify(envelope, null, 2), "application/json");
    report(noticeText.text);
  }

  /**
 * Reads a backup and asks what should happen.
 *
 * The file is read completely first; nothing is written before the person
 * has decided (LOC-02, INT-03).
 */
  async function importBackupFile(file: File): Promise<void> {
    report(READING_NOTICE);
    const parsed = parseBackup(await file.text());
    if (!parsed.ok) {
      report(parsed.reason);
      return;
    }
    const inspection = inspectBackup(parsed.envelope, deps.state());
    const preview = restorePreview(inspection, deps.state());
    if (!preview.ok) {
      report(preview.reason ?? "Die Sicherung wurde nicht gelesen.");
      return;
    }
    pending = {
      envelope: parsed.envelope,
      text: preview.decisionText,
      hasReplacements: preview.replacements.length > 0,
    };
    decisionText.textContent = preview.decisionText;
    replaceButton.hidden = pending.hasReplacements === false;
    decisionBar.hidden = false;
    replaceButton.focus();
  }

  /** Carries out the decision of the person (LOC-02). */
  function decide(decision: RestoreDecision): void {
    const backup = pending;
    pending = null;
    decisionBar.hidden = true;
    if (backup === null || decision === "cancel") {
      report("Import abgebrochen. Es wurde nichts verändert.");
      return;
    }
    const result = restoreBackup(backup.envelope, deps.state(), { conflict: decision });
    if (!result.ok) {
      report(result.reason ?? "Die Sicherung wurde nicht übernommen.");
      return;
    }
    deps.update(result.state);
    report("Sicherung eingespielt. Die vorherige Fassung bleibt erhalten.");
  }

  /**
   * Writes the routine that is worked on as an editable Word file (EDU-03).
   *
   * The steps that carry a symbol bring their picture with them, so the
   * sheet carries the same drawing as the screen (SYM-01).
   */
  async function exportDocx(): Promise<void> {
    const routine = selectedRoutine();
    if (routine === null) {
      return;
    }
    const concepts = deps.state().packs[0]?.concepts ?? [];
    const pictures = await routinePictures(
      routine,
      concepts,
      symbolStyleOf(deps.state().preferences),
    );
    downloadFile(
      docxFileName(routine),
      buildDocx(routine, pictures),
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    );
    const noticeText = printNotice({ routine, destination: "auf den Drucker oder in eine Datei" });
    report(noticeText.text);
  }

  /** Writes the board as a package of the documented format (INT-01). */
  function exportPackage(): void {
    const board = currentBoard();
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

  /** Reads a package of a board or a routine (INT-01, INT-03). */
  async function importPackageFile(file: File): Promise<void> {
    if (!deps.allowed("import-package")) {
      report(deps.refusalReason("import-package") ?? "Der Editor ist geschützt.");
      return;
    }
    report(READING_NOTICE);
    const text = await file.text();
    const first = importPackageText(text, deps.state());
    if (!first.ok && first.hasErrors) {
      report(first.reason);
      return;
    }
    if (first.needsConfirmation) {
      await takeOverLossyPackage(text, first.reason);
      return;
    }
    if (!first.ok) {
      report(first.reason);
      return;
    }
    deps.update(first.state ?? deps.state());
    report("Paket übernommen.");
  }

  /** Asks for the confirmation and takes the package over afterwards. */
  async function takeOverLossyPackage(text: string, reason: string): Promise<void> {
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

  /**
 * Empties the installation (PRV-02).
 *
 * The plan names everything that would be deleted; the files the person
 * exported stay outside the app and are not touched.
 */
  function resetApp(): void {
    const plan = planReset({ state: deps.state(), sharedDevice: true });
    if (!plan.ok) {
      report(plan.reason ?? "Das Zurücksetzen wurde abgelehnt.");
      return;
    }
    if (!deps.confirm(plan.text + "\n\nWirklich zurücksetzen?")) {
      report("Es wurde nichts verändert.");
      return;
    }
    deps.clearStorage();
    deps.update({ ...deps.seedState(), preferences: plan.defaults });
    report("Die Installation wurde zurückgesetzt. Exportierte Dateien bleiben erhalten.");
  }

  /** Connects the controls with the actions. */
  function wire(): void {
    element<HTMLButtonElement>("export-backup").addEventListener("click", exportBackup);
    element<HTMLButtonElement>("export-docx").addEventListener("click", exportDocx);
    element<HTMLButtonElement>("export-package").addEventListener("click", exportPackage);
    element<HTMLButtonElement>("reset-app").addEventListener("click", resetApp);
    keepButton.addEventListener("click", () => decide("keep-existing"));
    replaceButton.addEventListener("click", () => decide("replace"));
    cancelButton.addEventListener("click", () => decide("cancel"));
    importInput.addEventListener("change", () => {
      const file = importInput.files?.[0];
      if (file !== undefined) {
        void importBackupFile(file);
      }
    });
    packageInput.addEventListener("change", () => {
      const file = packageInput.files?.[0];
      if (file !== undefined) {
        void importPackageFile(file);
      }
    });
  }

  /** Draws the decision bar again. */
  function draw(): void {
    if (pending === null) {
      decisionBar.hidden = true;
    }
  }

  wire();
  const actions: FileTransferActions = {
    exportBackup,
    exportDocx,
    exportPackage,
    importBackupFile,
    importPackageFile,
    resetApp,
  };
  return { draw, actions };
}

