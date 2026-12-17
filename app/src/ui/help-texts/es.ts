/**
 * The topics of the help in Spanish (DOC-01, LAN-01).
 *
 * Every topic of the German base has a title and the same steps in this
 * language, so the help speaks the language of the content of the person.
 * The texts are a draft: no fluent speaker has read them yet (F-03, #29).
 */

import type { HelpTexts } from "./types.js";

/** The topics of the help in Spanish. */
export const ES_HELP: HelpTexts = {
  "help.self.board": {
    title: "Mi tablero",
    steps: [
      "Toca o haz clic en una casilla. La casilla se dice en voz alta.",
      "La frase está abajo. Se queda hasta que la vacíes.",
      "Con « Deshacer » retomas la última casilla.",
      "Con « Vaciar » vacías toda la frase.",
    ],
  },
  "help.keyboard": {
    title: "Con el teclado",
    steps: [
      "Tab pasa de casilla en casilla.",
      "Intro o la barra espaciadora activa la casilla que tiene el foco.",
      "El camino de vuelta al tablero principal siempre está disponible.",
    ],
  },
  "help.support.prepare": {
    title: "Preparar una rutina",
    steps: [
      "Abre « Preparar » y elige una plantilla.",
      "Con « Crear una copia » se crea una copia. La plantilla no cambia.",
      "Los pasos se pueden añadir, mover, renombrar y quitar.",
      "El tablero de la pantalla no cambia por eso.",
    ],
  },
  "help.support.protection": {
    title: "Proteger el editor",
    steps: [
      "Con « Proteger el editor » nadie cambia algo por error.",
      "Comunicar y el camino de vuelta al tablero principal siguen siendo posibles.",
      "Siempre ves un motivo cuando se rechaza un cambio.",
    ],
  },
  "help.family.local": {
    title: "Qué se queda en este dispositivo",
    steps: [
      "Los tableros, las rutinas y los ajustes se quedan en este dispositivo.",
      "No hay cuenta, ni publicidad, ni conexión hacia fuera.",
      "Si compartes un dispositivo, puedes proteger el editor.",
    ],
  },
  "help.restore": {
    title: "Restaurar una copia de seguridad",
    steps: [
      "Con « Exportar una copia de seguridad » escribes un archivo en el dispositivo.",
      "Con « Importar una copia de seguridad » la vuelves a leer.",
      "Antes ves qué se reemplazaría. Con Cancelar todo se queda igual.",
    ],
  },
  "help.offline": {
    title: "Trabajar sin red",
    steps: [
      "Después de la preparación sin conexión, la aplicación arranca sin conexión.",
      "La reserva contiene solo la aplicación, no tus tableros.",
      "Tus tableros se quedan en la memoria de la página y no van a ninguna parte.",
    ],
  },
};
