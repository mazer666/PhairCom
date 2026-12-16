/**
 * The names of the symbols in English (SYM-01, LAN-01).
 *
 * Every concept of the pilot pack has a name in this language, so the search
 * finds a symbol with a word of the language of the person. The names are a
 * draft: no fluent speaker has read them yet (F-03, #29).
 *
 * The catalogue is plain data: no runtime dependency, no network, no DOM.
 */

import type { ConceptLabels } from "./types.js";

/** The names of the concepts in English. */
export const EN_LABELS: ConceptLabels = {
  "cross.ja": "Yes",
  "cross.nein": "No",
  "cross.danke": "Thank you",
  "cross.bitte": "Please",
  "cross.hilfe": "Help",
  "cross.stopp": "Stop",
  "cross.pause": "Pause",
  "cross.fertig": "Finished",
  "cross.weiter": "Next",
  "cross.spaeter": "Later",
  "cross.noch-einmal": "Again",
  "cross.ich-will": "I want",
  "cross.ich-moechte": "I would like",
  "cross.kann-ich": "May I?",
  "cross.nicht-verstanden": "I did not understand",
  "cross.ruhe": "I need quiet",
  "cross.allein": "Alone",
  "cross.zusammen": "Together",
  "cross.gut": "This is good",
  "cross.nicht-gut": "I do not like this",
  "cross.gleich": "Right away",
  "cross.weiss-nicht": "I do not know",
  "cross.mehr-zeit": "More time",
  "cross.geschafft": "I did it",
  "situation.jause": "Snack",
  "situation.essen": "Eating",
  "situation.trinken": "Drinking",
  "situation.toilette": "Toilet",
  "situation.haende-waschen": "Washing hands",
  "situation.zaehne-putzen": "Brushing teeth",
  "situation.schlafen": "Sleeping",
  "situation.spielen": "Playing",
  "situation.draussen": "Outside",
  "situation.bewegen": "Moving",
  "situation.warten": "Waiting",
  "situation.aufstehen": "Getting up",
  "situation.hinlegen": "Lying down",
  "situation.waesche": "Laundry",
  "situation.duschen": "Showering",
  "situation.kleidung": "Clothes",
  "situation.oeffnen": "Open",
  "situation.schliessen": "Close",
  "situation.weglegen": "Put away",
  "situation.mitnehmen": "Take along",
  "situation.fragen": "Asking",
  "situation.antworten": "Answering",
  "situation.laut": "Louder",
  "situation.leise": "Quieter",
};
