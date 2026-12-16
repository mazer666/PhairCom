/**
 * The names of the symbols in French (SYM-01, LAN-01).
 *
 * Every concept of the pilot pack has a name in this language, so the search
 * finds a symbol with a word of the language of the person. The names are a
 * draft: no fluent speaker has read them yet (F-03, #29).
 *
 * The catalogue is plain data: no runtime dependency, no network, no DOM.
 */

import type { ConceptLabels } from "./types.js";

/** The names of the concepts in French. */
export const FR_LABELS: ConceptLabels = {
  "cross.ja": "Oui",
  "cross.nein": "Non",
  "cross.danke": "Merci",
  "cross.bitte": "S’il te plaît",
  "cross.hilfe": "Aide",
  "cross.stopp": "Stop",
  "cross.pause": "Pause",
  "cross.fertig": "Terminé",
  "cross.weiter": "Suite",
  "cross.spaeter": "Plus tard",
  "cross.noch-einmal": "Encore une fois",
  "cross.ich-will": "Je veux",
  "cross.ich-moechte": "Je voudrais",
  "cross.kann-ich": "Je peux ?",
  "cross.nicht-verstanden": "Je n’ai pas compris",
  "cross.ruhe": "J’ai besoin de calme",
  "cross.allein": "Seul",
  "cross.zusammen": "Ensemble",
  "cross.gut": "C’est bien",
  "cross.nicht-gut": "Je n’aime pas ça",
  "cross.gleich": "Tout de suite",
  "cross.weiss-nicht": "Je ne sais pas",
  "cross.mehr-zeit": "Plus de temps",
  "cross.geschafft": "J’ai réussi",
  "situation.jause": "Goûter",
  "situation.essen": "Manger",
  "situation.trinken": "Boire",
  "situation.toilette": "Toilettes",
  "situation.haende-waschen": "Se laver les mains",
  "situation.zaehne-putzen": "Brossage des dents",
  "situation.schlafen": "Dormir",
  "situation.spielen": "Jouer",
  "situation.draussen": "Dehors",
  "situation.bewegen": "Bouger",
  "situation.warten": "Attendre",
  "situation.aufstehen": "Se lever",
  "situation.hinlegen": "S’allonger",
  "situation.waesche": "Linge",
  "situation.duschen": "Se doucher",
  "situation.kleidung": "Vêtements",
  "situation.oeffnen": "Ouvrir",
  "situation.schliessen": "Fermer",
  "situation.weglegen": "Ranger",
  "situation.mitnehmen": "Emporter",
  "situation.fragen": "Demander",
  "situation.antworten": "Répondre",
  "situation.laut": "Plus fort",
  "situation.leise": "Plus doucement",
};
