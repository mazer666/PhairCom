/**
 * Synthetic seed content for the pilot (COM-01, COM-05, EDU-04).
 *
 * The content is synthetic on purpose: no names, no school terms, no
 * personal data. The pilot content language is German with the de-AT locale.
 */

import { createBoard, slotPosition } from "./board.js";
import { createRoutine } from "./routine.js";
import { PILOT_GRID } from "./types.js";
import { ARTWORK_VERSION, variantId } from "../symbols/artwork.js";
import type { ArtworkRef, Board, Lifecycle, Locale, Routine } from "./types.js";

/** Id of the pilot home board. It is the first board of the seeded state. */
export const PILOT_BOARD_ID = "board.pilot.start";

/** Id of the choice board that the home board opens (COM-05). */
export const PILOT_CHOICE_BOARD_ID = "board.pilot.auswahl";

/** Id of the third prepared board with the everyday situations (COM-01). */
export const PILOT_DAILY_BOARD_ID = "board.pilot.alltag";

/** Locale of the pilot content. */
export const PILOT_LOCALE: Locale = "de-AT";

/** Communication intents the pilot board has to cover (COM-05). */
export type CommunicationIntent =
  | "rejecting"
  | "asking"
  | "commenting"
  | "wishing"
  | "correcting";

export interface SeedTile {
  /** Stable cell on the pilot board (COM-02). */
  slot: string;
  label: string;
  /** Set for the utterances that carry one of the five intents (COM-05). */
  intent?: CommunicationIntent;
  /** Set for a cell that opens another board instead of speaking (COM-05). */
  destinationBoardId?: string;
  /**
   * The concept of the symbol catalogue that the cell shows (SYM-01).
   *
   * A cell without a concept stays a text cell, because not every
   * utterance of the pilot has a picture that carries the same meaning.
   */
  conceptId?: string;
}

/**
 * Pilot board content. The four core utterances sit on the first four cells
 * so that they stay reachable and easy to point at (COM-01, COM-02).
 */
export const PILOT_TILE_SEED: readonly SeedTile[] = [
  { slot: "K-01", label: "Nein", intent: "rejecting", conceptId: "cross.nein" },
  { slot: "K-02", label: "Stopp", intent: "rejecting", conceptId: "cross.stopp" },
  { slot: "K-03", label: "Hilfe", conceptId: "cross.hilfe" },
  { slot: "K-04", label: "Pause", conceptId: "cross.pause" },
  { slot: "K-05", label: "Ja", conceptId: "cross.ja" },
  { slot: "K-06", label: "Danke", conceptId: "cross.danke" },
  { slot: "K-07", label: "Bitte", intent: "asking", conceptId: "cross.bitte" },
  { slot: "K-08", label: "Ich will", intent: "wishing", conceptId: "cross.ich-will" },
  { slot: "K-09", label: "Ich möchte", intent: "wishing", conceptId: "cross.ich-moechte" },
  { slot: "K-10", label: "Kann ich?", intent: "asking", conceptId: "cross.kann-ich" },
  { slot: "K-11", label: "Ich finde das gut", intent: "commenting", conceptId: "cross.gut" },
  { slot: "K-12", label: "Das gefällt mir nicht", intent: "rejecting", conceptId: "cross.nicht-gut" },
  { slot: "K-13", label: "Ich meine das anders", intent: "correcting" },
  { slot: "K-14", label: "Auswahl", destinationBoardId: PILOT_CHOICE_BOARD_ID },
  { slot: "K-15", label: "Noch einmal", conceptId: "cross.noch-einmal" },
  { slot: "K-16", label: "Fertig", conceptId: "cross.fertig" },
];

/**
 * The choice board of the pilot (COM-05).
 *
 * The home board opens it with the cell "Auswahl"; the cell "Zurück" leads
 * back to the home board, so the way back always exists (GEN-04).
 */
