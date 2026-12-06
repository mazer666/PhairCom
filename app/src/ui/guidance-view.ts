/**
 * The guidance of the interface in the page (D-024).
 *
 * The page marks the places with `data-guidance` and `data-tooltip-key`.
 * This module builds the question mark, the explanation and the tooltip once
 * and writes the texts of the catalogue into them, so a change of the
 * interface language is visible at once (LAN-01).
 *
 * The board itself stays clean: no explanation is placed on a tile, so no
 * plan and no dialog can cover the board (F01-AC-01).
 *
 * Plain DOM work: no network, no storage, no runtime dependency.
 */

import { createDisclosure } from "./disclosure.js";
import { guidanceKey } from "./guidance.js";
import { attachTooltip } from "./tooltip.js";
import { text } from "./texts.js";
import type { TextKey } from "./texts.js";

export interface GuidanceOptions {
  /** The interface language of the texts (LAN-01). */
  locale: string;
  /** Called when the person asks for more in the help area (DOC-01). */
  onMoreHelp(): void;
}

/** Builds the question mark and the explanation of one place. */
function buildDisclosure(anchor: HTMLElement, id: string, key: TextKey, options: GuidanceOptions): void {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "guide-button";
  button.dataset["guideButton"] = "1";
  button.dataset["guideId"] = id;
  button.textContent = "?";
  button.setAttribute("aria-label", text("tooltip.guide", options.locale));

  const panel = document.createElement("p");
  panel.className = "guidance-text";
  panel.dataset["guideId"] = id;
  const body = document.createElement("span");
  body.className = "guidance-body";
  body.dataset["guideId"] = id;
  body.textContent = text(key, options.locale);
  panel.append(body);

  const more = document.createElement("button");
  more.type = "button";
  more.className = "guide-link";
  more.textContent = text("guide.moreHelp", options.locale);
  more.addEventListener("click", () => options.onMoreHelp());
  panel.append(more);

  anchor.append(button, panel);
  createDisclosure(button, panel);
}

/**
 * Writes the guidance of the interface into the page.
 *
 * The parts are built once, so an open explanation survives a change of the
 * state; only the texts are written again.
 */
export function renderGuidance(root: ParentNode, options: GuidanceOptions): void {
  for (const anchor of root.querySelectorAll<HTMLElement>("[data-guidance]")) {
    const ids = (anchor.dataset["guidance"] ?? "").split(" ").filter((id) => id !== "");
    for (const id of ids) {
      const key = guidanceKey(id);
      if (key === null) {
        continue;
      }
      const button = anchor.querySelector<HTMLButtonElement>(
        '[data-guide-button][data-guide-id="' + id + '"]',
      );
      if (button === null) {
        buildDisclosure(anchor, id, key, options);
        continue;
      }
      const body = anchor.querySelector<HTMLElement>('.guidance-body[data-guide-id="' + id + '"]');
      if (body !== null) {
        body.textContent = text(key, options.locale);
      }
      button.setAttribute("aria-label", text("tooltip.guide", options.locale));
    }
  }

  for (const trigger of root.querySelectorAll<HTMLElement>("[data-tooltip-key]")) {
    const key = trigger.dataset["tooltipKey"] as TextKey | undefined;
    if (key === undefined || trigger.dataset["tooltipReady"] === "1") {
      continue;
    }
    trigger.dataset["tooltipReady"] = "1";
    attachTooltip(trigger, () => text(key, options.locale));
  }
}
