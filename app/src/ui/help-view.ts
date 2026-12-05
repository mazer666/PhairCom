/**
 * Rendering of the help (DOC-01).
 *
 * The help is a panel, not a dialog that blocks the board: the person can
 * read it and go back to the communication without closing anything
 * (GEN-04).
 */

import type { HelpRole, HelpTopic } from "./help.js";
import { helpForRole, helpRoleTitle } from "./help.js";

export interface HelpViewOptions {
  /** Called when the person closes the help. */
  onClose(): void;
  /** Called when the person picks another role. */
  onRole(role: HelpRole): void;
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
  heading.textContent = "Hilfe";
  container.append(heading);

  const roles = document.createElement("div");
  roles.className = "help-roles";
  roles.setAttribute("role", "group");
  roles.setAttribute("aria-label", "Rolle wählen");
  for (const role of ["self", "support", "family"] as const) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = helpRoleTitle(role);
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

  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "Hilfe schließen";
  close.addEventListener("click", () => options.onClose());
  container.append(close);
}

/** The topics of a role, ready for the rendering. */
export function topicsForRole(role: HelpRole): HelpTopic[] {
  return helpForRole(role);
}