export const PILOT_CHOICE_TILE_SEED: readonly SeedTile[] = [
  { slot: "K-01", label: "Nein", conceptId: "cross.nein" },
  { slot: "K-02", label: "Stopp", conceptId: "cross.stopp" },
  { slot: "K-03", label: "Hilfe", conceptId: "cross.hilfe" },
  { slot: "K-04", label: "Pause", conceptId: "cross.pause" },
  { slot: "K-05", label: "Ja", conceptId: "cross.ja" },
  { slot: "K-06", label: "Bitte", conceptId: "cross.bitte" },
  { slot: "K-07", label: "Danke", conceptId: "cross.danke" },
  { slot: "K-08", label: "Alltag", destinationBoardId: PILOT_DAILY_BOARD_ID },
  { slot: "K-09", label: "Zurück", destinationBoardId: PILOT_BOARD_ID },
];

/**
 * The board with the everyday situations (COM-01).
 *
 * It is the third prepared board of the pilot. It carries the four core
 * utterances on the first four cells and four situations behind them.
 */
export const PILOT_DAILY_TILE_SEED: readonly SeedTile[] = [
  { slot: "K-01", label: "Nein", conceptId: "cross.nein" },
  { slot: "K-02", label: "Stopp", conceptId: "cross.stopp" },
  { slot: "K-03", label: "Hilfe", conceptId: "cross.hilfe" },
  { slot: "K-04", label: "Pause", conceptId: "cross.pause" },
  { slot: "K-05", label: "Essen", conceptId: "situation.essen" },
  { slot: "K-06", label: "Trinken", conceptId: "situation.trinken" },
  { slot: "K-07", label: "Toilette", conceptId: "situation.toilette" },
  { slot: "K-08", label: "Jause", conceptId: "situation.jause" },
  { slot: "K-09", label: "Zurück", destinationBoardId: PILOT_BOARD_ID },
];

/** One step of a starter routine, with the concept of its symbol. */
export interface StarterRoutineStepSeed {
  text: string;
  /**
   * The concept of the symbol catalogue that the step shows (SYM-01).
   *
   * A step without a concept stays a text step, because not every step of
   * a routine has a picture that carries the same meaning.
   */
  conceptId?: string;
}

export interface StarterRoutineSeed {
  id: string;
  title: string;
  steps: readonly StarterRoutineStepSeed[];
  /** The state of the routine; the first starter routine is in use (EDU-04). */
  status?: Lifecycle;
}

/**
 * Starter routines. Short, age neutral steps without school terms and
 * without names, so they work for children and adults alike (EDU-04).
 */
export const STARTER_ROUTINE_SEED: readonly StarterRoutineSeed[] = [
  {
    id: "routine.morgen",
    title: "Morgen",
    status: "active",
    steps: [
      { text: "Aufstehen", conceptId: "situation.aufstehen" },
      { text: "Zähne putzen", conceptId: "situation.zaehne-putzen" },
      { text: "Anziehen", conceptId: "situation.kleidung" },
      { text: "Frühstück essen", conceptId: "situation.essen" },
    ],
  },
  {
    id: "routine.haende-waschen",
    title: "Hände waschen",
    steps: [
      { text: "Hände nass machen", conceptId: "situation.haende-waschen" },
      { text: "Seife" },
      { text: "Reiben" },
      { text: "Abspülen" },
      { text: "Abtrocknen" },
    ],
  },
  {
    id: "routine.zahne-putzen",
    title: "Zähneputzen",
    steps: [
      { text: "Zahnpasta", conceptId: "situation.zaehne-putzen" },
      { text: "Bürste nass machen" },
      { text: "Putzen" },
      { text: "Ausspucken" },
      { text: "Spülen" },
    ],
  },
  {
    id: "routine.fertig",
    title: "Fertig",
    steps: [
      { text: "Ich bin fertig", conceptId: "cross.fertig" },
      { text: "Aufräumen" },
      { text: "Weiter", conceptId: "cross.weiter" },
    ],
  },
];

