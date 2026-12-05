/**
 * The motifs of the 48 concepts (SYM-01, F-04).
 *
 * Every concept is built from the parts of `figures.ts`, `objects.ts` and
 * `marks.ts`, so the whole set shares one visual language: the same
 * person, the same hand, the same line weight and the same four colours.
 *
 * Every concept has its own picture. Two meanings never share one, because
 * a motif that is used for two meanings is ambiguous and is not delivered
 * (SYM-03).
 *
 * The motifs are plain data. A concept keeps its id, so the artwork can be
 * revised without changing the concept (F-04, SYM-03).
 */

import type { ConceptArt } from "./shapes.js";
import { place } from "./shapes.js";
import * as figures from "./figures.js";
import * as marks from "./marks.js";
import * as objects from "./objects.js";
import * as scenes from "./scenes.js";

/** The concepts that work in every situation, independent of age. */
export const CROSS_CONTEXT_ART: readonly ConceptArt[] = [
  { id: "cross.ja", shapes: [...marks.checkMark] },
  { id: "cross.nein", shapes: [...marks.crossMark] },
  { id: "cross.danke", shapes: [...objects.heart] },
  { id: "cross.bitte", shapes: [...figures.openHand] },
  { id: "cross.hilfe", shapes: [...figures.helpingHands] },
  { id: "cross.stopp", shapes: [...marks.stopSign] },
  { id: "cross.pause", shapes: [...marks.pauseBars] },
  { id: "cross.fertig", shapes: [...marks.checkInRing] },
  { id: "cross.weiter", shapes: [...marks.arrowRight] },
  { id: "cross.spaeter", shapes: [...marks.arrowDown] },
  { id: "cross.noch-einmal", shapes: [...marks.arrowBack] },
  { id: "cross.ich-will", shapes: [...marks.heartInHands] },
  { id: "cross.ich-moechte", shapes: [...place(figures.person, 0, 6, 0.8), ...place(objects.heart, 34, 2, 0.42)] },
  { id: "cross.kann-ich", shapes: [...marks.pointingHand] },
  { id: "cross.nicht-verstanden", shapes: [...objects.puzzledFace] },
  { id: "cross.ruhe", shapes: [...objects.restingFace] },
  { id: "cross.allein", shapes: [...place(figures.person, 14, 2, 0.78)] },
  { id: "cross.zusammen", shapes: [...figures.twoPeople] },
  { id: "cross.gut", shapes: [...marks.thumbUp] },
  { id: "cross.nicht-gut", shapes: [...marks.thumbDown] },
  { id: "cross.gleich", shapes: [...marks.lightning] },
  { id: "cross.weiss-nicht", shapes: [...objects.unsureFace] },
  { id: "cross.mehr-zeit", shapes: [...objects.clockWithPlus] },
  { id: "cross.geschafft", shapes: [...marks.star] },
];

/** The concepts that belong to a situation of the everyday life. */
export const SITUATION_ART: readonly ConceptArt[] = [
  { id: "situation.jause", shapes: [...scenes.apple] },
  { id: "situation.essen", shapes: [...scenes.plateWithCutlery] },
  { id: "situation.trinken", shapes: [...scenes.glass] },
  { id: "situation.toilette", shapes: [...scenes.toilet] },
  { id: "situation.haende-waschen", shapes: [...figures.handsUnderWater] },
  { id: "situation.zaehne-putzen", shapes: [...scenes.toothbrush] },
  { id: "situation.schlafen", shapes: [...figures.sleepingInBed, ...place(figures.sleepMarks, 26, 0, 0.7)] },
  { id: "situation.spielen", shapes: [...scenes.ball] },
  { id: "situation.draussen", shapes: [...scenes.house, ...place(scenes.sun, 38, 2, 0.36)] },
  { id: "situation.bewegen", shapes: [...figures.walkingPerson] },
  { id: "situation.warten", shapes: [...objects.clock] },
  { id: "situation.aufstehen", shapes: [...figures.personGettingUp] },
  { id: "situation.hinlegen", shapes: [...figures.lyingInBed] },
  { id: "situation.waesche", shapes: [...scenes.washingMachine] },
  { id: "situation.duschen", shapes: [...scenes.shower] },
  { id: "situation.kleidung", shapes: [...scenes.shirt] },
  { id: "situation.oeffnen", shapes: [...objects.openDoor] },
  { id: "situation.schliessen", shapes: [...objects.closedDoor] },
  { id: "situation.weglegen", shapes: [...figures.puttingDownHand] },
  { id: "situation.mitnehmen", shapes: [...figures.takingHand, ...figures.smallBox] },
  { id: "situation.fragen", shapes: [...objects.questionBubble] },
  { id: "situation.antworten", shapes: [...objects.answerBubble] },
  { id: "situation.laut", shapes: [...objects.speaker] },
  { id: "situation.leise", shapes: [...objects.speaker, ...place(objects.smallWave, 0, 0, 0.7)] },
];

/** Every motif of the pilot. */
export const CONCEPT_ART: readonly ConceptArt[] = [
  ...CROSS_CONTEXT_ART,
  ...SITUATION_ART,
];
