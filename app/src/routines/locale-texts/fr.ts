/**
 * The French texts of the starter content of the templates (EDU-02).
 *
 * The texts follow the German base step by step, so the order of every
 * routine stays the same in every language. They are a draft: no fluent
 * speaker has reviewed them yet (F-03, #29).
 */

import type { LocaleTexts } from "./types.js";

/** The French texts of the eleven blueprints of the four templates. */
export const FR_TEXTS: LocaleTexts = {
  "template.communication.ich-moechte": {
    title: "Je veux",
    steps: [
      { text: "Je veux \u00e7a" },
      { text: "Je veux plus" },
      { text: "Je veux moins" },
      { text: "Je veux autrement" },
    ],
  },
  "template.communication.bitte": {
    title: "S\u0027il te pla\u00eet",
    steps: [
      { text: "Aide-moi" },
      { text: "Attends" },
      { text: "Parle plus lentement" },
      { text: "R\u00e9p\u00e8te" },
    ],
  },
  "template.communication.aussage": {
    title: "Mon message",
    steps: [
      { text: "Non" },
      { text: "Merci" },
      { text: "J\u0027aime bien" },
      { text: "Je le dis autrement" },
    ],
  },
  "template.now-next.jetzt-danach": {
    title: "Maintenant\u2013Ensuite",
    steps: [
      { text: "Je mange", prefix: "Maintenant" },
      { text: "Je range", prefix: "Ensuite" },
      { text: "Je sors", prefix: "Maintenant" },
      { text: "Je reviens", prefix: "Ensuite" },
    ],
  },
  "template.now-next.jetzt-danach-kurz": {
    title: "Maintenant\u2013Ensuite, court",
    steps: [
      { text: "Je me lave", prefix: "Maintenant" },
      { text: "Je m\u0027habille", prefix: "Ensuite" },
    ],
  },
  "template.now-next.aussage": {
    title: "Maintenant\u2013Ensuite, mon message",
    steps: [
      { text: "Non", prefix: "Maintenant" },
      { text: "Aide-moi", prefix: "Ensuite" },
      { text: "J\u0027aime bien", prefix: "Maintenant" },
      { text: "Je veux plus", prefix: "Ensuite" },
      { text: "Je le dis autrement", prefix: "Maintenant" },
    ],
  },
  "template.visual-daily-schedule.morgen": {
    title: "Matin",
    steps: [
      { text: "Je me l\u00e8ve" },
      { text: "Je me brosse les dents" },
      { text: "Je m\u0027habille" },
      { text: "Je prends le petit-d\u00e9jeuner" },
    ],
  },
  "template.visual-daily-schedule.abend": {
    title: "Soir",
    steps: [
      { text: "Je range" },
      { text: "Je me brosse les dents" },
      { text: "Je mets mon pyjama" },
    ],
    appended: { text: "Je vais au lit" },
  },
  "template.visual-daily-schedule.haende-waschen": {
    title: "Se laver les mains",
    steps: [
      { text: "Je mouille mes mains" },
      { text: "Je prends du savon" },
      { text: "Je savonne mes mains" },
      { text: "Je rince" },
      { text: "Je m\u0027essuie les mains" },
    ],
  },
  "template.visual-daily-schedule.aussage": {
    title: "Mon message pendant la journ\u00e9e",
    steps: [
      { text: "Non" },
      { text: "Aide-moi" },
      { text: "J\u0027aime bien" },
      { text: "Je veux plus" },
      { text: "Je le dis autrement" },
    ],
  },
  "template.choice-board.auswahltafel": {
    title: "Tableau de choix",
    steps: [
      { text: "Oui" },
      { text: "Merci" },
      { text: "Je veux" },
      { text: "S\u0027il te pla\u00eet" },
      { text: "Termin\u00e9" },
      { text: "Je le dis autrement" },
    ],
  },
};
