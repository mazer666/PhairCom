/**
 * Print profile and pagination rules for the browser profile (EDU-05).
 *
 * Pure module: no DOM, no file access, no measurement of the browser. It
 * takes a routine, decides how the steps are distributed over A4 pages and
 * returns a page model plus a German report for the interface.
 *
 * Rules (EDU-05): the order of the steps is kept, no step is split over a
 * page break, no step is repeated, and a step that needs more room than one
 * page offers is reported with a German reason and a proposed change instead
 * of being silently shrunk. The measurement is a documented estimate; the
 * rendering and the stylesheet belong to the integrator.
 */
import type { Routine, RoutineStep } from "../core/types.js";

/** A4 portrait, the paper the print stylesheet already assumes. */
export const A4_PORTRAIT_WIDTH_MM = 210;
export const A4_PORTRAIT_HEIGHT_MM = 297;
/** Margin on every side, as the print stylesheet already assumes. */
export const PRINT_MARGIN_MM = 12;
/** Room for the header block (routine title) and the footer block (page number). */
export const HEADER_HEIGHT_MM = 15;
export const FOOTER_HEIGHT_MM = 8;
/** Font size of the printed steps in points, and the line height above it. */
export const STEP_FONT_SIZE_PT = 12;
export const LINE_HEIGHT_RATIO = 1.35;
/**
 * Average glyph width as a factor of the font size. 0.5 is a conservative
 * estimate for a normal proportional font; it is documented so that the
 * interface can explain why a step is reported as too long.
 */
export const AVERAGE_CHAR_WIDTH_FACTOR = 0.5;
/** Room reserved for the step number in front of the text. */
export const NUMBER_PREFIX_RESERVE_MM = 10;
/** Gap between two steps, and room for the artwork of a step that has one. */
export const STEP_GAP_MM = 5;
export const ARTWORK_HEIGHT_MM = 30;
/** Conversion from points to millimetres. */
export const PT_TO_MM = 25.4 / 72;

/** The print profile: A4 portrait with 12 mm margins on every side. */
export interface PrintProfile {
  id: string;
  name: string;
  pageWidthMm: number;
  pageHeightMm: number;
  marginMm: { top: number; right: number; bottom: number; left: number };
  printableWidthMm: number;
  printableHeightMm: number;
  headerHeightMm: number;
  footerHeightMm: number;
  contentHeightMm: number;
  lineHeightMm: number;
  /** Characters that fit into one line of a step. */
  charactersPerLine: number;
  stepGapMm: number;
  artworkHeightMm: number;
}

/** Builds the profile from the named constants above. */
function buildProfile(): PrintProfile {
  const printableWidthMm = A4_PORTRAIT_WIDTH_MM - 2 * PRINT_MARGIN_MM;
  const printableHeightMm = A4_PORTRAIT_HEIGHT_MM - 2 * PRINT_MARGIN_MM;
  const fontSizeMm = STEP_FONT_SIZE_PT * PT_TO_MM;
  const lineHeightMm = fontSizeMm * LINE_HEIGHT_RATIO;
  const charWidthMm = fontSizeMm * AVERAGE_CHAR_WIDTH_FACTOR;
  const textWidthMm = printableWidthMm - NUMBER_PREFIX_RESERVE_MM;
  return {
    id: "a4-portrait-12mm",
    name: "A4 Hochformat",
    pageWidthMm: A4_PORTRAIT_WIDTH_MM,
    pageHeightMm: A4_PORTRAIT_HEIGHT_MM,
    marginMm: { top: PRINT_MARGIN_MM, right: PRINT_MARGIN_MM, bottom: PRINT_MARGIN_MM, left: PRINT_MARGIN_MM },
    printableWidthMm,
    printableHeightMm,
    headerHeightMm: HEADER_HEIGHT_MM,
    footerHeightMm: FOOTER_HEIGHT_MM,
    contentHeightMm: printableHeightMm - HEADER_HEIGHT_MM - FOOTER_HEIGHT_MM,
    lineHeightMm,
    charactersPerLine: Math.max(1, Math.floor(textWidthMm / charWidthMm)),
    stepGapMm: STEP_GAP_MM,
    artworkHeightMm: ARTWORK_HEIGHT_MM,
  };
}

