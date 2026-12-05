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

/** The route of an address; an unknown address shows the communication board. */
export function routeOfHash(hash: string): Route {
  const name = hash.replace(/^#\/?/, "").split(/[/?#]/)[0] ?? "";
  const found = ROUTES.find((route) => route === name);
  return found ?? "communicate";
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
