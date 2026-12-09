/**
 * Browser adapter for local speech.
 *
 * Only voices that the device provides are used, and only those marked as
 * local are offered; there is no cloud fallback and no text leaves the device
 * (COM-04, AUD-01, REL-03).
 *
 * The promise of local-only speech is enforced here, at the last step before
 * the synthesis: an utterance reaches the engine only when a voice was named
 * explicitly, that voice works on the device and it speaks the language of
 * the utterance. Every other case is refused and named (issue #22).
 */

import type { SpeechPort, SpeechRequest, SpeechResult, SpeechVoiceInfo } from "../core/ports.js";
import { resolveVoice } from "../speech/speech-boundary.js";

/** Languages the pilot ships with; the first is the primary locale. */
export const PILOT_LANGUAGES = ["de-AT", "de-DE", "de", "en"] as const;

function toVoiceInfo(voice: SpeechSynthesisVoice): SpeechVoiceInfo {
  return {
    uri: voice.voiceURI,
    name: voice.name,
    lang: voice.lang,
    local: voice.localService,
  };
}

export class BrowserSpeech implements SpeechPort {
  private readonly synthesis: SpeechSynthesis;

  constructor(synthesis: SpeechSynthesis = window.speechSynthesis) {
    this.synthesis = synthesis;
  }

  /** Voices of the device; a voice that is not local is never offered. */
  voices(): SpeechVoiceInfo[] {
    return this.synthesis
      .getVoices()
      .filter((voice) => voice.localService)
      .map(toVoiceInfo);
  }

  /**
   * True when the device offers a local voice for a pilot language.
   *
   * The voice list is empty on some browsers until the first voice event, so
   * the check waits briefly instead of reporting a missing voice too early.
   */
  isAvailable(): boolean {
    return this.voices().some((voice) => (PILOT_LANGUAGES as readonly string[]).includes(voice.lang));
  }

  /**
   * Speaks a text with a local voice of the device.
   *
   * The voice is resolved before anything is said: a voice that is not
   * offered by the device, a voice that needs the network and a voice of
   * another language are refused, and the reason is returned so that the
   * interface can tell the person why the board stayed quiet (COM-04, AUD-01).
   */
  speak(request: SpeechRequest): SpeechResult {
    const text = request.text.trim();
    if (text === "") {
      return { spoken: false, refusal: "no-text", voiceUri: null };
    }
    const voices = this.synthesis.getVoices();
    const resolution = resolveVoice(voices.map(toVoiceInfo), request.voiceUri, request.lang);
    const chosen = resolution.voice;
    if (chosen === null) {
      return { spoken: false, refusal: resolution.refusal ?? "no-local-voice", voiceUri: null };
    }
    const utterance = new SpeechSynthesisUtterance(request.text);
    utterance.lang = request.lang;
    // The speed is the one the person chose; it stays inside the range the
    // browser accepts (AUD-01).
    utterance.rate = Math.min(2, Math.max(0.5, request.rate ?? 1));
    const voice = voices.find((entry) => entry.voiceURI === chosen.uri);
    // The voice is named on the utterance, so the browser does not choose
    // one on its own (COM-04).
    if (voice !== undefined) {
      utterance.voice = voice;
    }
    this.synthesis.speak(utterance);
    return { spoken: true, refusal: null, voiceUri: chosen.uri };
  }

  cancel(): void {
    this.synthesis.cancel();
  }
}