/** The print profile used by the browser profile. */
export const PRINT_PROFILE: PrintProfile = buildProfile();

/**
 * What the print profile does not decide. The interface shows this list, so
 * that it never claims more than the module knows.
 */
export const PRINT_PROFILE_NOT_DECIDED: readonly string[] = [
  "Das Papier des Druckers und die Druckereinstellungen des Geräts werden hier nicht entschieden.",
  "Das Farbprofil und die Umwandlung in Graustufen werden hier nicht entschieden.",
  "Der physische Ausdruck und seine Qualität werden hier nicht geprüft.",
  "Die Umsetzung der Seitenumbrüche im Browser (CSS) liegt außerhalb dieses Moduls.",
];

/** One step on a page, with its number and its place on the page. */
export interface PrintStepPlacement {
  stepId: string;
  text: string;
  /** Number of the step in the routine, starting at 1. */
  number: number;
  /** Number of the page, starting at 1. */
  pageNumber: number;
  /** Place of the step on its page, starting at 1. */
  orderOnPage: number;
  /** Estimated number of lines and height of the step in millimetres. */
  lines: number;
  heightMm: number;
  /** True when the step needs more room than one page offers. */
  oversized: boolean;
}

/** One printed page with the steps on it. */
export interface PrintPage {
  pageNumber: number;
  steps: PrintStepPlacement[];
  /** Estimated used and free height of the page in millimetres. */
  usedHeightMm: number;
  freeHeightMm: number;
}

/** A warning that has to be shown before printing. */
export interface PrintWarning {
  kind: "oversized-step" | "empty-routine";
  stepId?: string;
  stepNumber?: number;
  /** German reason and German proposal for a change, read by a person. */
  message: string;
  suggestion: string;
}

/** The page model of a routine. */
export interface PrintPlan {
  routineId: string;
  routineTitle: string;
  profile: PrintProfile;
  pages: PrintPage[];
  pageCount: number;
  warnings: PrintWarning[];
}

/** The German report for the interface. */
export interface PrintReport {
  headline: string;
  pageSummaries: string[];
  /** German warnings, empty when nothing has to be shown. */
  warnings: string[];
  /** German notice about what the profile does not decide. */
  notice: string;
}

/** Measures a step: how many lines it needs and how much room it takes. */
export function measureStep(
  step: RoutineStep,
  profile: PrintProfile = PRINT_PROFILE,
): { lines: number; heightMm: number; oversized: boolean } {
  // Explicit line breaks count as lines, every other paragraph is wrapped.
  let lines = 0;
  for (const paragraph of step.text.replace(/\r\n/g, "\n").split("\n")) {
    lines += Math.max(1, Math.ceil(paragraph.trim().length / profile.charactersPerLine));
  }
  const artworkMm = step.artwork === undefined ? 0 : profile.artworkHeightMm;
  const heightMm = Math.max(1, lines) * profile.lineHeightMm + profile.stepGapMm + artworkMm;
  return { lines: Math.max(1, lines), heightMm, oversized: heightMm > profile.contentHeightMm };
}

/** The number of characters that fit on one page without the artwork. */
export function maxCharactersPerStep(profile: PrintProfile = PRINT_PROFILE): number {
  const usable = profile.contentHeightMm - profile.stepGapMm;
  const lines = Math.max(1, Math.floor(usable / profile.lineHeightMm));
  return lines * profile.charactersPerLine;
}

/** Builds the German warning for a step that needs more than one page. */
function oversizedWarning(
  step: RoutineStep,
  number: number,
  profile: PrintProfile,
): PrintWarning {
  return {
    kind: "oversized-step",
    stepId: step.id,
    stepNumber: number,
    message: `Schritt ${number} ist zu lang für eine Seite; bitte kürzen oder auf zwei Schritte teilen.`,
    suggestion: `Kürzen Sie Schritt ${number} auf höchstens ${maxCharactersPerStep(profile)} Zeichen oder teilen Sie ihn in zwei Schritte.`,
  };
}

