/**
 * The package of a routine (INT-01, EDU-04).
 *
 * A routine leaves the application as a native package, and the package has
 * to carry the state of the routine, so that a program outside the
 * application reads the same lifecycle that the person sees.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Routine } from "../../src/core/types.js";
import { exportRoutine, serializePackage } from "../../src/exchange/index.js";
import { routineFileName } from "../../src/ui/package-transfer.js";

const routine: Routine = {
  id: "routine.morgen",
  title: "Morgen",
  locale: "de-AT",
  revision: 2,
  status: "active",
  steps: [
    { id: "step-1", text: "Aufstehen" },
    { id: "step-2", text: "Frühstück" },
  ],
};

test("the file name of a routine names the routine and the day", () => {
  const name = routineFileName(routine, new Date("2026-12-20T08:00:00.000Z"));

  assert.equal(name, "phaircom-routine-routine.morgen-2026-12-20.phy");
});

test("the package of a routine carries the state and the steps", () => {
  const envelope = exportRoutine(routine);
  const parsed = JSON.parse(serializePackage(envelope)) as { kind: string; payload: Routine };

  assert.equal(envelope.kind, "routine");
  assert.equal(parsed.kind, "routine");
  assert.equal(parsed.payload.status, "active");
  assert.equal(parsed.payload.steps.length, 2);
});

test("a routine without a state stays readable for an older package", () => {
  const withoutState = { ...routine, status: undefined };
  const envelope = exportRoutine(withoutState);
  const parsed = JSON.parse(serializePackage(envelope)) as { payload: Routine };

  assert.equal(parsed.payload.status, undefined);
  assert.equal(parsed.payload.steps.length, 2);
});
