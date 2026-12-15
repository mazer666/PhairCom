/**
 * The texts of the pilot content in Spanish (COM-01, EDU-02, LAN-01).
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

/** The texts of the pilot content in Spanish. */
export const ES_TEXTS: SeedTexts = {
  boards: {
    "board.pilot.start": {
      title: "Inicio",
      tiles: {
        "K-05": "Sí",
        "K-06": "Gracias",
        "K-07": "Por favor",
        "K-08": "Quiero",
        "K-09": "Quisiera",
        "K-10": "¿Puedo?",
        "K-11": "Me gusta",
        "K-12": "No me gusta",
        "K-13": "Lo digo de otra manera",
        "K-14": "Elección",
        "K-15": "Otra vez",
        "K-16": "Terminado",
      },
    },
    "board.pilot.auswahl": {
      title: "Elección",
      tiles: {
        "K-05": "Sí",
        "K-06": "Por favor",
        "K-07": "Gracias",
        "K-08": "Cada día",
        "K-09": "Atrás",
      },
    },
    "board.pilot.alltag": {
      title: "Cada día",
      tiles: {
        "K-05": "Comer",
        "K-06": "Beber",
        "K-07": "Baño",
        "K-08": "Merienda",
        "K-09": "Atrás",
      },
    },
  },
  routines: {
    "routine.morgen": {
      title: "Mañana",
      steps: ["Me levanto", "Me lavo los dientes", "Me visto", "Desayuno"],
    },
    "routine.haende-waschen": {
      title: "Lavarse las manos",
      steps: ["Me mojo las manos", "Jabón", "Frotar", "Enjuagar", "Me seco las manos"],
    },
    "routine.zahne-putzen": {
      title: "Cepillarse los dientes",
      steps: ["Pasta de dientes", "Mojar el cepillo", "Cepillar", "Escupir", "Enjuagar"],
    },
    "routine.fertig": {
      title: "Terminado",
      steps: ["He terminado", "Ordenar", "Siguiente"],
    },
  },
};
