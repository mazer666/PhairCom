/**
 * The routine as an editable Word file (EDU-03, SYM-01).
 *
 * Invariants:
 * - The steps that carry a symbol bring their picture with them, so the
 *   sheet carries the same drawing as the screen (SYM-01).
 * - The notice names what reaches the paper (PRV-02).
 */

import { buildDocx, docxFileName } from "../export/docx.js";
import type { Routine } from "../core/types.js";
import { printNotice } from "./export-notice.js";
import { routinePictures, totalPictureBytes } from "./symbol-pictures.js";
import { EXPORT_MAX_PICTURE_BYTES } from "./file-budgets.js";
import { text } from "./texts.js";
import { symbolStyleOf } from "./symbol-settings.js";
import { downloadFile } from "./package-transfer.js";
import { createReporter } from "./file-transfer-notice.js";
import type { WorkspaceDeps } from "./workspace-deps.js";

/** What the application can call about the routine. */
export interface DocxActions {
  /** Writes the routine as an editable Word file (EDU-03). */
  exportDocx(): Promise<void>;
}

/** Wires the Word export. */
export function createDocxActions(deps: WorkspaceDeps): DocxActions {
  const report = createReporter(deps);

  /** The routine the person works on. */
  function selectedRoutine(): Routine | null {
    const id = deps.selectedRoutineId();
    if (id === null) {
      return null;
    }
    return deps.state().routines.find((routine) => routine.id === id) ?? null;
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
    if (totalPictureBytes(pictures) > EXPORT_MAX_PICTURE_BYTES) {
      report(text("intake.exportTooLarge", deps.state().preferences.locale));
      return;
    }
    downloadFile(
      docxFileName(routine),
      buildDocx(routine, pictures),
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    );
    const noticeText = printNotice({ routine, destination: "auf den Drucker oder in eine Datei" });
    report(noticeText.text);
  }

  return { exportDocx };
}
