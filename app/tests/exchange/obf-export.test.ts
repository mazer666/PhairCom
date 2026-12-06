import assert from "node:assert/strict";
import { test } from "node:test";
import type { Board, Tile } from "../../src/core/types.js";
import { variantId } from "../../src/symbols/artwork.js";
import {
  buildExportReport,
  planObzImport,
  readZip,
  writeObzFile,
  writeObfFile,
} from "../../src/exchange/obf/index.js";
import type { ObfDocument, ObfExportFile } from "../../src/exchange/obf/index.js";

/**
 * The round trip of the export of a board (INT-02).
 *
 * The tests write the board of the application as an OBF file and as an OBZ
 * package and read both back with the reader of the application. The reader
 * uses the same profile and the same field names, so the comparison is
 * field by field: board, grid, cells, labels, spoken texts, symbol ids and
 * positions.
 */

/** A fixed day, so that the file name of the test does not change. */
const DAY = new Date("2024-05-04T10:00:00.000Z");

/** The artwork reference of a concept of the pilot. */
function artwork(concept: string): { id: string; version: string } {
  return { id: variantId(concept, "fill"), version: "2.0.0" };
}

/** The board of the test: four cells, one symbol, one target, one hidden cell. */
function testBoard(): Board {
  const tiles: Tile[] = [
    {
      id: "K-01",
      label: "Ja",
      speechText: "Ja, bitte",
      artwork: artwork("cross.ja"),
      position: { row: 0, column: 0 },
    },
    { id: "K-02", label: "Nein", position: { row: 0, column: 1 }, hidden: true },
    {
      id: "K-03",
      label: "Auswahl",
      destinationBoardId: "board.ziel",
      position: { row: 1, column: 0 },
    },
    { id: "K-04", label: "Ende", position: { row: 1, column: 1 } },
  ];
  return {
    id: "board.test",
    title: "Testtafel",
    locale: "de-AT",
    columns: 2,
    rows: 2,
    tiles,
    revision: 7,
    status: "active",
  };
}

/** The board that the cell "Auswahl" opens. */
function targetBoard(): Board {
  return {
    id: "board.ziel",
    title: "Zieltafel",
    locale: "de-AT",
    columns: 1,
    rows: 1,
    tiles: [{ id: "K-01", label: "Zurück", position: { row: 0, column: 0 } }],
    revision: 1,
    status: "draft",
  };
}

/** The entries of the container of a written file. */
function entriesOf(file: ObfExportFile): Map<string, Uint8Array> {
  const archive = readZip(file.bytes);
  assert.ok(archive.ok, "the written file is a container the reader understands");
  return archive.entries;
}

/** The metadata document of a written file. */
function metadataOf(file: ObfExportFile): Record<string, unknown> {
  const data = entriesOf(file).get("metadata.json");
  assert.ok(data !== undefined, "the container holds the metadata document");
  const text = new TextDecoder("utf-8", { fatal: false }).decode(data);
  return JSON.parse(text) as Record<string, unknown>;
}

test("the written file is a ZIP container with a metadata document", () => {
  const file = writeObfFile(testBoard(), { now: DAY });
  assert.equal(file.fileName, "phaircom-tafel-board.test-2024-05-04.obf");
  assert.equal(file.bytes[0], 0x50, "the file starts with the signature of a ZIP file");
  assert.equal(file.bytes[1], 0x4b, "the file starts with the signature of a ZIP file");
  assert.ok(entriesOf(file).has("metadata.json"), "the container holds the metadata document");
});

