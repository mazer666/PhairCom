import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ANNOUNCEMENTS,
  BOARD_LAYOUT,
  ERROR_CAUSES,
  RETURN_HOME_CONTROL_ID,
  announceBoard,
  announceError,
  announceKnownError,
  announcePosition,
  boardFocusOrder,
  evaluateLayout,
  focusFirst,
} from "../../src/ui/accessibility.js";
import type { Board, Tile } from "../../src/core/types.js";

function tile(id: string, label: string, row: number, column: number, hidden = false): Tile {
  return { id, label, hidden, position: { row, column } };
}

function board(tiles: Tile[]): Board {
  return {
    id: "board.test",
    title: "Testtafel",
    locale: "de-AT",
    columns: 4,
    rows: 4,
    tiles,
    revision: 0,
  };
}

test("the focus order runs row by row", () => {
  const order = boardFocusOrder(board([
    tile("K-03", "Hilfe", 0, 2),
    tile("K-01", "Nein", 0, 0),
    tile("K-05", "Ja", 1, 0),
  ]));
  assert.deepEqual(order.map((entry) => entry.id), ["K-01", "K-03", "K-05", RETURN_HOME_CONTROL_ID]);
});

test("a hidden cell is skipped and the other cells keep their position", () => {
  const order = boardFocusOrder(board([
    tile("K-01", "Nein", 0, 0),
    tile("K-02", "Stopp", 0, 1, true),
    tile("K-03", "Hilfe", 0, 2),
  ]));
  assert.deepEqual(order.map((entry) => entry.id), ["K-01", "K-03", RETURN_HOME_CONTROL_ID]);
  assert.deepEqual(order[1]?.position, { row: 0, column: 2 });
});

test("the return path to the home board is part of the order (GEN-04)", () => {
  const order = boardFocusOrder(board([tile("K-01", "Nein", 0, 0)]));
  const last = order[order.length - 1];
  assert.equal(last?.kind, "return-home");
  assert.equal(last?.id, RETURN_HOME_CONTROL_ID);
});

test("a board without visible cells keeps the return path reachable", () => {
  const order = boardFocusOrder(board([tile("K-01", "Nein", 0, 0, true)]));
  assert.deepEqual(order.map((entry) => entry.id), [RETURN_HOME_CONTROL_ID]);
});

test("the board announcement names the title and the visible cells", () => {
  const text = announceBoard(board([
    tile("K-01", "Nein", 0, 0),
    tile("K-02", "Stopp", 0, 1),
    tile("K-03", "Hilfe", 0, 2, true),
  ]));
  assert.match(text, /Testtafel/);
  assert.match(text, /2 sichtbare Zellen/);
});

test("the announcement never speaks a hidden cell", () => {
  const text = announceBoard(board([
    tile("K-01", "Nein", 0, 0),
    tile("K-09", "Verstecktes Wort", 2, 0, true),
  ]));
  assert.equal(text.includes("Verstecktes Wort"), false);
});

test("the announcement of a position names the cell and its place", () => {
  const text = announcePosition(tile("K-03", "Hilfe", 0, 2));
  assert.match(text, /Hilfe/);
  assert.match(text, /1/);
  assert.match(text, /3/);
});

test("a hidden cell is not announced", () => {
  assert.equal(announcePosition(tile("K-03", "Hilfe", 0, 2, true)), "");
});

test("an error announcement names the cause and the next step", () => {
  const text = announceError("Der Speicher ist voll.", "Änderungen verwerfen.");
  assert.match(text, /Der Speicher ist voll\./);
  assert.match(text, /Änderungen verwerfen\./);
});

test("the known error causes keep the wording of the feature draft", () => {
  const text = announceKnownError("save-failed");
  assert.match(text, /Änderungen konnten nicht gespeichert werden\./);
  assert.match(text, /Bitte erneut versuchen\./);
});

test("every known error cause has a next step", () => {
  for (const id of Object.keys(ERROR_CAUSES) as (keyof typeof ERROR_CAUSES)[]) {
    const text = announceKnownError(id);
    assert.equal(text.includes(ERROR_CAUSES[id].cause), true, id);
    assert.equal(text.includes(ERROR_CAUSES[id].nextStep), true, id);
  }
});

test("the announcements come from one constant", () => {
  assert.equal(ANNOUNCEMENTS.board.includes("{board}"), true);
  assert.equal(ANNOUNCEMENTS.error.includes("{cause}"), true);
});

test("200 percent root text and 320 CSS pixels still work", () => {
  const result = evaluateLayout(2, 320);
  assert.equal(result.ok, true);
  assert.deepEqual(result.failures, []);
  assert.equal(result.columns, 2);
  assert.equal(result.reflowed, true);
});

test("the design size fits without a rearrangement", () => {
  const result = evaluateLayout(1, 320);
  assert.equal(result.ok, true);
  assert.equal(result.columns, BOARD_LAYOUT.columns);
  assert.equal(result.reflowed, false);
});

test("a viewport that is too narrow fails with a reason (negative case)", () => {
  const result = evaluateLayout(1, 40);
  assert.equal(result.ok, false);
  assert.equal(result.failures.length >= 1, true);
  assert.match(result.failures.map((entry) => entry.reason).join(" "), /Kernäußerungen|verdeckt/);
});

test("a target that becomes too small fails with a reason (negative case)", () => {
  const result = evaluateLayout(0.5, 320);
  assert.equal(result.ok, false);
  assert.match(result.failures.map((entry) => entry.reason).join(" "), /44 CSS Pixel/);
});

test("an invalid text size fails with a reason (negative case)", () => {
  const result = evaluateLayout(0, 320);
  assert.equal(result.ok, false);
  assert.match(result.failures.map((entry) => entry.reason).join(" "), /Textgröße/);
});

interface FakeElement {
  focused: boolean;
  attributes: Record<string, string>;
  focus(): void;
  getAttribute(name: string): string | null;
}

function fakeElement(attributes: Record<string, string> = {}): FakeElement {
  const element: FakeElement = {
    focused: false,
    attributes,
    focus(): void {
      element.focused = true;
    },
    getAttribute(name: string): string | null {
      return element.attributes[name] ?? null;
    },
  };
  return element;
}

function fakeContainer(elements: FakeElement[]): ParentNode {
  const container = {
    querySelectorAll(): FakeElement[] {
      return elements;
    },
  };
  return container as unknown as ParentNode;
}

test("the focus moves to the first matching control", () => {
  const first = fakeElement();
  const second = fakeElement();
  const container = fakeContainer([first, second]);
  assert.equal(focusFirst(container, ".tile"), true);
  assert.equal(first.focused, true);
  assert.equal(second.focused, false);
});

test("a control that cannot take the focus is skipped (negative case)", () => {
  const disabled = fakeElement({ disabled: "" });
  const usable = fakeElement();
  const container = fakeContainer([disabled, usable]);
  assert.equal(focusFirst(container, ".tile"), true);
  assert.equal(usable.focused, true);
});

test("without a matching control the helper reports a failure (negative case)", () => {
  const container = fakeContainer([]);
  assert.equal(focusFirst(container, ".tile"), false);
});
