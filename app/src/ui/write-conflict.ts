/**
 * The decision bar of a write conflict (LOC-03).
 *
 * The bar follows the pattern of the restore: it names the condition, it
 * offers the three options and it changes nothing before the person
 * decides. The bar sits above the board, so the communication stays usable
 * while the decision is open (LOC-03, COM-01).
 *
 * Plain DOM work: no network, no storage, no runtime dependency.
 */

import type { WriteConflict } from "../core/types.js";
import { conflictPreview } from "./conflict-preview.js";
import type { ConflictDecision } from "./conflict-preview.js";

/** The element of the page, or an error when it is missing. */
function need<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

/** What the bar needs from the application. */
export interface WriteConflictOptions {
  /** The conflict that waits for the decision, or null when there is none. */
  conflict(): WriteConflict | null;
  /** The language of the interface (LAN-01). */
  locale(): string;
  /** Carries out the decision of the person. */
  decide(decision: ConflictDecision): void;
}

/** The decision bar of a write conflict. */
export interface WriteConflictView {
  /** Draws the bar again; the application calls it after every change. */
  draw(): void;
  /** True while a conflict waits for the decision. */
  pending(): boolean;
}

/**
 * Wires the decision bar of a write conflict.
 *
 * The bar shows the options of the conflict and hands the decision to the
 * application. It never writes to the storage itself (LOC-01).
 */
export function createWriteConflictView(options: WriteConflictOptions): WriteConflictView {
  const bar = need<HTMLDivElement>("conflict-decision");
  const textField = need<HTMLParagraphElement>("conflict-text");
  const recordList = need<HTMLUListElement>("conflict-records");
  const keepButton = need<HTMLButtonElement>("conflict-keep");
  const takeOverButton = need<HTMLButtonElement>("conflict-takeover");
  const cancelButton = need<HTMLButtonElement>("conflict-cancel");

  keepButton.addEventListener("click", () => options.decide("keep-device"));
  takeOverButton.addEventListener("click", () => options.decide("take-over"));
  cancelButton.addEventListener("click", () => options.decide("cancel"));

  function draw(): void {
    const conflict = options.conflict();
    if (conflict === null) {
      bar.hidden = true;
      recordList.replaceChildren();
      return;
    }
    const preview = conflictPreview(conflict, options.locale());
    textField.textContent = preview.decisionText;
    recordList.replaceChildren(
      ...preview.records.map((line) => {
        const item = document.createElement("li");
        item.textContent = line;
        return item;
      }),
    );
    bar.hidden = false;
  }

  return { draw, pending: () => options.conflict() !== null };
}
