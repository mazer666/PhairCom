import assert from "node:assert/strict";
import { test } from "node:test";
import { createBoard, missingCoreUtterances, slotId } from "../../src/core/board.js";
import {
  PILOT_BOARD_ID,
  PILOT_LOCALE,
  PILOT_TILE_SEED,
  STARTER_ROUTINE_SEED,
  createPilotBoard,
  createPilotBoards,
  createStarterRoutines,
  type CommunicationIntent,
} from "../../src/core/seed.js";
import { CORE_UTTERANCES, PILOT_GRID } from "../../src/core/types.js";

/** Terms that must not appear in pilot content: no school context, no personal data. */
const FORBIDDEN_TERMS = [
  "Schule",
  "schulisch",
  "Lehrer",
  "Lehrerin",
  "Klasse",
  "Klassenzimmer",
  "Unterricht",
  "Schulhof",
  "Herr",
  "Frau",
  "Adresse",
  "Telefon",
  "Geburtstag",
];

function assertNoForbiddenTerms(texts: string[]): void {
  for (const text of texts) {
    for (const term of FORBIDDEN_TERMS) {
      assert.equal(
        text.includes(term),
        false,
        `"${text}" must not contain the forbidden term "${term}"`,
      );
    }
    assert.equal(/\d/.test(text), false, `"${text}" must not contain digits`);
  }
}

test("the pilot board is a 4x4 grid with one tile per cell (COM-01, COM-02)", () => {
  const board = createPilotBoard();

  assert.equal(board.id, PILOT_BOARD_ID);
  assert.equal(board.locale, PILOT_LOCALE);
  assert.equal(board.columns, PILOT_GRID.columns);
  assert.equal(board.rows, PILOT_GRID.rows);
  assert.equal(board.tiles.length, 16);
  assert.equal(board.revision, 0);
  assert.deepEqual(
    board.tiles.map((tile) => tile.id),
    Array.from({ length: 16 }, (_unused, index) => `K-${String(index + 1).padStart(2, "0")}`),
  );
});

test("the four core utterances sit on the first four cells and are reachable (COM-01, COM-02)", () => {
  const board = createPilotBoard();
  const firstFour = board.tiles.slice(0, 4);

  assert.deepEqual(
    firstFour.map((tile) => tile.label),
    [...CORE_UTTERANCES],
  );
  assert.deepEqual(
    firstFour.map((tile) => tile.id),
    ["K-01", "K-02", "K-03", "K-04"],
  );
  assert.deepEqual(missingCoreUtterances(board), []);
});

test("every tile id matches its own position (COM-02)", () => {
  const board = createPilotBoard();

  for (const tile of board.tiles) {
    assert.equal(tile.id, slotId(tile.position.row, tile.position.column, board.columns));
  }
});

test("the pilot board covers every communication intent (COM-05)", () => {
  const board = createPilotBoard();
  const intents = new Set<CommunicationIntent>(
    PILOT_TILE_SEED.flatMap((seed) => (seed.intent === undefined ? [] : [seed.intent])),
  );

  assert.deepEqual(
    [...intents].sort(),
    ["asking", "commenting", "correcting", "rejecting", "wishing"],
  );
  for (const seed of PILOT_TILE_SEED) {
    const tile = board.tiles.find((entry) => entry.label === seed.label);
    assert.ok(tile !== undefined, `"${seed.label}" is missing on the pilot board`);
    assert.equal(tile.label, seed.label);
  }
});

test("the pilot content is synthetic and free of personal data", () => {
  const labels = PILOT_TILE_SEED.map((seed) => seed.label);

  assertNoForbiddenTerms(labels);
  assert.equal(new Set(labels).size, labels.length, "every label must be unique");
  assert.equal(
    PILOT_TILE_SEED.filter((seed) => !CORE_UTTERANCES.includes(seed.label as never)).length,
    12,
    "twelve cells fill the rest of the grid: eleven filler utterances and one navigation cell",
  );
  assert.equal(
    PILOT_TILE_SEED.filter((seed) => seed.destinationBoardId !== undefined).length,
    1,
    "one cell opens the choice board instead of speaking",
  );
});

test("the choice board is reachable and leads back to the home board (COM-05, GEN-04)", () => {
  const boards = createPilotBoards();
  const home = boards[0];
  const choice = boards[1];

  assert.ok(home !== undefined && choice !== undefined, "the pilot has two boards");
  const opener = home.tiles.find((tile) => tile.destinationBoardId === choice.id);
  assert.ok(opener !== undefined, "the home board opens the choice board");
  const wayBack = choice.tiles.find((tile) => tile.destinationBoardId === home.id);
  assert.ok(wayBack !== undefined, "the choice board leads back to the home board");
  assert.deepEqual(missingCoreUtterances(home), [], "the core utterances stay reachable");
});

test("the starter routines are short, age neutral and in de-AT (EDU-04)", () => {
  const routines = createStarterRoutines();

  assert.equal(routines.length, STARTER_ROUTINE_SEED.length);
  for (const routine of routines) {
    assert.equal(routine.locale, "de-AT");
    assert.ok(routine.steps.length >= 3, `"${routine.title}" needs at least three steps`);
    assert.equal(new Set(routine.steps.map((step) => step.id)).size, routine.steps.length);
    assertNoForbiddenTerms([routine.title, ...routine.steps.map((step) => step.text)]);
  }
});

test("a board without the core utterances reports all four as missing (negative case)", () => {
  const fillerOnly = createBoard({
    id: "board.filler",
    title: "Füller",
    locale: PILOT_LOCALE,
    columns: 2,
    rows: 2,
    tiles: [{ label: "Ja" }, { label: "Danke" }, { label: "Fertig" }, { label: "Später" }],
  });

  assert.deepEqual(missingCoreUtterances(fillerOnly), [...CORE_UTTERANCES]);
});
