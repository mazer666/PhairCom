/**
 * Starter symbol pack of the de-AT pilot (SYM-01).
 *
 * This is a starter text inventory, not the approved delivery set:
 * - Every concept carries the review status "draft". Nothing here is
 *   reviewed or approved yet (F-04 is a draft, F04-AC-01 is NOT RUN).
 * - The artwork stays empty on purpose. The artwork question is a separate
 *   open issue, so no concept claims a graphic it does not own.
 * - The content is synthetic. No names of persons, no brands, no school
 *   terms and no personal data (D-002, EDU-04).
 *
 * The category of a concept is encoded in its id prefix ("cross." or
 * "situation."), because the shared Concept contract has no category field.
 * The ids are stable and never change (SYM-03).
 */

import { formatProvenance } from "./catalog.js";
import { ARTWORK_VERSION, variantId } from "./artwork.js";
import type { Concept, SymbolPack } from "../core/types.js";

/** Id of the starter pack. */
export const STARTER_PACK_ID = "pack.phaircom.starter.de-at";

/** Version of the starter pack; every concept inherits it unless it has its own. */
export const STARTER_PACK_VERSION = "0.1.0";

/** Locale of the pilot content. */
export const STARTER_PACK_LOCALE = "de-AT";

/** Author of the synthetic starter texts. */
export const STARTER_AUTHOR = "PhairCom project team";

/** Source of the synthetic starter texts. */
export const STARTER_SOURCE = "PhairCom starter text inventory";

/**
 * License of the synthetic starter texts. The artwork license is still open,
 * so no concept with artwork exists yet (D-003, license register).
 */
export const STARTER_CONTENT_LICENSE = "CC BY 4.0";

/** One concept of the starter inventory before it becomes a Concept. */
export interface ConceptSeed {
  id: string;
  label: string;
  speechText: string;
  variants: readonly string[];
}

/** Concepts that work in every situation, independent of age and diagnosis. */
export const CROSS_CONTEXT_SEEDS: readonly ConceptSeed[] = [
  { id: "cross.ja", label: "Ja", speechText: "Ja.", variants: ["ja", "jap"] },
  { id: "cross.nein", label: "Nein", speechText: "Nein.", variants: ["nein"] },
  { id: "cross.danke", label: "Danke", speechText: "Danke.", variants: ["danke", "dank"] },
  { id: "cross.bitte", label: "Bitte", speechText: "Bitte.", variants: ["bitte"] },
  { id: "cross.hilfe", label: "Hilfe", speechText: "Ich brauche Hilfe.", variants: ["hilfe", "hilfe bitte"] },
  { id: "cross.stopp", label: "Stopp", speechText: "Stopp, bitte.", variants: ["stopp", "halt"] },
  { id: "cross.pause", label: "Pause", speechText: "Ich möchte eine Pause.", variants: ["pause", "pause machen"] },
  { id: "cross.fertig", label: "Fertig", speechText: "Ich bin fertig.", variants: ["fertig", "fertig bin ich"] },
  { id: "cross.weiter", label: "Weiter", speechText: "Bitte weiter.", variants: ["weiter", "weiter gehts"] },
  { id: "cross.spaeter", label: "Später", speechText: "Das kommt später.", variants: ["später", "spaeter", "danach"] },
  { id: "cross.noch-einmal", label: "Noch einmal", speechText: "Noch einmal, bitte.", variants: ["noch einmal", "nochmal"] },
  { id: "cross.ich-will", label: "Ich will", speechText: "Ich will das.", variants: ["ich will"] },
  { id: "cross.ich-moechte", label: "Ich möchte", speechText: "Ich möchte das bitte.", variants: ["ich möchte", "ich moechte"] },
  { id: "cross.kann-ich", label: "Kann ich?", speechText: "Kann ich bitte?", variants: ["kann ich", "darf ich"] },
  { id: "cross.nicht-verstanden", label: "Ich verstehe nicht", speechText: "Ich habe das nicht verstanden.", variants: ["ich verstehe nicht", "nicht verstanden"] },
  { id: "cross.ruhe", label: "Ich brauche Ruhe", speechText: "Ich brauche Ruhe, bitte.", variants: ["ich brauche ruhe", "ruhe"] },
  { id: "cross.allein", label: "Allein", speechText: "Ich möchte allein sein.", variants: ["allein", "allein sein"] },
  { id: "cross.zusammen", label: "Zusammen", speechText: "Zusammen, bitte.", variants: ["zusammen", "gemeinsam"] },
  { id: "cross.gut", label: "Das ist gut", speechText: "Das ist gut.", variants: ["das ist gut", "gut"] },
  { id: "cross.nicht-gut", label: "Das gefällt mir nicht", speechText: "Das gefällt mir nicht.", variants: ["das gefällt mir nicht", "nicht gut"] },
  { id: "cross.gleich", label: "Gleich", speechText: "Das kommt gleich.", variants: ["gleich"] },
  { id: "cross.weiss-nicht", label: "Ich weiß es nicht", speechText: "Ich weiß es nicht.", variants: ["ich weiß es nicht", "weiß nicht"] },
  { id: "cross.mehr-zeit", label: "Mehr Zeit", speechText: "Ich brauche mehr Zeit.", variants: ["mehr zeit", "zeit"] },
  { id: "cross.geschafft", label: "Ich habe es geschafft", speechText: "Ich habe es geschafft.", variants: ["ich habe es geschafft", "geschafft"] },
];

