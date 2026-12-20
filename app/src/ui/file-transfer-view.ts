/**
 * The file actions of the browser profile (INT-01, LOC-02, PRV-02).
 *
 * The module owns the file dialogs, the visible notice about what leaves the
 * device, the decision about a restore and the local reset. It never writes
 * to the storage itself: it hands the new state back to the application
 * (LOC-01).
 *
 * The actions live in small modules: the backup, the package, the Word file
 * and the reset. This file looks up the controls, connects them and offers
 * the actions to the application.
 *
 * Invariants:
 * - A restore shows what it would replace before anything is replaced, and
 *   the default keeps everything that already exists (LOC-02).
 * - Every export names the data class and the destination of the file
 *   before the file is written (PRV-02).
 * - A reset is refused while the editor is protected (PRV-02).
 */

import { createBackupActions } from "./file-transfer-backup.js";
import type { BackupActions } from "./file-transfer-backup.js";
import { createDocxActions } from "./file-transfer-docx.js";
import type { DocxActions } from "./file-transfer-docx.js";
import { createPackageActions } from "./file-transfer-package.js";
import type { PackageActions } from "./file-transfer-package.js";
import { createResetActions } from "./file-transfer-reset.js";
import type { ResetActions } from "./file-transfer-reset.js";
import { exportObfFile, exportObzFile } from "./obf-export.js";
import type { ObfExportDeps } from "./obf-export.js";
import type { WorkspaceDeps } from "./workspace-deps.js";

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

/** The file actions the application can call from more than one place. */
export interface FileTransferActions {
  /** Writes a backup of the whole state (LOC-01). */
  exportBackup(): void;
  /** Writes the routine as an editable Word file (EDU-03). */
  exportDocx(): Promise<void>;
  /** Writes the board as a package (INT-01). */
  exportPackage(): void;
  /** Writes the open routine as a package with its state (INT-01, EDU-04). */
  exportRoutinePackage(): void;
  /** Writes the board as an OBF file (INT-02). */
  exportObf(): void;
  /** Writes the board as an OBZ package (INT-02). */
  exportObz(): void;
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

  /** Writes the board as an OBF file (INT-02). */
  function exportObf(): void {
    exportObfFile(obfDeps());
  }

  /** Writes the board as an OBZ package (INT-02). */
  function exportObz(): void {
    exportObzFile(obfDeps());
  }

  /** The needs of the export of a board as an OBF file or an OBZ package. */
  function obfDeps(): ObfExportDeps {
    return {
      boards: () => deps.state().boards,
      currentBoard: () => deps.currentBoard(),
      locale: () => deps.state().preferences.locale,
      notify: (message: string) => deps.notify(message),
    };
  }

  const backup = createBackupActions(deps, {
    decisionBar,
    decisionText,
    keepButton,
    replaceButton,
    cancelButton,
    importInput,
  });
  const docx = createDocxActions(deps);
  const packages = createPackageActions(deps);
  const reset = createResetActions(deps);

  wireButtons(backup, docx, packages, reset, exportObf, exportObz);
  wireFileInputs(importInput, packageInput, backup, packages);

  const actions: FileTransferActions = {
    exportBackup: backup.exportBackup,
    exportDocx: docx.exportDocx,
    exportPackage: packages.exportPackage,
    exportRoutinePackage: packages.exportRoutinePackage,
    exportObf,
    exportObz,
    importBackupFile: backup.importBackupFile,
    importPackageFile: packages.importPackageFile,
    resetApp: reset.resetApp,
  };
  return { draw: backup.draw, actions };
}

/** Connects the buttons of the file actions. */
function wireButtons(
  backup: BackupActions,
  docx: DocxActions,
  packages: PackageActions,
  reset: ResetActions,
  exportObf: () => void,
  exportObz: () => void,
): void {
  element<HTMLButtonElement>("export-backup").addEventListener("click", backup.exportBackup);
  element<HTMLButtonElement>("export-docx").addEventListener("click", () => {
    void docx.exportDocx();
  });
  element<HTMLButtonElement>("export-package").addEventListener("click", packages.exportPackage);
  element<HTMLButtonElement>("export-routine").addEventListener("click", packages.exportRoutinePackage);
  element<HTMLButtonElement>("export-obf").addEventListener("click", exportObf);
  element<HTMLButtonElement>("export-obz").addEventListener("click", exportObz);
  element<HTMLButtonElement>("reset-app").addEventListener("click", reset.resetApp);
}

/** Connects the file inputs of the file actions. */
function wireFileInputs(
  importInput: HTMLInputElement,
  packageInput: HTMLInputElement,
  backup: BackupActions,
  packages: PackageActions,
): void {
  importInput.addEventListener("change", () => {
    const file = importInput.files?.[0];
    if (file !== undefined) {
      void backup.importBackupFile(file);
    }
  });
  packageInput.addEventListener("change", () => {
    const file = packageInput.files?.[0];
    if (file !== undefined) {
      void packages.importPackageFile(file);
    }
  });
}
