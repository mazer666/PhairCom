/**
 * The topics of the help in English (DOC-01, LAN-01).
 *
 * Every topic of the German base has a title and the same steps in this
 * language, so the help speaks the language of the content of the person.
 * The texts are a draft: no fluent speaker has read them yet (F-03, #29).
 */

import type { HelpTexts } from "./types.js";

/** The topics of the help in English. */
export const EN_HELP: HelpTexts = {
  "help.self.board": {
    title: "My board",
    steps: [
      "Tap or click a cell. The cell is spoken.",
      "The sentence stands below. It stays until you clear it.",
      "With \u201cUndo\u201d you take back the last cell.",
      "With \u201cClear\u201d you empty the whole sentence.",
    ],
  },
  "help.keyboard": {
    title: "With the keyboard",
    steps: [
      "Tab moves from cell to cell.",
      "Enter or the space bar activates the cell that has the focus.",
      "The way back to the home board is always reachable.",
    ],
  },
  "help.support.prepare": {
    title: "Prepare a routine",
    steps: [
      "Open \u201cPrepare\u201d and choose a template.",
      "With \u201cCreate a copy\u201d a copy is made. The template stays unchanged.",
      "Steps can be added, moved, renamed and removed.",
      "The board on the screen does not change because of that.",
    ],
  },
  "help.support.protection": {
    title: "Protect the editor",
    steps: [
      "With \u201cProtect editor\u201d nobody changes something by accident.",
      "Communicating and the way back to the home board stay possible.",
      "You always see a reason when a change is refused.",
    ],
  },
  "help.family.local": {
    title: "What stays on this device",
    steps: [
      "Boards, routines and settings stay on this device.",
      "There is no account, no advertising and no connection to the outside.",
      "If you share a device, you can protect the editor.",
    ],
  },
  "help.restore": {
    title: "Restore a backup",
    steps: [
      "With \u201cExport a backup\u201d you write a file onto the device.",
      "With \u201cImport a backup\u201d you read it back.",
      "Before that you see what would be replaced. With cancel everything stays unchanged.",
    ],
  },
  "help.offline": {
    title: "Work without a network",
    steps: [
      "After the offline preparation the application starts without a connection.",
      "The supply holds only the application itself, not your boards.",
      "Your boards stay in the memory of the page and go nowhere.",
    ],
  },
};