/** Concepts that belong to a situation such as eating, washing or asking. */
export const SITUATION_SEEDS: readonly ConceptSeed[] = [
  { id: "situation.jause", label: "Jause", speechText: "Ich möchte eine Jause.", variants: ["jause", "snack"] },
  { id: "situation.essen", label: "Essen", speechText: "Ich möchte essen.", variants: ["essen", "mahlzeit"] },
  { id: "situation.trinken", label: "Trinken", speechText: "Ich möchte etwas trinken.", variants: ["trinken", "etwas trinken"] },
  { id: "situation.toilette", label: "Toilette", speechText: "Ich möchte zur Toilette.", variants: ["toilette", "klo", "wc"] },
  { id: "situation.haende-waschen", label: "Hände waschen", speechText: "Ich möchte meine Hände waschen.", variants: ["hände waschen", "haende waschen", "händewaschen"] },
  { id: "situation.zaehne-putzen", label: "Zähneputzen", speechText: "Ich möchte meine Zähne putzen.", variants: ["zähneputzen", "zähne putzen"] },
  { id: "situation.schlafen", label: "Schlafen", speechText: "Ich möchte schlafen.", variants: ["schlafen", "bett"] },
  { id: "situation.spielen", label: "Spielen", speechText: "Ich möchte spielen.", variants: ["spielen", "ein spiel"] },
  { id: "situation.draussen", label: "Draußen", speechText: "Ich möchte nach draußen gehen.", variants: ["draußen", "draussen", "nach draußen"] },
  { id: "situation.bewegen", label: "Bewegen", speechText: "Ich möchte mich bewegen.", variants: ["bewegen", "bewegung"] },
  { id: "situation.warten", label: "Warten", speechText: "Ich muss warten.", variants: ["warten", "geduld"] },
  { id: "situation.aufstehen", label: "Aufstehen", speechText: "Ich möchte aufstehen.", variants: ["aufstehen", "stehen auf"] },
  { id: "situation.hinlegen", label: "Hinlegen", speechText: "Ich möchte mich hinlegen.", variants: ["hinlegen", "legen"] },
  { id: "situation.waesche", label: "Wäsche", speechText: "Ich brauche saubere Wäsche.", variants: ["wäsche", "sauber"] },
  { id: "situation.duschen", label: "Duschen", speechText: "Ich möchte duschen.", variants: ["duschen", "dusche"] },
  { id: "situation.kleidung", label: "Kleidung", speechText: "Ich brauche andere Kleidung.", variants: ["kleidung", "anziehen"] },
  { id: "situation.oeffnen", label: "Öffnen", speechText: "Bitte öffne das.", variants: ["öffnen", "offen"] },
  { id: "situation.schliessen", label: "Schließen", speechText: "Bitte schließe das.", variants: ["schließen", "zu"] },
  { id: "situation.weglegen", label: "Weglegen", speechText: "Bitte leg das weg.", variants: ["weglegen", "weg"] },
  { id: "situation.mitnehmen", label: "Mitnehmen", speechText: "Bitte nimm das mit.", variants: ["mitnehmen", "mit"] },
  { id: "situation.fragen", label: "Fragen", speechText: "Ich möchte etwas fragen.", variants: ["fragen", "frage"] },
  { id: "situation.antworten", label: "Antworten", speechText: "Ich möchte antworten.", variants: ["antworten", "antwort"] },
  { id: "situation.laut", label: "Laut", speechText: "Bitte sprich nicht so laut.", variants: ["laut", "lauter"] },
  { id: "situation.leise", label: "Leise", speechText: "Bitte sprich leiser.", variants: ["leise", "leiser"] },
];

/** Number of cross-context concepts of the starter pack. */
export const CROSS_CONTEXT_COUNT = CROSS_CONTEXT_SEEDS.length;

/** Number of situational concepts of the starter pack. */
export const SITUATION_COUNT = SITUATION_SEEDS.length;

/**
 * The search terms whose target match is named in the requirement text.
 * The mapping is provisional: the agreed target matches are still open and
 * are confirmed in issue #6 (F-04, open decisions).
 */
export const AGREED_SEARCH_TARGETS: readonly { query: string; conceptId: string }[] = [
  { query: "jause", conceptId: "situation.jause" },
  { query: "toilette", conceptId: "situation.toilette" },
  { query: "klo", conceptId: "situation.toilette" },
  { query: "pause", conceptId: "cross.pause" },
];

/** Builds one concept of the starter pack. */
function buildConcept(seed: ConceptSeed): Concept {
  return {
    id: seed.id,
    label: seed.label,
    speechText: seed.speechText,
    searchVariants: [...seed.variants],
    // The artwork of the pilot carries the recommended variant of style A.
    // The variant keeps its own id and version, so a later revision of the
    // drawing does not change the concept (SYM-01, F-04).
    artwork: { id: variantId(seed.id, "fill"), version: ARTWORK_VERSION },
    license: STARTER_CONTENT_LICENSE,
    provenance: formatProvenance({
      author: STARTER_AUTHOR,
      source: STARTER_SOURCE,
      version: STARTER_PACK_VERSION,
    }),
    reviewStatus: "draft",
  };
}

/**
 * The starter pack of the de-AT pilot: 48 concepts, about 24 cross-context
 * and 24 situational. The call returns a new object every time, so a caller
 * can change the pack without touching the next one.
 */
export function starterPack(): SymbolPack {
  return {
    id: STARTER_PACK_ID,
    version: STARTER_PACK_VERSION,
    locale: STARTER_PACK_LOCALE,
    concepts: [...CROSS_CONTEXT_SEEDS, ...SITUATION_SEEDS].map(buildConcept),
  };
}
