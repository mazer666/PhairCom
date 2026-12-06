/**
 * The blueprints of the four templates, addressed by template id.
 *
 * The lookup throws for an unknown template, so a wrong id never leads to
 * an empty board (EDU-02).
 */

import { RoutineError } from "../../core/routine.js";
import type { RoutineBlueprint } from "../blueprint.js";
import type { TemplateId } from "../template-descriptors.js";
import { choiceBoardBlueprints } from "./choice-board.js";
import { communicationBlueprints } from "./communication.js";
import { dailyScheduleBlueprints } from "./daily-schedule.js";
import { nowNextBlueprints } from "./now-next.js";

/** The blueprints of a template. */
export function blueprintsFor(templateId: string): RoutineBlueprint[] {
  switch (templateId as TemplateId) {
    case "communication":
      return communicationBlueprints();
    case "now-next":
      return nowNextBlueprints();
    case "visual-daily-schedule":
      return dailyScheduleBlueprints();
    case "choice-board":
      return choiceBoardBlueprints();
    default:
      throw new RoutineError("template \"" + templateId + "\" is unknown");
  }
}
