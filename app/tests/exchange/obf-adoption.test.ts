/**
 * The takeover of a package into the state of the application.
 *
 * A package that carries fields the profile cannot hold is taken over only
 * after a confirmation; a package that is refused never changes the state.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import { adoptObzPackage } from "../../src/exchange/obf/index.js";
import { emptyState, fixture } from "./obf-fixtures.js";

test("a package with fields that cannot be represented needs a confirmation", () => {
  const result = adoptObzPackage(emptyState, fixture("pilot-board.obf"));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.needsConfirmation, true);
    assert.ok(result.reason.length > 0);
    assert.equal(result.report.lossy, true);
  }
  assert.deepEqual(emptyState.boards, []);
});

test("a package is taken over only after the confirmation", () => {
  const result = adoptObzPackage(emptyState, fixture("pilot-board.obf"), { acceptLossy: true });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.state.boards.length, 1);
    assert.equal(result.state.boards[0]?.id, "board.pilot.start");
  }
  assert.deepEqual(emptyState.boards, []);
});

test("a refused package is not taken over and needs no confirmation", () => {
  const result = adoptObzPackage(emptyState, new TextEncoder().encode("kein ZIP"));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.needsConfirmation, false);
    assert.ok(result.reason.length > 0);
  }
  assert.deepEqual(emptyState.boards, []);
});
