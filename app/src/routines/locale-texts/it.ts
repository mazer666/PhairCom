/**
 * The Italian texts of the starter content of the templates (EDU-02).
 *
 * The texts follow the German base step by step, so the order of every
 * routine stays the same in every language. They are a draft: no fluent
 * speaker has reviewed them yet (F-03, #29).
 */

import type { LocaleTexts } from "./types.js";

/** The Italian texts of the eleven blueprints of the four templates. */
export const IT_TEXTS: LocaleTexts = {
  "template.communication.ich-moechte": {
    title: "Voglio",
    steps: [
      { text: "Voglio quello" },
      { text: "Voglio di pi\u00f9" },
      { text: "Voglio di meno" },
      { text: "Lo voglio diverso" },
    ],
  },
  "template.communication.bitte": {
    title: "Per favore",
    steps: [
      { text: "Aiutami" },
      { text: "Aspetta" },
      { text: "Parla pi\u00f9 lentamente" },
      { text: "Ripeti" },
    ],
  },
  "template.communication.aussage": {
    title: "Il mio messaggio",
    steps: [
      { text: "No" },
      { text: "Grazie" },
      { text: "Mi piace" },
      { text: "Lo dico in un altro modo" },
    ],
  },
  "template.now-next.jetzt-danach": {
    title: "Ora\u2013Poi",
    steps: [
      { text: "Mangio", prefix: "Ora" },
      { text: "Metto in ordine", prefix: "Poi" },
      { text: "Esco", prefix: "Ora" },
      { text: "Torno", prefix: "Poi" },
    ],
  },
  "template.now-next.jetzt-danach-kurz": {
    title: "Ora\u2013Poi, breve",
    steps: [
      { text: "Mi lavo", prefix: "Ora" },
      { text: "Mi vesto", prefix: "Poi" },
    ],
  },
  "template.now-next.aussage": {
    title: "Ora\u2013Poi, il mio messaggio",
    steps: [
      { text: "No", prefix: "Ora" },
      { text: "Aiutami", prefix: "Poi" },
      { text: "Mi piace", prefix: "Ora" },
      { text: "Voglio di pi\u00f9", prefix: "Poi" },
      { text: "Lo dico in un altro modo", prefix: "Ora" },
    ],
  },
  "template.visual-daily-schedule.morgen": {
    title: "Mattino",
    steps: [
      { text: "Mi alzo" },
      { text: "Mi lavo i denti" },
      { text: "Mi vesto" },
      { text: "Faccio colazione" },
    ],
  },
  "template.visual-daily-schedule.abend": {
    title: "Sera",
    steps: [
      { text: "Metto in ordine" },
      { text: "Mi lavo i denti" },
      { text: "Metto il pigiama" },
    ],
    appended: { text: "Vado a letto" },
  },
  "template.visual-daily-schedule.haende-waschen": {
    title: "Lavarsi le mani",
    steps: [
      { text: "Mi bagno le mani" },
      { text: "Prendo il sapone" },
      { text: "Insono le mani" },
      { text: "Risciacquo" },
      { text: "Asciugo le mani" },
    ],
  },
  "template.visual-daily-schedule.aussage": {
    title: "Il mio messaggio durante la giornata",
    steps: [
      { text: "No" },
      { text: "Aiutami" },
      { text: "Mi piace" },
      { text: "Voglio di pi\u00f9" },
      { text: "Lo dico in un altro modo" },
    ],
  },
  "template.choice-board.auswahltafel": {
    title: "Tabellone delle scelte",
    steps: [
      { text: "S\u00ec" },
      { text: "Grazie" },
      { text: "Voglio" },
      { text: "Per favore" },
      { text: "Ho finito" },
      { text: "Lo dico in un altro modo" },
    ],
  },
};
