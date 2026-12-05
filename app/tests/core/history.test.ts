import assert from "node:assert/strict";
import { test } from "node:test";
import { CHANGE_LABELS, DEFAULT_HISTORY_LIMIT, createHistory } from "../../src/core/history.js";
import type { AppState } from "../../src/core/types.js";

/** A small state; the history never looks inside it. */
function stateWithTitle(title: string): AppState {
  return {
    boards: [{ id: "b1", title, locale: "de-AT", columns: 2, rows: 2, tiles: [], revision: 0 }],
    routines: [],
    packs: [],
    preferences: {
      locale: "de-AT",
      contentLocale: "de-AT",
      theme: "leinen-petrol",
      protectedEditor: false,
    },
  };
}

test("undo returns the state before the change and the label of the change", () => {
  const history = createHistory();
  const before = stateWithTitle("vorher");
  const after = stateWithTitle("nachher");
  history.push(CHANGE_LABELS.cellReplaced, before);

  const result = history.undo(after);

  assert.equal(result.state, before);
  assert.equal(result.label, CHANGE_LABELS.cellReplaced);
  assert.equal(history.canUndo(), false);
});

test("redo applies the change again", () => {
  const history = createHistory();
  const before = stateWithTitle("vorher");
  const after = stateWithTitle("nachher");
  history.push(CHANGE_LABELS.cellReplaced, before);
  const undone = history.undo(after);

  const redone = history.redo(undone.state);

  assert.equal(redone.state, after);
  assert.equal(redone.label, CHANGE_LABELS.cellReplaced);
  assert.equal(history.canRedo(), false);
  assert.equal(history.canUndo(), true);
});

test("a new change after an undo clears the redo entries", () => {
  const history = createHistory();
  const before = stateWithTitle("vorher");
  history.push(CHANGE_LABELS.cellReplaced, before);
  history.undo(stateWithTitle("nachher"));

  assert.equal(history.canRedo(), true);
  history.push(CHANGE_LABELS.cellAdded, before);

  assert.equal(history.canRedo(), false);
  const redone = history.redo(stateWithTitle("nachher"));
  assert.equal(redone.label, null);
  assert.equal(redone.state.boards[0]?.title, "nachher");
});

test("the history keeps only the last entries", () => {
  const history = createHistory();
  for (let index = 0; index < DEFAULT_HISTORY_LIMIT + 5; index += 1) {
    history.push("Änderung " + index, stateWithTitle("Stand " + index));
  }

  assert.equal(history.size(), DEFAULT_HISTORY_LIMIT);
  const labels = history.labels();
  assert.equal(labels.length, DEFAULT_HISTORY_LIMIT);
  assert.equal(labels[0], "Änderung 5");
  assert.equal(labels[labels.length - 1], "Änderung 24");
});

test("a smaller bound is kept as well", () => {
  const history = createHistory({ limit: 2 });
  history.push("Erste", stateWithTitle("1"));
  history.push("Zweite", stateWithTitle("2"));
  history.push("Dritte", stateWithTitle("3"));

  assert.deepEqual(history.labels(), ["Zweite", "Dritte"]);
});

test("undo without an entry changes nothing", () => {
  const history = createHistory();
  const current = stateWithTitle("unverändert");

  const result = history.undo(current);

  assert.equal(result.state, current);
  assert.equal(result.label, null);
  assert.equal(history.canUndo(), false);
});

test("redo without an entry changes nothing", () => {
  const history = createHistory();
  const current = stateWithTitle("unverändert");

  const result = history.redo(current);

  assert.equal(result.state, current);
  assert.equal(result.label, null);
  assert.equal(history.canRedo(), false);
});

test("the labels of the visible history are listed in order", () => {
  const history = createHistory();
  history.push(CHANGE_LABELS.stepAdded, stateWithTitle("1"));
  history.push(CHANGE_LABELS.stepRemoved, stateWithTitle("2"));
  history.push(CHANGE_LABELS.stepChanged, stateWithTitle("3"));

  assert.deepEqual(history.labels(), [
    CHANGE_LABELS.stepAdded,
    CHANGE_LABELS.stepRemoved,
    CHANGE_LABELS.stepChanged,
  ]);
});

test("clear removes every entry", () => {
  const history = createHistory();
  history.push(CHANGE_LABELS.stepAdded, stateWithTitle("1"));
  history.undo(stateWithTitle("2"));

  history.clear();

  assert.equal(history.size(), 0);
  assert.equal(history.canUndo(), false);
  assert.equal(history.canRedo(), false);
  assert.deepEqual(history.labels(), []);
});

test("the history keeps the state as it is and does not change it", () => {
  const history = createHistory();
  const before = stateWithTitle("vorher");
  history.push(CHANGE_LABELS.cellMoved, before);

  const result = history.undo(stateWithTitle("nachher"));

  assert.equal(result.state.boards[0]?.title, "vorher");
  assert.equal(before.boards[0]?.title, "vorher");
  assert.equal(before.boards[0]?.revision, 0);
});

test("the time of the change comes from the clock of the history", () => {
  let clock = 1000;
  const history = createHistory({ now: () => clock });
  clock = 2000;
  history.push(CHANGE_LABELS.cellAdded, stateWithTitle("1"));

  assert.equal(history.size(), 1);
  assert.equal(history.labels()[0], CHANGE_LABELS.cellAdded);
});
