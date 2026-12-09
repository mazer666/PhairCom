import assert from "node:assert/strict";
import { test } from "node:test";
import { UPDATE_NEXT_STEPS, UPDATE_TEXTS, updateStatus } from "../../src/ui/update-rules.js";

test("nothing to do is the state of a profile that is up to date", () => {
  const status = updateStatus({
    shellVersion: 1,
    storedVersion: 1,
    waitingWorker: false,
    runningRevision: "abcdef1234",
  });
  assert.equal(status.state, "current");
  assert.equal(status.notice, null);
  assert.equal(status.nextStep, null);
  assert.equal(status.level, null);
  assert.equal(status.revision, "abcdef1234");
});

test("a waiting shell is named with its next step", () => {
  const status = updateStatus({
    shellVersion: 1,
    storedVersion: 1,
    waitingWorker: true,
    runningRevision: "abcdef1234",
  });
  assert.equal(status.state, "update-available");
  assert.equal(status.level, "info");
  assert.ok((status.notice ?? "").length > 0);
  assert.ok((status.nextStep ?? "").length > 0);
});

test("data of a newer version needs a repair and has priority", () => {
  const status = updateStatus({
    shellVersion: 1,
    storedVersion: 2,
    waitingWorker: true,
    runningRevision: "abcdef1234",
  });
  assert.equal(status.state, "repair-needed");
  assert.equal(status.level, "warn");
  assert.match(status.notice ?? "", /neueren Version/);
  assert.ok((status.nextStep ?? "").length > 0);
});

test("no stored data is no repair", () => {
  const status = updateStatus({
    shellVersion: 1,
    storedVersion: null,
    waitingWorker: false,
    runningRevision: null,
  });
  assert.equal(status.state, "current");
});

test("every state has a German text and a next step", () => {
  for (const state of ["update-available", "repair-needed"] as const) {
    const notice = UPDATE_TEXTS[state];
    assert.match(notice ?? "", /[.!?]$/, state);
    assert.match(UPDATE_NEXT_STEPS[state] ?? "", /[.!?]$/, state);
  }
});
