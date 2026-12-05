/**
 * Public surface of the template library (EDU-02).
 *
 * The barrel keeps one import path for the templates, so the interface and
 * the tests never reach into the files behind it.
 */

export {
  TEMPLATES,
  prepareRoutine,
  starterRoutinesFor,
  switchTemplate,
  templateIds,
} from "./library.js";
export type {
  PreparedRoutine,
  TemplateDescriptor,
  TemplateId,
} from "./library.js";
