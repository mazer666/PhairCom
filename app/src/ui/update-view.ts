/**
 * The update block of the settings page (REL-07).
 *
 * The block is the place where the update path is visible: it names the
 * state, it names the next step and it offers the two actions that belong
 * to the state. The block stays hidden while nothing is to be done, so the
 * page of the data stays quiet (D-030).
 *
 * Plain DOM work: no network, no storage, no runtime dependency.
 */

import { updateStatus } from "./update-rules.js";
import type { UpdateFacts, UpdateStatus } from "./update-types.js";

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

/** What the update block needs from the application. */
export interface UpdateViewOptions {
  /** The facts of the update path, as the browser reports them. */
  facts(): Promise<UpdateFacts>;
  /** The state before the browser has answered. */
  initial(): UpdateStatus;
  /** Reports the state, so the status line can show it. */
  onStatus(status: UpdateStatus): void;
  /** Takes the waiting shell over. */
  applyUpdate(): void;
  /** Writes the raw data of a newer version to a file. */
  exportRawData(): void;
  /** Resets the installation and loads the page again. */
  repair(): void;
}

/** The update block of the settings page. */
export interface UpdateView {
  /** Writes the block again. */
  draw(): void;
  /** Reads the facts of the browser and writes the block again. */
  refresh(): Promise<void>;
}

/**
 * Wires the update block.
 *
 * The block is drawn from the state of the update path, never from the
 * events of the browser, so the picture and the rules cannot drift apart.
 */
export function createUpdateView(options: UpdateViewOptions): UpdateView {
  const block = element<HTMLElement>("update-block");
  const stateText = element<HTMLElement>("update-state");
  const nextStepText = element<HTMLElement>("update-next-step");
  const applyButton = element<HTMLButtonElement>("update-apply");
  const exportButton = element<HTMLButtonElement>("update-export");
  const resetButton = element<HTMLButtonElement>("update-reset");

  let status: UpdateStatus = options.initial();

  function draw(): void {
    const visible = status.state !== "current";
    block.hidden = !visible;
    stateText.textContent = status.notice ?? "";
    nextStepText.textContent = status.nextStep ?? "";
    nextStepText.hidden = status.nextStep === null;
    applyButton.hidden = status.state !== "update-available";
    exportButton.hidden = status.state !== "repair-needed";
    resetButton.hidden = status.state !== "repair-needed";
  }

  async function refresh(): Promise<void> {
    status = updateStatus(await options.facts());
    options.onStatus(status);
    draw();
  }

  applyButton.addEventListener("click", () => options.applyUpdate());
  exportButton.addEventListener("click", () => options.exportRawData());
  resetButton.addEventListener("click", () => options.repair());

  draw();
  return { draw, refresh };
}
