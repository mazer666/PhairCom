/**
 * Visible notices (REL-03, LOC-03, PRV-02).
 *
 * A condition that the user has to know is shown as text and announced by a
 * screen reader; it never blocks the communication board.
 */

export function showNotice(element: HTMLElement, message: string): void {
  element.textContent = message;
  element.hidden = false;
}

export function clearNotice(element: HTMLElement): void {
  element.textContent = "";
  element.hidden = true;
}
