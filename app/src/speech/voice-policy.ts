/**
 * Voice policy (AUD-01, REL-03).
 *
 * The policy decides which voices may be offered, whether the device has a
 * usable voice, and whether a stored voice choice is still valid. It works on
 * plain data, so the rules can be checked without a browser.
 *
 * Invariants:
 * - Only a voice the device provides works offline. A cloud voice or a voice
 *   of unknown origin is never offered (AUD-01).
 * - Only pilot languages are offered. An untested voice is never presented as
 *   available (AUD-01).
 * - The board stays operable in every voice state; the reason is reported as
 *   text for the visible notice (REL-03).
 */

import type { SpeechVoiceInfo } from "../core/ports.js";

/** Languages the pilot ships with; the first is the primary locale. */
export const PILOT_LANGUAGES = ["de-AT", "de-DE", "de", "en"] as const;

// Compared in lower case, because devices report the language in mixed case.
const pilotLanguages: readonly string[] = PILOT_LANGUAGES.map((lang) => lang.toLowerCase());

/** Reason why no usable voice was found, in the words of the visible notice. */
export type VoiceProblem = "missing" | "disabled" | "network-only";

export interface VoiceStatus {
  /** True when at least one voice may be offered and used offline. */
  usable: boolean;
  /** The reason, or null when a usable voice exists. */
  problem: VoiceProblem | null;
  /** Text for the visible notice; empty when the voice works. */
  message: string;
}

/**
 * Additional evidence from the platform.
 *
 * A voice that is switched off in the system settings is not part of the
 * voice list, so the adapter reports the state of the speech engine itself.
 */
export interface VoiceAvailability {
  /** True when the device reports the local speech engine as switched off. */
  speechDisabled?: boolean;
}

const MESSAGES: Record<VoiceProblem, string> = {
  missing:
    "Offline-Sprache ist auf diesem Gerät nicht verfügbar. Die Kommunikationstafel bleibt nutzbar.",
  disabled: "Offline-Sprache ist deaktiviert. Die Kommunikationstafel bleibt nutzbar.",
  "network-only":
    "Offline-Sprache ist auf diesem Gerät nicht verfügbar. Vorhanden ist nur eine Netzwerkstimme, die nicht verwendet wird. Die Kommunikationstafel bleibt nutzbar.",
};

/** True for the languages of the pilot; other languages are not offered. */
export function isPilotLanguage(lang: string): boolean {
  return pilotLanguages.includes(normalizeLang(lang));
}

/**
 * The voices that may be offered to the user.
 *
 * A voice is only offered when the device provides it and it speaks a pilot
 * language. The order of the device list is kept, so the first voice stays
 * the first entry of the selection.
 */
export function offerableVoices(voices: SpeechVoiceInfo[]): SpeechVoiceInfo[] {
  return voices.filter((voice) => voice.local === true && isPilotLanguage(voice.lang));
}

/**
 * The voice state of the device.
 *
 * The reason is derived from the voice list and from the reported state of the
 * speech engine. A local voice that is switched off outranks the list, because
 * playback fails even though the voice is still known.
 */
export function voiceStatus(
  voices: SpeechVoiceInfo[],
  availability: VoiceAvailability = {},
): VoiceStatus {
  if (availability.speechDisabled === true) {
    return { usable: false, problem: "disabled", message: MESSAGES.disabled };
  }
  if (offerableVoices(voices).length > 0) {
    return { usable: true, problem: null, message: "" };
  }
  const problem = pilotVoices(voices).length > 0 ? "network-only" : "missing";
  return { usable: false, problem, message: MESSAGES[problem] };
}

/**
 * The voice of a stored choice.
 *
 * A stored uri that points to a voice which is no longer offered yields null
 * instead of a broken choice, so the interface falls back to a working voice
 * instead of failing at the moment of speaking (REL-03).
 */
export function selectVoice(
  voices: SpeechVoiceInfo[],
  uri: string | undefined,
): SpeechVoiceInfo | null {
  if (uri === undefined || uri.trim() === "") {
    return null;
  }
  const chosen = offerableVoices(voices).find((voice) => voice.uri === uri);
  return chosen ?? null;
}

function normalizeLang(lang: string): string {
  return lang.trim().toLowerCase();
}

function pilotVoices(voices: SpeechVoiceInfo[]): SpeechVoiceInfo[] {
  return voices.filter((voice) => isPilotLanguage(voice.lang));
}
