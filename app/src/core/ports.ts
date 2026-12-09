/**
 * Adapter ports. The domain talks to these interfaces only; the concrete
 * adapters live in the browser (or later in a native shell) and can be
 * replaced without touching the domain (ADR M1-STACK, PLT-03).
 */

import type { AppState, WriteConflict } from "./types.js";

/** Minimal key-value store, implemented by localStorage and by test doubles. */
export interface KeyValueStore {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
  keys(): string[];
}

export interface StorageResult {
  ok: boolean;
  /** Human readable reason when `ok` is false, shown in the visible notice (LOC-03). */
  reason?: string;
  /** True when the write failed because storage is full (LOC-03). */
  storagePressure?: boolean;
  /** The next step, shown with the reason so the person can continue (LOC-03). */
  nextStep?: string;
  /** The revision that was written (LOC-03). */
  revision?: number;
  /**
   * The state that was written.
   *
   * It can differ from the state the application handed over: independent
   * records of another tab are merged into it, so that both saves survive
   * (LOC-03).
   */
  state?: AppState;
  /**
   * The condition that stopped the write, because the device holds newer
   * data and both sides changed the same record (LOC-03).
   */
  conflict?: WriteConflict;
}

/** The options of a write (LOC-03). */
export interface WriteOptions {
  /**
   * Writes over newer data of the device.
   *
   * Only the decision of the person uses it; a normal write never
   * overwrites newer data without it.
   */
  force?: boolean;
}

/** Local persistence port. The domain never touches localStorage directly (LOC-01, PRV-02). */
export interface StoragePort {
  read(): AppState | null;
  write(state: AppState, options?: WriteOptions): StorageResult;
  /** Empties the installation; the result names a refusal (LOC-03). */
  clear(): StorageResult;
  /** Data inventory of the local storage: key, data class, purpose (PRV-01). */
  inventory(): StorageEntry[];
  /** Bytes currently used by the app data. */
  estimateUsage(): number;
}

export interface StorageEntry {
  key: string;
  dataClass: "user-data" | "backup" | "cache" | "settings" | "session";
  purpose: string;
  retention: string;
}

export interface SpeechVoiceInfo {
  uri: string;
  name: string;
  lang: string;
  /** True when the voice is provided by the device and works offline (COM-04, AUD-01). */
  local: boolean;
}

/**
 * Why an utterance was not spoken (COM-04, AUD-01, REL-03).
 *
 * The reasons name what the person can act on: the device has no voice, the
 * chosen voice is gone, the chosen voice would need the network, the voice
 * speaks another language, or there was nothing to say.
 */
export type SpeechRefusal =
  | "no-text"
  | "no-local-voice"
  | "voice-not-found"
  | "voice-not-local"
  | "language-mismatch";

/** One request for the speech of the device. */
export interface SpeechRequest {
  /** The text that is spoken. */
  text: string;
  /** The language of the text; the voice has to speak it (COM-04). */
  lang: string;
  /** The voice the person chose; the adapter checks it again (AUD-01). */
  voiceUri?: string;
  /** The speed the person chose (AUD-01). */
  rate?: number;
}

/**
 * The result of one utterance (COM-04, REL-03).
 *
 * The adapter reports what it did, so the interface can tell the person why
 * the board stayed quiet instead of guessing.
 */
export interface SpeechResult {
  /** True when the text was handed to a local voice of the device. */
  spoken: boolean;
  /** The reason when nothing was spoken; null when the text was spoken. */
  refusal: SpeechRefusal | null;
  /** The uri of the voice that spoke; null when nothing was spoken. */
  voiceUri: string | null;
}

/** Local speech port. No cloud fallback exists, by design (COM-04, REL-03). */
export interface SpeechPort {
  isAvailable(): boolean;
  /** Voices found on the device; an untested voice is never offered (AUD-01). */
  voices(): SpeechVoiceInfo[];
  /**
   * Speaks a text with a local voice of the language of the text.
   *
   * The adapter resolves the voice itself and reports the result; a voice of
   * the network is never used, and nothing is spoken without a voice (COM-04).
   */
  speak(request: SpeechRequest): SpeechResult;
  cancel(): void;
}

/** File access port; every file operation is an explicit user action (INT-01, PRV-02). */
export interface FilePort {
  saveFile(name: string, mime: string, data: string): Promise<string>;
  openFile(accept: string): Promise<{ name: string; data: string } | null>;
}

/** Printing port; the print profile is chosen by the operating system (EDU-03, EDU-05). */
export interface PrintPort {
  print(): Promise<void>;
}
