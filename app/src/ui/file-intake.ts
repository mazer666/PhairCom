/**
 * The bounded intake of a file (INT-03, LOC-03).
 *
 * A file that the person brings in is read in two steps:
 *
 * 1. The size of the file is checked against the budget of the path. A file
 *    that is too large is refused with a named reason, before a single byte
 *    of it is read.
 * 2. The file is read in pieces. The pieces are counted, so a file that
 *    lies about its size is refused as well. Between the pieces the reader
 *    gives the interface the turn, so the board stays usable while a file
 *    is read (INT-03).
 *
 * A read can be stopped: the escape key and the button of the interface stop
 * it. A stopped read changes nothing at all (INT-03).
 *
 * Plain work with the file of the browser: no network, no storage.
 */

import type { FileBudget } from "./file-budgets.js";
import { text } from "./texts.js";

/** Why a file was not read. */
export type IntakeCode = "TOO_LARGE" | "CANCELLED" | "UNREADABLE";

/** The result of a read of the bytes of a file. */
export type IntakeBytes =
  | { ok: true; bytes: Uint8Array }
  | { ok: false; code: IntakeCode; reason: string };

/** The result of a read of the text of a file. */
export type IntakeText =
  | { ok: true; text: string }
  | { ok: false; code: IntakeCode; reason: string };

/** What a read needs to know. */
export interface IntakeOptions {
  /** The budget of the path; the read stays inside it. */
  budget: FileBudget;
  /** The language of the interface, for the reason of a refusal. */
  locale: string;
  /** A signal that stops the read from the outside. */
  signal?: AbortSignal;
}

/** The size of one piece of a read, in bytes. */
const CHUNK_BYTES = 64 * 1024;

/** The read that runs right now, if there is one. */
let running: AbortController | null = null;

/** The parts of the interface that want to know whether a read runs. */
const listeners = new Set<(running: boolean) => void>();

/** Tells the interface that a read starts or ends. */
function announce(state: boolean): void {
  for (const listener of listeners) {
    listener(state);
  }
}

/** Registers a part of the interface for the state of the read. */
export function onIntakeState(listener: (running: boolean) => void): void {
  listeners.add(listener);
}

/**
 * Stops the read that runs right now.
 *
 * The value tells whether a read was running, so the caller knows whether
 * the key or the button belonged to the read.
 */
export function cancelRunningIntake(): boolean {
  if (running === null) {
    return false;
  }
  running.abort();
  return true;
}

/** Gives the interface the turn, so that the board stays usable. */
function yieldToTheInterface(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

/** Puts the number of the budget into the text of the catalogue. */
function withBytes(wording: string, bytes: number): string {
  return wording.replace("{bytes}", String(bytes));
}

/** The reason of a file that is too large. */
export function tooLargeReason(size: number, budget: FileBudget, locale: string): string {
  const limit = withBytes(text("intake.limit", locale), budget.maxBytes);
  const actual = withBytes(text("intake.size", locale), size);
  return text("intake.tooLarge", locale) + " " + limit + " " + actual;
}

/** The reason of a read that was stopped. */
export function cancelledReason(locale: string): string {
  return text("intake.cancelled", locale);
}

/** Puts the pieces of a read together. */
function joinPieces(pieces: readonly Uint8Array[], total: number): Uint8Array {
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const piece of pieces) {
    bytes.set(piece, offset);
    offset += piece.byteLength;
  }
  return bytes;
}

/** The refusal of a file that is bigger than the budget of its path. */
function tooLarge(total: number, budget: FileBudget, locale: string): IntakeBytes {
  return { ok: false, code: "TOO_LARGE", reason: tooLargeReason(total, budget, locale) };
}

/** The refusal of a read that was stopped. */
function cancelled(locale: string): IntakeBytes {
  return { ok: false, code: "CANCELLED", reason: cancelledReason(locale) };
}

/**
 * The pieces of one chunk of the browser, at most the size of a piece.
 *
 * The browser may hand over the whole file at once; the file is read in
 * pieces anyway, so the turn of the interface is given between them.
 */
function piecesOf(chunk: Uint8Array): Uint8Array[] {
  const pieces: Uint8Array[] = [];
  for (let offset = 0; offset < chunk.byteLength; offset += CHUNK_BYTES) {
    pieces.push(chunk.subarray(offset, Math.min(offset + CHUNK_BYTES, chunk.byteLength)));
  }
  return pieces;
}

/**
 * Reads the file in pieces and counts the bytes.
 *
 * The count is checked against the budget after every piece, so a file that
 * is bigger than it says is refused while it is read.
 */
async function readPieces(
  file: File,
  options: IntakeOptions,
  signal: AbortSignal,
): Promise<IntakeBytes> {
  const reader = file.stream().getReader();
  const pieces: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const step = await reader.read();
      if (step.done || step.value === undefined) {
        break;
      }
      total += step.value.byteLength;
      if (total > options.budget.maxBytes) {
        await reader.cancel();
        return tooLarge(total, options.budget, options.locale);
      }
      // The browser can hand over the whole file at once. The file is read in
      // pieces of the budget anyway, so the board stays usable while a big
      // file is read (INT-03).
      for (const piece of piecesOf(step.value)) {
        if (signal.aborted) {
          await reader.cancel();
          return cancelled(options.locale);
        }
        pieces.push(piece);
        await yieldToTheInterface();
      }
    }
  } catch {
    if (signal.aborted) {
      return cancelled(options.locale);
    }
    return { ok: false, code: "UNREADABLE", reason: text("intake.unreadable", options.locale) };
  }
  return { ok: true, bytes: joinPieces(pieces, total) };
}

/**
 * Reads the bytes of a file inside the budget of the path.
 *
 * A file above the budget is refused before it is read. A running read can
 * be stopped with "cancelRunningIntake".
 */
export async function readFileBytes(file: File, options: IntakeOptions): Promise<IntakeBytes> {
  if (file.size > options.budget.maxBytes) {
    return {
      ok: false,
      code: "TOO_LARGE",
      reason: tooLargeReason(file.size, options.budget, options.locale),
    };
  }
  const controller = new AbortController();
  const previous = running;
  running = controller;
  previous?.abort();
  const stop = (): void => controller.abort();
  options.signal?.addEventListener("abort", stop);
  announce(true);
  try {
    return await readPieces(file, options, controller.signal);
  } finally {
    options.signal?.removeEventListener("abort", stop);
    if (running === controller) {
      running = null;
    }
    announce(false);
  }
}

/** Reads the text of a file inside the budget of the path. */
export async function readFileText(file: File, options: IntakeOptions): Promise<IntakeText> {
  const result = await readFileBytes(file, options);
  if (!result.ok) {
    return result;
  }
  return { ok: true, text: new TextDecoder().decode(result.bytes) };
}

/** The size of one piece of a read, for the tests and for the report. */
export const INTAKE_CHUNK_BYTES = CHUNK_BYTES;
