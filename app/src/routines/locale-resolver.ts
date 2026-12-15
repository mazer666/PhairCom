/**
 * The language of the starter content of the templates (EDU-02, LAN-01).
 *
 * The German blueprints are the base of the library. The resolver gives
 * every blueprint the words of the chosen language and says which language
 * the words are really in:
 *
 * - A blueprint with a translation in the chosen language keeps that
 *   language.
 * - A blueprint without a translation falls back to the base language, and
 *   the routine then carries the base locale, so the print preview names
 *   the language the content really is in (F-03).
 * - A translation with another number of steps is treated as missing, so
 *   the order of the routine never changes silently.
 *
 * The meaning of a step stays with the base, because a meaning is the same
 * in every language and only the word for it changes (COM-05).
 *
 * Pure module: no DOM, no storage, no network.
 */

import { TEXT_INTENTS } from "./communication-intents.js";
import { blueprintsFor } from "./blueprints/index.js";
import { BASE_CONTENT_LOCALE, textsOf } from "./locale-texts/index.js";
import type { BlueprintStep, LocalizedBlueprint, RoutineBlueprint } from "./blueprint.js";
import type { LocaleTexts } from "./locale-texts/index.js";
import type { Locale } from "../core/types.js";

/**
 * The id of a routine in a language.
 *
 * The German base keeps its id, so the routines that exist today stay the
 * same. Every other language gets its own id, so the routine of one
 * language never replaces the routine of another language and both can live
 * in the list of the person.
 */
function blueprintIdOf(baseId: string, locale: Locale): string {
  return locale === BASE_CONTENT_LOCALE ? baseId : baseId + "." + locale;
}

/** The intention of a step of the base, when the step expresses one. */
function intentOf(step: BlueprintStep): BlueprintStep["intent"] {
  return TEXT_INTENTS[step.text];
}

/** The blueprint of the base, so the resolver can fall back to it. */
function asBase(blueprint: LocalizedBlueprint | RoutineBlueprint): RoutineBlueprint {
  return {
    id: blueprint.id,
    title: blueprint.title,
    steps: blueprint.steps,
    appended: blueprint.appended,
    coreFirst: blueprint.coreFirst,
  };
}

/**
 * The blueprint with the words of the chosen language.
 *
 * The blueprint keeps the structure of the base: the ids, the order of the
 * steps and the appended step stay the same in every language.
 */
export function resolveBlueprint(
  blueprint: RoutineBlueprint,
  locale: Locale,
  catalogue: LocaleTexts = textsOf(locale),
): LocalizedBlueprint {
  const base = asBase(blueprint);
  if (locale === BASE_CONTENT_LOCALE) {
    return { ...base, steps: [...base.steps], locale, translated: true };
  }
  const entry = catalogue[base.id];
  if (entry === undefined || entry.steps.length !== base.steps.length) {
    return { ...base, steps: [...base.steps], locale: BASE_CONTENT_LOCALE, translated: false };
  }
  const steps = base.steps.map((step, index) => {
    const text = entry.steps[index];
    if (text === undefined) {
      return step;
    }
    return {
      text: text.text,
      prefix: text.prefix ?? step.prefix,
      intent: intentOf(step),
    };
  });
  return {
    ...base,
    id: blueprintIdOf(base.id, locale),
    title: entry.title,
    steps,
    appended: entry.appended ?? base.appended,
    locale,
    translated: true,
  };
}

/** The blueprints of a template with the words of the chosen language. */
export function localizedBlueprintsFor(
  templateId: string,
  locale: Locale,
): LocalizedBlueprint[] {
  return blueprintsFor(templateId).map((blueprint) => resolveBlueprint(blueprint, locale));
}

/** The blueprints of a template that fell back to the base language. */
export function untranslatedBlueprints(
  templateId: string,
  locale: Locale,
): string[] {
  return localizedBlueprintsFor(templateId, locale)
    .filter((blueprint) => !blueprint.translated)
    .map((blueprint) => blueprint.id);
}
