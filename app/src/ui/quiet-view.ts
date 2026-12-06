/**
 * The quiet mode of the page (D-032).
 *
 * The header of the page can be hidden, so the communication board stands
 * alone on the screen. The switch stays in the navigation, which is always
 * visible, so the header can never be lost. The state belongs to the running
 * session and is not written: a shared device does not stay quiet after the
 * session (LOC-03).
 *
 * Plain DOM work: no network, no storage, no runtime dependency.
 */

import { text } from "./texts.js";
import type { SessionSettings } from "./session-settings.js";

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

/** What the quiet mode needs from the application. */
export interface QuietViewOptions {
  /** The settings of the running session. */
  session(): SessionSettings;
  /** The language of the interface (LAN-01). */
  locale(): string;
  /** Changes the setting of the session. */
  onChange(hidden: boolean): void;
}

/** The quiet mode of the page. */
export interface QuietView {
  /** Writes the state of the header into the page. */
  draw(): void;
}

/**
 * Wires the switch that hides the header.
 *
 * The button names the action it does now, so a person always knows whether
 * the header is there or not.
 */
export function createQuietView(options: QuietViewOptions): QuietView {
  const header = element<HTMLElement>("app-header");
  const button = element<HTMLButtonElement>("toggle-header");
  const caption = button.querySelector<HTMLElement>(".visually-hidden");

  function draw(): void {
    const hidden = options.session().quietHeader;
    header.hidden = hidden;
    button.setAttribute("aria-pressed", String(hidden));
    const label = text(hidden ? "button.showHeader" : "button.hideHeader", options.locale());
    button.setAttribute("aria-label", label);
    if (caption !== null) {
      caption.textContent = label;
    }
  }

  button.addEventListener("click", () => {
    options.onChange(!options.session().quietHeader);
    draw();
  });

  draw();
  return { draw };
}
