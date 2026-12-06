/**
 * The keys that are set right now (D-024).
 *
 * The bindings live in the preferences of the state, so the list of the keys
 * and the key handling always read the same setting.
 */

import { shortcutsOf } from "../core/shortcuts.js";
import type { ShortcutBindings } from "../core/shortcuts.js";
import type { AppContext } from "./app-context.js";

/** The keys that the person chose for the actions. */
export function currentShortcuts(context: AppContext): ShortcutBindings {
  return shortcutsOf(context.state.preferences.shortcuts);
}
