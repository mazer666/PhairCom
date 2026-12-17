/**
 * The performance budgets of the browser profile (PERF-01).
 *
 * The budgets are plain rules: no DOM, no storage, no network, so they can
 * be checked without a browser and without a device. Every budget has a
 * name, a value, a unit and a short reason. The limits are not guesses:
 * they are derived from the measurement of the reference system (Chromium
 * on Linux) and carry a headroom over it, so a normal variation of the
 * machine does not turn into a failure.
 *
 * The budgets of the named minimum devices (D-009) are NOT RUN: no device
 * is confirmed, so no device value may be written here. The values below
 * belong to the browser profile only.
 */

/** The units a budget can carry. */
export type BudgetUnit = "KiB" | "ms";

/** One budget of the browser profile. */
export interface PerformanceBudget {
  /** The name of the budget, as it appears in the report and in the test. */
  readonly name: string;
  /** The limit of the budget. */
  readonly value: number;
  /** The unit of the limit and of the measured value. */
  readonly unit: BudgetUnit;
  /** Why the limit is this number. */
  readonly rationale: string;
}

/**
 * The budgets of the browser profile.
 *
 * The limits follow the reference measurement of wave 18 (Chromium on Linux,
 * the build of that wave) with a headroom of about a third for the timings
 * and of about ten percent for the size, so the budget fails only when the
 * application really became slower or bigger.
 */
export const PERFORMANCE_BUDGETS: readonly PerformanceBudget[] = [
  {
    name: "bundle-size",
    value: 330,
    unit: "KiB",
    rationale:
      "The shipped bundle of the reference build of wave 21 is 212.0 KiB (the whole " +
      "dist-app directory). The limit was 200 KiB until the reader of the OBF and OBZ " +
      "packages came with the import of M2; the reader adds 22 KiB and the limit was " +
      "raised to 230 KiB with the same headroom of about eight percent (D-041). The fixes " +
      "of the audit of 8 December 2026 add the model of the write conflict between two tabs " +
      "(LOC-03), the version-aware service worker (REL-07) and the bounded intake of a file " +
      "with the possibility of stopping a read (INT-03); together they grow the bundle to " +
      "248.0 KiB, and the limit was raised to 255 KiB with the same headroom (D-046). The " +
      "interface catalogues of French, Italian and Spanish add 49.5 KiB to the bundle and " +
      "bring it to 297.5 KiB, so the limit was raised to 310 KiB with the same headroom of " +
      "about four percent (D-049). The names of the symbols in the five languages of the product " +
      "add 5.9 KiB and bring the bundle to 311.3 KiB, so the limit was raised to 320 KiB with the " +
      "same headroom of about three percent (D-051). The spoken texts of the symbols in the five " +
      "languages add 8.1 KiB and bring the bundle to 319.4 KiB, so the limit was raised to 330 KiB " +
      "with the same headroom of about three percent (D-052). The topics of the help in French, Italian " +
      "and Spanish add 7.8 KiB and bring the bundle to 327.2 KiB, which still keeps the limit of 330 KiB " +
      "(D-053). The compressed bundle is 95.5 KiB, so the offline bundle stays small enough for a slow " +
      "mobile connection. The bundle now holds the interface, the templates, the pilot content, the " +
      "names and the spoken texts of the symbols and the topics of the help in five languages; the " +
      "headroom under the limit is now less than one percent, so the next feature that needs space " +
      "needs a decision or a smaller build.",
  },
  {
    name: "time-to-first-visible-field",
    value: 1000,
    unit: "ms",
    rationale:
      "The first cell of the board is visible 121 ms after the navigation start on the reference " +
      "system. The limit of 1000 ms keeps the promise of the cold start of D-M13 (at most 2 s to " +
      "the visible board) and still leaves room for a slower machine.",
  },
  {
    name: "time-to-first-possible-input",
    value: 1500,
    unit: "ms",
    rationale:
      "The first input is accepted and visible 141 ms after the navigation start on the reference " +
      "system. The limit of 1500 ms stays below the cold start promise of D-M13 and leaves room " +
      "for a slower machine and a longer first paint.",
  },
  {
    name: "visible-feedback-latency",
    value: 300,
    unit: "ms",
    rationale:
      "The sentence bar shows the chosen cell 27 ms after the click on the reference system. The " +
      "limit of 300 ms is the visible feedback of the board and stays well below the 800 ms of " +
      "the speech onset of D-M5, because the picture comes before the sound.",
  },
  {
    name: "local-storage-footprint",
    value: 64,
    unit: "KiB",
    rationale:
      "The local data of the pilot state needs 8.2 KiB in the local storage of the browser. The " +
      "limit of 64 KiB leaves room for a bigger pack of symbols and stays small enough for the " +
      "storage of a phone.",
  },
];

/** The measured values that the budgets are checked against. */
export interface PerformanceMeasurement {
  /** The size of the built bundle in KiB. */
  readonly bundleSizeKiB: number;
  /** The time until the first cell of the board is visible, in ms. */
  readonly timeToFirstVisibleFieldMs: number;
  /** The time until the first input is accepted and visible, in ms. */
  readonly timeToFirstPossibleInputMs: number;
  /** The time from the click to the visible feedback, in ms. */
  readonly visibleFeedbackMs: number;
  /** The size of the local data of the browser, in KiB. */
  readonly localStorageKiB: number;
}

/** One budget that the measurement does not keep. */
export interface BudgetViolation {
  /** The name of the budget. */
  readonly budget: string;
  /** The unit of the budget. */
  readonly unit: BudgetUnit;
  /** The limit of the budget. */
  readonly limit: number;
  /** The measured value. */
  readonly measured: number;
}

/** The field of the measurement that belongs to a budget. */
const MEASUREMENT_FIELDS: Record<string, keyof PerformanceMeasurement> = {
  "bundle-size": "bundleSizeKiB",
  "time-to-first-visible-field": "timeToFirstVisibleFieldMs",
  "time-to-first-possible-input": "timeToFirstPossibleInputMs",
  "visible-feedback-latency": "visibleFeedbackMs",
  "local-storage-footprint": "localStorageKiB",
};

/** The budgets that no measurement field is known for. */
export function unknownBudgets(
  budgets: readonly PerformanceBudget[] = PERFORMANCE_BUDGETS,
): string[] {
  return budgets
    .filter((budget) => MEASUREMENT_FIELDS[budget.name] === undefined)
    .map((budget) => budget.name);
}

/**
 * Checks a measurement against the budgets.
 *
 * The result is empty when every budget is kept. Every entry of the result
 * names the budget, the limit and the measured value, so the report can
 * print the difference without computing it again.
 */
export function checkPerformanceBudgets(
  measurement: PerformanceMeasurement,
  budgets: readonly PerformanceBudget[] = PERFORMANCE_BUDGETS,
): BudgetViolation[] {
  const violations: BudgetViolation[] = [];
  for (const budget of budgets) {
    const field = MEASUREMENT_FIELDS[budget.name];
    if (field === undefined) {
      continue;
    }
    const measured = measurement[field];
    if (measured > budget.value) {
      violations.push({
        budget: budget.name,
        unit: budget.unit,
        limit: budget.value,
        measured,
      });
    }
  }
  return violations;
}
