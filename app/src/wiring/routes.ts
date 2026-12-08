/**
 * The pages of the application and the address of the page (GEN-04).
 *
 * The page is chosen by the route, so the address of the page and the
 * visible page always agree. The focus follows the visible page, so a
 * keyboard user is never left in the area that is now hidden.
 */

import { ROUTE_MAIN_IDS, currentRoute, navigate } from "../ui/router.js";
import type { Route } from "../ui/router.js";
import { focusRouteMain, updateSkipLink } from "../ui/route-focus.js";
import { element } from "./element.js";
import type { AppContext } from "./app-context.js";
import type { AppLinks } from "./app-links.js";

/** What a change of the route does to the focus. */
export interface ShowOptions {
  /**
   * True when the focus moves into the main content of the page.
   *
   * The first page of the application keeps the focus where the browser
   * put it, because a page that loads does not take the focus away from
   * the person (ACC-01).
   */
  moveFocus?: boolean;
}

/**
 * Shows one of the pages of the application.
 *
 * The focus follows the visible page, so a keyboard user is never left in
 * the area that is now hidden (GEN-04). The focus lands in the main
 * content of the page and never in a folded away disclosure, because a
 * person cannot use a control that is closed (ACC-01).
 */
export function showWorkspace(
  context: AppContext,
  route: Route,
  options: ShowOptions = {},
): void {
  context.shownRoute = route;
  for (const id of Object.values(ROUTE_MAIN_IDS)) {
    element<HTMLElement>(id).hidden = id !== ROUTE_MAIN_IDS[route];
  }
  element<HTMLButtonElement>("open-communicate").setAttribute(
    "aria-current",
    route === "communicate" ? "page" : "false",
  );
  element<HTMLButtonElement>("open-prepare").setAttribute(
    "aria-current",
    route === "prepare" ? "page" : "false",
  );
  updateSkipLink(route);
  if (options.moveFocus !== false) {
    focusRouteMain(route);
  }
}

/**
 * Shows a page and writes it into the address of the page.
 *
 * The page appears at once, so a person never waits for the address to
 * change; the back button of the browser then walks the same way back.
 */
export function go(context: AppContext, links: AppLinks, route: Route): void {
  showWorkspace(context, route);
  links.render();
  navigate(route);
}

/** The route that the address of the page names right now. */
export function currentPage(): Route {
  return currentRoute();
}
