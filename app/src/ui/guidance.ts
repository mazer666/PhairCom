/**
 * The rules of the guidance of the interface (D-024).
 *
 * The plan separates four levels: the label that is always visible, a short
 * tooltip for pointer and keyboard, the question mark that opens an
 * explanation next to the control, and the help area. This module holds the
 * rules that can be checked without a browser, so a text that is too long is
 * found before it reaches the interface.
 *
 * Plain text and data: no DOM, no runtime dependency.
 */

import type { TextKey } from "./texts.js";

/** The most words a tooltip may have. */
export const MAX_TOOLTIP_WORDS = 12;

/** The most sentences an explanation may have. */
export const MAX_GUIDANCE_SENTENCES = 3;

/** The places of the interface that carry an explanation of their own. */
export const GUIDANCE_IDS = [
  "sentence",
  "speech",
  "back",
  "home",
  "cells",
  "routine",
  "templates",
  "symbols",
  "print",
  "settingPresentation",
  "settingSymbols",
  "settingPrint",
  "settingData",
  "settingOperation",
] as const;

/** One place of the interface with an explanation. */
export type GuidanceId = (typeof GUIDANCE_IDS)[number];

/** The catalogue key of the explanation of every place. */
const GUIDANCE_KEYS: Record<GuidanceId, TextKey> = {
  sentence: "guide.sentence",
  speech: "guide.speech",
  back: "guide.back",
  home: "guide.home",
  cells: "guide.cells",
  routine: "guide.routine",
  templates: "guide.templates",
  symbols: "guide.symbols",
  print: "guide.print",
  settingPresentation: "guide.settingPresentation",
  settingSymbols: "guide.settingSymbols",
  settingPrint: "guide.settingPrint",
  settingData: "guide.settingData",
  settingOperation: "guide.settingOperation",
};

/** The catalogue key of the explanation of a place, or null for an unknown one. */
export function guidanceKey(id: string): TextKey | null {
  const key = GUIDANCE_KEYS[id as GuidanceId];
  return key ?? null;
}

/** The number of words of a text. */
export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter((word) => word.length > 0).length;
}

/** The number of sentences of a text. */
export function sentenceCount(text: string): number {
  return text
    .split(/[.!?]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0).length;
}

/**
 * True when a text may be used as a tooltip.
 *
 * A tooltip is one short sentence; anything longer belongs into the
 * explanation of the question mark.
 */
export function fitsTooltip(text: string): boolean {
  return wordCount(text) <= MAX_TOOLTIP_WORDS && sentenceCount(text) <= 1;
}

/** True when a text may be used as an explanation of a question mark. */
export function fitsGuidance(text: string): boolean {
  return sentenceCount(text) <= MAX_GUIDANCE_SENTENCES;
}
