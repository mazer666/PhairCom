/**
 * The texts of the pilot content in English (COM-01, EDU-02, LAN-01).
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

/** The texts of the pilot content in English. */
export const EN_TEXTS: SeedTexts = {
  boards: {
    "board.pilot.start": {
      title: "Start",
      tiles: {
        "K-05": "Yes",
        "K-06": "Thank you",
        "K-07": "Please",
        "K-08": "I want",
        "K-09": "I would like",
        "K-10": "May I?",
        "K-11": "I like it",
        "K-12": "I do not like it",
        "K-13": "I mean it differently",
        "K-14": "Choice",
        "K-15": "Again",
        "K-16": "Finished",
      },
    },
    "board.pilot.auswahl": {
      title: "Choice",
      tiles: {
        "K-05": "Yes",
        "K-06": "Please",
        "K-07": "Thank you",
        "K-08": "Everyday",
        "K-09": "Back",
      },
    },
    "board.pilot.alltag": {
      title: "Everyday",
      tiles: {
        "K-05": "Eating",
        "K-06": "Drinking",
        "K-07": "Toilet",
        "K-08": "Snack",
        "K-09": "Back",
      },
    },
  },
  routines: {
    "routine.morgen": {
      title: "Morning",
      steps: ["Get up", "Brush my teeth", "Get dressed", "Eat breakfast"],
    },
    "routine.haende-waschen": {
      title: "Washing hands",
      steps: ["Wet my hands", "Soap", "Rub", "Rinse", "Dry my hands"],
    },
    "routine.zahne-putzen": {
      title: "Brushing teeth",
      steps: ["Toothpaste", "Wet the brush", "Brush", "Spit out", "Rinse"],
    },
    "routine.fertig": {
      title: "Finished",
      steps: ["I am finished", "Tidy up", "Next"],
    },
  },
};
