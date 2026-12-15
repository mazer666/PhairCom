/**
 * The builder of the pilot content (COM-01, EDU-02, LAN-01).
 *
 * The module builds the three boards and the starter routines of the pilot
 * in the language of the content. The German seed is the base: its ids, its
 * cells and the order of its steps are the structure of every language, and
 * only the words change.
 *
 * The four core utterances of a board carry the word of the core intents in
 * that language, so the meaning and the word stay together (D-047). A cell
 * without a text in the chosen language falls back to the German base, and
 * the board then carries the locale of the base, so the print preview names
 * the language the content really is in (F-03).
 *
 * Pure module: no DOM, no storage, no network.
 */

import { ARTWORK_VERSION, variantId } from "../symbols/artwork.js";
import { createBoard, slotPosition } from "./board.js";
import { coreIntentLabel } from "./core-intent-labels.js";
import { coreIntentOfConcept } from "./core-intents.js";
import { createRoutine } from "./routine.js";
import { seedTextsOf } from "./seed-texts/index.js";
import { BASE_CONTENT_LOCALE } from "./seed-texts/types.js";
import {
  PILOT_CHOICE_TILE_SEED,
  PILOT_DAILY_TILE_SEED,
  PILOT_LOCALE,
  PILOT_TILE_SEED,
  STARTER_ROUTINE_SEED,
} from "./seed.js";
import type { SeedTile } from "./seed.js";
import { PILOT_GRID } from "./types.js";
import type { ArtworkRef, Board, Locale, Routine } from "./types.js";

/** The artwork reference of a cell, or nothing when the cell has no symbol. */
function artworkOf(seed: SeedTile): { id: string; version: string } | undefined {
  if (seed.conceptId === undefined) {
    return undefined;
  }
  return { id: variantId(seed.conceptId, "fill"), version: ARTWORK_VERSION };
}

/** The label of a cell in the chosen language. */
function labelOf(seed: SeedTile, locale: Locale, tiles: Readonly<Record<string, string>>): string {
  const intent = seed.conceptId === undefined ? undefined : coreIntentOfConcept(seed.conceptId);
  if (intent !== undefined) {
    return coreIntentLabel(intent, locale);
  }
  return tiles[seed.slot] ?? seed.label;
}

/** True when a cell had to take its word from the German base. */
function isFallback(seed: SeedTile, locale: Locale, tiles: Readonly<Record<string, string>>): boolean {
  if (locale === BASE_CONTENT_LOCALE) {
    return false;
  }
  const intent = seed.conceptId === undefined ? undefined : coreIntentOfConcept(seed.conceptId);
  if (intent !== undefined) {
    return false;
  }
  return tiles[seed.slot] === undefined;
}

/** The label of a step of a routine in the chosen language. */
function stepText(seed: { text: string }, index: number, steps: readonly string[]): string {
  return steps[index] ?? seed.text;
}

/**
 * One board of the pilot, in the chosen language.
 *
 * The board carries the locale of its words. A cell that had to take its word
 * from the German base makes the whole board carry the base locale, so the
 * preview names the language the content really is in (F-03).
 */
function buildBoard(
  id: string,
  title: string,
  seeds: readonly SeedTile[],
  locale: Locale,
): Board {
  const boardTexts = seedTextsOf(locale)?.boards[id];
  const tiles = boardTexts?.tiles ?? {};
  const fallback = seeds.some((seed) => isFallback(seed, locale, tiles));
  const boardTitle = boardTexts?.title ?? title;
  return createBoard({
    id,
    title: boardTitle,
    locale: fallback ? BASE_CONTENT_LOCALE : locale,
    columns: PILOT_GRID.columns,
    rows: PILOT_GRID.rows,
    tiles: seeds.map((seed) => ({
      label: labelOf(seed, locale, tiles),
      ...(seed.destinationBoardId === undefined ? {} : { destinationBoardId: seed.destinationBoardId }),
      ...(artworkOf(seed) === undefined ? {} : { artwork: artworkOf(seed) as ArtworkRef }),
      position: slotPosition(seed.slot, PILOT_GRID.columns, PILOT_GRID.rows),
    })),
  });
}

/** The home board of the pilot (COM-01, COM-02). */
export function createPilotBoard(locale: Locale = PILOT_LOCALE): Board {
  return buildBoard("board.pilot.start", "Start", PILOT_TILE_SEED, locale);
}

/** The choice board that the home board opens (COM-01, COM-05). */
export function createPilotChoiceBoard(locale: Locale = PILOT_LOCALE): Board {
  return buildBoard("board.pilot.auswahl", "Auswahl", PILOT_CHOICE_TILE_SEED, locale);
}

/** The board with the everyday situations (COM-01). */
export function createPilotDailyBoard(locale: Locale = PILOT_LOCALE): Board {
  return buildBoard("board.pilot.alltag", "Alltag", PILOT_DAILY_TILE_SEED, locale);
}

/** The boards of the pilot, in the order the state holds them. */
export function createPilotBoards(locale: Locale = PILOT_LOCALE): Board[] {
  return [createPilotBoard(locale), createPilotChoiceBoard(locale), createPilotDailyBoard(locale)];
}

/** The starter routines of the pilot, in the chosen language (EDU-04). */
export function createStarterRoutines(locale: Locale = PILOT_LOCALE): Routine[] {
  return STARTER_ROUTINE_SEED.map((seed) => {
    const routineTexts = seedTextsOf(locale)?.routines[seed.id];
    const steps = routineTexts?.steps ?? [];
    const fallback = seed.steps.some((_, index) => steps[index] === undefined);
    return createRoutine({
      id: seed.id,
      title: routineTexts?.title ?? seed.title,
      locale: fallback ? BASE_CONTENT_LOCALE : locale,
      steps: seed.steps.map((step, index) => ({
        text: stepText(step, index, steps),
        ...(step.conceptId === undefined
          ? {}
          : { artwork: { id: variantId(step.conceptId, "fill"), version: ARTWORK_VERSION } }),
      })),
      ...(seed.status === undefined ? {} : { status: seed.status }),
    });
  });
}
