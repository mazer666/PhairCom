import assert from "node:assert/strict";
import { test } from "node:test";
import {
  appendEntry,
  clearSentence,
  emptySentence,
  sentenceText,
  shouldStartOutput,
  undoEntry,
} from "../../src/ui/sentence-state.js";

test("the sentence bar holds the current draft and forgets it on clear", () => {
  let state = emptySentence();
  state = appendEntry(state, { tileId: "K-01", label: "Nein" });
  state = appendEntry(state, { tileId: "K-04", label: "Pause" });
  assert.equal(sentenceText(state), "Nein Pause");
  state = clearSentence(state);
  assert.equal(sentenceText(state), "");
  assert.deepEqual(state.entries, []);
});

test("undo removes exactly the last entry of the current sentence", () => {
  let state = appendEntry(emptySentence(), { tileId: "K-01", label: "Ich möchte" });
  state = appendEntry(state, { tileId: "K-04", label: "Pause" });
  state = undoEntry(state);
  assert.equal(sentenceText(state), "Ich möchte");
  state = undoEntry(state);
  assert.equal(sentenceText(state), "");
});

test("undo on an empty sentence changes nothing", () => {
  const state = emptySentence();
  assert.deepEqual(undoEntry(state).entries, []);
});

test("one gesture starts the output once, a deliberate second activation works", () => {
  const gesture = { tileId: "K-03", source: "Enter" };
  const first = shouldStartOutput(null, gesture);
  assert.equal(first, true);
  const repeated = shouldStartOutput(gesture, gesture);
  assert.equal(repeated, false, "the same gesture does not start a second output");
  const deliberate = shouldStartOutput(gesture, { tileId: "K-03", source: "Enter" });
  assert.equal(deliberate, false, "the same gesture needs the time window before it counts again");
});

test("another tile of the same gesture starts its own output", () => {
  const last = { tileId: "K-03", source: "Enter" };
  assert.equal(shouldStartOutput(last, { tileId: "K-04", source: "Enter" }), true);
});
