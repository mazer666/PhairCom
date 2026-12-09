/**
 * The voice of the device and the picture of a symbol (COM-04, AUD-01, SYM-01).
 *
 * The speech uses a voice that the device offers locally, so no text leaves
 * the device. The picture of a symbol is written in the format that the
 * person chose for the session.
 *
 * The adapter decides which voice may speak; this module reports the
 * refusal in the line of the application and leaves the sentence bar alone,
 * so a person still sees what was said when the device stays quiet
 * (COM-04, REL-03).
 */

import { saveSymbolPicture } from "../ui/symbol-download.js";
import { symbolStyleOf } from "../ui/symbol-settings.js";
import type { SymbolFileFormat } from "../ui/session-settings.js";
import type { PrepareWorkspace } from "../ui/prepare-workspace.js";
import { refusalNotice } from "../speech/refusal-notice.js";
import type { SpeechResult } from "../core/ports.js";
import type { AppContext } from "./app-context.js";
import { boardOfNavigation, notify } from "./app-actions.js";

/** The language of the utterance: the language of the board that is spoken. */
function utteranceLanguage(context: AppContext): string {
  return boardOfNavigation(context)?.locale ?? context.state.preferences.contentLocale;
}

/** Speaks a text with the local voice of the device (COM-04, AUD-01). */
export function speak(context: AppContext, text: string): void {
  const result = context.speech.speak({
    text,
    lang: utteranceLanguage(context),
    voiceUri: context.state.preferences.speechVoiceUri,
    rate: context.state.preferences.speechRate ?? 1,
  });
  reportRefusal(context, result);
}

/**
 * Names the reason of a refusal in the line of the application.
 *
 * The sentence bar keeps its text; only the notice says that nothing was
 * spoken, so the person knows why the board stayed quiet (REL-03).
 */
function reportRefusal(context: AppContext, result: SpeechResult): void {
  if (result.spoken) {
    context.statusLine.remove("speech-notice");
    return;
  }
  const notice = refusalNotice(result.refusal ?? "no-local-voice", context.state.preferences.locale);
  if (notice === null) {
    return;
  }
  context.statusLine.update({ id: "speech-notice", text: notice, level: "warn" });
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
