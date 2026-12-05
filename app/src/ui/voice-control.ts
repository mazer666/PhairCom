/**
 * The voice selection in the header (AUD-01).
 *
 * Only voices that the device provides locally and that speak a pilot
 * language are offered. The list stays usable when no voice exists, because
 * the board has to work without sound.
 */

import { text } from "./texts.js";
import type { SpeechVoiceInfo } from "../core/ports.js";

/**
 * Fills the selection with the offerable voices.
 *
 * The empty entry comes from the text catalogue, so it follows the interface
 * language (LAN-01).
 */
export function renderVoiceOptions(
  select: HTMLSelectElement,
  voices: SpeechVoiceInfo[],
  selectedUri: string | undefined,
  locale: string,
): void {
  const previous = selectedUri ?? select.value;
  select.replaceChildren();
  const empty = document.createElement("option");
  empty.value = "";
  empty.textContent = text("voice.none", locale);
  select.append(empty);
  for (const voice of voices) {
    const option = document.createElement("option");
    option.value = voice.uri;
    option.textContent = voice.name + " (" + voice.lang + ")";
    select.append(option);
  }
  select.value = voices.some((voice) => voice.uri === previous) ? previous : "";
}
