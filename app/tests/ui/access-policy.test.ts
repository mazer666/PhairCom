import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PROTECTED_EDITOR_REASON,
  accessPathStatus,
  canEdit,
  protectionStatus,
} from "../../src/ui/access-policy.js";
import type { AccessPathStatus } from "../../src/ui/access-policy.js";
import type { Preferences } from "../../src/core/types.js";

function preferences(protectedEditor: boolean): Preferences {
  return {
    locale: "de-AT",
    contentLocale: "de-AT",
    theme: "hell",
    protectedEditor,
  };
}

test("a self-managed editor allows every action", () => {
  const decision = canEdit(preferences(false), "change-step");
  assert.equal(decision.allowed, true);
  assert.equal(decision.reason, null);
});

test("a protected editor refuses a change of the content with a reason", () => {
  const decision = canEdit(preferences(true), "change-step");
  assert.equal(decision.allowed, false);
  assert.equal(decision.reason, PROTECTED_EDITOR_REASON);
});

test("a protected editor refuses every action that changes content", () => {
  const contentActions = [
    "change-step",
    "add-step",
    "remove-step",
    "move-step",
    "change-title",
    "change-cell",
    "hide-cell",
    "move-cell",
    "remove-cell",
    "add-cell",
    "duplicate-routine",
    "delete-copy",
    "import-package",
  ] as const;
  for (const action of contentActions) {
    assert.equal(canEdit(preferences(true), action).allowed, false, action);
  }
});

test("the protection never blocks communication, the home board and the backup", () => {
  for (const action of ["use-board", "return-home", "export-backup"] as const) {
    const decision = canEdit(preferences(true), action);
    assert.equal(decision.allowed, true, action);
    assert.equal(decision.reason, null, action);
  }
});

test("the toggle shows a short label for both states", () => {
  assert.deepEqual(protectionStatus(preferences(true), "de-AT"), {
    protected: true,
    label: "Geschützt",
  });
  assert.deepEqual(protectionStatus(preferences(false), "de-AT"), {
    protected: false,
    label: "Selbstverwaltet",
  });
});

test("the label of the toggle follows the interface language (LAN-01)", () => {
  assert.equal(protectionStatus(preferences(true), "en").label, "Protected");
  assert.equal(protectionStatus(preferences(false), "en").label, "Self-managed");
});

function path(overrides: Partial<AccessPathStatus> = {}): AccessPathStatus {
  return {
    id: "path-1",
    path: "touch",
    profile: "browser-desktop",
    status: "promised",
    ...overrides,
  };
}

test("a path with evidence keeps the verified status", () => {
  const result = accessPathStatus([
    path({ status: "verified", evidence: "run-2026-05-12-touch" }),
  ]);
  assert.equal(result[0]?.status, "verified");
});

test("a path without evidence is not reported as verified", () => {
  const result = accessPathStatus([path({ status: "verified" })]);
  assert.equal(result[0]?.status, "promised");
});

test("a path that is not implemented keeps its status", () => {
  const result = accessPathStatus([path({ status: "not-implemented", path: "switch scanning" })]);
  assert.equal(result[0]?.status, "not-implemented");
});

test("the published list is not changed in place", () => {
  const paths = [path({ status: "verified" })];
  const result = accessPathStatus(paths);
  assert.equal(paths[0]?.status, "verified");
  assert.notEqual(result[0], paths[0]);
});
