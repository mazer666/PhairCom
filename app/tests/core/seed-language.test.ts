import assert from "node:assert/strict";
import { test } from "node:test";
import { coreIntentLabel } from "../../src/core/core-intent-labels.js";
import { LOCALES } from "../../src/core/types.js";
import {
  PILOT_CHOICE_TILE_SEED,
  PILOT_DAILY_TILE_SEED,
  PILOT_TILE_SEED,
  STARTER_ROUTINE_SEED,
  createPilotBoards,
  createStarterRoutines,
} from "../../src/core/seed.js";
import { seedTextsOf } from "../../src/core/seed-texts/index.js";
import {
  boardsAreSeed,
  pilotContentInContentLanguage,
  routinesAreSeed,
} from "../../src/core/seed-language.js";
import type { AppState, Locale } from "../../src/core/types.js";

/** The languages with a catalogue, apart from the German base. */
const CATALOGUES: Locale[] = LOCALES.filter((locale) => locale !== "de-AT");

/** The item at a place of a list, and the proof that it is there. */
function at<T>(items: readonly T[], index: number): T {
  const item = items[index];
  assert.ok(item !== undefined, "the item at " + index + " exists");
  return item;
}

/** A state with the untouched seed of the pilot. */
function seedState(locale: Locale = "de-AT"): AppState {
  return {
    boards: createPilotBoards(locale),
    routines: createStarterRoutines(locale),
    packs: [],
    preferences: {
      locale: "de-AT",
      contentLocale: locale,
      theme: "hell",
      protectedEditor: false,
    },
  };
}

test("every language has a text for every cell of every board", () => {
  for (const locale of CATALOGUES) {
    const texts = seedTextsOf(locale);
    assert.ok(texts !== undefined, locale + " has a catalogue");
    for (const [boardId, boardTexts] of Object.entries(texts.boards)) {
      assert.ok(boardTexts.title.trim().length > 0, boardId + " has a title");
      assert.ok(Object.keys(boardTexts.tiles).length > 0, boardId + " has cell texts");
    }
  }
});

test("every language has a text for every step of every starter routine", () => {
  for (const locale of CATALOGUES) {
    const texts = seedTextsOf(locale);
    assert.ok(texts !== undefined);
    for (const [routineId, routineTexts] of Object.entries(texts.routines)) {
      assert.ok(routineTexts.title.trim().length > 0, routineId + " has a title");
      assert.equal(
        routineTexts.steps.length,
        STARTER_ROUTINE_SEED.find((seed) => seed.id === routineId)?.steps.length,
        routineId + " has a text for every step",
      );
    }
  }
});

test("the seed of a language carries the words of that language", () => {
  for (const locale of CATALOGUES) {
    const texts = seedTextsOf(locale);
    assert.ok(texts !== undefined);
    const start = at(createPilotBoards(locale), 0);
    assert.equal(start.title, texts.boards["board.pilot.start"]?.title);
    assert.equal(start.locale, locale);
    const german = at(createPilotBoards("de-AT"), 0);
    assert.notEqual(
      at(start.tiles, 4).label,
      at(german.tiles, 4).label,
      locale + " shows the word of the language",
    );
    for (const routine of createStarterRoutines(locale)) {
      assert.equal(routine.locale, locale);
    }
  }
});

test("the four core cells carry the word of the core intents", () => {
  for (const locale of LOCALES) {
    for (const board of createPilotBoards(locale)) {
      const first = board.tiles.slice(0, 4).map((tile) => tile.label);
      assert.deepEqual(
        first,
        ["no", "stop", "help", "pause"].map(
          (intent) => coreIntentLabel(intent as "no" | "stop" | "help" | "pause", locale),
        ),
        board.id + " starts with the core words of " + locale,
      );
    }
  }
});

