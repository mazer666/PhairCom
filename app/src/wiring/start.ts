/**
 * The start of the program.
 *
 * The modules of the application are wired here and the page is shown for
 * the first time. The order matters: the parts of the interface need the
 * state and the links between them, and only then the page is drawn.
 */

import { startOfflinePreparation } from "../adapters/offline.js";
import { startNavigation } from "../ui/board-navigation.js";
import { OFFLINE_READY_CONFIRMATION } from "../ui/offline.js";
import { currentRoute, onRouteChange } from "../ui/router.js";
import { wireSkipLink } from "../ui/route-focus.js";
import { voiceStatus } from "../speech/voice-policy.js";
import { createAppContext } from "./app-context.js";
import type { AppContext } from "./app-context.js";
import { createAppLinks } from "./app-links.js";
import type { AppLinks } from "./app-links.js";
import { wireControls } from "./controls.js";
import { currentPage, go, showWorkspace } from "./routes.js";
import { render } from "./render.js";
import { wireShortcuts } from "./shortcuts.js";
import { createViews } from "./views.js";
import type { AppViews } from "./views.js";

/**
 * Starts the application.
 *
 * The page is drawn once, so the person sees the board that was left open
 * before, and the address of the page follows the page that is shown.
 */
export function startApplication(): void {
  const context = createAppContext();
  const links = createAppLinks();
  const views = createViews(context, links);

  links.render = () => render(context, views);
  links.go = (route) => go(context, links, route);

  wireControls(links, views);
  wireShortcuts(context, links, views);
  wireSkipLink();
  showFirstPage(context, links, views);
  prepareOffline(context, views);
}

/**
 * Shows the page that the address of the page names.
 *
 * The board that was left open before starts the application, so a person
 * finds the same board again (GEN-04).
 */
function showFirstPage(context: AppContext, links: AppLinks, views: AppViews): void {
  const start = startNavigation(context.state);
  if (start.ok) {
    context.navigation = start.navigation;
  }

  onRouteChange(() => {
    const route = currentRoute();
    if (route === context.shownRoute) {
      return;
    }
    showWorkspace(context, route);
    links.render();
  });

  // The first page keeps the focus where the browser put it: a page that
  // loads does not take the focus away from the person (ACC-01).
  showWorkspace(context, currentPage(), { moveFocus: false });
  links.render();

  window.speechSynthesis.addEventListener("voiceschanged", () => {
    views.settings.draw();
  });
}

/**
 * The preparation of the application for the offline use (PLT-02).
 *
 * The page stays usable while the preparation runs, and the state of the
 * update path is read once so that the settings can show it (REL-07).
 */
function prepareOffline(context: AppContext, views: AppViews): void {
  startOfflinePreparation((status) => {
    context.statusLine.update({
      id: "offline-notice",
      text: status.notice ?? OFFLINE_READY_CONFIRMATION,
      level: status.state === "failed" ? "warn" : "info",
    });
  });

  void views.updatePath.refresh();

  const startup = voiceStatus(context.speech.voices());
  if (!startup.usable) {
    context.statusLine.update({ id: "app-notice", text: startup.message, level: "warn" });
  }
}
