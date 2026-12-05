import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PRINT_PROFILE,
  PRINT_PROFILE_NOT_DECIDED,
  buildPrintReport,
  formatPrintReport,
  maxCharactersPerStep,
  measureStep,
  planPrint,
} from "../../src/print/index.js";
import type { PrintPlan } from "../../src/print/index.js";
import type { Routine, RoutineStep } from "../../src/core/types.js";

/** Builds a routine with the given step texts. */
function routineWithTexts(texts: string[], id = "routine.print"): Routine {
  const steps: RoutineStep[] = texts.map((text, index) => ({
    id: `${id}-S${String(index + 1).padStart(2, "0")}`,
    text,
  }));
  return {
    id,
    title: "Morgenroutine",
    locale: "de-AT",
    steps,
    revision: 3,
  };
}

/** All placements of a plan in the order of the pages. */
function placements(plan: PrintPlan) {
  return plan.pages.flatMap((page) => page.steps);
}

test("the print profile is A4 portrait with 12 mm margins on every side (EDU-05)", () => {
  assert.equal(PRINT_PROFILE.pageWidthMm, 210);
  assert.equal(PRINT_PROFILE.pageHeightMm, 297);
  assert.deepEqual(PRINT_PROFILE.marginMm, {
    top: 12,
    right: 12,
    bottom: 12,
    left: 12,
  });
  assert.equal(PRINT_PROFILE.printableWidthMm, 186);
  assert.equal(PRINT_PROFILE.printableHeightMm, 273);
  assert.ok(PRINT_PROFILE.contentHeightMm > 0);
  assert.ok(PRINT_PROFILE.charactersPerLine > 1);
});

test("a short routine fits on one page (EDU-05)", () => {
  const routine = routineWithTexts(["Aufstehen", "Zähneputzen", "Anziehen", "Frühstück"]);

  const plan = planPrint(routine);

  assert.equal(plan.pageCount, 1);
  assert.equal(plan.pages.length, 1);
  assert.equal(plan.pages[0]?.steps.length, 4);
  assert.deepEqual(plan.warnings, []);
});

test("a long routine is split over several pages without splitting a step (EDU-05)", () => {
  const texts = Array.from({ length: 40 }, (_, index) =>
    `Schritt ${index + 1}: sich anziehen und danach zum Fenster gehen und dort warten.`,
  );
  const routine = routineWithTexts(texts);

  const plan = planPrint(routine);

  assert.ok(plan.pageCount > 1, "the routine needs more than one page");
  const all = placements(plan);
  assert.equal(all.length, routine.steps.length, "no step is lost");
  assert.equal(
    new Set(all.map((placement) => placement.stepId)).size,
    routine.steps.length,
    "no step is repeated",
  );
  for (const page of plan.pages) {
    for (const placement of page.steps) {
      assert.equal(placement.pageNumber, page.pageNumber);
      assert.equal(placement.text, routine.steps[placement.number - 1]?.text);
    }
    assert.ok(
      page.usedHeightMm <= PRINT_PROFILE.contentHeightMm ||
        page.steps.length === 1,
      "a page only exceeds the room when it holds a single oversized step",
    );
  }
});

test("the order and the numbering of the steps survive the split (EDU-05)", () => {
  const texts = Array.from({ length: 25 }, (_, index) => `Schritt Nummer ${index + 1}`);
  const routine = routineWithTexts(texts);

  const plan = planPrint(routine);
  const all = placements(plan);

  assert.deepEqual(
    all.map((placement) => placement.number),
    texts.map((_, index) => index + 1),
  );
  assert.deepEqual(
    all.map((placement) => placement.text),
    texts,
  );
  assert.deepEqual(
    all.map((placement) => placement.stepId),
    routine.steps.map((step) => step.id),
  );
  assert.deepEqual(
    plan.pages.map((page) => page.pageNumber),
    plan.pages.map((_, index) => index + 1),
  );
  for (const page of plan.pages) {
    assert.deepEqual(
      page.steps.map((placement) => placement.orderOnPage),
      page.steps.map((_, index) => index + 1),
    );
  }
});

