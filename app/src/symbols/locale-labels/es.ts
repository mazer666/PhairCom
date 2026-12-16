/**
 * The names of the symbols in Spanish (SYM-01, LAN-01).
 *
 * Every concept of the pilot pack has a name in this language, so the search
 * finds a symbol with a word of the language of the person. The names are a
 * draft: no fluent speaker has read them yet (F-03, #29).
 *
 * The catalogue is plain data: no runtime dependency, no network, no DOM.
 */

import type { ConceptLabels } from "./types.js";

/** The names of the concepts in Spanish. */
export const ES_LABELS: ConceptLabels = {
  "cross.ja": "Sí",
  "cross.nein": "No",
  "cross.danke": "Gracias",
  "cross.bitte": "Por favor",
  "cross.hilfe": "Ayuda",
  "cross.stopp": "Parar",
  "cross.pause": "Pausa",
  "cross.fertig": "Terminado",
  "cross.weiter": "Siguiente",
  "cross.spaeter": "Más tarde",
  "cross.noch-einmal": "Otra vez",
  "cross.ich-will": "Quiero",
  "cross.ich-moechte": "Quisiera",
  "cross.kann-ich": "¿Puedo?",
  "cross.nicht-verstanden": "No he entendido",
  "cross.ruhe": "Necesito calma",
  "cross.allein": "Solo",
  "cross.zusammen": "Junto",
  "cross.gut": "Está bien",
  "cross.nicht-gut": "No me gusta",
  "cross.gleich": "Ahora mismo",
  "cross.weiss-nicht": "No lo sé",
  "cross.mehr-zeit": "Más tiempo",
  "cross.geschafft": "Lo he conseguido",
  "situation.jause": "Merienda",
  "situation.essen": "Comer",
  "situation.trinken": "Beber",
  "situation.toilette": "Baño",
  "situation.haende-waschen": "Lavarse las manos",
  "situation.zaehne-putzen": "Cepillarse los dientes",
  "situation.schlafen": "Dormir",
  "situation.spielen": "Jugar",
  "situation.draussen": "Fuera",
  "situation.bewegen": "Moverse",
  "situation.warten": "Esperar",
  "situation.aufstehen": "Levantarse",
  "situation.hinlegen": "Tumbarse",
  "situation.waesche": "Ropa para lavar",
  "situation.duschen": "Ducharse",
  "situation.kleidung": "Ropa",
  "situation.oeffnen": "Abrir",
  "situation.schliessen": "Cerrar",
  "situation.weglegen": "Guardar",
  "situation.mitnehmen": "Llevar",
  "situation.fragen": "Preguntar",
  "situation.antworten": "Responder",
  "situation.laut": "Más fuerte",
  "situation.leise": "Más despacio",
};
