/**
 * The list of the keys in the help area (D-024, DOC-01).
 *
 * The list shows the key that is really set, so it changes with the
 * configuration. It lives in the help area and not on a page of its own, so
 * the help keeps one place and nothing covers the board.
 *
 * Plain DOM work: no network, no storage, no runtime dependency.
 */

import { SHORTCUT_ACTIONS } from "../core/shortcuts.js";
import type { ShortcutAction, ShortcutBindings } from "../core/shortcuts.js";
import { bindingLabel } from "./shortcut-labels.js";
import { text } from "./texts.js";
import type { TextKey } from "./texts.js";

/** The catalogue key of the name of every action. */
const ACTION_KEYS: Record<ShortcutAction, TextKey> = {
  speak: "action.speak",
  clear: "action.clear",
  back: "action.back",
  home: "action.home",
  communicate: "action.communicate",
  prepare: "action.prepare",
  help: "action.help",
  settings: "action.settings",
};

/** Draws the list of the keys into the container. */
export function renderShortcutSheet(
  container: HTMLElement,
  bindings: ShortcutBindings,
  locale: string,
): void {
  container.replaceChildren();
  const heading = document.createElement("h3");
  heading.textContent = text("shortcut.list", locale);
  container.append(heading);

  const list = document.createElement("dl");
  list.className = "shortcut-sheet";
  for (const action of SHORTCUT_ACTIONS) {
    const name = document.createElement("dt");
    name.textContent = text(ACTION_KEYS[action], locale);
    const key = document.createElement("dd");
    const chip = document.createElement("kbd");
    chip.textContent = bindingLabel(bindings[action], locale);
    key.append(chip);
    list.append(name, key);
  }
  container.append(list);
}
