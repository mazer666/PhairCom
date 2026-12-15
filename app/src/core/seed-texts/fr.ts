/**
 * The texts of the pilot content in French (COM-01, EDU-02, LAN-01).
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

/** The texts of the pilot content in French. */
export const FR_TEXTS: SeedTexts = {
  boards: {
    "board.pilot.start": {
      title: "Départ",
      tiles: {
        "K-05": "Oui",
        "K-06": "Merci",
        "K-07": "S’il te plaît",
        "K-08": "Je veux",
        "K-09": "Je voudrais",
        "K-10": "Je peux ?",
        "K-11": "J’aime bien",
        "K-12": "Je n’aime pas",
        "K-13": "Je le dis autrement",
        "K-14": "Choix",
        "K-15": "Encore une fois",
        "K-16": "Terminé",
      },
    },
    "board.pilot.auswahl": {
      title: "Choix",
      tiles: {
        "K-05": "Oui",
        "K-06": "S’il te plaît",
        "K-07": "Merci",
        "K-08": "Quotidien",
        "K-09": "Retour",
      },
    },
    "board.pilot.alltag": {
      title: "Quotidien",
      tiles: {
        "K-05": "Manger",
        "K-06": "Boire",
        "K-07": "Toilettes",
        "K-08": "Goûter",
        "K-09": "Retour",
      },
    },
  },
  routines: {
    "routine.morgen": {
      title: "Matin",
      steps: ["Je me lève", "Je me brosse les dents", "Je m’habille", "Je prends le petit-déjeuner"],
    },
    "routine.haende-waschen": {
      title: "Se laver les mains",
      steps: ["Je mouille mes mains", "Savon", "Frotter", "Rincer", "Je m’essuie les mains"],
    },
    "routine.zahne-putzen": {
      title: "Brossage des dents",
      steps: ["Dentifrice", "Mouiller la brosse", "Brosser", "Cracher", "Rincer"],
    },
    "routine.fertig": {
      title: "Terminé",
      steps: ["J’ai fini", "Ranger", "Suite"],
    },
  },
};
