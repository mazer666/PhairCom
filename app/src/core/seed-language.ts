/**
 * The language of the pilot content (COM-01, LAN-01, #29).
 *
 * The pilot content - the three boards and the starter routines - is seed
 * content and not personal content. It follows the content language of the
 * installation as long as the person has not changed it:
 *
 * - A board that still carries the seed of its language is replaced by the
 *   seed of the chosen language, so the pilot speaks the language of the
 *   person.
 * - A board that the person has changed keeps its words. The content of the
 *   person is never rewritten, and the print preview names the language the
 *   content really is in (LAN-01, F-03).
 *
 * The boards and the routines are looked at separately, so a change of one
 * of them never touches the other.
 *
 * Pure module: no DOM, no storage, no network.
 */

import { createPilotBoards, createStarterRoutines } from "./seed-build.js";
import type { AppState, Board, Locale, Routine } from "./types.js";

/** What a board carries, without the fields that the language does not touch. */
function boardFingerprint(board: Board): string {
  return JSON.stringify({
    id: board.id,
    title: board.title,
    tiles: board.tiles.map((tile) => ({
      label: tile.label,
      speech: tile.speechText ?? "",
      artwork: tile.artwork?.id ?? "",
      destination: tile.destinationBoardId ?? "",
      hidden: tile.hidden === true,
      position: tile.position,
    })),
  });
}

/** What a routine carries, without the fields that the language does not touch. */
function routineFingerprint(routine: Routine): string {
  return JSON.stringify({
    id: routine.id,
    title: routine.title,
    steps: routine.steps.map((step) => ({
      text: step.text,
      artwork: step.artwork?.id ?? "",
    })),
  });
}

/** True when the boards of the state still carry the untouched seed. */
export function boardsAreSeed(boards: readonly Board[]): boolean {
  const locale = boards[0]?.locale ?? "de-AT";
  const seed = createPilotBoards(locale);
  if (boards.length !== seed.length) {
    return false;
  }
  return seed.every((board) => {
    const found = boards.find((entry) => entry.id === board.id);
    return found !== undefined && boardFingerprint(found) === boardFingerprint(board);
  });
}

/** True when the routines of the state still carry the untouched seed. */
export function routinesAreSeed(routines: readonly Routine[]): boolean {
  const locale = routines[0]?.locale ?? "de-AT";
  const seed = createStarterRoutines(locale);
  if (routines.length !== seed.length) {
    return false;
  }
  return seed.every((routine) => {
    const found = routines.find((entry) => entry.id === routine.id);
    return found !== undefined && routineFingerprint(found) === routineFingerprint(routine);
  });
}

/** What a request for the pilot content in the content language brings. */
export interface PilotContentResult {
  /** The state to take over; the state itself when nothing changes. */
  state: AppState;
  /** True when the seed was replaced by the seed of the chosen language. */
  changed: boolean;
  /** True when the person has content of their own and it stays. */
  refused: boolean;
}

/**
 * The pilot content in the chosen content language.
 *
 * The request is a deliberate command of the person and not a side effect
 * of a setting: a change of the content language never rewrites the content
 * of the installation (LAN-01).
 *
 * - The seed of the untouched pilot is replaced by the seed of the chosen
 *   language, so the pilot speaks the language of the person.
 * - The seed of the untouched pilot in the chosen language changes nothing.
 * - A board or a routine that the person has changed stays as it is; the
 *   content of the person is never rewritten.
 */
export function pilotContentInContentLanguage(
  state: AppState,
  contentLocale: Locale,
): PilotContentResult {
  const boards = state.boards;
  const routines = state.routines;
  const boardsUntouched = boardsAreSeed(boards);
  const routinesUntouched = routinesAreSeed(routines);
  if (!boardsUntouched && !routinesUntouched) {
    return { state, changed: false, refused: true };
  }
  const boardsFollow = boardsUntouched && (boards[0]?.locale ?? "de-AT") !== contentLocale;
  const routinesFollow = routinesUntouched && (routines[0]?.locale ?? "de-AT") !== contentLocale;
  if (!boardsFollow && !routinesFollow) {
    return { state, changed: false, refused: false };
  }
  return {
    state: {
      ...state,
      boards: boardsFollow ? createPilotBoards(contentLocale) : boards,
      routines: routinesFollow ? createStarterRoutines(contentLocale) : routines,
    },
    changed: true,
    refused: false,
  };
}
