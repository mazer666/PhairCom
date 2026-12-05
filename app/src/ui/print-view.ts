/**
 * The print preview of the browser profile (EDU-03, EDU-05).
 *
 * The module draws the pages of the print profile and the warnings that have
 * to be shown before printing. The rules live in `print/print-profile.ts`;
 * this module only draws them.
 *
 * A step that carries a symbol shows its drawing above the text, so the
 * sheet carries the same picture as the screen (SYM-01).
 */

import { buildPrintReport, planPrint } from "../print/print-profile.js";
import { artworkElement } from "./symbol-image.js";
import type { ArtworkStyle } from "../symbols/geometry/svg.js";
import type { ArtworkRef, Routine } from "../core/types.js";

/** The artwork of the step with the given id, or nothing when it has none. */
function artworkOfStep(routine: Routine, stepId: string): ArtworkRef | undefined {
  return routine.steps.find((step) => step.id === stepId)?.artwork;
}

/**
 * Draws the preview of a routine.
 *
 * The pages are drawn one by one, so the person sees where a break falls and
 * whether a step was reported instead of shrunk (EDU-05).
 */
export function drawPrintPreview(
  routine: Routine | null,
  pages: HTMLElement,
  warning: HTMLElement,
  languageWarning: string | null = null,
  style?: ArtworkStyle,
): void {
  pages.replaceChildren();
  warning.hidden = true;
  if (routine === null) {
    return;
  }
  const plan = planPrint(routine);
  const report = buildPrintReport(plan);
  for (const page of plan.pages) {
    const box = document.createElement("div");
    box.className = "print-page";
    box.dataset["pageNumber"] = String(page.pageNumber);
    const list = document.createElement("ol");
    for (const step of page.steps) {
      const item = document.createElement("li");
      const drawing = artworkElement(artworkOfStep(routine, step.stepId), 24, style);
      if (drawing !== undefined) {
        item.classList.add("print-step-with-symbol");
        item.append(drawing);
      }
      const text = document.createElement("span");
      text.textContent = step.text;
      item.append(text);
      list.append(item);
    }
    box.append(list);
    pages.append(box);
  }
  const messages = [...report.warnings];
  if (languageWarning !== null) {
    messages.push(languageWarning);
  }
  if (messages.length > 0) {
    warning.textContent = messages.join(" ");
    warning.hidden = false;
  }
}

