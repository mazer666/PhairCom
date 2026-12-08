/**
 * The import of an OBF file or an OBZ package into the browser profile
 * (INT-02, INT-03).
 *
 * The module owns the file input, the confirmation bar and the plan that
 * waits for the decision of the person. It follows the pattern of the
 * restore preview: the file is read completely first, the fields that the
 * profile cannot carry are named before anything is written, the default
 * cancels and cancelling is always possible.
 *
 * A refused package changes nothing: no plan is kept, the bar stays closed
 * and the state stays as it was (INT-03). The import belongs to the action
 * "import-package", so a protected editor refuses it as well (SEC-01).
 */

import type { Board } from "../core/types.js";
import { applyObzPlan } from "../exchange/obf/index.js";
import { obzImportPreview } from "./obz-import-preview.js";
import { focusOpener } from "./route-focus.js";
import type { WorkspaceDeps } from "./workspace-deps.js";

/** The notice while the file is read; the reason follows a moment later. */
const READING_NOTICE = "Die Datei wird gelesen und geprüft.";

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

/** The view of the import from an OBF file or an OBZ package. */
export interface ObzImportView {
  /** Reads a package and asks what should happen (INT-02, INT-03). */
  importObzFile(file: File): Promise<void>;
}

/**
 * Wires the import of an OBF file or an OBZ package.
 */
export function createObzImportView(deps: WorkspaceDeps): ObzImportView {
  const input = element<HTMLInputElement>("import-obz");
  const decisionBar = element<HTMLDivElement>("obz-decision");
  const decisionText = element<HTMLParagraphElement>("obz-text");
  const acceptButton = element<HTMLButtonElement>("obz-accept");
  const cancelButton = element<HTMLButtonElement>("obz-cancel");

  /** The boards that wait for the decision of the person. */
  let pending: Board[] | null = null;

  /** Closes the bar and forgets the plan. */
  function close(): void {
    pending = null;
    decisionBar.hidden = true;
    // The focus goes back to the control that opened the import, so that it
    // is not lost when the bar disappears (ACC-01). When that control is
    // folded away, the summary of the disclosure takes the focus, because a
    // closed control cannot take it (ACC-01).
    focusOpener(input);
  }

  /** Takes the boards of the plan over into the state. */
  function accept(): void {
    const boards = pending;
    close();
    if (boards === null) {
      return;
    }
    deps.update(applyObzPlan(deps.state(), boards));
    deps.notify("Tafel übernommen.");
  }

  /** Cancels the import; nothing changes (INT-03). */
  function cancel(): void {
    close();
    deps.notify("Import abgebrochen. Es wurde nichts verändert.");
  }

  /**
   * Reads a package and shows what it holds before anything is written.
   */
  async function importObzFile(file: File): Promise<void> {
    if (!deps.allowed("import-package")) {
      deps.notify(deps.refusalReason("import-package") ?? "Der Editor ist geschützt.");
      return;
    }
    deps.notify(READING_NOTICE);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const preview = obzImportPreview(bytes, deps.state().preferences.locale);
    if (!preview.ok) {
      close();
      deps.notify(preview.reason ?? "Die Datei wurde nicht gelesen.");
      return;
    }
    pending = preview.boards;
    decisionText.textContent = preview.decisionText;
    decisionBar.hidden = false;
    cancelButton.focus();
  }

  input.addEventListener("change", () => {
    const file = input.files?.[0];
    if (file !== undefined) {
      void importObzFile(file);
    }
  });
  acceptButton.addEventListener("click", accept);
  cancelButton.addEventListener("click", cancel);
  // The escape key closes the bar. The listener stands in the phase before
  // the target, so the shortcut of the application does not clear the
  // sentence bar at the same time: the bar closes and nothing else changes
  // (ACC-01).
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || decisionBar.hidden) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      cancel();
    },
    true,
  );

  return { importObzFile };
}
