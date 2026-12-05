/**
 * Synthetic seed content for the pilot (COM-01, COM-05, EDU-04).
 *
 * The content is synthetic on purpose: no names, no school terms, no
 * personal data. The pilot content language is German with the de-AT locale.
 */

import { createBoard, slotPosition } from "./board.js";
import { createRoutine } from "./routine.js";
import { PILOT_GRID } from "./types.js";
import type { Board, Locale, Routine } from "./types.js";

/** Id of the pilot home board. It is the first board of the seeded state. */
export const PILOT_BOARD_ID = "board.pilot.start";

/** Id of the choice board that the home board opens (COM-05). */
export const PILOT_CHOICE_BOARD_ID = "board.pilot.auswahl";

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
}

/**
 * Pilot board content. The four core utterances sit on the first four cells
 * so that they stay reachable and easy to point at (COM-01, COM-02).
 */
export const PILOT_TILE_SEED: readonly SeedTile[] = [
  { slot: "K-01", label: "Nein", intent: "rejecting" },
  { slot: "K-02", label: "Stopp", intent: "rejecting" },
  { slot: "K-03", label: "Hilfe" },
  { slot: "K-04", label: "Pause" },
  { slot: "K-05", label: "Ja" },
  { slot: "K-06", label: "Danke" },
  { slot: "K-07", label: "Bitte", intent: "asking" },
  { slot: "K-08", label: "Ich will", intent: "wishing" },
  { slot: "K-09", label: "Ich möchte", intent: "wishing" },
  { slot: "K-10", label: "Kann ich?", intent: "asking" },
  { slot: "K-11", label: "Ich finde das gut", intent: "commenting" },
  { slot: "K-12", label: "Das gefällt mir nicht", intent: "rejecting" },
  { slot: "K-13", label: "Ich meine das anders", intent: "correcting" },
  { slot: "K-14", label: "Auswahl", destinationBoardId: PILOT_CHOICE_BOARD_ID },
  { slot: "K-15", label: "Noch einmal" },
  { slot: "K-16", label: "Fertig" },
];

/**
 * The choice board of the pilot (COM-05).
 *
 * The home board opens it with the cell "Auswahl"; the cell "Zurück" leads
 * back to the home board, so the way back always exists (GEN-04).
 */
export const PILOT_CHOICE_TILE_SEED: readonly SeedTile[] = [
  { slot: "K-01", label: "Ja" },
  { slot: "K-02", label: "Nein" },
  { slot: "K-03", label: "Bitte" },
  { slot: "K-04", label: "Danke" },
  { slot: "K-05", label: "Ich will" },
  { slot: "K-06", label: "Zurück", destinationBoardId: PILOT_BOARD_ID },
];

export interface StarterRoutineSeed {
  id: string;
  title: string;
  steps: readonly string[];
}

/**
 * Starter routines. Short, age neutral steps without school terms and
 * without names, so they work for children and adults alike (EDU-04).
 */
export const STARTER_ROUTINE_SEED: readonly StarterRoutineSeed[] = [
  {
    id: "routine.morgen",
    title: "Morgen",
    steps: ["Aufstehen", "Zähne putzen", "Anziehen", "Frühstück essen"],
  },
  {
    id: "routine.haende-waschen",
    title: "Hände waschen",
    steps: ["Hände nass machen", "Seife", "Reiben", "Abspülen", "Abtrocknen"],
  },
  {
    id: "routine.zahne-putzen",
    title: "Zähneputzen",
    steps: ["Zahnpasta", "Bürste nass machen", "Putzen", "Ausspucken", "Spülen"],
  },
  {
    id: "routine.fertig",
    title: "Fertig",
    steps: ["Ich bin fertig", "Aufräumen", "Weiter"],
  },
];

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
      position: slotPosition(seed.slot, PILOT_GRID.columns, PILOT_GRID.rows),
    })),
  });
}

/** The choice board that the home board opens (COM-05). */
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
export function createPilotBoards(): Board[] {
  return [createPilotBoard(), createPilotChoiceBoard()];
}

/** The starter routines of the pilot, in de-AT (EDU-04). */
export function createStarterRoutines(): Routine[] {
  return STARTER_ROUTINE_SEED.map((seed) =>
    createRoutine({
      id: seed.id,
      title: seed.title,
      locale: PILOT_LOCALE,
      steps: seed.steps.map((text) => ({ text })),
    }),
  );
}
