/**
 * The choice board: a selection of the most common answers.
 *
 * The four core utterances lead the board, so help is always one step away
 * (COM-01).
 */

import type { RoutineBlueprint } from "../blueprint.js";

/** The blueprints of the choice board template. */
export function choiceBoardBlueprints(): RoutineBlueprint[] {
  return [
    {
      id: "template.choice-board.auswahltafel",
      title: "Auswahltafel",
      coreFirst: true,
      steps: [
        { text: "Ja" },
        { text: "Danke" },
        { text: "Ich möchte" },
        { text: "Bitte" },
        { text: "Fertig" },
        { text: "Ich meine das anders" },
      ],
    },
  ];
}
