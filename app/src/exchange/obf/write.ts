/**
 * The writer of the profile of this project (INT-02).
 *
 * The writer takes the state of the application and gives back the document
 * model of the profile: the board with its grid, its cells with their label,
 * their spoken text, their position, their symbol reference and their
 * navigation target. It uses the same profile and the same field names as
 * the reader, so that a round trip compares field by field.
 *
 * The module is pure: no DOM, no storage, no network, no telemetry
 * (SEC-01). The bytes of the container are built in "container.ts".
 */

import type { ArtworkRef, Board, Tile } from "../../core/types.js";
import type { ObfButton, ObfDocument, ObfNavigation, ObfPage, ObfSymbol } from "./document.js";
import { DOCUMENTS_DIR, METADATA_NAME, SYMBOLS_DIR } from "./profile.js";

/** The name of the program that writes a container. */
export const OBF_GENERATOR = "phaircom-app";

/** The content type of every picture the writer produces. */
export const OBF_PICTURE_TYPE = "image/svg+xml";

/** The options of the writer. */
export interface ObfWriteOptions {
  /** The creation time of the document (ISO 8601). */
  created?: string;
  /** The name of the program that wrote the document. */
  generator?: string;
}

/**
 * The name of the picture file of a symbol inside the container.
 *
 * The name carries the id of the symbol, so two symbols never share a file
 * and the reader can find the picture of a reference again.
 */
export function symbolFileName(artworkId: string): string {
  const safe = artworkId.replace(/[/\\]/g, "-");
  return SYMBOLS_DIR + "/" + safe + ".svg";
}

/**
 * The symbol references of the cells of a board, in the order of the cells.
 *
 * A reference that appears twice is written once, because the symbols of a
 * document are a list of its own.
 */
export function artworkRefs(board: Board): ArtworkRef[] {
  const seen = new Map<string, ArtworkRef>();
  for (const tile of board.tiles) {
    const artwork = tile.artwork;
    if (artwork === undefined || seen.has(artwork.id)) {
      continue;
    }
    seen.set(artwork.id, artwork);
  }
  return [...seen.values()];
}

/** The symbols of the document of a board. */
export function symbolsOf(board: Board): ObfSymbol[] {
  return artworkRefs(board).map((artwork) => ({
    id: artwork.id,
    version: artwork.version,
    file: symbolFileName(artwork.id),
    contentType: OBF_PICTURE_TYPE,
  }));
}

/** The navigation target of a cell, or nothing when the cell only speaks. */
function navigationOf(tile: Tile): ObfNavigation | null {
  const target = tile.destinationBoardId;
  if (target === undefined || target === "") {
    return null;
  }
  return { id: target, path: "" };
}

/** The symbol file a cell shows, or an empty name when it shows no symbol. */
function symbolOf(tile: Tile, symbols: ObfSymbol[]): string {
  const artwork = tile.artwork;
  if (artwork === undefined) {
    return "";
  }
  return symbols.find((symbol) => symbol.id === artwork.id)?.file ?? "";
}

/** The button of one cell of the board. */
export function buttonOf(tile: Tile, symbols: ObfSymbol[]): ObfButton {
  const artwork = tile.artwork;
  return {
    id: tile.id,
    label: tile.label,
    vocalization: tile.speechText ?? tile.label,
    column: tile.position.column,
    row: tile.position.row,
    visible: tile.hidden !== true,
    symbol: symbolOf(tile, symbols),
    loadBoard: navigationOf(tile),
    artwork: artwork === undefined ? null : { id: artwork.id, version: artwork.version },
  };
}

/** The page of the document of a board. */
export function pageOf(board: Board): ObfPage {
  const symbols = symbolsOf(board);
  return {
    id: board.id,
    name: board.title,
    columns: board.columns,
    rows: board.rows,
    buttons: board.tiles.map((tile) => buttonOf(tile, symbols)),
  };
}

/**
 * The board of the application as the document of the profile.
 *
 * A board of the application has one grid, so the document has one page.
 */
export function boardToDocument(board: Board, options: ObfWriteOptions = {}): ObfDocument {
  return {
    name: board.title,
    locale: board.locale,
    created: options.created ?? "",
    generator: options.generator ?? OBF_GENERATOR,
    pages: [pageOf(board)],
    symbols: symbolsOf(board),
  };
}

/**
 * The name of the document of a board inside a package.
 *
 * The first board of a package is the document in the root of the container;
 * every other board keeps its own document in the folder of its id.
 */
export function documentNameOf(boardId: string, root: boolean): string {
  if (root) {
    return METADATA_NAME;
  }
  const safe = boardId.replace(/[/\\]/g, "-");
  return DOCUMENTS_DIR + "/" + safe + "/" + METADATA_NAME;
}

/**
 * The boards that belong to a package: the board itself and the boards it
 * opens, directly or through another board.
 *
 * A target that the installation does not hold is left out, so a package
 * never names a document that is not in it.
 */
export function packageBoards(current: Board, all: readonly Board[]): Board[] {
  const byId = new Map(all.map((board) => [board.id, board]));
  const boards: Board[] = [current];
  const seen = new Set<string>([current.id]);
  const queue: Board[] = [current];
  while (queue.length > 0) {
    const board = queue.shift();
    if (board === undefined) {
      break;
    }
    for (const tile of board.tiles) {
      const target = tile.destinationBoardId;
      if (target === undefined || target === "" || seen.has(target)) {
        continue;
      }
      const next = byId.get(target);
      if (next === undefined) {
        continue;
      }
      seen.add(target);
      boards.push(next);
      queue.push(next);
    }
  }
  return boards;
}
