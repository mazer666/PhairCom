/**
 * The question mark of the interface (D-024).
 *
 * The explanation opens next to the control, only one at a time, and closes
 * with the escape key or with a click outside. The button is in the tab
 * order, so the explanation is reachable without a pointer (ACC-01).
 *
 * Plain DOM work: no network, no storage, no runtime dependency.
 */

/** The button whose explanation is open right now. */
let openButton: HTMLButtonElement | null = null;

/** A counter that keeps the ids of the panels apart. */
let counter = 0;

/**
 * Closes the explanation that is open, if there is one.
 *
 * When the focus was inside the explanation, it goes back to the question
 * mark, because a hidden panel cannot hold the focus (ACC-01).
 */
export function closeDisclosure(): void {
  if (openButton === null) {
    return;
  }
  const button = openButton;
  const panel = document.getElementById(button.getAttribute("aria-controls") ?? "");
  const focusInside = panel !== null && panel.contains(document.activeElement);
  button.setAttribute("aria-expanded", "false");
  if (panel !== null) {
    panel.hidden = true;
  }
  openButton = null;
  if (focusInside) {
    button.focus();
  }
}

/**
 * Connects a question mark with the explanation it opens.
 *
 * The button carries the state with `aria-expanded`, and the panel is
 * named with `aria-controls`, so a screen reader announces whether the
 * explanation is open.
 */
export function createDisclosure(button: HTMLButtonElement, panel: HTMLElement): void {
  counter = counter + 1;
  if (panel.id === "") {
    panel.id = "guide-panel-" + counter;
  }
  button.setAttribute("aria-controls", panel.id);
  button.setAttribute("aria-expanded", "false");
  panel.hidden = true;

  button.addEventListener("click", () => {
    const wasOpen = button.getAttribute("aria-expanded") === "true";
    closeDisclosure();
    if (wasOpen) {
      return;
    }
    button.setAttribute("aria-expanded", "true");
    panel.hidden = false;
    openButton = button;
  });

  document.addEventListener("click", (event) => {
    if (openButton !== button) {
      return;
    }
    const target = event.target as Node | null;
    if (target !== null && (panel.contains(target) || button.contains(target))) {
      return;
    }
    closeDisclosure();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && openButton === button) {
      closeDisclosure();
    }
  });
}
