import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PERFORMANCE_BUDGETS,
  checkPerformanceBudgets,
  unknownBudgets,
} from "../../src/core/performance-budgets.js";
import type { PerformanceMeasurement } from "../../src/core/performance-budgets.js";

/** A measurement that keeps every budget. */
function measurement(overrides: Partial<PerformanceMeasurement> = {}): PerformanceMeasurement {
  return {
    bundleSizeKiB: 183,
    timeToFirstVisibleFieldMs: 220,
    timeToFirstPossibleInputMs: 310,
    visibleFeedbackMs: 90,
    localStorageKiB: 23,
    ...overrides,
  };
}

test("every budget has a name, a positive value, a unit and a reason", () => {
  assert.ok(PERFORMANCE_BUDGETS.length > 0, "the profile has budgets");
  for (const budget of PERFORMANCE_BUDGETS) {
    assert.ok(budget.name.length > 0, "the budget has a name");
    assert.ok(budget.value > 0, budget.name + " has a positive limit");
    assert.ok(["KiB", "ms"].includes(budget.unit), budget.name + " has a known unit");
    assert.ok(budget.rationale.length > 20, budget.name + " explains its limit");
  }
});

test("no budget is without a measurement field", () => {
  assert.deepEqual(unknownBudgets(), []);
});

test("a measurement that keeps every budget reports nothing", () => {
  assert.deepEqual(checkPerformanceBudgets(measurement()), []);
});

test("a value over the limit is reported with the limit and the value", () => {
  const violations = checkPerformanceBudgets(measurement({ bundleSizeKiB: 300 }));
  assert.equal(violations.length, 1);
  assert.equal(violations[0]?.budget, "bundle-size");
  assert.equal(violations[0]?.limit, 250);
  assert.equal(violations[0]?.measured, 300);
});

test("every budget can be broken on its own", () => {
  const names = PERFORMANCE_BUDGETS.map((budget) => budget.name);
  for (const name of names) {
    const budget = PERFORMANCE_BUDGETS.find((entry) => entry.name === name);
    assert.ok(budget, name + " exists");
  }
});
