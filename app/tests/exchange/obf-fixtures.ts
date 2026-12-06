/**
 * The fixtures and the helpers of the tests of the OBF reader.
 *
 * The two binary files in "app/tests/fixtures" were written by the
 * independent program of the repository ("scripts/independent"), not by
 * these tests and not by hand: "pilot-board.obf" is one board,
 * "pilot-boards.obz" is a package with two boards and a navigation between
 * them. They hold compressed entries, so the reader is tested against real
 * deflate data.
 *
 * Every other container of the tests is built here from plain bytes with
 * the ZIP writer of the application ("zipStore"), so that the refusal cases
 * are readable in the test files themselves.
 */

import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { AppState, Board } from "../../src/core/types.js";
import { zipStore } from "../../src/export/zip.js";

/** The folder with the binary fixtures of the application. */
export function fixtureFolder(): string {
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
export function repositoryFixtureFolder(): string {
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
export function nativeFixture(): { payload: Board } {
  const text = readFileSync(resolve(repositoryFixtureFolder(), "board-native.json"), "utf8");
  return JSON.parse(text) as { payload: Board };
}

/** The bytes of a binary fixture. */
export function fixture(name: string): Uint8Array {
  return new Uint8Array(readFileSync(resolve(fixtureFolder(), name)));
}

/** The metadata document of a board with the given fields. */
export function metadataOf(overrides: Record<string, unknown> = {}): string {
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
export function container(entries: Record<string, string>): Uint8Array {
  const parts = Object.entries(entries).map(([name, text]) => ({
    name,
    data: new TextEncoder().encode(text),
  }));
  return zipStore(parts);
}

/** A state without boards. */
export const emptyState: AppState = {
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
