/**
 * Template library of the M1 application (EDU-02, COM-05).
 *
 * The library offers the four templates of the requirement: everyday
 * communication, «Jetzt–Danach», the visual daily schedule and the choice
 * board. Every template carries its own starter content in Austrian German
 * (de-AT), written age neutral, without school terms and without names, so
 * adults, children and families work with the same templates (EDU-02,
 * GEN-01).
 *
 * Every template carries at least one utterance per intention, so a person
 * can reject, ask, comment, wish and correct with every template (COM-05).
 *
 * The module is pure: it builds routines with the routine domain and never
 * touches storage, the DOM or the network. The caller owns the state and
 * decides what to do with the returned list.
 *
 * Invariants:
 * - Routines are always built with the domain functions of `core/routine.ts`,
 *   never as hand written objects, so step ids and revisions follow the
 *   domain rules.
 * - Switching a template never changes the routine the person works on. The
 *   new template only appears as additional, separate routines (EDU-02).
 * - Preparing a routine produces a copy with new step ids; the original
 *   stays unchanged (EDU-04, GEN-02).
 */

import {
  RoutineError,
  addStep,
  createRoutine,
  duplicateRoutine,
  findRoutine,
  insertStep,
  renameStep,
} from "../core/routine.js";
import { PILOT_LOCALE } from "../core/seed.js";
import type { CommunicationIntent } from "../core/seed.js";
import type { Locale, Routine } from "../core/types.js";

/** Identifiers of the four templates of EDU-02. */
export type TemplateId =
  | "communication"
  | "now-next"
  | "visual-daily-schedule"
  | "choice-board";

/** Everything the interface needs to show a template. */
export interface TemplateDescriptor {
  id: TemplateId;
  /** Title of the template in the interface language. */
  title: string;
  /** One line that tells the person what the template is for. */
  description: string;
  /** Locale of the starter content that belongs to the template. */
  locale: Locale;
}

/** The four templates of EDU-02, in the order the interface offers them. */
export const TEMPLATES: readonly TemplateDescriptor[] = [
  {
    id: "communication",
    title: "Kommunikation im Alltag",
    description: "Äußerungen für zu Hause, unterwegs und am Telefon.",
    locale: PILOT_LOCALE,
  },
  {
    id: "now-next",
    title: "Jetzt–Danach",
    description: "Zwei Schritte auf einmal: was jetzt ist und was danach kommt.",
    locale: PILOT_LOCALE,
  },
  {
    id: "visual-daily-schedule",
    title: "Visueller Tagesablauf",
    description: "Der Tag als Folge kurzer Schritte, von morgens bis abends.",
    locale: PILOT_LOCALE,
  },
  {
    id: "choice-board",
    title: "Auswahltafel",
    description: "Eine Auswahl häufiger Antworten, mit Hilfe immer in Reichweite.",
    locale: PILOT_LOCALE,
  },
];

/** One step of a template before it is built by the domain. */
interface BlueprintStep {
  /** The text of the step. */
  text: string;
  /** A prefix that tells the order on paper, for example "Jetzt". */
  prefix?: string;
}

/** A routine of a template before it is built by the domain. */
interface RoutineBlueprint {
  id: string;
  title: string;
  steps: readonly BlueprintStep[];
  /** A step that is appended deliberately, so the order reads from the first to the last one. */
  appended?: { text: string };
  /** True when the four core utterances lead the routine (COM-01). */
  coreFirst?: boolean;
}

/**
 * The intentions of the utterances of the templates (COM-05).
 *
 * The map is the single place that knows what an utterance expresses, so
 * the check of the coverage cannot drift away from the content.
 */
const TEXT_INTENTS: Readonly<Record<string, CommunicationIntent>> = {
  "Nein": "rejecting",
  "Stopp": "rejecting",
  "Danke": "commenting",
  "Ich finde das gut": "commenting",
  "Bitte": "asking",
  "Bitte hilf mir": "asking",
  "Bitte warte": "asking",
  "Bitte sprich langsamer": "asking",
  "Bitte wiederhole": "asking",
  "Ich möchte": "wishing",
  "Ich möchte das": "wishing",
  "Ich möchte mehr": "wishing",
  "Ich möchte weniger": "wishing",
  "Ich möchte es anders": "wishing",
  "Ich meine das anders": "correcting",
};

/** The five intentions, in the order the requirement names them (COM-05). */
export const COMMUNICATION_INTENTS: readonly CommunicationIntent[] = [
  "rejecting",
  "asking",
  "commenting",
  "wishing",
  "correcting",
];

/**
 * Builds a routine through the domain, so step ids and the revision follow
 * the domain rules instead of a hand written object.
 */
function buildRoutine(blueprint: RoutineBlueprint): Routine {
  const built = createRoutine({
    id: blueprint.id,
    title: blueprint.title,
    locale: PILOT_LOCALE,
    steps: blueprint.steps.map((step) => ({ text: step.text })),
  });
  const withPrefix = blueprint.steps.reduce((current, step, index) => {
    const target = current.steps[index];
    if (step.prefix === undefined || target === undefined) {
      return current;
    }
    return renameStep(current, target.id, step.prefix + ": " + target.text);
  }, built);
  return blueprint.appended === undefined
    ? withPrefix
    : addStep(withPrefix, { text: blueprint.appended.text });
}

