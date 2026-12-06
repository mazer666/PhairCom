import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_SHORTCUTS,
  SHORTCUT_ACTIONS,
  actionOf,
  bindingOf,
  conflicts,
  isReserved,
  matches,
  shortcutsOf,
} from "../../src/core/shortcuts.js";
import type { KeyPress } from "../../src/core/shortcuts.js";

function press(
  key: string,
  modifiers: Partial<Omit<KeyPress, "key">> = {},
): KeyPress {
  return {
    key,
    altKey: modifiers.altKey ?? false,
    ctrlKey: modifiers.ctrlKey ?? false,
    shiftKey: modifiers.shiftKey ?? false,
    metaKey: modifiers.metaKey ?? false,
  };
}

test("a press becomes a binding with a fixed order of the modifiers", () => {
  assert.equal(bindingOf(press(" ")), "Space");
  assert.equal(bindingOf(press("Escape")), "Escape");
  assert.equal(bindingOf(press("c", { altKey: true })), "Alt+C");
  assert.equal(bindingOf(press("ArrowLeft", { altKey: true })), "Alt+ArrowLeft");
  assert.equal(bindingOf(press("t", { ctrlKey: true, shiftKey: true })), "Ctrl+Shift+T");
});

test("a binding matches the press that belongs to it", () => {
  assert.ok(matches("Alt+C", press("c", { altKey: true })));
  assert.ok(!matches("Alt+C", press("c")));
  assert.ok(!matches("Alt+V", press("c", { altKey: true })));
});

test("the keys of the browser may not be taken", () => {
  assert.ok(isReserved("F5"));
  assert.ok(isReserved("Ctrl+T"));
  assert.ok(!isReserved("Alt+C"));
});

test("the defaults cover every action", () => {
  for (const action of SHORTCUT_ACTIONS) {
    assert.ok(DEFAULT_SHORTCUTS[action] !== "", "the action has no key: " + action);
  }
  assert.equal(DEFAULT_SHORTCUTS.speak, "Space");
  assert.equal(DEFAULT_SHORTCUTS.clear, "Escape");
});

test("a stored key replaces the default of its action", () => {
  const bindings = shortcutsOf({ speak: "F2" });
  assert.equal(bindings.speak, "F2");
  assert.equal(bindings.clear, "Escape");
  assert.equal(shortcutsOf(undefined).speak, "Space");
});

test("two actions with the same key are found", () => {
  const found = conflicts({ ...DEFAULT_SHORTCUTS, clear: "Space" });
  assert.equal(found.length, 1);
  const first = found[0];
  assert.ok(first !== undefined, "the conflict is found");
  assert.equal(first.action, "clear");
  assert.equal(first.other, "speak");
  assert.deepEqual(conflicts(DEFAULT_SHORTCUTS), []);
});

test("the action of a press is found", () => {
  assert.equal(actionOf(press(" "), DEFAULT_SHORTCUTS), "speak");
  assert.equal(actionOf(press("Escape"), DEFAULT_SHORTCUTS), "clear");
  assert.equal(actionOf(press("F9"), DEFAULT_SHORTCUTS), null);
});
