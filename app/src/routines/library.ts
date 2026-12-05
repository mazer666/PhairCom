/**
 * Template library of the M1 application (EDU-02).
 *
 * The library offers the four templates of the requirement: everyday
 * communication, «Jetzt–Danach», the visual daily schedule and the choice
 * board. Every template carries its own starter content in Austrian German
 * (de-AT), written age neutral, without school terms and without names, so
 * adults, children and families work with the same templates (EDU-02,
 * GEN-01).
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

/** A routine of a template before it is built by the domain. */
interface RoutineBlueprint {
  id: string;
  title: string;
  steps: readonly string[];
}

/**
 * Builds a routine through the domain, so step ids and the revision follow
 * the domain rules instead of a hand written object.
 */
function buildRoutine(blueprint: RoutineBlueprint): Routine {
  return createRoutine({
    id: blueprint.id,
    title: blueprint.title,
    locale: PILOT_LOCALE,
    steps: blueprint.steps.map((text) => ({ text })),
  });
}

/**
 * Prefixes one step with "Jetzt" or "Danach". The prefix tells the order
 * on paper, where a step is read without its neighbours.
 */
function prefixStep(routine: Routine, index: number, prefix: string): Routine {
  const step = routine.steps[index];
  if (step === undefined) {
    return routine;
  }
  return renameStep(routine, step.id, `${prefix}: ${step.text}`);
}

/** Prefixes the steps of a now-next routine, alternating by position. */
function withNowNextPrefixes(routine: Routine, prefixes: readonly string[]): Routine {
  return prefixes.reduce(
    (current, prefix, index) => prefixStep(current, index, prefix),
    routine,
  );
}

/** Everyday communication: utterances that work at home and on the way. */
function communicationTemplate(): Routine[] {
  return [
    buildRoutine({
      id: "template.communication.ich-moechte",
      title: "Ich möchte",
      steps: [
        "Ich möchte das",
        "Ich möchte mehr",
        "Ich möchte weniger",
        "Ich möchte es anders",
      ],
    }),
    buildRoutine({
      id: "template.communication.bitte",
      title: "Bitte",
      steps: [
        "Bitte hilf mir",
        "Bitte warte",
        "Bitte sprich langsamer",
        "Bitte wiederhole",
      ],
    }),
  ];
}

/** Now-next: two steps at a time, always a "Jetzt" and a "Danach". */
function nowNextTemplate(): Routine[] {
  const long = withNowNextPrefixes(
    buildRoutine({
      id: "template.now-next.jetzt-danach",
      title: "Jetzt–Danach",
      steps: ["Ich esse", "Ich räume auf", "Ich gehe raus", "Ich komme zurück"],
    }),
    ["Jetzt", "Danach", "Jetzt", "Danach"],
  );
  const short = withNowNextPrefixes(
    buildRoutine({
      id: "template.now-next.jetzt-danach-kurz",
      title: "Jetzt–Danach kurz",
      steps: ["Ich wasche mich", "Ich ziehe mich an"],
    }),
    ["Jetzt", "Danach"],
  );
  return [long, short];
}

/** The day as short steps, from morning to evening. */
function dailyScheduleTemplate(): Routine[] {
  const morning = buildRoutine({
    id: "template.visual-daily-schedule.morgen",
    title: "Morgen",
    steps: ["Aufstehen", "Zähne putzen", "Anziehen", "Frühstück essen"],
  });
  // The last step of the evening is appended deliberately, so the order of
  // the day reads from the first step to the last one.
  const evening = addStep(
    buildRoutine({
      id: "template.visual-daily-schedule.abend",
      title: "Abend",
      steps: ["Aufräumen", "Zähneputzen", "Pyjama anziehen"],
    }),
    { text: "Ins Bett gehen" },
  );
  const hands = buildRoutine({
    id: "template.visual-daily-schedule.haende-waschen",
    title: "Hände waschen",
    steps: [
      "Hände nass machen",
      "Seife nehmen",
      "Hände einseifen",
      "Abspülen",
      "Abtrocknen",
    ],
  });
  return [morning, evening, hands];
}

/** The four core utterances lead the board, so help is always one step away (COM-01). */
const CORE_UTTERANCE_STEPS = ["Nein", "Stopp", "Hilfe", "Pause"];

/** A choice board with the most common answers of the everyday templates. */
function choiceBoardTemplate(): Routine[] {
  const board = buildRoutine({
    id: "template.choice-board.auswahltafel",
    title: "Auswahltafel",
    steps: ["Ja", "Danke", "Ich möchte", "Bitte", "Fertig"],
  });
  const withCore = CORE_UTTERANCE_STEPS.reduce(
    (current, text, index) => insertStep(current, { text }, index),
    board,
  );
  return [withCore];
}

/** Builder of each template. A missing builder means an unknown template. */
const TEMPLATE_BUILDERS: Partial<Record<TemplateId, () => Routine[]>> = {
  communication: communicationTemplate,
  "now-next": nowNextTemplate,
  "visual-daily-schedule": dailyScheduleTemplate,
  "choice-board": choiceBoardTemplate,
};

/** The identifiers of all templates, in the order of the interface. */
export function templateIds(): string[] {
  return TEMPLATES.map((template) => template.id);
}

/**
 * The starter routines of a template. Every call builds fresh routines with
 * the domain, so the caller may edit them without changing the library.
 */
export function starterRoutinesFor(templateId: string): Routine[] {
  const builder = TEMPLATE_BUILDERS[templateId as TemplateId];
  if (builder === undefined) {
    throw new RoutineError(`template "${templateId}" is unknown`);
  }
  return builder();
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
