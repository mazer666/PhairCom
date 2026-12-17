/**
 * The topics of the help in Italian (DOC-01, LAN-01).
 *
 * Every topic of the German base has a title and the same steps in this
 * language, so the help speaks the language of the content of the person.
 * The texts are a draft: no fluent speaker has read them yet (F-03, #29).
 */

import type { HelpTexts } from "./types.js";

/** The topics of the help in Italian. */
export const IT_HELP: HelpTexts = {
  "help.self.board": {
    title: "La mia tabellone",
    steps: [
      "Tocca o fai clic su una casella. La casella viene detta ad alta voce.",
      "La frase sta in basso. Resta finché non la svuoti.",
      "Con « Annulla » riprendi l’ultima casella.",
      "Con « Svuota » svuoti tutta la frase.",
    ],
  },
  "help.keyboard": {
    title: "Con la tastiera",
    steps: [
      "Tab passa da una casella all’altra.",
      "Invio o la barra spaziale attiva la casella che ha il fuoco.",
      "Il cammino verso il tabellone principale resta sempre raggiungibile.",
    ],
  },
  "help.support.prepare": {
    title: "Preparare una routine",
    steps: [
      "Apri « Preparare » e scegli un modello.",
      "Con « Crea una copia » nasce una copia. Il modello resta invariato.",
      "I passaggi si possono aggiungere, spostare, rinominare e togliere.",
      "Il tabellone sullo schermo non cambia per questo.",
    ],
  },
  "help.support.protection": {
    title: "Proteggere l’editor",
    steps: [
      "Con « Proteggi l’editor » nessuno cambia qualcosa per sbaglio.",
      "Comunicare e il cammino verso il tabellone principale restano possibili.",
      "Vedi sempre un motivo quando una modifica viene rifiutata.",
    ],
  },
  "help.family.local": {
    title: "Che cosa resta su questo dispositivo",
    steps: [
      "Tabelloni, routine e impostazioni restano su questo dispositivo.",
      "Non c’è un account, non c’è pubblicità e non c’è una connessione verso l’esterno.",
      "Se condividi un dispositivo, puoi proteggere l’editor.",
    ],
  },
  "help.restore": {
    title: "Ripristinare un backup",
    steps: [
      "Con « Esporta un backup » scrivi un file sul dispositivo.",
      "Con « Importa un backup » lo rileggi.",
      "Prima vedi che cosa verrebbe sostituito. Con Annulla resta tutto invariato.",
    ],
  },
  "help.offline": {
    title: "Lavorare senza rete",
    steps: [
      "Dopo la preparazione offline l’applicazione parte senza connessione.",
      "La riserva contiene solo l’applicazione, non i tuoi tabelloni.",
      "I tuoi tabelloni restano nella memoria della pagina e non vanno da nessuna parte.",
    ],
  },
};
