/**
 * The confirmation of an OBF or OBZ import in the interface (INT-02, INT-03).
 *
 * The module turns the plan of the exchange into the decision the person
 * has to make: what the package holds, which fields cannot be represented
 * and what the two options do. It takes no decision and changes no state,
 * so the interface shows the text before it applies the plan.
 *
 * The pattern is the one of the restore preview: the text is plain, the
 * default cancels and cancelling is always possible. The labels of the
 * buttons come from the text catalogue of the interface, so both languages
 * are served from one place (LAN-01).
 */

import type { Board } from "../core/types.js";
import { obzPlanPreview } from "../exchange/obf/index.js";
import type { UnsupportedFieldReport } from "../exchange/obf/index.js";
import { text } from "./texts.js";

/** The decisions the confirmation offers. */
export type ObzImportDecision = "import" | "cancel";

/** One option of the import decision. */
export interface ObzImportOption {
  id: ObzImportDecision;
  /** Short label of the button and what it does, in plain words. */
  label: string;
  /** What the option does, in plain words. */
  description: string;
}

/** Everything the interface needs to show the decision. */
export interface ObzImportPreview {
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
  /** The two options; cancelling is always part of it. */
  options: ObzImportOption[];
  /** The decision that applies when the person does not choose. */
  defaultDecision: ObzImportDecision;
  /** The whole text for the confirmation bar. */
  decisionText: string;
}

/** The preview of a package that could not be read. */
function refusedPreview(reason: string, locale: string): ObzImportPreview {
  return {
    ok: false,
    reason,
    boards: [],
    report: { entries: [], lossy: false },
    reportLines: [],
    options: [
      {
        id: "cancel",
        label: text("obz.import.cancel", locale),
        description: text("obz.import.cancel", locale),
      },
    ],
    defaultDecision: "cancel",
    decisionText: reason,
  };
}

/**
 * Builds the confirmation of an import from the bytes of the file.
 *
 * A package that is refused gives a confirmation that only allows
 * cancelling; a package that is read gives the boards and the report of
 * the fields that cannot be represented (INT-02, INT-03).
 */
export function obzImportPreview(bytes: Uint8Array, locale: string): ObzImportPreview {
  const english = locale.toLowerCase().startsWith("en");
  const plan = obzPlanPreview(bytes, english ? "en" : "de");
  if (!plan.ok) {
    return refusedPreview(plan.reason ?? "Die Datei wurde nicht gelesen.", locale);
  }
  return {
    ok: true,
    reason: null,
    boards: plan.boards,
    report: plan.report,
    reportLines: plan.reportLines,
    options: [
      {
        id: "import",
        label: text("obz.import.accept", locale),
        description: text("obz.import.report", locale),
      },
      {
        id: "cancel",
        label: text("obz.import.cancel", locale),
        description: text("obz.import.cancel", locale),
      },
    ],
    defaultDecision: "cancel",
    decisionText: plan.decisionText,
  };
}