/**
 * The artwork reference of a cell, or nothing when the cell has no symbol.
 *
 * The reference names the variant and its version, so the drawing of a cell
 * can be revised without changing the cell (SYM-01, F-04).
 */
function artworkOf(seed: SeedTile): ArtworkRef | undefined {
  if (seed.conceptId === undefined) {
    return undefined;
  }
  return { id: variantId(seed.conceptId, "fill"), version: ARTWORK_VERSION };
}

/** The pilot board: 4x4, core utterances on the first four cells (COM-01, COM-02). */
export function createPilotBoard(): Board {
  return createBoard({
    id: PILOT_BOARD_ID,
    title: "Start",
    locale: PILOT_LOCALE,
    columns: PILOT_GRID.columns,
    rows: PILOT_GRID.rows,
    tiles: PILOT_TILE_SEED.map((seed) => ({
      label: seed.label,
      ...(seed.destinationBoardId === undefined ? {} : { destinationBoardId: seed.destinationBoardId }),
      ...(artworkOf(seed) === undefined ? {} : { artwork: artworkOf(seed) as ArtworkRef }),
      position: slotPosition(seed.slot, PILOT_GRID.columns, PILOT_GRID.rows),
    })),
  });
}

/** The choice board that the home board opens (COM-01, COM-05). */
export function createPilotChoiceBoard(): Board {
  return createBoard({
    id: PILOT_CHOICE_BOARD_ID,
    title: "Auswahl",
    locale: PILOT_LOCALE,
    columns: PILOT_GRID.columns,
    rows: PILOT_GRID.rows,
    tiles: PILOT_CHOICE_TILE_SEED.map((seed) => ({
      label: seed.label,
      ...(seed.destinationBoardId === undefined ? {} : { destinationBoardId: seed.destinationBoardId }),
      ...(artworkOf(seed) === undefined ? {} : { artwork: artworkOf(seed) as ArtworkRef }),
      position: slotPosition(seed.slot, PILOT_GRID.columns, PILOT_GRID.rows),
    })),
  });
}

/**
 * The boards of the pilot, in the order the state holds them.
 *
 * The first board is the home board that every other board returns to
 * (GEN-04); the choice board is opened from it (COM-05).
 */
/** The third prepared board with the everyday situations (COM-01). */
export function createPilotDailyBoard(): Board {
  return createBoard({
    id: PILOT_DAILY_BOARD_ID,
    title: "Alltag",
    locale: PILOT_LOCALE,
    columns: PILOT_GRID.columns,
    rows: PILOT_GRID.rows,
    tiles: PILOT_DAILY_TILE_SEED.map((seed) => ({
      label: seed.label,
      ...(seed.destinationBoardId === undefined ? {} : { destinationBoardId: seed.destinationBoardId }),
      ...(artworkOf(seed) === undefined ? {} : { artwork: artworkOf(seed) as ArtworkRef }),
      position: slotPosition(seed.slot, PILOT_GRID.columns, PILOT_GRID.rows),
    })),
  });
}

export function createPilotBoards(): Board[] {
  return [createPilotBoard(), createPilotChoiceBoard(), createPilotDailyBoard()];
}

/** The starter routines of the pilot, in de-AT (EDU-04). */
export function createStarterRoutines(): Routine[] {
  return STARTER_ROUTINE_SEED.map((seed) =>
    createRoutine({
      id: seed.id,
      title: seed.title,
      locale: PILOT_LOCALE,
      steps: seed.steps.map((step) => ({
        text: step.text,
        ...(step.conceptId === undefined
          ? {}
          : { artwork: { id: variantId(step.conceptId, "fill"), version: ARTWORK_VERSION } }),
      })),
      ...(seed.status === undefined ? {} : { status: seed.status }),
    }),
  );
}
