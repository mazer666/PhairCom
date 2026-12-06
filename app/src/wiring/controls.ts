/**
 * The controls of the header and the navigation.
 *
 * The buttons of the header lead to the pages of the application and to the
 * help; the navigation keeps the way back to the board.
 */

import { element } from "./element.js";
import type { AppLinks } from "./app-links.js";
import type { AppViews } from "./views.js";

/** Connects the controls of the header and the navigation with the actions. */
export function wireControls(links: AppLinks, views: AppViews): void {
  element<HTMLButtonElement>("open-communicate").addEventListener("click", () => {
    links.go("communicate");
  });
  element<HTMLButtonElement>("open-prepare").addEventListener("click", () => {
    links.go("prepare");
  });
  element<HTMLButtonElement>("return-to-board").addEventListener("click", () => {
    links.go("communicate");
  });
  element<HTMLButtonElement>("open-settings").addEventListener("click", () => {
    links.go("settings");
  });
  element<HTMLButtonElement>("settings-back").addEventListener("click", () => {
    links.go("communicate");
  });
  element<HTMLButtonElement>("open-help").addEventListener("click", () => {
    views.help.toggleHelp();
  });
}
