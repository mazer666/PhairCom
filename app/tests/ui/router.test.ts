/**
 * The route of an address and the focus of the routes (GEN-04, ACC-01).
 *
 * The address of a page names the route, and the main element of a route
 * is the content of that page. An address that names the main element of a
 * route keeps that route, so the skip link never carries the person to
 * another page.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import { ROUTE_MAIN_IDS, routeOfHash } from "../../src/ui/router.js";

test("the address of a page names the page", () => {
  assert.equal(routeOfHash("#/communicate"), "communicate");
  assert.equal(routeOfHash("#/prepare"), "prepare");
  assert.equal(routeOfHash("#/settings"), "settings");
});

test("an unknown address shows the communication board (negative case)", () => {
  assert.equal(routeOfHash(""), "communicate");
  assert.equal(routeOfHash("#/unknown"), "communicate");
});

test("the address of the main element keeps the route of that element", () => {
  assert.equal(routeOfHash("#workspace-communicate"), "communicate");
  assert.equal(routeOfHash("#workspace-prepare"), "prepare");
  assert.equal(routeOfHash("#workspace-settings"), "settings");
});

test("every route has its own main element", () => {
  const ids = Object.values(ROUTE_MAIN_IDS);
  assert.equal(new Set(ids).size, ids.length, "every route has its own element");
  assert.equal(ids.length, 3, "the application has three pages");
});
