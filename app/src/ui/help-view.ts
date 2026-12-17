/**
 * Rendering of the help (DOC-01).
 *
 * The help is a panel, not a dialog that blocks the board: the person can
 * read it and go back to the communication without closing anything
 * (GEN-04).
 *
 * The chrome of the help and its topics speak the same language, because a
 * step names a control of the interface (D-053).
 */

import type { Locale } from "../core/types.js";
import type { ShortcutBindings } from "../core/shortcuts.js";
import type { HelpRole, HelpTopic } from "./help.js";
import { helpForRole, helpRoleKey } from "./help.js";
import { renderShortcutSheet } from "./shortcut-sheet.js";
import { text } from "./texts.js";

export interface HelpViewOptions {
  /** Called when the person closes the help. */
  onClose(): void;
  /** Called when the person picks another role. */
  onRole(role: HelpRole): void;
  /** The interface language of the chrome and of the topics (D-053). */
  locale: string;
  /** The keys that are set right now; the list shows them (D-024). */
  shortcuts?: ShortcutBindings;
}

/**
 * Draws the help into the container.
 *
 * The role is chosen with a list of buttons, so the help works with the
 * keyboard and without a pointer (ACC-01).
 */
export function renderHelp(
  container: HTMLElement,
  topics: readonly HelpTopic[],
  options: HelpViewOptions,
): void {
  container.replaceChildren();

  const heading = document.createElement("h2");
  heading.textContent = text("help.title", options.locale);
  container.append(heading);

  const roles = document.createElement("div");
  roles.className = "help-roles";
  roles.setAttribute("role", "group");
  roles.setAttribute("aria-label", text("help.roleLabel", options.locale));
  for (const role of ["self", "support", "family"] as const) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text(helpRoleKey(role), options.locale);
    button.addEventListener("click", () => options.onRole(role));
    roles.append(button);
  }
  container.append(roles);

  for (const topic of topics) {
    const section = document.createElement("section");
    section.className = "help-topic";
    section.dataset["helpTopic"] = topic.id;

    const title = document.createElement("h3");
    title.textContent = topic.title;
    section.append(title);

    const list = document.createElement("ol");
    list.className = "help-steps";
    for (const step of topic.steps) {
      const item = document.createElement("li");
      item.textContent = step;
      list.append(item);
    }
    section.append(list);
    container.append(section);
  }

  if (options.shortcuts !== undefined) {
    const sheet = document.createElement("section");
    sheet.className = "help-shortcuts";
    renderShortcutSheet(sheet, options.shortcuts, options.locale);
    container.append(sheet);
  }

  const close = document.createElement("button");
  close.type = "button";
  close.textContent = text("help.close", options.locale);
  close.addEventListener("click", () => options.onClose());
  container.append(close);
}

/** The topics of a role in one language, ready for the rendering (D-053). */
export function topicsForRole(role: HelpRole, locale: Locale): HelpTopic[] {
  return helpForRole(role, locale);
}
