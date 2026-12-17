/**
 * The drawing of the whole page.
 *
 * The page shows the state of the application: the language of the
 * interface, the design, the protection of the editor and the parts of the
 * interface. Every part draws itself, so a change of the state reaches the
 * page through one place.
 */

import { protectionStatus } from "../ui/access-policy.js";
import { applyInterfaceLanguage } from "../ui/interface-language.js";
import { renderGuidance } from "../ui/guidance-view.js";
import { element } from "./element.js";
import type { AppContext } from "./app-context.js";
import type { AppViews } from "./views.js";

/**
 * Draws the page again.
 *
 * The parts of the interface draw themselves one after another, so the
 * order of the page stays the same after every change.
 */
export function render(context: AppContext, views: AppViews): void {
  const preferences = context.state.preferences;
  document.documentElement.lang = preferences.locale;
  document.documentElement.dataset["theme"] = preferences.theme;
  applyInterfaceLanguage(document, preferences.locale);
  context.quiet.draw();
  context.statusLine.refresh();
  renderGuidance(document, {
    locale: preferences.locale,
    onMoreHelp: () => views.help.toggleHelp(),
  });
  const status = protectionStatus(preferences, preferences.locale);
  element<HTMLElement>("settings-protection-state").textContent = status.label;
  document.documentElement.dataset["symbolStyle"] = preferences.symbolStyle ?? "outline";
  document.documentElement.dataset["symbolSize"] = preferences.symbolSize ?? "medium";
  document.documentElement.dataset["printSize"] = preferences.printFontSize ?? "medium";
  document.documentElement.dataset["largeTargets"] =
    preferences.largeTargets === true ? "on" : "off";
  views.help.refresh();
  views.board.draw();
  views.prepare.draw();
  views.files.draw();
  views.settings.draw();
  views.updatePath.view.draw();
  views.conflict.draw();
}