test("the metadata document uses the field names of the profile", () => {
  const file = writeObfFile(testBoard(), { now: DAY, created: "2024-05-04T10:00:00Z" });
  const metadata = metadataOf(file);
  assert.equal(metadata.format, 1, "the document names the version of the format");
  assert.equal(metadata.locale, "de-AT", "the document names the language of the board");
  const pages = metadata.pages as Record<string, unknown>[];
  assert.equal(pages.length, 1, "the document holds one page");
  const grid = pages[0]?.grid as Record<string, unknown>;
  assert.equal(grid.columns, 2, "the page names the columns of the grid");
  assert.equal(grid.rows, 2, "the page names the rows of the grid");
  const buttons = pages[0]?.buttons as Record<string, unknown>[];
  assert.equal(buttons.length, 4, "the page holds the cells of the board");
  const first = buttons[0] as Record<string, unknown>;
  assert.equal(first.label, "Ja", "the button names the caption of the cell");
  assert.equal(first.vocalization, "Ja, bitte", "the button names the spoken text");
  const position = first.grid as Record<string, unknown>;
  assert.equal(position.column, 0, "the button names the column of the cell");
  assert.equal(position.row, 0, "the button names the row of the cell");
  const extension = first.ext_phaircom as Record<string, unknown>;
  const symbol = extension.artwork as Record<string, unknown>;
  assert.equal(symbol.id, variantId("cross.ja", "fill"), "the button names the symbol");
  assert.equal(symbol.version, "2.0.0", "the button names the version of the symbol");
});

test("the round trip through an OBF file keeps the board", () => {
  const board = testBoard();
  const file = writeObfFile(board, { now: DAY });
  const plan = planObzImport(file.bytes);
  assert.ok(plan.ok, "the written file is read back");
  const read = plan.boards[0];
  assert.ok(read !== undefined, "the file holds a board");
  assert.equal(read.id, board.id, "the board keeps its id");
  assert.equal(read.title, board.title, "the board keeps its title");
  assert.equal(read.locale, board.locale, "the board keeps its language");
  assert.equal(read.columns, board.columns, "the board keeps its columns");
  assert.equal(read.rows, board.rows, "the board keeps its rows");
  assert.equal(read.tiles.length, board.tiles.length, "the board keeps its cells");
  const first = read.tiles[0];
  assert.equal(first?.label, "Ja", "the cell keeps its caption");
  assert.equal(first?.speechText, "Ja, bitte", "the cell keeps its spoken text");
  assert.deepEqual(first?.position, { row: 0, column: 0 }, "the cell keeps its position");
  assert.equal(first?.artwork?.id, variantId("cross.ja", "fill"), "the cell keeps its symbol");
  assert.equal(first?.artwork?.version, "2.0.0", "the cell keeps the version of its symbol");
  const hidden = read.tiles[1];
  assert.equal(hidden?.hidden, true, "the hidden cell stays hidden");
  assert.equal(hidden?.label, "Nein", "the hidden cell keeps its caption");
});

test("the round trip through an OBF file keeps the positions of every cell", () => {
  const board = testBoard();
  const plan = planObzImport(writeObfFile(board, { now: DAY }).bytes);
  assert.ok(plan.ok, "the written file is read back");
  const read = plan.boards[0];
  const positions = (read?.tiles ?? []).map((tile) => `${tile.position.row}:${tile.position.column}`);
  assert.deepEqual(positions, ["0:0", "0:1", "1:0", "1:1"], "every cell keeps its place");
});

test("the round trip through an OBZ package keeps the boards and their navigation", () => {
  const board = testBoard();
  const file = writeObzFile(board, [board, targetBoard()], { now: DAY });
  assert.equal(file.fileName, "phaircom-tafel-board.test-2024-05-04.obz");
  assert.deepEqual(file.boardIds, ["board.test", "board.ziel"], "the package holds both boards");
  const plan = planObzImport(file.bytes);
  assert.ok(plan.ok, "the written package is read back");
  assert.equal(plan.boards.length, 2, "the package gives back both boards");
  const target = plan.boards[1];
  assert.equal(target?.id, "board.ziel", "the second board keeps its id");
  assert.equal(target?.title, "Zieltafel", "the second board keeps its title");
  const cell = plan.boards[0]?.tiles[2];
  assert.equal(cell?.destinationBoardId, "board.ziel", "the cell keeps its target");
});

test("the package holds the document of the further board", () => {
  const board = testBoard();
  const file = writeObzFile(board, [board, targetBoard()], { now: DAY });
  const names = [...entriesOf(file).keys()];
  assert.ok(names.includes("metadata.json"), "the package holds the document of the first board");
  assert.ok(
    names.includes("documents/board.ziel/metadata.json"),
    "the package holds the document of the further board",
  );
});

