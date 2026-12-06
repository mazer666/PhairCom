/**
 * The pages of the application and the address of the page (GEN-04).
 *
 * The page is chosen by the route, so the address of the page and the
 * visible page always agree. The focus follows the visible page, so a
 * keyboard user is never left in the area that is now hidden.
 */

import { currentRoute, navigate } from "../ui/router.js";
import type { Route } from "../ui/router.js";
import { focusFirst } from "../ui/accessibility.js";
import { element } from "./element.js";
import type { AppContext } from "./app-context.js";
import type { AppLinks } from "./app-links.js";

/** The element of the page that belongs to a route. */
const PAGE_IDS: Readonly<Record<Route, string>> = {
  communicate: "workspace-communicate",
  prepare: "workspace-prepare",
  settings: "workspace-settings",
};

/**
 * Shows one of the pages of the application.
 *
 * The focus follows the visible page, so a keyboard user is never left in
 * the area that is now hidden (GEN-04).
 */
export function showWorkspace(context: AppContext, route: Route): void {
  context.shownRoute = route;
  for (const [name, id] of Object.entries(PAGE_IDS)) {
    element<HTMLElement>(id).hidden = name !== route;
  }
  element<HTMLButtonElement>("open-communicate").setAttribute(
    "aria-current",
    route === "communicate" ? "page" : "false",
  );
  element<HTMLButtonElement>("open-prepare").setAttribute(
    "aria-current",
    route === "prepare" ? "page" : "false",
  );
  focusFirst(element<HTMLElement>(PAGE_IDS[route]), "button, input, select");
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
