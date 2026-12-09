/**
 * The way to stop a read that takes long (INT-03, LOC-03).
 *
 * While a file is read, the interface shows a button that stops the read,
 * and the escape key stops it as well. The person can therefore stop a file
 * that takes long, without leaving the board (INT-03).
 *
 * The key is only taken when a read is running; otherwise the escape key
 * keeps the meaning it has in the application (ACC-01).
 */

import { cancelRunningIntake, onIntakeState } from "./file-intake.js";

/** The element of the page, or an error when it is missing. */
function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

/** Connects the button and the escape key with the running read. */
export function createIntakeCancel(): void {
  const button = element<HTMLButtonElement>("cancel-intake");
  button.addEventListener("click", () => {
    cancelRunningIntake();
  });
  onIntakeState((running) => {
    button.hidden = !running;
  });
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !cancelRunningIntake()) {
        return;
      }
      // The read is stopped, so the key belongs to the read and not to the
      // shortcut of the application (ACC-01).
      event.preventDefault();
      event.stopPropagation();
    },
    true,
  );
}
