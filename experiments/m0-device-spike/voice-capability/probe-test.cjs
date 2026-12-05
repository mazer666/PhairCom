"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const { observeVoices } = require("./probe.cjs");

function fixture(initial, late) {
  let voices = initial;
  const target = new EventTarget();
  target.getVoices = () => voices;
  target.speak = () => { throw new Error("Do not synthesize"); };
  const tracked = new Set();
  const add = target.addEventListener.bind(target);
  const remove = target.removeEventListener.bind(target);
  target.addEventListener = (name, cb) => { tracked.add(cb); add(name, cb); };
  target.removeEventListener = (name, cb) => { tracked.delete(cb); remove(name, cb); };
  if (late) queueMicrotask(() => { voices = late; target.dispatchEvent(new Event("voiceschanged")); });
  return { target, tracked };
}

test("classifies only reported capability and removes its listeners", async () => {
  delete globalThis.speechSynthesis;
  assert.equal(await observeVoices(5), "api-unavailable");
  const local = [{ lang:"de-AT", localService:true, name:"unreported" }];
  const remote = [{ lang:"de-DE", localService:false }];
  for (const [voices, late, expected] of [
    [[], null, "inventory-empty-unconfirmed"],
    [local, null, "german-local-reported"],
    [remote, null, "german-remote-only-reported"],
    [remote, local, "german-local-reported"],
    [[{ lang:"DE", localService:"true" }], null, "german-locality-indeterminate"],
    [[{ lang:"en-DE", localService:true }], null, "german-not-listed"],
  ]) {
    const {target, tracked} = fixture(voices, late);
    globalThis.speechSynthesis = target;
    assert.equal(await observeVoices(10), expected);
    assert.equal(tracked.size, 0);
  }
  delete globalThis.speechSynthesis;
});