test("a target outside the package keeps its name and is named in the report", () => {
  const board = testBoard();
  const file = writeObfFile(board, { now: DAY });
  const plan = planObzImport(file.bytes);
  assert.ok(plan.ok, "the written file is read back");
  const cell = plan.boards[0]?.tiles[2];
  assert.equal(cell?.destinationBoardId, "board.ziel", "the cell keeps its target");
  const codes = file.report.entries.map((entry) => entry.code);
  assert.ok(codes.includes("NAVIGATION_TARGET"), "the report names the target that leaves the file");
});

test("the report names the fields that the format cannot carry", () => {
  const file = writeObfFile(testBoard(), { now: DAY });
  const codes = file.report.entries.map((entry) => entry.code);
  assert.ok(codes.includes("REVISION"), "the report names the revision");
  assert.ok(codes.includes("STATUS"), "the report names the lifecycle");
  assert.ok(codes.includes("SYMBOL_PICTURE"), "the report names the pictures of the symbols");
  assert.ok(codes.includes("SYMBOL_METADATA"), "the report names the metadata of the symbols");
  assert.ok(file.report.lossy, "the report says that the file loses something");
  const entry = file.report.entries.find((item) => item.code === "REVISION");
  assert.ok(entry !== undefined, "the report holds the entry of the revision");
  assert.ok(entry.message.length > 0, "the entry has a German text");
  assert.ok(entry.messageEn.length > 0, "the entry has an English text");
});

test("a cell id that does not follow the scheme is named in the report", () => {
  const board = testBoard();
  const first = board.tiles[0] as Tile;
  board.tiles[0] = { ...first, id: "Feld-1" };
  const file = writeObfFile(board, { now: DAY });
  const codes = file.report.entries.map((entry) => entry.code);
  assert.ok(codes.includes("TILE_ID"), "the report names the id of the cell");
});

test("a symbol that the installation does not hold is named in the report", () => {
  const board = testBoard();
  const first = board.tiles[0] as Tile;
  board.tiles[0] = {
    ...first,
    artwork: { id: "art.fremd.unbekannt.fill", version: "1.0.0" },
  };
  const file = writeObfFile(board, { now: DAY });
  const codes = file.report.entries.map((entry) => entry.code);
  assert.ok(codes.includes("ARTWORK_MISSING"), "the report names the missing symbol");
});

test("a language that the app does not know is named in the report", () => {
  const board = testBoard();
  const file = writeObfFile({ ...board, locale: "de-CH" as never }, { now: DAY });
  const codes = file.report.entries.map((entry) => entry.code);
  assert.ok(codes.includes("LOCALE"), "the report names the language");
});

test("a document with more than one page is named in the report", () => {
  const page = { id: "board.test", name: "Testtafel", columns: 1, rows: 1, buttons: [] };
  const document: ObfDocument = {
    name: "Testtafel",
    locale: "de-AT",
    created: "",
    generator: "phaircom-app",
    pages: [page, page],
    symbols: [],
  };
  const report = buildExportReport({
    boards: [],
    documents: [document],
    packageIds: new Set<string>(),
    missingPictures: [],
  });
  const codes = report.entries.map((entry) => entry.code);
  assert.ok(codes.includes("FURTHER_PAGES"), "the report names the further pages");
});

test("the container of the file holds the picture of the symbol", () => {
  const file = writeObfFile(testBoard(), { now: DAY });
  const names = [...entriesOf(file).keys()];
  assert.ok(
    names.includes(`symbols/${variantId("cross.ja", "fill")}.svg`),
    "the container holds the picture of the symbol",
  );
});

test("the file name of the package carries the day and the extension", () => {
  const board = testBoard();
  assert.equal(writeObfFile(board, { now: DAY }).fileName.endsWith(".obf"), true);
  assert.equal(writeObzFile(board, [board], { now: DAY }).fileName.endsWith(".obz"), true);
});
