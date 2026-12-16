/**
 * The names of the symbols in Italian (SYM-01, LAN-01).
 *
 * Every concept of the pilot pack has a name in this language, so the search
 * finds a symbol with a word of the language of the person. The names are a
 * draft: no fluent speaker has read them yet (F-03, #29).
 *
 * The catalogue is plain data: no runtime dependency, no network, no DOM.
 */

import type { ConceptLabels } from "./types.js";

/** The names of the concepts in Italian. */
export const IT_LABELS: ConceptLabels = {
  "cross.ja": "Sì",
  "cross.nein": "No",
  "cross.danke": "Grazie",
  "cross.bitte": "Per favore",
  "cross.hilfe": "Aiuto",
  "cross.stopp": "Stop",
  "cross.pause": "Pausa",
  "cross.fertig": "Ho finito",
  "cross.weiter": "Avanti",
  "cross.spaeter": "Più tardi",
  "cross.noch-einmal": "Un’altra volta",
  "cross.ich-will": "Voglio",
  "cross.ich-moechte": "Vorrei",
  "cross.kann-ich": "Posso?",
  "cross.nicht-verstanden": "Non ho capito",
  "cross.ruhe": "Ho bisogno di calma",
  "cross.allein": "Solo",
  "cross.zusammen": "Insieme",
  "cross.gut": "Questo va bene",
  "cross.nicht-gut": "Non mi piace",
  "cross.gleich": "Subito",
  "cross.weiss-nicht": "Non lo so",
  "cross.mehr-zeit": "Più tempo",
  "cross.geschafft": "Ce l’ho fatto",
  "situation.jause": "Merenda",
  "situation.essen": "Mangiare",
  "situation.trinken": "Bere",
  "situation.toilette": "Toilette",
  "situation.haende-waschen": "Lavarsi le mani",
  "situation.zaehne-putzen": "Lavarsi i denti",
  "situation.schlafen": "Dormire",
  "situation.spielen": "Giocare",
  "situation.draussen": "Fuori",
  "situation.bewegen": "Muoversi",
  "situation.warten": "Aspettare",
  "situation.aufstehen": "Alzarsi",
  "situation.hinlegen": "Sdraiarsi",
  "situation.waesche": "Biancheria",
  "situation.duschen": "Fare la doccia",
  "situation.kleidung": "Vestiti",
  "situation.oeffnen": "Aprire",
  "situation.schliessen": "Chiudere",
  "situation.weglegen": "Mettere via",
  "situation.mitnehmen": "Portare con sé",
  "situation.fragen": "Chiedere",
  "situation.antworten": "Rispondere",
  "situation.laut": "Più forte",
  "situation.leise": "Più piano",
};
