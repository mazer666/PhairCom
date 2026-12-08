/**
 * The focus of the routes and of the skip link (ACC-01, GEN-04).
 *
 * The focus of a keyboard user follows the page:
 *
 * - The skip link leads to the main content of the route that is shown. The
 *   route in the address stays the same, so the link never carries the
 *   person to another page (GEN-04).
 * - A change of the route puts the focus into the main content of the new
 *   route, so the focus never stays in the area that is now hidden and
 *   never lands in a folded away disclosure (ACC-01).
 * - A closed panel gives the focus back to the control that opened it, and
 *   never into a closed disclosure, because a person cannot see a control
 *   that is folded away (ACC-01).
 *
 * Plain DOM work: no network, no storage, no runtime dependency.
 */

import { ROUTE_MAIN_IDS, currentRoute } from "./router.js";
import type { Route } from "./router.js";

/** The class of the skip link of the page. */
const SKIP_LINK_CLASS = ".skip-link";

/** The main element of a route; null when the page does not have it. */
export function mainElementOf(route: Route): HTMLElement | null {
  return document.getElementById(ROUTE_MAIN_IDS[route]);
}

/**
 * True when the element is seen and can take the focus.
 *
 * A control inside a closed disclosure is not seen, so it cannot be the
 * place where the focus lands (ACC-01).
 */
export function isVisible(element: HTMLElement): boolean {
  if (element.hidden === true || element.getAttribute("aria-hidden") === "true") {
    return false;
  }
  if (element.closest("details:not([open])") !== null) {
    return false;
  }
  return element.getClientRects().length > 0;
}

/**
 * Moves the focus into the main content of a route.
 *
 * The main element itself takes the focus, so a screen reader names the
 * area of the page and not a control that may be folded away (ACC-01).
 */
export function focusRouteMain(route: Route): boolean {
  const main = mainElementOf(route);
  if (main === null) {
    return false;
  }
  main.setAttribute("tabindex", "-1");
  main.focus();
  return document.activeElement === main;
}

/**
 * Gives the focus back to the control that opened a panel.
 *
 * When the control is folded away inside a closed disclosure, the summary
 * of that disclosure takes the focus, because it is the visible way back to
 * the control (ACC-01).
 */
export function focusOpener(opener: HTMLElement | null): boolean {
  if (opener === null) {
    return focusRouteMain(currentRoute());
  }
  if (isVisible(opener)) {
    opener.focus();
    return document.activeElement === opener;
  }
  const closed = opener.closest("details:not([open])");
  const summary = closed?.querySelector("summary") ?? null;
  if (summary instanceof HTMLElement) {
    summary.focus();
    return document.activeElement === summary;
  }
  return focusRouteMain(currentRoute());
}

/** Points the skip link to the main content of the route that is shown. */
export function updateSkipLink(route: Route): void {
  const link = document.querySelector<HTMLAnchorElement>(SKIP_LINK_CLASS);
  if (link === null) {
    return;
  }
  link.setAttribute("href", "#" + ROUTE_MAIN_IDS[route]);
  link.setAttribute("aria-controls", ROUTE_MAIN_IDS[route]);
}

/**
 * Connects the skip link with the focus of the route.
 *
 * The link moves the focus into the main content of the route and leaves
 * the address of the page alone, so the route stays the route the person
 * was on (GEN-04, ACC-01).
 */
export function wireSkipLink(): void {
  const link = document.querySelector<HTMLAnchorElement>(SKIP_LINK_CLASS);
  if (link === null) {
    return;
  }
  updateSkipLink(currentRoute());
  link.addEventListener("click", (event) => {
    event.preventDefault();
    focusRouteMain(currentRoute());
  });
}
