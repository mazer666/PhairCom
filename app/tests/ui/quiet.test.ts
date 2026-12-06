import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_SESSION_SETTINGS,
  resetSessionSettings,
  sessionSettings,
  setQuietHeader,
} from "../../src/ui/session-settings.js";

test("a session starts with the header of the page visible", () => {
  resetSessionSettings();
  assert.equal(sessionSettings().quietHeader, false);
  assert.equal(DEFAULT_SESSION_SETTINGS.quietHeader, false);
});

test("the header can be hidden and shown again (D-032)", () => {
  resetSessionSettings();
  setQuietHeader(true);
  assert.equal(sessionSettings().quietHeader, true);
  setQuietHeader(false);
  assert.equal(sessionSettings().quietHeader, false);
});

test("the quiet mode is gone with the session and is never written", () => {
  resetSessionSettings();
  setQuietHeader(true);
  resetSessionSettings();
  assert.equal(sessionSettings().quietHeader, false);
});
