/**
 * The voice that may speak an utterance (COM-04, AUD-01, REL-03).
 *
 * This is the last place where the promise of the browser profile can be
 * broken, so the rule lives here and not in the view: an utterance is
 * spoken only when a voice was resolved explicitly, the voice works on the
 * device and it speaks the language of the utterance.
 *
 * Invariants:
 * - A voice of the network is never used. The browser never decides which
 *   voice speaks; the voice is named here and set on the utterance
 *   (COM-04, AUD-01).
 * - A voice that the device no longer has and a voice of another language
 *   are refused, so the interface can name the reason (REL-03).
 *
 * Plain data only: no runtime dependency, no network, no DOM.
 */

import type { SpeechRefusal, SpeechVoiceInfo } from "../core/ports.js";
import { isPilotLanguage } from "./voice-policy.js";

/** The outcome of the search for the voice of an utterance. */
export interface VoiceResolution {
  /** The voice that may speak the utterance; null when no voice may. */
  voice: SpeechVoiceInfo | null;
  /** The reason when no voice may speak; null when one may. */
  refusal: SpeechRefusal | null;
}

/** The language part of a language code, in lower case. */
function baseLanguage(lang: string): string {
  return lang.trim().toLowerCase().split("-")[0] ?? "";
}

/**
 * True when a voice speaks the language of the utterance.
 *
 * The region is left out on purpose: a voice of de-DE speaks German, and
 * the utterance of a board in German is German (COM-04).
 */
export function speaksLanguage(voiceLang: string, utteranceLang: string): boolean {
  const voice = baseLanguage(voiceLang);
  const utterance = baseLanguage(utteranceLang);
  return voice !== "" && voice === utterance;
}

/** The outcome of a search that found no voice. */
function refuse(refusal: SpeechRefusal): VoiceResolution {
  return { voice: null, refusal };
}

/**
 * The voice of a chosen uri.
 *
 * The voice must be known to the device, work on the device and speak the
 * language of the utterance. Every other case is refused and named.
 */
function resolveChosen(
  voices: readonly SpeechVoiceInfo[],
  uri: string,
  utteranceLang: string,
): VoiceResolution {
  const chosen = voices.find((voice) => voice.uri === uri);
  if (chosen === undefined) {
    return refuse("voice-not-found");
  }
  if (chosen.local !== true) {
    return refuse("voice-not-local");
  }
  if (!isPilotLanguage(chosen.lang) || !speaksLanguage(chosen.lang, utteranceLang)) {
    return refuse("language-mismatch");
  }
  return { voice: chosen, refusal: null };
}

/**
 * The voice of the device that may speak an utterance.
 *
 * A voice that the person chose is used only when it is known, local and
 * of the language of the utterance. Without a choice the first local voice
 * of that language is taken; the browser never decides on its own.
 */
export function resolveVoice(
  voices: readonly SpeechVoiceInfo[],
  requestedUri: string | undefined,
  utteranceLang: string,
): VoiceResolution {
  if (voices.length === 0) {
    return refuse("no-local-voice");
  }
  const requested = requestedUri?.trim() ?? "";
  if (requested !== "") {
    return resolveChosen(voices, requested, utteranceLang);
  }
  const local = voices.filter((voice) => voice.local === true && isPilotLanguage(voice.lang));
  if (local.length === 0) {
    // The device has voices, but none of them may be used offline.
    const pilot = voices.some((voice) => isPilotLanguage(voice.lang));
    return refuse(pilot ? "voice-not-local" : "no-local-voice");
  }
  const ofLanguage = local.filter((voice) => speaksLanguage(voice.lang, utteranceLang));
  if (ofLanguage.length === 0) {
    return refuse("language-mismatch");
  }
  return { voice: ofLanguage[0] ?? null, refusal: null };
}
