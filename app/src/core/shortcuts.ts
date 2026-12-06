/**
 * The model of the keyboard shortcuts (D-024).
 *
 * The plan allows at most eight keys, each with a single meaning, and none
 * of them a key of the browser. Every key can be changed by the person, the
 * change is checked against the keys of the browser and against the other
 * actions, and the whole set can be switched off as a whole.
 *
 * The module is plain data and text: no DOM, no runtime dependency, so the
 * rules can be checked without a browser.
 */

/** The actions that a key can trigger. */
export const SHORTCUT_ACTIONS = [
  "speak",
  "clear",
  "back",
  "home",
  "communicate",
  "prepare",
  "help",
  "settings",
] as const;

/** One action of the interface. */
export type ShortcutAction = (typeof SHORTCUT_ACTIONS)[number];

/** The keys that belong to the browser and may not be taken. */
export const RESERVED_BINDINGS: readonly string[] = [
  "F5",
  "F11",
  "F12",
  "Ctrl+T",
  "Ctrl+W",
  "Ctrl+N",
  "Ctrl+R",
  "Ctrl+S",
  "Ctrl+F",
  "Ctrl+O",
  "Ctrl+P",
  "Ctrl+Shift+I",
  "Ctrl+Shift+J",
  "Alt+Tab",
  "Meta+T",
  "Meta+W",
  "Meta+N",
  "Meta+R",
  "Meta+S",
  "Meta+F",
  "Meta+O",
  "Meta+P",
];

/** The key of every action in the default state of the application. */
export const DEFAULT_SHORTCUTS: Readonly<Record<ShortcutAction, string>> = {
  speak: "Space",
  clear: "Escape",
  back: "Alt+ArrowLeft",
  home: "Alt+ArrowRight",
  communicate: "Alt+C",
  prepare: "Alt+V",
  help: "F1",
  settings: "Alt+S",
};

/** The bindings of every action. */
export type ShortcutBindings = Readonly<Record<ShortcutAction, string>>;

/** The press of a key, as the browser reports it. */
export interface KeyPress {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

/** The name of a key, as it is written down. */
export function keyName(key: string): string {
  if (key === " " || key === "Spacebar") {
    return "Space";
  }
  if (key === "Esc") {
    return "Escape";
  }
  return key.length === 1 ? key.toUpperCase() : key;
}

/** The binding of a press, with the modifiers in a fixed order. */
export function bindingOf(press: KeyPress): string {
  const parts: string[] = [];
  if (press.metaKey) {
    parts.push("Meta");
  }
  if (press.ctrlKey) {
    parts.push("Ctrl");
  }
  if (press.altKey) {
    parts.push("Alt");
  }
  if (press.shiftKey) {
    parts.push("Shift");
  }
  parts.push(keyName(press.key));
  return parts.join("+");
}

/** True when a press has the binding. */
export function matches(binding: string, press: KeyPress): boolean {
  return bindingOf(press) === binding;
}

/** True when a binding is a key of the browser and may not be taken. */
export function isReserved(binding: string): boolean {
  return RESERVED_BINDINGS.includes(binding);
}

/** The binding of every action, with the default for the ones that are not set. */
export function shortcutsOf(stored: Readonly<Record<string, string>> | undefined): ShortcutBindings {
  const result = { ...DEFAULT_SHORTCUTS } as Record<ShortcutAction, string>;
  if (stored === undefined) {
    return result;
  }
  for (const action of SHORTCUT_ACTIONS) {
    const value = stored[action];
    if (typeof value === "string" && value !== "") {
      result[action] = value;
    }
  }
  return result;
}

/** Two actions with the same key. */
export interface ShortcutConflict {
  /** The action that was changed. */
  action: ShortcutAction;
  /** The key that is already used. */
  binding: string;
  /** The action that uses the key already. */
  other: ShortcutAction;
}

/** The keys that two actions would share. */
export function conflicts(bindings: ShortcutBindings): ShortcutConflict[] {
  const found: ShortcutConflict[] = [];
  const used = new Map<string, ShortcutAction>();
  for (const action of SHORTCUT_ACTIONS) {
    const binding = bindings[action];
    const other = used.get(binding);
    if (other !== undefined) {
      found.push({ action, binding, other });
      continue;
    }
    used.set(binding, action);
  }
  return found;
}

/** The action of a press, or null when no action has this key. */
export function actionOf(press: KeyPress, bindings: ShortcutBindings): ShortcutAction | null {
  const binding = bindingOf(press);
  for (const action of SHORTCUT_ACTIONS) {
    if (bindings[action] === binding) {
      return action;
    }
  }
  return null;
}
