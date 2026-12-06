import assert from "node:assert/strict";
import { startNavigation } from "../../src/ui/board-navigation.js";
import type { NavigationResult, NavigationState } from "../../src/ui/board-navigation.js";
import type { AppState, Board, Tile } from "../../src/core/types.js";

export const HOME_ID = "board.start";
export const SUB_ID = "board.sub";

export function tile(id: string, label: string, row: number, column: number, extra: Partial<Tile> = {}): Tile {
  return { id, label, position: { row, column }, ...extra };
}

export function board(id: string, title: string, tiles: Tile[]): Board {
  return { id, title, locale: "de-AT", columns: 4, rows: 4, tiles, revision: 0 };
}

/** The four core words plus a cell that opens the sub-board. */
export function homeBoard(): Board {
  return board(HOME_ID, "Start", [
    tile("K-01", "Nein", 0, 0),
    tile("K-02", "Stopp", 0, 1),
    tile("K-03", "Hilfe", 0, 2),
    tile("K-04", "Pause", 0, 3),
    tile("K-05", "Mehr", 1, 0, { destinationBoardId: SUB_ID }),
  ]);
}

/** New words plus a cell that leads back to the home board. */
export function subBoard(): Board {
  return board(SUB_ID, "Mehr Wörter", [
    tile("K-01", "Nein", 0, 0),
    tile("K-02", "Stopp", 0, 1),
    tile("K-03", "Hilfe", 0, 2),
    tile("K-04", "Pause", 0, 3),
    tile("K-05", "Zurück", 1, 0, { destinationBoardId: HOME_ID }),
  ]);
}

export function state(...boards: Board[]): AppState {
  return {
    boards,
    routines: [],
    packs: [],
    preferences: {
      locale: "de-AT",
      contentLocale: "de-AT",
      theme: "hell",
      protectedEditor: false,
    },
  };
}

export function defaultState(): AppState {
  return state(homeBoard(), subBoard());
}

/** The navigation of a successful action. */
export function allowed(result: NavigationResult): NavigationState {
  if (!result.ok) {
    assert.fail(result.reason);
  }
  return result.navigation;
}

/** The German reason of a refused action. */
export function refused(result: NavigationResult): string {
  if (result.ok) {
    assert.fail("the action must be refused");
  }
  return result.reason;
}

/** The navigation that shows the home board. */
export function homeNavigation(): NavigationState {
  return allowed(startNavigation(defaultState()));
}

/** A chain of boards, every one with a way home and a way deeper. */
export function chainState(depth: number): AppState {
  const boards: Board[] = [];
  for (let index = 0; index < depth; index += 1) {
    const next = index + 1 < depth ? `board.level-${index + 1}` : undefined;
    const tiles: Tile[] = [
      tile("K-01", "Nein", 0, 0),
      tile("K-02", "Stopp", 0, 1),
      tile("K-03", "Hilfe", 0, 2),
      tile("K-04", "Pause", 0, 3),
      tile("K-05", "Zurück", 1, 0, { destinationBoardId: "board.level-0" }),
    ];
    if (next !== undefined) {
      tiles.push(tile("K-06", "Tiefer", 1, 1, { destinationBoardId: next }));
    }
    boards.push(board(`board.level-${index}`, `Ebene ${index}`, tiles));
  }
  return state(...boards);
}
