/**
 * The words of the core intents in every language (COM-01, LAN-01).
 *
 * The meaning of a core intent is carried by its symbol, not by its word.
 * The word is what the person reads and hears, so every language needs its
 * own word for every intent.
 *
 * The German words are the pilot content and the fallback of the pilot
 * profile. The other words are a draft: no fluent speaker has reviewed
 * them yet (F-03, #29).
 *
 * Pure data: no DOM, no storage, no network.
 */

import type { Locale } from "./types.js";
import type { CoreIntent } from "./core-intent-ids.js";

/** The word of every core intent in every language. */
export const CORE_INTENT_LABELS_BY_LOCALE: Readonly<
  Record<Locale, Readonly<Record<CoreIntent, string>>>
> = {
  "de-AT": { no: "Nein", stop: "Stopp", help: "Hilfe", pause: "Pause" },
  en: { no: "No", stop: "Stop", help: "Help", pause: "Pause" },
  fr: { no: "Non", stop: "Stop", help: "Aide", pause: "Pause" },
  it: { no: "No", stop: "Stop", help: "Aiuto", pause: "Pausa" },
  es: { no: "No", stop: "Parar", help: "Ayuda", pause: "Pausa" },
};

/**
 * The word of a core intent in a language.
 *
 * A language without its own word falls back to the German pilot content,
 * so a cell is never left without a word.
 */
export function coreIntentLabel(intent: CoreIntent, locale: Locale): string {
  return CORE_INTENT_LABELS_BY_LOCALE[locale]?.[intent]
    ?? CORE_INTENT_LABELS_BY_LOCALE["de-AT"][intent];
}
