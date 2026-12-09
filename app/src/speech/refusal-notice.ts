/**
 * The notice for a refused utterance (COM-04, AUD-01, REL-03).
 *
 * The reasons of the refusal are written in the text catalogue, so the
 * person reads them in the language of the interface and a screen reader
 * announces them (LAN-01, ACC-01).
 *
 * Plain data only: no runtime dependency, no network, no DOM.
 */

import type { SpeechRefusal } from "../core/ports.js";
import { text } from "../ui/texts.js";
import type { TextKey } from "../ui/texts-keys.js";

/** The key of the catalogue for every reason; null when nothing is said. */
const NOTICE_KEYS: Readonly<Record<SpeechRefusal, TextKey | null>> = {
  // Nothing was to be said, so there is nothing to report.
  "no-text": null,
  "no-local-voice": "speech.refusal.noVoice",
  "voice-not-found": "speech.refusal.voiceNotFound",
  "voice-not-local": "speech.refusal.voiceNotLocal",
  "language-mismatch": "speech.refusal.languageMismatch",
};

/**
 * The text of the notice for a refusal, in the language of the interface.
 *
 * Null when there is nothing to say, so the caller can stay quiet.
 */
export function refusalNotice(refusal: SpeechRefusal, locale: string): string | null {
  const key = NOTICE_KEYS[refusal];
  return key === null ? null : text(key, locale);
}
