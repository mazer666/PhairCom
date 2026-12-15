/**
 * Template library of the M1 application (EDU-02, COM-05).
 *
 * This module is the public surface of the library. The content lives in
 * small modules behind it: the descriptors of the templates, the
 * communication intentions, the blueprints of the four template families
 * and the functions that build, prepare and switch routines.
 *
 * The library offers the four templates of the requirement: everyday
 * communication, «Jetzt–Danach», the visual daily schedule and the choice
 * board. Every template carries its own starter content in Austrian German
 * (de-AT), written age neutral, without school terms and without names, so
 * adults, children and families work with the same templates (EDU-02,
 * GEN-01).
 *
 * Every template carries at least one utterance per intention, so a person
 * can reject, ask, comment, wish and correct with every template (COM-05).
 *
 * The library is pure: it builds routines with the routine domain and never
 * touches storage, the DOM or the network. The caller owns the state and
 * decides what to do with the returned list.
 *
 * Invariants:
 * - Routines are always built with the domain functions of `core/routine.ts`,
 *   never as hand written objects, so step ids and revisions follow the
 *   domain rules.
 * - Switching a template never changes the routine the person works on. The
 *   new template only appears as additional, separate routines (EDU-02).
 * - Preparing a routine produces a copy with new step ids; the original
 *   stays unchanged (EDU-04, GEN-02).
 */

export { TEMPLATES, templateIds } from "./template-descriptors.js";
export type { TemplateDescriptor, TemplateId } from "./template-descriptors.js";

export { COMMUNICATION_INTENTS } from "./communication-intents.js";
export { templateIntents } from "./template-intents.js";

export { starterRoutinesFor } from "./starter-routines.js";
export {
  localizedBlueprintsFor,
  resolveBlueprint,
  untranslatedBlueprints,
} from "./locale-resolver.js";
export { BASE_CONTENT_LOCALE, LOCALE_TEXTS, textsOf } from "./locale-texts/index.js";
export type { BlueprintText, LocaleTexts, StepText } from "./locale-texts/index.js";
export { switchTemplate } from "./template-switch.js";
export { prepareRoutine } from "./prepare-routine.js";
export type { PreparedRoutine } from "./prepare-routine.js";
