/**
 * The routes of the application (GEN-04).
 *
 * The app has three pages: the communication board, the preparation and the
 * settings. The route stands in the address of the page, so every page has
 * its own address, can be linked and the back button of the browser works,
 * like a route in an app.
 *
 * Pure module apart from the address of the page: it reads the hash, it
 * writes it and it tells the application when it changes.
 */

/** The pages of the application. */
export type Route = "communicate" | "prepare" | "settings";

/** All routes, in the order of the navigation. */
export const ROUTES: readonly Route[] = ["communicate", "prepare", "settings"];

/**
 * The main element of every route (GEN-04).
 *
 * The address of a page names the route, and the main element is the
 * content of that route. The skip link uses this map, so it always leads to
 * the content of the page that is shown (ACC-01).
 */
export const ROUTE_MAIN_IDS: Readonly<Record<Route, string>> = {
  communicate: "workspace-communicate",
  prepare: "workspace-prepare",
  settings: "workspace-settings",
};

/**
 * The route of an address; an unknown address shows the communication board.
 *
 * The address of a page may also name the main element of a route, because
 * the skip link points at it. Such an address keeps the route of that
 * element, so the skip link never carries the person to another page
 * (GEN-04, ACC-01).
 */
export function routeOfHash(hash: string): Route {
  const name = hash.replace(/^#\/?/, "").split(/[/?#]/)[0] ?? "";
  const found = ROUTES.find((route) => route === name);
  if (found !== undefined) {
    return found;
  }
  const byMain = ROUTES.find((route) => ROUTE_MAIN_IDS[route] === name);
  return byMain ?? "communicate";
}

/** The route that is shown right now. */
export function currentRoute(): Route {
  return routeOfHash(typeof window === "undefined" ? "" : window.location.hash);
}

/** Shows a page; the address of the page changes with it. */
export function navigate(route: Route): void {
  if (typeof window === "undefined") {
    return;
  }
  const target = "#/" + route;
  if (window.location.hash === target) {
    return;
  }
  window.location.hash = target;
}

/** Tells the application when the route changes. */
export function onRouteChange(handler: (route: Route) => void): void {
  if (typeof window === "undefined") {
    return;
  }
  window.addEventListener("hashchange", () => {
    handler(currentRoute());
  });
}
