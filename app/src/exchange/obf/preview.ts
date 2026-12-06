/**
 * The plan of an OBF or OBZ import as the interface needs it (INT-02).
 *
 * The module turns the plan of an import into the decision the person has
 * to make: what the package holds, which fields cannot be represented and
 * what the text of the decision says. It takes no decision and changes no
 * state, so the interface shows the text before it applies the plan.
 *
 * The module stays free of the interface: the labels of the buttons come
 * from the text catalogue of the interface and are added there.
 */

import type { Board } from "../../core/types.js";
import { planObzImport } from "./import.js";
import { reportLines } from "./report.js";
import type { UnsupportedFieldReport } from "./report.js";

/** The result of the preview of a package. */
export interface ObzPlanPreview {
  /** False when the package was refused; then only cancelling is possible. */
  ok: boolean;
  /** Reason of the refusal; null when the package was read. */
  reason: string | null;
  /** The boards the package holds. */
  boards: Board[];
  /** The fields that the profile cannot carry. */
  report: UnsupportedFieldReport;
  /** The lines of the report, in the language of the interface. */
  reportLines: string[];
  /** The whole text for the confirmation bar. */
  decisionText: string;
}

/** The text that names what the package holds. */
function contentsText(boards: Board[]): string {
  const count = boards.length;
  const name = count === 1 ? "eine Tafel" : `${count} Tafeln`;
  return `Die Datei hält ${name}.`;
}

/** The preview of a package that could not be read. */
function refusedPreview(reason: string): ObzPlanPreview {
  return {
    ok: false,
    reason,
    boards: [],
    report: { entries: [], lossy: false },
    reportLines: [],
    decisionText: reason,
  };
}

/**
 * Builds the preview of an import from the bytes of the file.
 *
 * A package that is refused gives a preview that only allows cancelling;
 * a package that is read gives the boards and the report of the fields
 * that cannot be represented (INT-02, INT-03).
 */
export function obzPlanPreview(bytes: Uint8Array, locale: "de" | "en" = "de"): ObzPlanPreview {
  const plan = planObzImport(bytes);
  if (!plan.ok) {
    return refusedPreview(plan.reason);
  }
  const lines = reportLines(plan.report, locale);
  return {
    ok: true,
    reason: null,
    boards: plan.boards,
    report: plan.report,
    reportLines: lines,
    decisionText: [contentsText(plan.boards), ...lines].join("\n"),
  };
}
