/**
 * The visual daily schedule: the day as short steps, from morning to evening.
 *
 * The steps are short enough to be shown as pictures and to be printed on
 * one card (EDU-02).
 */

import type { RoutineBlueprint } from "../blueprint.js";

/** The blueprints of the morning and the evening of the day. */
function dayPartBlueprints(): RoutineBlueprint[] {
  return [
    {
      id: "template.visual-daily-schedule.morgen",
      title: "Morgen",
      steps: [
        { text: "Aufstehen" },
        { text: "Zähne putzen" },
        { text: "Anziehen" },
        { text: "Frühstück essen" },
      ],
    },
    {
      id: "template.visual-daily-schedule.abend",
      title: "Abend",
      steps: [
        { text: "Aufräumen" },
        { text: "Zähneputzen" },
        { text: "Pyjama anziehen" },
      ],
      appended: { text: "Ins Bett gehen" },
    },
  ];
}

/** The blueprint of washing the hands, step by step. */
function handWashingBlueprint(): RoutineBlueprint {
  return {
    id: "template.visual-daily-schedule.haende-waschen",
    title: "Hände waschen",
    steps: [
      { text: "Hände nass machen" },
      { text: "Seife nehmen" },
      { text: "Hände einseifen" },
      { text: "Abspülen" },
      { text: "Abtrocknen" },
    ],
  };
}

/** The blueprint of the own statement during the day. */
function dailyStatementBlueprint(): RoutineBlueprint {
  return {
    id: "template.visual-daily-schedule.aussage",
    title: "Meine Aussage am Tag",
    steps: [
      { text: "Nein" },
      { text: "Bitte hilf mir" },
      { text: "Ich finde das gut" },
      { text: "Ich möchte mehr" },
      { text: "Ich meine das anders" },
    ],
  };
}

/** The blueprints of the visual daily schedule. */
export function dailyScheduleBlueprints(): RoutineBlueprint[] {
  return [...dayPartBlueprints(), handWashingBlueprint(), dailyStatementBlueprint()];
}
