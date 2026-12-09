/**
 * The update block of the settings page (REL-07).
 *
 * The block is the place where the update path is visible: it names the
 * state, it names the next step and it offers the two actions that belong
 * to the state. The block stays hidden while nothing is to be done, so the
 * page of the data stays quiet (D-030).
 *
 * The revision of the shell in use is written next to the block and is
 * always visible, because a person has to know which release answers. The
 * revision comes from the running document, so it is the release in use and
 * not the one that was requested.
 *
 * Plain DOM work: no network, no storage, no runtime dependency.
 */

import { updateStatus } from "./update-rules.js";
import { shortRevision } from "./shell-revision.js";
import { text } from "./texts.js";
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
  /** The language of the interface. */
  locale(): string;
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

/** The elements of the update block. */
interface UpdateElements {
  block: HTMLElement;
  state: HTMLElement;
  nextStep: HTMLElement;
  revision: HTMLElement;
  apply: HTMLButtonElement;
  export: HTMLButtonElement;
  reset: HTMLButtonElement;
}

/** The elements of the update block of the page. */
function viewElements(): UpdateElements {
  return {
    block: element<HTMLElement>("update-block"),
    state: element<HTMLElement>("update-state"),
    nextStep: element<HTMLElement>("update-next-step"),
    revision: element<HTMLElement>("update-revision"),
    apply: element<HTMLButtonElement>("update-apply"),
    export: element<HTMLButtonElement>("update-export"),
    reset: element<HTMLButtonElement>("update-reset"),
  };
}

/**
 * Writes the state of the update path into the block.
 *
 * The block is hidden while nothing is to be done, so the page of the data
 * stays quiet. The revision is always visible.
 */
function drawUpdateBlock(elements: UpdateElements, status: UpdateStatus, locale: string): void {
  elements.block.hidden = status.state === "current";
  elements.state.textContent = status.notice ?? "";
  elements.nextStep.textContent = status.nextStep ?? "";
  elements.nextStep.hidden = status.nextStep === null;
  elements.apply.hidden = status.state !== "update-available";
  elements.export.hidden = status.state !== "repair-needed";
  elements.reset.hidden = status.state !== "repair-needed";
  elements.revision.textContent = revisionText(status.revision, locale);
}

/** The text that names the release in use. */
function revisionText(revision: string | null, locale: string): string {
  if (revision === null) {
    return text("update.revisionUnknown", locale);
  }
  const shown = shortRevision(revision) ?? revision;
  return fill(text("update.revision", locale), { revision: shown });
}

/** Replaces the placeholders of a text; an unknown placeholder stays. */
function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : value;
  });
}

/**
 * Wires the update block.
 *
 * The block is drawn from the state of the update path, never from the
 * events of the browser, so the picture and the rules cannot drift apart.
 */
export function createUpdateView(options: UpdateViewOptions): UpdateView {
  const elements = viewElements();
  let status: UpdateStatus = options.initial();

  function draw(): void {
    drawUpdateBlock(elements, status, options.locale());
  }

  async function refresh(): Promise<void> {
    status = updateStatus(await options.facts());
    options.onStatus(status);
    draw();
  }

  elements.apply.addEventListener("click", () => options.applyUpdate());
  elements.export.addEventListener("click", () => options.exportRawData());
  elements.reset.addEventListener("click", () => options.repair());

  draw();
  return { draw, refresh };
}
