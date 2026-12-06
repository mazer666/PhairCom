/**
 * Everyday communication: utterances that work at home and on the way.
 *
 * The starter content is written age neutral, without school terms and
 * without names, so adults, children and families work with the same
 * templates (EDU-02, GEN-01).
 */

import type { RoutineBlueprint } from "../blueprint.js";

/** The blueprints of the everyday communication template. */
export function communicationBlueprints(): RoutineBlueprint[] {
  return [
    {
      id: "template.communication.ich-moechte",
      title: "Ich möchte",
      steps: [
        { text: "Ich möchte das" },
        { text: "Ich möchte mehr" },
        { text: "Ich möchte weniger" },
        { text: "Ich möchte es anders" },
      ],
    },
    {
      id: "template.communication.bitte",
      title: "Bitte",
      steps: [
        { text: "Bitte hilf mir" },
        { text: "Bitte warte" },
        { text: "Bitte sprich langsamer" },
        { text: "Bitte wiederhole" },
      ],
    },
    {
      id: "template.communication.aussage",
      title: "Meine Aussage",
      steps: [
        { text: "Nein" },
        { text: "Danke" },
        { text: "Ich finde das gut" },
        { text: "Ich meine das anders" },
      ],
    },
  ];
}
