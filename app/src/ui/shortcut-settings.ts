/**
 * The list of the keyboard shortcuts in the settings (D-024, LOC-01).
 *
 * The keys are changed in one place: the section "Bedienung" of the
 * settings. Every action shows the key that is really set, a person can
 * record a new one, and a key of the browser or a key that another action
 * already uses is refused with a sentence in plain words.
 *
 * The list is a plain view: it changes the settings and tells the
 * application, and it decides nothing else.
 */

import {
  SHORTCUT_ACTIONS,
  bindingOf,
  conflicts,
  isReserved,
  shortcutsOf,
} from "../core/shortcuts.js";
import type { KeyPress, ShortcutAction } from "../core/shortcuts.js";
import type { Preferences } from "../core/types.js";
import { bindingLabel } from "./shortcut-labels.js";
import { text } from "./texts.js";
import type { TextKey } from "./texts.js";

/** The action whose key is recorded right now. */
let recording: ShortcutAction | null = null;

/** True while a key is recorded; the application keeps its hands off then. */
export function isRecording(): boolean {
  return recording !== null;
}

/** What the settings page needs to show and change the keys. */
export interface ShortcutSettingsOptions {
  /** The settings of the application. */
  preferences(): Preferences;
  /** Changes the settings of the application. */
  change(update: Partial<Preferences>): void;
  /** Shows a message to the person. */
  notify(message: string): void;
  /** The interface language of the texts (LAN-01). */
  locale(): string;
}

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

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

/** The name of an action, for the refusal of a key. */
function actionLabel(action: ShortcutAction, locale: string): string {
  return text(ACTION_KEYS[action], locale);
}

/** The press of a key, as the browser reports it. */
function pressOf(event: KeyboardEvent): KeyPress {
  return {
    key: event.key,
    altKey: event.altKey,
    ctrlKey: event.ctrlKey,
    shiftKey: event.shiftKey,
    metaKey: event.metaKey,
  };
}

/**
 * The list of the keys in the settings.
 *
 * The returned object draws the list again; the application calls it after
 * every change of the state.
 */
export function createShortcutSettings(options: ShortcutSettingsOptions): { draw(): void } {
  const container = element<HTMLDivElement>("settings-shortcuts");

  /** Writes the key of an action into the state. */
  function save(action: ShortcutAction, binding: string): void {
    const current = shortcutsOf(options.preferences().shortcuts);
    const next = { ...current, [action]: binding };
    const clash = conflicts(next).find((entry) => entry.action === action);
    if (clash !== undefined) {
      options.notify(
        text("shortcut.conflict", options.locale()) +
          " " +
          actionLabel(clash.other, options.locale()),
      );
      return;
    }
    if (isReserved(binding)) {
      options.notify(text("shortcut.reserved", options.locale()));
      return;
    }
    options.change({ shortcuts: { ...next } });
  }

  /** Takes the next key press as the new key of an action. */
  function record(event: KeyboardEvent): void {
    const action = recording;
    if (action === null) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (event.key === "Escape") {
      recording = null;
      draw();
      return;
    }
    const binding = bindingOf(pressOf(event));
    recording = null;
    save(action, binding);
    draw();
  }

  /** Draws the list of the actions with their keys. */
  function draw(): void {
    const locale = options.locale();
    const bindings = shortcutsOf(options.preferences().shortcuts);
    container.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = text("shortcut.title", locale);
    container.append(heading);

    const list = document.createElement("ul");
    list.className = "shortcut-list";
    for (const action of SHORTCUT_ACTIONS) {
      const item = document.createElement("li");
      const name = document.createElement("span");
      name.className = "shortcut-name";
      name.textContent = actionLabel(action, locale);
      const key = document.createElement("kbd");
      key.className = "shortcut-key";
      key.textContent = bindingLabel(bindings[action], locale);
      const change = document.createElement("button");
      change.type = "button";
      change.className = "shortcut-change";
      change.textContent =
        recording === action ? text("shortcut.record", locale) : text("shortcut.change", locale);
      change.addEventListener("click", () => {
        recording = recording === action ? null : action;
        draw();
      });
      item.append(name, key, change);
      list.append(item);
    }
    container.append(list);

    const hint = document.createElement("p");
    hint.className = "settings-hint";
    hint.textContent = text("shortcut.hint", locale);
    container.append(hint);

    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "shortcut-reset";
    reset.textContent = text("shortcut.reset", locale);
    reset.addEventListener("click", () => {
      recording = null;
      options.change({ shortcuts: undefined });
      draw();
    });
    container.append(reset);
  }

  document.addEventListener("keydown", record, true);
  draw();
  return { draw };
}
