/**
 * The voice of the device and the picture of a symbol (COM-04, AUD-01, SYM-01).
 *
 * The speech uses a voice that the device offers locally, so no text leaves
 * the device. The picture of a symbol is written in the format that the
 * person chose for the session.
 */

import { saveSymbolPicture } from "../ui/symbol-download.js";
import { symbolStyleOf } from "../ui/symbol-settings.js";
import type { SymbolFileFormat } from "../ui/session-settings.js";
import type { PrepareWorkspace } from "../ui/prepare-workspace.js";
import { offerableVoices, selectVoice, voiceStatus } from "../speech/voice-policy.js";
import type { AppContext } from "./app-context.js";
import { notify } from "./app-actions.js";

/** Speaks a text with the local voice that the person chose (COM-04, AUD-01). */
export function speak(context: AppContext, text: string): void {
  const voices = offerableVoices(context.speech.voices());
  const chosen = selectVoice(voices, context.state.preferences.speechVoiceUri);
  if (voices.length === 0) {
    context.statusLine.update({
      id: "app-notice",
      text: voiceStatus(context.speech.voices()).message,
      level: "warn",
    });
    return;
  }
  context.speech.speak(text, chosen?.uri, context.state.preferences.speechRate ?? 1);
}

/**
 * Saves the picture of the symbol that is chosen in the editor (SYM-01).
 *
 * The format of the file comes from the settings of the session, so the
 * person chooses it for the file that is written now.
 */
export async function savePicture(
  context: AppContext,
  prepare: PrepareWorkspace,
  format: SymbolFileFormat,
): Promise<void> {
  const conceptId = prepare.cells.selectedConcept();
  if (conceptId === null) {
    notify(context, "Es ist kein Symbol ausgewählt. Suchen Sie zuerst ein Symbol in der Vorbereitung.");
    return;
  }
  const concept = context.state.packs[0]?.concepts.find((entry) => entry.id === conceptId);
  const label = concept?.label ?? conceptId;
  const name = await saveSymbolPicture(
    conceptId,
    label,
    symbolStyleOf(context.state.preferences),
    format,
  );
  const message = name === "" ? "Das Symbolbild konnte nicht gespeichert werden." : "Symbolbild gespeichert: " + name;
  notify(context, message);
}