/** Everyday communication: utterances that work at home and on the way. */
function communicationBlueprints(): RoutineBlueprint[] {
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

/** Now-next: two steps at a time, always a "Jetzt" and a "Danach". */
function nowNextBlueprints(): RoutineBlueprint[] {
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

/** The day as short steps, from morning to evening. */
function dailyScheduleBlueprints(): RoutineBlueprint[] {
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
    {
      id: "template.visual-daily-schedule.haende-waschen",
      title: "Hände waschen",
      steps: [
        { text: "Hände nass machen" },
        { text: "Seife nehmen" },
        { text: "Hände einseifen" },
        { text: "Abspülen" },
        { text: "Abtrocknen" },
      ],
    },
    {
      id: "template.visual-daily-schedule.aussage",
      title: "Meine Aussage am Tag",
      steps: [
        { text: "Nein" },
        { text: "Bitte hilf mir" },
        { text: "Ich finde das gut" },
        { text: "Ich möchte mehr" },
        { text: "Ich meine das anders" },
      ],
    },
  ];
}

/** The four core utterances lead the board, so help is always one step away (COM-01). */
const CORE_UTTERANCE_STEPS = ["Nein", "Stopp", "Hilfe", "Pause"];

/** A choice board with the most common answers of the everyday templates. */
function choiceBoardBlueprints(): RoutineBlueprint[] {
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

/** The blueprints of a template. */
function blueprintsFor(templateId: string): RoutineBlueprint[] {
  switch (templateId as TemplateId) {
    case "communication":
      return communicationBlueprints();
    case "now-next":
      return nowNextBlueprints();
    case "visual-daily-schedule":
      return dailyScheduleBlueprints();
    case "choice-board":
      return choiceBoardBlueprints();
    default:
      throw new RoutineError(`template "${templateId}" is unknown`);
  }
}

/**
 * The intentions a template covers (COM-05).
 *
 * The answer is read from the blueprints, so the check of the coverage
 * cannot drift away from the content that is built.
 */
export function templateIntents(templateId: string): CommunicationIntent[] {
  const covered = new Set<CommunicationIntent>();
  for (const blueprint of blueprintsFor(templateId)) {
    for (const step of blueprint.steps) {
      const intent = TEXT_INTENTS[step.text];
      if (intent !== undefined) {
        covered.add(intent);
      }
    }
    if (blueprint.coreFirst === true) {
      for (const text of CORE_UTTERANCE_STEPS) {
        const intent = TEXT_INTENTS[text];
        if (intent !== undefined) {
          covered.add(intent);
        }
      }
    }
  }
  return COMMUNICATION_INTENTS.filter((intent) => covered.has(intent));
}

/** The identifiers of all templates, in the order the interface. */
export function templateIds(): string[] {
  return TEMPLATES.map((template) => template.id);
}

/**
 * The starter routines of a template. Every call builds fresh routines with
 * the domain, so the caller may edit them without changing the library.
 */
export function starterRoutinesFor(templateId: string): Routine[] {
  const blueprints = blueprintsFor(templateId);
  return blueprints.map((blueprint) => {
    const routine = buildRoutine(blueprint);
    if (blueprint.coreFirst !== true) {
      return routine;
    }
    return CORE_UTTERANCE_STEPS.reduce(
      (current, text, index) => insertStep(current, { text }, index),
      routine,
    );
  });
}

/**
 * Switches the template while a routine is open.
 *
 * The open routine keeps its content, its steps and its step ids, so the
 * current step stays identifiable when the person switches back (EDU-02).
 * The new template is added as separate routines; a template routine that
 * already exists in the list is not added twice and never changed.
 */
export function switchTemplate(
  routines: Routine[],
  fromRoutineId: string,
  toTemplateId: string,
): Routine[] {
  if (findRoutine(routines, fromRoutineId) === undefined) {
    throw new RoutineError(`routine "${fromRoutineId}" is not in the list`);
  }
  const starters = starterRoutinesFor(toTemplateId);
  const known = new Set(routines.map((routine) => routine.id));
  const missing = starters.filter((routine) => !known.has(routine.id));
  return [...routines, ...missing];
}

/** A routine that is ready to be worked on, and the kind of that routine. */
export interface PreparedRoutine {
  routine: Routine;
  /** True when the routine is a copy; the original stays unchanged (EDU-04). */
  isCopy: boolean;
}

/**
 * Prepares a routine for use.
 *
 * A different target id yields a copy that the person may edit, with new
 * step ids as the duplication of the domain guarantees (EDU-04, GEN-02).
 * The same id yields the routine itself, because a routine that already
 * carries the target id is the copy the person works on.
 */
export function prepareRoutine(routine: Routine, targetId: string): PreparedRoutine {
  const target = targetId.trim();
  if (target === "") {
    throw new RoutineError("a prepared routine needs an id");
  }
  if (target === routine.id) {
    return { routine, isCopy: false };
  }
  return { routine: duplicateRoutine(routine, target), isCopy: true };
}
