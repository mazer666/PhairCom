/**
 * The preview of a write conflict (LOC-03).
 *
 * When a second tab changed the same record, the write is refused. This
 * module turns the condition into the decision the person has to make: what
 * changed on both sides, what the three options do and what the next step
 * is. It takes no decision and changes no state.
 *
 * The sentences come from the text catalogue, so German (de-AT) and English
 * are complete (LAN-01).
 *
 * Pure module: no DOM, no storage, no network.
 */

import type { ConflictingRecord, RecordKind, WriteConflict } from "../core/types.js";
import { text } from "./texts.js";
import type { TextKey } from "./texts.js";

/** The three decisions a conflict offers. */
export type ConflictDecision = "keep-device" | "take-over" | "cancel";

/** One option of the conflict bar. */
export interface ConflictOption {
  id: ConflictDecision;
  /** The label of the button. */
  label: string;
  /** What the option does, in plain words. */
  description: string;
}

/** Everything the interface needs to show the conflict. */
export interface ConflictPreview {
  /** The headline of the bar. */
  title: string;
  /** What happened and what still stands. */
  intro: string;
  /** The records that both sides changed, one line each. */
  records: string[];
  /** The three options; cancelling is always part of it. */
  options: ConflictOption[];
  /** The decision that applies when the person does not choose. */
  defaultDecision: ConflictDecision;
  /** The whole text of the bar. */
  decisionText: string;
}

/** Puts the values into the placeholders of a sentence of the catalogue. */
function fill(template: string, values: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(values)) {
    result = result.replaceAll("{" + key + "}", value);
  }
  return result;
}

/** The catalogue key of every kind of record. */
const KIND_KEYS: Readonly<Record<RecordKind, TextKey>> = {
  board: "conflict.kind.board",
  routine: "conflict.kind.routine",
  pack: "conflict.kind.pack",
  settings: "conflict.kind.settings",
};

/** The name of a kind of record in the interface language. */
function kindLabel(kind: RecordKind, locale: string): string {
  return text(KIND_KEYS[kind], locale);
}

/** The line that names one record that both sides changed. */
function recordLine(record: ConflictingRecord, locale: string): string {
  const kind = kindLabel(record.kind, locale);
  if (record.title.trim() === "") {
    return kind;
  }
  return fill(text("conflict.record", locale), { kind, title: record.title });
}

/** The three options, in the order the person should read them. */
function options(locale: string): ConflictOption[] {
  return [
    {
      id: "keep-device",
      label: text("conflict.keep", locale),
      description: text("conflict.keepDescription", locale),
    },
    {
      id: "take-over",
      label: text("conflict.takeover", locale),
      description: text("conflict.takeoverDescription", locale),
    },
    {
      id: "cancel",
      label: text("conflict.cancel", locale),
      description: text("conflict.cancelDescription", locale),
    },
  ];
}

/**
 * Builds the preview of a conflict.
 *
 * The preview names the records that both sides changed and the three
 * options. It changes nothing, so the open draft of the editor stays as it
 * is (LOC-03).
 */
export function conflictPreview(conflict: WriteConflict, locale: string): ConflictPreview {
  const title = text("conflict.title", locale);
  const intro = text("conflict.intro", locale);
  const records = conflict.records.map((record) => recordLine(record, locale));
  const lines = [title, intro];
  if (records.length > 0) {
    lines.push(text("conflict.records", locale));
    lines.push(...records);
  }
  return {
    title,
    intro,
    records,
    options: options(locale),
    defaultDecision: "cancel",
    decisionText: lines.join("\n"),
  };
}

/** The text of the outcome of a decision, in the interface language. */
export function conflictOutcomeText(decision: ConflictDecision, locale: string): string {
  if (decision === "keep-device") {
    return text("conflict.kept", locale);
  }
  if (decision === "take-over") {
    return text("conflict.taken", locale);
  }
  return text("conflict.cancelled", locale);
}
