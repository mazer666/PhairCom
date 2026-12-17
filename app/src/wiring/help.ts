/**
 * The help area of the page (DOC-01, D-032).
 *
 * The help is a panel next to the board and not a dialog that blocks it:
 * the person can read it and go back to the communication without closing
 * anything. The button in the header names the state with the attribute
 * aria-expanded, so the help can be hidden again without leaving the page.
 *
 * The focus goes back to the button of the header when the help closes, so
 * a keyboard user is never left in a panel that is now hidden (ACC-01).
 *
 * The help speaks the language of the interface (D-053): a step names a
 * control of the interface, so the panel names the controls that are really
 * on the screen. The content language does not change the help (LAN-01).
 */

import { focusFirst } from "../ui/accessibility.js";
import { renderHelp, topicsForRole } from "../ui/help-view.js";
import { element } from "./element.js";
import type { AppContext } from "./app-context.js";
import { currentShortcuts } from "./shortcut-bindings.js";

/** The help of the application. */
export interface HelpPanel {
  /** Opens the help area or closes it again. */
  toggleHelp(): void;
  /** Draws the help again when it is open (D-053). */
  refresh(): void;
}

/**
 * Wires the help area.
 *
 * The role that the person chooses decides the topics; the list of the keys
 * shows the shortcuts that are set right now (D-024).
 */
export function createHelp(context: AppContext): HelpPanel {
  const helpPanel = element<HTMLElement>("help-panel");
  const helpButton = element<HTMLButtonElement>("open-help");

  /** Gives the focus back to the button that opens the help (ACC-01). */
  function restoreFocus(): void {
    helpButton.focus();
  }

  /** Draws the help of the role that is chosen (DOC-01). */
  function drawHelp(): void {
    const locale = context.state.preferences.locale;
    renderHelp(helpPanel, topicsForRole(context.helpRole, locale), {
      shortcuts: currentShortcuts(context),
      onClose: () => {
        context.helpOpen = false;
        helpPanel.hidden = true;
        helpButton.setAttribute("aria-expanded", "false");
        restoreFocus();
      },
      onRole: (role) => {
        context.helpRole = role;
        drawHelp();
      },
      locale,
    });
  }

  /**
   * Draws the help again when it is open, so a change of the language of the
   * interface reaches the topics of the open panel (D-053).
   */
  function refresh(): void {
    if (!context.helpOpen) {
      return;
    }
    drawHelp();
  }

  /** Opens the help area or closes it again (DOC-01, D-032). */
  function toggleHelp(): void {
    context.helpOpen = !context.helpOpen;
    helpPanel.hidden = !context.helpOpen;
    helpButton.setAttribute("aria-expanded", String(context.helpOpen));
    if (!context.helpOpen) {
      restoreFocus();
      return;
    }
    drawHelp();
    focusFirst(helpPanel, "button");
  }

  return { toggleHelp, refresh };
}
