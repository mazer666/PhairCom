/**
 * Tests of the settings of the application (GEN-04, SYM-01, LOC-03).
 *
 * The tests read the pure parts of the settings: the route of a page, the
 * drawing values of the symbols and the values of the session. They do not
 * open a browser, because these parts carry no DOM.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import { routeOfHash } from "../../src/ui/router.js";
import { symbolSizeOf, symbolStyleOf } from "../../src/ui/symbol-settings.js";
import {
  DEFAULT_SESSION_SETTINGS,
  resetSessionSettings,
  sessionSettings,
  setSessionFormat,
} from "../../src/ui/session-settings.js";
import type { Preferences } from "../../src/core/types.js";

/** The settings of the application, with the values of the test. */
function preferences(update: Partial<Preferences> = {}): Preferences {
  return {
    locale: "de-AT",
    contentLocale: "de-AT",
    theme: "hell",
    protectedEditor: false,
    ...update,
  };
}

test("the address of the page names the page", () => {
  assert.equal(routeOfHash("#/settings"), "settings");
  assert.equal(routeOfHash("#/prepare"), "prepare");
  assert.equal(routeOfHash("#/communicate"), "communicate");
  assert.equal(routeOfHash(""), "communicate", "an empty address shows the board");
  assert.equal(routeOfHash("#/unknown"), "communicate", "an unknown address shows the board");
});

test("the drawings follow the settings of the application", () => {
  assert.equal(symbolStyleOf(preferences()), "fill", "the filled style is the default");
  assert.equal(symbolStyleOf(preferences({ symbolStyle: "outline" })), "outline");
  assert.equal(symbolSizeOf(preferences()), 40, "the middle size is the default");
  assert.ok(symbolSizeOf(preferences({ symbolSize: "small" })) < symbolSizeOf(preferences()));
  assert.ok(symbolSizeOf(preferences({ symbolSize: "large" })) > symbolSizeOf(preferences()));
});

test("the values of the session are not written with the data", () => {
  resetSessionSettings();
  assert.equal(sessionSettings().symbolFormat, DEFAULT_SESSION_SETTINGS.symbolFormat);
  setSessionFormat("png");
  assert.equal(sessionSettings().symbolFormat, "png", "the session holds the new value");
  resetSessionSettings();
  assert.equal(sessionSettings().symbolFormat, "svg", "the session starts over");
});
