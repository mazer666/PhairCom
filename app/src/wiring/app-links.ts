/**
 * The calls that the parts of the application make among each other.
 *
 * The board has to draw the page again after a change, the settings have to
 * go back to the board, and the page draws the board and the settings
 * again. Those calls form a circle, and the links break it: they are filled
 * while the application starts, before a person can reach a part of it.
 */

import type { Route } from "../ui/router.js";

/** The calls between the parts of the application. */
export interface AppLinks {
  /** Draws the whole page again. */
  render(): void;
  /** Shows one of the pages of the application. */
  go(route: Route): void;
}

/**
 * Creates the links of the application before they are filled.
 *
 * A link that is called before it is filled means that the application was
 * not started properly, so the call stops with a clear error instead of
 * doing nothing quietly.
 */
export function createAppLinks(): AppLinks {
  return {
    render: () => {
      throw new Error("the application is not started yet");
    },
    go: () => {
      throw new Error("the application is not started yet");
    },
  };
}
