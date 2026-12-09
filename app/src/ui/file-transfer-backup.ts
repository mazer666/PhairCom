/**
 * The backup of the installation: writing it and restoring it
 * (LOC-01, LOC-02, PRV-02).
 *
 * Invariants:
 * - A restore shows what it would replace before anything is replaced, and
 *   the default keeps everything that already exists (LOC-02).
 * - Every export names the data class and the destination of the file
 *   before the file is written (PRV-02).
 *
 * The module never writes to the storage itself: it hands the new state
 * back to the application (LOC-01).
 */

import { createBackup, inspectBackup, parseBackup, restoreBackup } from "../data/backup.js";
import { exportNotice } from "./export-notice.js";
import { focusOpener } from "./route-focus.js";
import { restorePreview } from "./restore-preview.js";
import type { RestoreDecision } from "./restore-preview.js";
import { downloadFile } from "./package-transfer.js";
import { createReporter, readingNotice } from "./file-transfer-notice.js";
import { readFileText } from "./file-intake.js";
import { FILE_BUDGETS } from "./file-budgets.js";
import type { WorkspaceDeps } from "./workspace-deps.js";

/** The elements of the decision bar of a restore. */
export interface BackupElements {
  decisionBar: HTMLDivElement;
  decisionText: HTMLParagraphElement;
  keepButton: HTMLButtonElement;
  replaceButton: HTMLButtonElement;
  cancelButton: HTMLButtonElement;
  /** The file input that opened the bar, so that the focus can go back to it. */
  importInput: HTMLInputElement;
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

/** What the backup needs while the person decides. */
interface BackupContext {
  deps: WorkspaceDeps;
  elements: BackupElements;
  report: (message: string) => void;
  /** The backup that waits for the decision, if there is one. */
  pending: PendingRestore | null;
}

/** What the application can call about the backup. */
export interface BackupActions {
  /** Writes a backup of the whole state (LOC-01). */
  exportBackup(): void;
  /** Reads a backup and asks what should happen (LOC-02). */
  importBackupFile(file: File): Promise<void>;
  /** Carries out the decision of the person (LOC-02). */
  decide(decision: RestoreDecision): void;
  /** Draws the decision bar again. */
  draw(): void;
}

/** Writes a backup of the whole installation (LOC-01). */
function exportBackup(context: BackupContext): void {
  const envelope = createBackup(context.deps.state(), { scope: "full" });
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
  context.report(noticeText.text);
}

/** The result of reading a backup file. */
export type BackupRead =
  | { ok: true; envelope: unknown }
  | { ok: false; reason: string };

/**
 * Reads a backup file inside the budget of the path and checks it.
 *
 * A file above the budget is refused with a named reason, before a single
 * byte of it is read (INT-03, LOC-02).
 */
export async function readBackupFile(file: File, locale: string): Promise<BackupRead> {
  const read = await readFileText(file, { budget: FILE_BUDGETS.backup, locale });
  if (!read.ok) {
    return { ok: false, reason: read.reason };
  }
  const parsed = parseBackup(read.text);
  if (!parsed.ok) {
    return { ok: false, reason: parsed.reason };
  }
  return { ok: true, envelope: parsed.envelope };
}

/**
 * Reads a backup and asks what should happen.
 *
 * The file is read completely first; nothing is written before the person
 * has decided (LOC-02, INT-03).
 */
async function importBackupFile(context: BackupContext, file: File): Promise<void> {
  const locale = context.deps.state().preferences.locale;
  context.report(readingNotice(locale));
  const read = await readBackupFile(file, locale);
  if (!read.ok) {
    context.report(read.reason);
    return;
  }
  const inspection = inspectBackup(read.envelope, context.deps.state());
  const preview = restorePreview(inspection, context.deps.state());
  if (!preview.ok) {
    context.report(preview.reason ?? "Die Sicherung wurde nicht gelesen.");
    return;
  }
  context.pending = {
    envelope: read.envelope,
    text: preview.decisionText,
    hasReplacements: preview.replacements.length > 0,
  };
  context.elements.decisionText.textContent = preview.decisionText;
  context.elements.replaceButton.hidden = context.pending.hasReplacements === false;
  context.elements.decisionBar.hidden = false;
  context.elements.replaceButton.focus();
}

/** Carries out the decision of the person (LOC-02). */
function decide(context: BackupContext, decision: RestoreDecision): void {
  const backup = context.pending;
  context.pending = null;
  context.elements.decisionBar.hidden = true;
  // The focus goes back to the control that opened the bar, so that it is
  // not lost when the bar disappears (ACC-01). A folded away control
  // cannot take the focus, so the summary of its disclosure takes it (ACC-01).
  focusOpener(context.elements.importInput);
  if (backup === null || decision === "cancel") {
    context.report("Import abgebrochen. Es wurde nichts verändert.");
    return;
  }
  const result = restoreBackup(backup.envelope, context.deps.state(), { conflict: decision });
  if (!result.ok) {
    context.report(result.reason ?? "Die Sicherung wurde nicht übernommen.");
    return;
  }
  context.deps.update(result.state);
  context.report("Sicherung eingespielt. Die vorherige Fassung bleibt erhalten.");
}

/** Draws the decision bar again. */
function draw(context: BackupContext): void {
  if (context.pending === null) {
    context.elements.decisionBar.hidden = true;
  }
}

/** Connects the three choices of the decision bar. */
function wireDecisionButtons(context: BackupContext): void {
  context.elements.keepButton.addEventListener("click", () => decide(context, "keep-existing"));
  context.elements.replaceButton.addEventListener("click", () => decide(context, "replace"));
  context.elements.cancelButton.addEventListener("click", () => decide(context, "cancel"));
  // The escape key closes the bar. The listener stands in the phase before
  // the target, so that the shortcut of the application does not run at
  // the same time: the bar closes and nothing else changes (ACC-01).
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || context.elements.decisionBar.hidden) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      decide(context, "cancel");
    },
    true,
  );
}

/**
 * Wires the backup actions.
 *
 * The returned actions draw the decision bar again; the application calls
 * the drawing after every change of the state.
 */
export function createBackupActions(deps: WorkspaceDeps, elements: BackupElements): BackupActions {
  const context: BackupContext = {
    deps,
    elements,
    report: createReporter(deps),
    pending: null,
  };
  wireDecisionButtons(context);
  return {
    exportBackup: () => exportBackup(context),
    importBackupFile: (file: File) => importBackupFile(context, file),
    decide: (decision: RestoreDecision) => decide(context, decision),
    draw: () => draw(context),
  };
}
