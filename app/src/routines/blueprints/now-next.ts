/**
 * Now-next: two steps at a time, always a "Jetzt" and a "Danach".
 *
 * The prefix of a step tells the order on paper, so the printed routine
 * reads from the first step to the last one (EDU-02).
 */

import type { RoutineBlueprint } from "../blueprint.js";

/** The blueprints of the now-next template. */
export function nowNextBlueprints(): RoutineBlueprint[] {
  return [
    {
      id: "template.now-next.jetzt-danach",
      title: "Jetzt–Danach",
      steps: [
        { text: "Ich esse", prefix: "Jetzt" },
        { text: "Ich räume auf", prefix: "Danach" },
        { text: "Ich gehe raus", prefix: "Jetzt" },
        { text: "Ich komme zurück", prefix: "Danach" },
      ],
    },
    {
      id: "template.now-next.jetzt-danach-kurz",
      title: "Jetzt–Danach kurz",
      steps: [
        { text: "Ich wasche mich", prefix: "Jetzt" },
        { text: "Ich ziehe mich an", prefix: "Danach" },
      ],
    },
    {
      id: "template.now-next.aussage",
      title: "Jetzt–Danach Aussage",
      steps: [
        { text: "Nein", prefix: "Jetzt" },
        { text: "Bitte hilf mir", prefix: "Danach" },
        { text: "Ich finde das gut", prefix: "Jetzt" },
        { text: "Ich möchte mehr", prefix: "Danach" },
        { text: "Ich meine das anders", prefix: "Jetzt" },
      ],
    },
  ];
}
