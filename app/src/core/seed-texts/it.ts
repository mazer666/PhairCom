/**
 * The texts of the pilot content in Italian (COM-01, EDU-02, LAN-01).
 *
 * The catalogue follows the German seed cell by cell and step by step, so
 * the structure of a board and the order of the steps stay the same in every
 * language. The texts are a draft: no fluent speaker has read them yet
 * (F-03, #29).
 *
 * The four core utterances of a board are not in the catalogue: their word
 * comes from the core intents, so the meaning and the word stay together.
 */

import type { SeedTexts } from "./types.js";

/** The texts of the pilot content in Italian. */
export const IT_TEXTS: SeedTexts = {
  boards: {
    "board.pilot.start": {
      title: "Inizio",
      tiles: {
        "K-05": "Sì",
        "K-06": "Grazie",
        "K-07": "Per favore",
        "K-08": "Voglio",
        "K-09": "Vorrei",
        "K-10": "Posso?",
        "K-11": "Mi piace",
        "K-12": "Non mi piace",
        "K-13": "Lo dico in un altro modo",
        "K-14": "Scelta",
        "K-15": "Un’altra volta",
        "K-16": "Ho finito",
      },
    },
    "board.pilot.auswahl": {
      title: "Scelta",
      tiles: {
        "K-05": "Sì",
        "K-06": "Per favore",
        "K-07": "Grazie",
        "K-08": "Quotidiano",
        "K-09": "Indietro",
      },
    },
    "board.pilot.alltag": {
      title: "Quotidiano",
      tiles: {
        "K-05": "Mangiare",
        "K-06": "Bere",
        "K-07": "Toilette",
        "K-08": "Merenda",
        "K-09": "Indietro",
      },
    },
  },
  routines: {
    "routine.morgen": {
      title: "Mattino",
      steps: ["Mi alzo", "Mi lavo i denti", "Mi vesto", "Faccio colazione"],
    },
    "routine.haende-waschen": {
      title: "Lavarsi le mani",
      steps: ["Mi bagno le mani", "Sapone", "Insono", "Risciacquo", "Asciugo le mani"],
    },
    "routine.zahne-putzen": {
      title: "Lavarsi i denti",
      steps: ["Dentifricio", "Bagnare lo spazzolino", "Spazzolare", "Sputare", "Risciacquare"],
    },
    "routine.fertig": {
      title: "Ho finito",
      steps: ["Ho finito", "Metto in ordine", "Avanti"],
    },
  },
};
