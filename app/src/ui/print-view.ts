/**
 * The print preview of the browser profile (EDU-03, EDU-05).
 *
 * The module draws the pages of the print profile and the warnings that have
 * to be shown before printing. The rules live in `print/print-profile.ts`;
 * this module only draws them.
 */

import { buildPrintReport, planPrint } from "../print/print-profile.js";
import type { Routine } from "../core/types.js";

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
      item.textContent = step.text;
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