test("an oversized step is reported with a reason and a proposal, not shrunk (EDU-05)", () => {
  const longText = "Ein sehr langer Schritt. ".repeat(2000);
  const routine = routineWithTexts(["Aufstehen", longText, "Frühstück"]);

  const plan = planPrint(routine);

  const warning = plan.warnings.find((entry) => entry.kind === "oversized-step");
  assert.ok(warning, "the oversized step is reported");
  assert.equal(warning.stepNumber, 2);
  assert.match(warning.message, /Schritt 2 ist zu lang für eine Seite/);
  assert.match(warning.suggestion, /kürzen|teilen/);
  const placement = placements(plan).find((entry) => entry.number === 2);
  assert.ok(placement);
  assert.equal(placement.oversized, true);
  assert.equal(placement.text, longText, "the text is not shortened");
  assert.equal(
    placements(plan).filter((entry) => entry.stepId === placement.stepId).length,
    1,
    "the oversized step appears exactly once",
  );
});

test("a step that does not fit alone is never silently shortened (EDU-05)", () => {
  const longText = "Noch ein langer Schritt. ".repeat(1000);
  const routine = routineWithTexts([longText]);

  const measurement = measureStep(routine.steps[0]!);

  assert.equal(measurement.oversized, true);
  assert.ok(measurement.heightMm > PRINT_PROFILE.contentHeightMm);
  assert.equal(measurement.lines * PRINT_PROFILE.lineHeightMm > PRINT_PROFILE.contentHeightMm, true);
});

test("the report of a routine without warnings carries no warning (EDU-05)", () => {
  const routine = routineWithTexts(["Aufstehen", "Anziehen"]);

  const report = buildPrintReport(planPrint(routine));

  assert.deepEqual(report.warnings, []);
  assert.equal(report.headline, "Druckvorschau „Morgenroutine“: 1 Seite.");
  assert.deepEqual(report.pageSummaries, ["Seite 1: Schritte 1–2"]);
});

test("the report names the pages and every warning (EDU-05)", () => {
  const longText = "Ein sehr langer Schritt. ".repeat(2000);
  const routine = routineWithTexts(["Aufstehen", longText, "Frühstück"]);

  const report = buildPrintReport(planPrint(routine));

  assert.match(report.headline, /Seiten\.$/);
  assert.equal(report.pageSummaries.length, planPrint(routine).pageCount);
  assert.equal(report.warnings.length, 1);
  assert.match(report.warnings[0] ?? "", /Schritt 2 ist zu lang für eine Seite/);
  assert.match(report.warnings[0] ?? "", /höchstens \d+ Zeichen/);
  assert.equal(report.notice, PRINT_PROFILE_NOT_DECIDED.join(" "));
});

test("the plain text report marks the warnings and the limits of the profile (EDU-05)", () => {
  const longText = "Ein sehr langer Schritt. ".repeat(2000);
  const routine = routineWithTexts(["Aufstehen", longText]);

  const text = formatPrintReport(planPrint(routine));

  assert.match(text, /^Druckvorschau/);
  assert.match(text, /Vor dem Drucken beachten:/);
  assert.match(text, /- Schritt 2 ist zu lang/);
  assert.match(text, /Farbprofil/);
  assert.match(text, /physische Ausdruck/);
});

test("a routine without steps is reported and does not crash (EDU-05)", () => {
  const routine = routineWithTexts([]);

  const plan = planPrint(routine);

  assert.equal(plan.pageCount, 1);
  assert.equal(plan.pages[0]?.steps.length, 0);
  assert.equal(plan.warnings.length, 1);
  assert.equal(plan.warnings[0]?.kind, "empty-routine");
  assert.match(plan.warnings[0]?.message ?? "", /keine Schritte/);
});

test("the routine of the caller is never changed (EDU-05)", () => {
  const routine = routineWithTexts(["Aufstehen", "Anziehen", "Frühstück"]);
  const before = JSON.stringify(routine);

  const plan = planPrint(routine);
  plan.pages[0]?.steps.push({
    stepId: "extra",
    text: "Extra",
    number: 4,
    pageNumber: 1,
    orderOnPage: 4,
    lines: 1,
    heightMm: 1,
    oversized: false,
  });

  assert.equal(JSON.stringify(routine), before);
});

test("the maximum length of a step is derived from the profile (EDU-05)", () => {
  const characters = maxCharactersPerStep();

  const linesPerPage = Math.floor(
    (PRINT_PROFILE.contentHeightMm - PRINT_PROFILE.stepGapMm) / PRINT_PROFILE.lineHeightMm,
  );
  assert.equal(characters, PRINT_PROFILE.charactersPerLine * linesPerPage);
  assert.ok(characters > 1000);
});
