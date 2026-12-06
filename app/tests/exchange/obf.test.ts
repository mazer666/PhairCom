import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import type { AppState, Board, Tile } from "../../src/core/types.js";
import { zipStore } from "../../src/export/zip.js";
import {
  adoptObzPackage,
  applyObzPlan,
  planObzImport,
} from "../../src/exchange/obf/index.js";

/**
 * The fixtures of this test.
 *
 * The two binary files in "app/tests/fixtures" were written by the
 * independent program of the repository ("scripts/independent"), not by
 * this test and not by hand: "pilot-board.obf" is one board, "pilot-boards.obz"
 * is a package with two boards and a navigation between them. They hold
 * compressed entries, so the reader is tested against real deflate data.
 *
 * Every other container of this test is built here from plain bytes with
 * the ZIP writer of the application ("zipStore"), so that the refusal
 * cases are readable in the test file itself.
 */

/** The folder with the binary fixtures of the application. */
function fixtureFolder(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    resolve(here, "../../../tests/fixtures"),
    resolve(process.cwd(), "tests/fixtures"),
    resolve(process.cwd(), "app/tests/fixtures"),
  ];
  const found = candidates.find((candidate) => existsSync(candidate));
  if (found === undefined) {
    throw new Error("the folder with the fixtures was not found");
  }
  return found;
}

/** The folder with the fixtures of the repository. */
function repositoryFixtureFolder(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    resolve(here, "../../../../../tests/fixtures"),
    resolve(process.cwd(), "../tests/fixtures"),
    resolve(process.cwd(), "tests/fixtures"),
  ];
  const found = candidates.find((candidate) => existsSync(candidate));
  if (found === undefined) {
    throw new Error("the folder with the fixtures of the repository was not found");
  }
  return found;
}

/** The native package of the board the fixture was written from. */
function nativeFixture(): { payload: Board } {
  const text = readFileSync(resolve(repositoryFixtureFolder(), "board-native.json"), "utf8");
  return JSON.parse(text) as { payload: Board };
}

/** The bytes of a binary fixture. */
function fixture(name: string): Uint8Array {
  return new Uint8Array(readFileSync(resolve(fixtureFolder(), name)));
}

/** The metadata document of a board with the given fields. */
function metadataOf(overrides: Record<string, unknown> = {}): string {
  const document = {
    format: 1,
    generator: "phaircom-test 0.1.0",
    created: "",
    locale: "de-AT",
    name: "Testtafel",
    pages: [
      {
        id: "board.test",
        name: "Testtafel",
        grid: { columns: 2, rows: 2 },
        buttons: [
          {
            id: "K-01",
            label: "Nein",
            vocalization: "Nein",
            grid: { column: 0, row: 0 },
            visible: true,
          },
        ],
      },
    ],
    symbols: [],
    ...overrides,
  };
  return JSON.stringify(document, null, 2);
}

/** A container with one metadata document and the given further entries. */
function container(entries: Record<string, string>): Uint8Array {
  const parts = Object.entries(entries).map(([name, text]) => ({
    name,
    data: new TextEncoder().encode(text),
  }));
  return zipStore(parts);
}

/** A state without boards. */
const emptyState: AppState = {
  boards: [],
  routines: [],
  packs: [],
  preferences: {
    locale: "de-AT",
    contentLocale: "de-AT",
    theme: "hell",
    protectedEditor: false,
  },
};

test("a valid OBF file is read into a board", () => {
  const result = planObzImport(fixture("pilot-board.obf"));

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  assert.equal(result.boards.length, 1);
  const board = result.boards[0];
  assert.equal(board?.id, "board.pilot.start");
  assert.equal(board?.title, "Start");
  assert.equal(board?.locale, "de-AT");
  assert.equal(board?.columns, 4);
  assert.equal(board?.rows, 4);
  assert.equal(board?.tiles.length, 16);
  assert.equal(board?.tiles[0]?.label, "Nein");
  assert.equal(board?.tiles[0]?.speechText, "Nein");
  assert.deepEqual(board?.tiles[0]?.position, { row: 0, column: 0 });
  assert.deepEqual(board?.tiles[0]?.artwork, {
    id: "art.phaircom.cross.nein.fill",
    version: "2.0.0",
  });
});

test("the imported board is the board the package was written from", () => {
  const result = planObzImport(fixture("pilot-board.obf"));
  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  const native = nativeFixture().payload;
  const board = result.boards[0];
  assert.ok(board !== undefined);

  // The fields the profile carries must be the same after the round trip.
  assert.equal(board.id, native.id);
  assert.equal(board.title, native.title);
  assert.equal(board.locale, native.locale);
  assert.equal(board.columns, native.columns);
  assert.equal(board.rows, native.rows);
  assert.equal(board.tiles.length, native.tiles.length);
  for (const tile of native.tiles) {
    const found: Tile | undefined = board.tiles.find((entry) => entry.id === tile.id);
    assert.ok(found !== undefined, "the tile " + tile.id + " is missing");
    assert.equal(found?.label, tile.label);
    assert.equal(found?.speechText ?? "", tile.speechText ?? "");
    assert.deepEqual(found?.position, tile.position);
    assert.deepEqual(found?.artwork ?? undefined, tile.artwork ?? undefined);
    assert.equal(found?.destinationBoardId ?? "", tile.destinationBoardId ?? "");
    assert.equal(found?.hidden ?? false, tile.hidden ?? false);
  }
});

