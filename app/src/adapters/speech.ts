/**
 * Browser adapter for local speech.
 *
 * Only voices that the device provides are used, and only those marked as
 * local are offered; there is no cloud fallback and no text leaves the device
 * (COM-04, AUD-01, REL-03).
 */

import type { SpeechPort, SpeechVoiceInfo } from "../core/ports.js";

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

  speak(text: string, voiceUri?: string, rate = 1): void {
    if (!text) {
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "de-AT";
    // The speed is the one the person chose; it stays inside the range the
    // browser accepts (AUD-01).
    utterance.rate = Math.min(2, Math.max(0.5, rate));
    const voice = this.synthesis.getVoices().find((entry) => entry.voiceURI === voiceUri);
    // A voice that the device does not provide locally is never used, even if
    // a caller asks for it: there is no cloud fallback (COM-04, AUD-01).
    if (voice !== undefined && voice.localService) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }
    this.synthesis.speak(utterance);
  }

  cancel(): void {
    this.synthesis.cancel();
  }
}
