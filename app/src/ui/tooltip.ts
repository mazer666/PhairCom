/**
 * The tooltip of the interface (D-024).
 *
 * A tooltip repeats nothing that is important: it appears for a device with
 * a precise pointer and when the control has the focus, and it disappears
 * with the pointer, with the focus and with the escape key. It is never the
 * only place of an information, so nothing depends on a mouse.
 *
 * Plain DOM work: no network, no storage, no runtime dependency.
 */

/** How long the pointer rests on the control before the tooltip appears. */
export const TOOLTIP_DELAY = 300;

export interface TooltipHandle {
  /** Removes the tooltip from the page. */
  destroy(): void;
}

/** A counter that keeps the ids of the tooltips apart. */
let counter = 0;

/**
 * True when the device knows a hovering pointer.
 *
 * On a device with a finger there is no hovering, so no tooltip is built at
 * all; the explanation of the question mark is the way there (D-024).
 */
export function hasHoverPointer(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(hover: hover)").matches;
}

/** Puts the tooltip under the control and keeps it inside the window. */
function place(tooltip: HTMLElement, trigger: HTMLElement): void {
  const rect = trigger.getBoundingClientRect();
  tooltip.style.top = rect.bottom + 8 + "px";
  tooltip.style.left = Math.max(8, rect.left) + "px";
  const room = window.innerWidth - tooltip.offsetWidth - 8;
  if (rect.left > room) {
    tooltip.style.left = Math.max(8, room) + "px";
  }
}

/**
 * Builds the tooltip of a control.
 *
 * The text is read every time the tooltip appears, so a change of the
 * interface language is visible at once (LAN-01).
 */
export function attachTooltip(trigger: HTMLElement, getText: () => string): TooltipHandle | null {
  if (!hasHoverPointer()) {
    return null;
  }
  counter = counter + 1;
  const tooltip = document.createElement("div");
  tooltip.className = "tooltip";
  tooltip.id = "tooltip-" + counter;
  tooltip.setAttribute("role", "tooltip");
  tooltip.hidden = true;
  document.body.append(tooltip);
  trigger.setAttribute("aria-describedby", tooltip.id);

  let timer: number | undefined;

  function hide(): void {
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timer = undefined;
    }
    tooltip.hidden = true;
  }

  function show(): void {
    tooltip.textContent = getText();
    tooltip.hidden = false;
    place(tooltip, trigger);
  }

  trigger.addEventListener("mouseenter", () => {
    timer = window.setTimeout(show, TOOLTIP_DELAY);
  });
  trigger.addEventListener("mouseleave", hide);
  trigger.addEventListener("focus", show);
  trigger.addEventListener("blur", hide);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      hide();
    }
  });

  return {
    destroy(): void {
      hide();
      tooltip.remove();
      trigger.removeAttribute("aria-describedby");
    },
  };
}