test("a valid OBZ package is read into the boards it holds", () => {
  const result = planObzImport(fixture("pilot-boards.obz"));

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  assert.deepEqual(
    result.boards.map((board) => board.id),
    ["board.pilot.start", "board.pilot.auswahl"],
  );
});

test("a navigation target inside the package becomes the board it opens", () => {
  const result = planObzImport(fixture("pilot-boards.obz"));

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  const choice = result.boards[1];
  const home = choice?.tiles.find((tile) => tile.id === "K-09");
  assert.equal(home?.destinationBoardId, "board.pilot.start");
  const daily = choice?.tiles.find((tile) => tile.id === "K-08");
  assert.equal(daily?.destinationBoardId, "board.pilot.alltag");
});

test("the report names the fields that the profile cannot carry", () => {
  const result = planObzImport(fixture("pilot-board.obf"));

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  assert.equal(result.report.lossy, true);
  const codes = result.report.entries.map((entry) => entry.code);
  assert.ok(codes.includes("REVISION"));
  assert.ok(codes.includes("STATUS"));
  assert.ok(codes.includes("NAVIGATION_TARGET"));
  const navigation = result.report.entries.find((entry) => entry.code === "NAVIGATION_TARGET");
  assert.equal(navigation?.scope, "board.board.pilot.start");
  assert.ok((navigation?.message ?? "").includes("board.pilot.auswahl"));
});

test("a report entry names the field, the scope and both languages", () => {
  const result = planObzImport(fixture("pilot-board.obf"));

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  for (const entry of result.report.entries) {
    assert.ok(entry.code.length > 0);
    assert.ok(entry.scope.length > 0);
    assert.ok(entry.message.length > 0);
    assert.ok(entry.messageEn.length > 0);
  }
});

test("a container that is not a ZIP is refused with a named reason", () => {
  const result = planObzImport(new TextEncoder().encode("das ist kein ZIP"));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "NOT_A_ZIP");
    assert.ok(result.reason.length > 0);
  }
});

test("a container without a metadata document is refused", () => {
  const result = planObzImport(container({ "readme.txt": "kein Board" }));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "MISSING_METADATA");
  }
});

test("a metadata document that is no JSON is refused", () => {
  const result = planObzImport(container({ "metadata.json": "{kein JSON" }));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "MALFORMED_METADATA");
  }
});

test("a metadata document with an unsupported format version is refused", () => {
  const result = planObzImport(container({ "metadata.json": metadataOf({ format: 2 }) }));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "UNSUPPORTED_FORMAT_VERSION");
  }
});

test("a page that reaches out of the grid is refused", () => {
  const document = JSON.parse(metadataOf()) as {
    pages: { grid: { columns: number; rows: number }; buttons: { grid: { column: number; row: number } }[] }[];
  };
  document.pages[0]!.buttons[0]!.grid = { column: 5, row: 0 };
  const result = planObzImport(container({ "metadata.json": JSON.stringify(document) }));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "CELL_OUTSIDE_GRID");
  }
});

test("a picture with an unsupported content type is refused", () => {
  const document = JSON.parse(metadataOf()) as { symbols: unknown[] };
  document.symbols = [{ id: "symbol-1", version: "1", file: "symbols/symbol-1.svg", content_type: "image/tiff" }];
  const result = planObzImport(container({ "metadata.json": JSON.stringify(document) }));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "UNSUPPORTED_CONTENT_TYPE");
  }
});

test("a package that is too large is refused", () => {
  const oversized = new Uint8Array(8 * 1024 * 1024 + 1);
  const result = planObzImport(oversized);

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "PACKAGE_TOO_LARGE");
  }
});

test("a refused import changes nothing", () => {
  const before = JSON.stringify(emptyState);
  const result = planObzImport(new TextEncoder().encode("das ist kein ZIP"));

  assert.equal(result.ok, false);
  assert.equal(JSON.stringify(emptyState), before);
});

test("a plan is applied to the state only after it was read", () => {
  const result = planObzImport(fixture("pilot-boards.obz"));
  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }

  const state = applyObzPlan(emptyState, result.boards);

  assert.equal(state.boards.length, 2);
  assert.deepEqual(emptyState.boards, []);
});

test("a symbol that the installation cannot resolve is named", () => {
  const result = planObzImport(fixture("pilot-board.obf"), { resolver: () => false });

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  const missing = result.report.entries.find((entry) => entry.code === "ARTWORK_MISSING");
  assert.ok(missing !== undefined);
  assert.ok(missing.scope.startsWith("symbol."));
});

test("a symbol that the installation can resolve is not named", () => {
  const result = planObzImport(fixture("pilot-board.obf"), { resolver: () => true });

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  const codes = result.report.entries.map((entry) => entry.code);
  assert.ok(!codes.includes("ARTWORK_MISSING"));
});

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

test("a board with a known id replaces the board of the state", () => {
  const result = planObzImport(fixture("pilot-board.obf"));
  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  const state = applyObzPlan(emptyState, result.boards);
  const again = applyObzPlan(state, result.boards);

  assert.equal(again.boards.length, 1);
  assert.equal(again.boards[0]?.id, "board.pilot.start");
});
