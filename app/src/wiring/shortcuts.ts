/**
 * The keyboard shortcuts of the application (ACC-01, D-024).
 *
 * The keys are the ones the person chose, at most eight, and none of them a
 * key of the browser. A field that has the focus keeps its own keys, a
 * button keeps its own space key, and while a key is recorded the
 * application keeps its hands off, so nothing happens twice.
 */

import { actionOf } from "../core/shortcuts.js";
import type { KeyPress, ShortcutAction } from "../core/shortcuts.js";
import { isRecording } from "../ui/shortcut-settings.js";
import { element } from "./element.js";
import type { AppContext } from "./app-context.js";
import type { AppLinks } from "./app-links.js";
import { currentShortcuts } from "./shortcut-bindings.js";
import type { AppViews } from "./views.js";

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

/** Carries out the action of a key (ACC-01). */
function runShortcut(links: AppLinks, views: AppViews, action: ShortcutAction): void {
  switch (action) {
    case "speak":
      if (views.board.text() !== "") {
        views.board.speak();
      }
      return;
    case "clear":
      views.board.clear();
      return;
    case "back":
      element<HTMLButtonElement>("back-one").click();
      return;
    case "home":
      element<HTMLButtonElement>("return-home").click();
      return;
    case "communicate":
      links.go("communicate");
      return;
    case "prepare":
      links.go("prepare");
      return;
    case "help":
      views.help.toggleHelp();
      return;
    case "settings":
      links.go("settings");
      return;
  }
}

/** Connects the keyboard shortcuts of the application (ACC-01, D-024). */
export function wireShortcuts(
  context: AppContext,
  links: AppLinks,
  views: AppViews,
): void {
  document.addEventListener("keydown", (event) => {
    if (context.state.preferences.keyboardShortcuts === false) {
      return;
    }
    if (isRecording()) {
      return;
    }
    const target = event.target as HTMLElement | null;
    const tag = target?.tagName ?? "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
      return;
    }
    const press = pressOf(event);
    const action = actionOf(press, currentShortcuts(context));
    if (action === null) {
      return;
    }
    if ((press.key === " " || press.key === "Enter") && tag === "BUTTON") {
      return;
    }
    event.preventDefault();
    runShortcut(links, views, action);
  });
}
