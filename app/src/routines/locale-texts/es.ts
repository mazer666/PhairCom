/**
 * The Spanish texts of the starter content of the templates (EDU-02).
 *
 * The texts follow the German base step by step, so the order of every
 * routine stays the same in every language. They are a draft: no fluent
 * speaker has reviewed them yet (F-03, #29).
 */

import type { LocaleTexts } from "./types.js";

/** The Spanish texts of the eleven blueprints of the four templates. */
export const ES_TEXTS: LocaleTexts = {
  "template.communication.ich-moechte": {
    title: "Quiero",
    steps: [
      { text: "Quiero eso" },
      { text: "Quiero m\u00e1s" },
      { text: "Quiero menos" },
      { text: "Lo quiero de otra manera" },
    ],
  },
  "template.communication.bitte": {
    title: "Por favor",
    steps: [
      { text: "Ay\u00fadame" },
      { text: "Espera" },
      { text: "Habla m\u00e1s despacio" },
      { text: "Repite" },
    ],
  },
  "template.communication.aussage": {
    title: "Mi mensaje",
    steps: [
      { text: "No" },
      { text: "Gracias" },
      { text: "Me gusta" },
      { text: "Lo digo de otra manera" },
    ],
  },
  "template.now-next.jetzt-danach": {
    title: "Ahora\u2013Despu\u00e9s",
    steps: [
      { text: "Como", prefix: "Ahora" },
      { text: "Ordeno", prefix: "Despu\u00e9s" },
      { text: "Salgo", prefix: "Ahora" },
      { text: "Vuelvo", prefix: "Despu\u00e9s" },
    ],
  },
  "template.now-next.jetzt-danach-kurz": {
    title: "Ahora\u2013Despu\u00e9s, breve",
    steps: [
      { text: "Me lavo", prefix: "Ahora" },
      { text: "Me visto", prefix: "Despu\u00e9s" },
    ],
  },
  "template.now-next.aussage": {
    title: "Ahora\u2013Despu\u00e9s, mi mensaje",
    steps: [
      { text: "No", prefix: "Ahora" },
      { text: "Ay\u00fadame", prefix: "Despu\u00e9s" },
      { text: "Me gusta", prefix: "Ahora" },
      { text: "Quiero m\u00e1s", prefix: "Despu\u00e9s" },
      { text: "Lo digo de otra manera", prefix: "Ahora" },
    ],
  },
  "template.visual-daily-schedule.morgen": {
    title: "Ma\u00f1ana",
    steps: [
      { text: "Me levanto" },
      { text: "Me lavo los dientes" },
      { text: "Me visto" },
      { text: "Desayuno" },
    ],
  },
  "template.visual-daily-schedule.abend": {
    title: "Tarde",
    steps: [
      { text: "Ordeno" },
      { text: "Me lavo los dientes" },
      { text: "Me pongo el pijama" },
    ],
    appended: { text: "Me acuesto" },
  },
  "template.visual-daily-schedule.haende-waschen": {
    title: "Lavarse las manos",
    steps: [
      { text: "Me mojo las manos" },
      { text: "Coge jab\u00f3n" },
      { text: "Enjabono las manos" },
      { text: "Enjuago" },
      { text: "Me seco las manos" },
    ],
  },
  "template.visual-daily-schedule.aussage": {
    title: "Mi mensaje durante el d\u00eda",
    steps: [
      { text: "No" },
      { text: "Ay\u00fadame" },
      { text: "Me gusta" },
      { text: "Quiero m\u00e1s" },
      { text: "Lo digo de otra manera" },
    ],
  },
  "template.choice-board.auswahltafel": {
    title: "Tablero de elecci\u00f3n",
    steps: [
      { text: "S\u00ed" },
      { text: "Gracias" },
      { text: "Quiero" },
      { text: "Por favor" },
      { text: "Terminado" },
      { text: "Lo digo de otra manera" },
    ],
  },
};
