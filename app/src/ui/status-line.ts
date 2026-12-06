/**
 * The status line of the interface (D-030).
 *
 * The page shows one slim line with the state of the application. The full
 * texts wait until the line is opened, so the board is not covered by
 * messages. A condition that the person has to know is announced by a
 * screen reader, and it never blocks the communication board
 * (REL-03, LOC-03).
 *
 * Plain DOM work: no network, no storage, no runtime dependency.
 */

import { text } from "./texts.js";

/** How urgent a condition is. */
export type StatusLevel = "info" | "warn";

/** One condition of the application. */
export interface StatusEntry {
  /** The place of the condition; it names the element of the list. */
  id: string;
  /** The text of the condition. */
  text: string;
  /** How urgent the condition is. */
  level: StatusLevel;
}

/** The line with the state of the application. */
export interface StatusLine {
  /** Writes the conditions into the line. */
  set(entries: readonly StatusEntry[]): void;
  /** Writes the texts of the line again, after a change of the language. */
  refresh(): void;
  /** Adds one condition or replaces the one with the same name. */
  update(entry: StatusEntry): void;
  /** Removes one condition. */
  remove(id: string): void;
}

/** The element of the page, or an error when it is missing. */
function need<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

/** What the line needs from the page. */
export interface StatusLineOptions {
  /** The interface language of the texts (LAN-01). */
  locale(): string;
}

/**
 * The short text of the line: the first sentence of the condition.
 *
 * A long reason would fill the whole width of the page, and the page is the
 * place where the board is.
 */
export function summaryOf(message: string): string {
  const sentence = /^.*?[.!?](\s|$)/.exec(message);
  return sentence === null ? message : sentence[0].trim();
}

/**
 * Writes the conditions of the application into one line.
 *
 * The conditions keep their order. The line shows the first condition that
 * needs attention, otherwise the one that came last; the list behind the
 * button shows all of them.
 */
export function createStatusLine(options: StatusLineOptions): StatusLine {
  const root = need<HTMLElement>("status-line");
  const summary = need<HTMLElement>("status-summary");
  const toggle = need<HTMLButtonElement>("status-toggle");
  const details = need<HTMLElement>("status-details");
  let entries: StatusEntry[] = [];

  /** The condition that the line shows. */
  function leading(): StatusEntry | undefined {
    const urgent = entries.find((entry) => entry.level === "warn");
    return urgent ?? entries[entries.length - 1];
  }

  /** Writes the list of the conditions. */
  function drawDetails(): void {
    details.replaceChildren(
      ...entries.map((entry) => {
        const item = document.createElement("li");
        item.id = entry.id;
        item.textContent = entry.text;
        return item;
      }),
    );
  }

  /** Writes the label of the button, which depends on the state of the list. */
  function refresh(): void {
    const open = !details.hidden;
    toggle.textContent = text(open ? "status.less" : "status.more", options.locale());
  }

  /** Writes the line itself. */
  function draw(): void {
    const leadingEntry = leading();
    if (leadingEntry === undefined) {
      root.hidden = true;
      return;
    }
    root.hidden = false;
    root.dataset["level"] = entries.some((entry) => entry.level === "warn") ? "warn" : "info";
    summary.textContent = summaryOf(leadingEntry.text);
    drawDetails();
    refresh();
  }

  function set(next: readonly StatusEntry[]): void {
    entries = [...next];
    draw();
  }

  function update(entry: StatusEntry): void {
    entries = [...entries.filter((known) => known.id !== entry.id), entry];
    draw();
  }

  function remove(id: string): void {
    entries = entries.filter((entry) => entry.id !== id);
    draw();
  }

  toggle.addEventListener("click", () => {
    const open = details.hidden;
    details.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    refresh();
  });

  set([]);
  return { set, update, remove, refresh };
}