/** Adds a step to the current page or starts a new page. */
function placeStep(
  pages: PrintPage[],
  step: RoutineStep,
  number: number,
  measurement: { lines: number; heightMm: number; oversized: boolean },
  profile: PrintProfile,
): void {
  const current = pages[pages.length - 1];
  // A step that no longer fits starts a new page: it is never split and
  // never repeated, it only moves as a whole.
  const needsNewPage =
    current !== undefined &&
    current.steps.length > 0 &&
    current.usedHeightMm + measurement.heightMm > profile.contentHeightMm;
  const page: PrintPage =
    current === undefined || needsNewPage
      ? { pageNumber: pages.length + 1, steps: [], usedHeightMm: 0, freeHeightMm: profile.contentHeightMm }
      : current;
  if (current === undefined || needsNewPage) {
    pages.push(page);
  }
  page.steps.push({
    stepId: step.id,
    text: step.text,
    number,
    pageNumber: page.pageNumber,
    orderOnPage: page.steps.length + 1,
    lines: measurement.lines,
    heightMm: measurement.heightMm,
    oversized: measurement.oversized,
  });
  page.usedHeightMm += measurement.heightMm;
  page.freeHeightMm = profile.contentHeightMm - page.usedHeightMm;
}

/**
 * Splits the steps of a routine over pages. The input is never changed; the
 * caller keeps the ownership of the routine.
 */
export function planPrint(
  routine: Routine,
  profile: PrintProfile = PRINT_PROFILE,
): PrintPlan {
  const pages: PrintPage[] = [];
  const warnings: PrintWarning[] = [];
  if (routine.steps.length === 0) {
    warnings.push({
      kind: "empty-routine",
      message: "Die Routine enthält keine Schritte; es wird eine leere Seite gedruckt.",
      suggestion: "Fügen Sie mindestens einen Schritt hinzu oder drucken Sie die Routine nicht.",
    });
  }
  for (const [index, step] of routine.steps.entries()) {
    const measurement = measureStep(step, profile);
    if (measurement.oversized) {
      warnings.push(oversizedWarning(step, index + 1, profile));
    }
    placeStep(pages, step, index + 1, measurement, profile);
  }
  if (pages.length === 0) {
    // A routine without steps still prints one empty page, so the interface
    // can show a page count instead of nothing.
    pages.push({ pageNumber: 1, steps: [], usedHeightMm: 0, freeHeightMm: profile.contentHeightMm });
  }
  return {
    routineId: routine.id,
    routineTitle: routine.title,
    profile,
    pages,
    pageCount: pages.length,
    warnings,
  };
}

/** Builds the German report for the interface. */
export function buildPrintReport(plan: PrintPlan): PrintReport {
  const summary = (page: PrintPage): string => {
    const first = page.steps[0];
    const last = page.steps[page.steps.length - 1];
    if (first === undefined || last === undefined) {
      return `Seite ${page.pageNumber}: keine Schritte`;
    }
    if (first.number === last.number) {
      return `Seite ${page.pageNumber}: Schritt ${first.number}`;
    }
    return `Seite ${page.pageNumber}: Schritte ${first.number}–${last.number}`;
  };
  const pages = plan.pageCount === 1 ? "1 Seite" : `${plan.pageCount} Seiten`;
  return {
    headline: `Druckvorschau „${plan.routineTitle}“: ${pages}.`,
    pageSummaries: plan.pages.map(summary),
    warnings: plan.warnings.map((warning) => `${warning.message} ${warning.suggestion}`),
    notice: PRINT_PROFILE_NOT_DECIDED.join(" "),
  };
}

/** Renders the German report as plain text for a text area or a log. */
export function formatPrintReport(plan: PrintPlan): string {
  const report = buildPrintReport(plan);
  const lines = [report.headline, ...report.pageSummaries];
  if (report.warnings.length > 0) {
    lines.push("Vor dem Drucken beachten:", ...report.warnings.map((warning) => `- ${warning}`));
  }
  lines.push(report.notice);
  return lines.join("\n");
}