test("the seed keeps the ids, the cells and the order of the base", () => {
  const german = createPilotBoards("de-AT");
  const french = createPilotBoards("fr");
  assert.equal(french.length, german.length);
  for (let index = 0; index < german.length; index += 1) {
    assert.equal(at(french, index).id, at(german, index).id);
    assert.equal(at(french, index).tiles.length, at(german, index).tiles.length);
    for (let tile = 0; tile < at(german, index).tiles.length; tile += 1) {
      assert.equal(at(at(french, index).tiles, tile).id, at(at(german, index).tiles, tile).id);
      assert.deepEqual(
        at(at(french, index).tiles, tile).position,
        at(at(german, index).tiles, tile).position,
      );
    }
  }
  assert.equal(PILOT_TILE_SEED.length, 16);
  assert.equal(PILOT_CHOICE_TILE_SEED.length, 9);
  assert.equal(PILOT_DAILY_TILE_SEED.length, 9);
});

test("the untouched seed follows the content language on request", () => {
  const state = seedState();
  assert.equal(boardsAreSeed(state.boards), true);
  assert.equal(routinesAreSeed(state.routines), true);
  const result = pilotContentInContentLanguage(state, "fr");
  assert.equal(result.changed, true);
  assert.equal(result.refused, false);
  assert.equal(at(result.state.boards, 0).locale, "fr");
  assert.equal(at(result.state.routines, 0).locale, "fr");
});

test("the seed in the chosen language changes nothing", () => {
  const state = seedState();
  const result = pilotContentInContentLanguage(state, "de-AT");
  assert.equal(result.changed, false);
  assert.equal(result.refused, false);
  assert.equal(result.state, state);
});

test("the content of the person is never replaced", () => {
  const state = seedState();
  const changed = {
    ...state,
    boards: state.boards.map((board, index) =>
      index === 0
        ? {
            ...board,
            tiles: board.tiles.map((tile, position) =>
              position === 4 ? { ...tile, label: "Mein eigenes Wort" } : tile,
            ),
          }
        : board,
    ),
  };
  assert.equal(boardsAreSeed(changed.boards), false);
  const result = pilotContentInContentLanguage(changed, "fr");
  assert.equal(result.refused, false);
  assert.equal(result.changed, true);
  assert.equal(at(at(result.state.boards, 0).tiles, 4).label, "Mein eigenes Wort");
  assert.equal(at(result.state.boards, 0).locale, "de-AT");
  assert.equal(at(result.state.routines, 0).locale, "fr");
});

test("a person with content of their own is refused", () => {
  const state = seedState();
  const changed = {
    ...state,
    boards: state.boards.map((board, index) =>
      index === 0
        ? {
            ...board,
            tiles: board.tiles.map((tile, position) =>
              position === 4 ? { ...tile, label: "Mein eigenes Wort" } : tile,
            ),
          }
        : board,
    ),
    routines: state.routines.map((routine, index) =>
      index === 0
        ? {
            ...routine,
            steps: routine.steps.map((step, position) =>
              position === 0 ? { ...step, text: "Mein Schritt" } : step,
            ),
          }
        : routine,
    ),
  };
  const result = pilotContentInContentLanguage(changed, "fr");
  assert.equal(result.refused, true);
  assert.equal(result.changed, false);
  assert.equal(result.state, changed);
});

test("a changed routine keeps its words while the boards follow", () => {
  const state = seedState();
  const changed = {
    ...state,
    routines: state.routines.map((routine, index) =>
      index === 0
        ? {
            ...routine,
            steps: routine.steps.map((step, position) =>
              position === 0 ? { ...step, text: "Mein Schritt" } : step,
            ),
          }
        : routine,
    ),
  };
  assert.equal(routinesAreSeed(changed.routines), false);
  const result = pilotContentInContentLanguage(changed, "fr");
  assert.equal(result.changed, true);
  assert.equal(at(at(result.state.routines, 0).steps, 0).text, "Mein Schritt");
  assert.equal(at(result.state.boards, 0).locale, "fr");
});

test("the seed follows the content language only once", () => {
  const state = seedState();
  const french = pilotContentInContentLanguage(state, "fr");
  const again = pilotContentInContentLanguage(french.state, "fr");
  assert.equal(again.changed, false);
  assert.equal(at(again.state.boards, 0).locale, "fr");
  assert.equal(boardsAreSeed(again.state.boards), true);
});
