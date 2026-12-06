import assert from "node:assert/strict";
import { test } from "node:test";
import {
  GUIDANCE_IDS,
  MAX_GUIDANCE_SENTENCES,
  MAX_TOOLTIP_WORDS,
  fitsGuidance,
  fitsTooltip,
  guidanceKey,
  sentenceCount,
  wordCount,
} from "../../src/ui/guidance.js";
import { DE_AT, EN } from "../../src/ui/texts-catalog.js";
import { TEXT_KEYS } from "../../src/ui/texts.js";

test("the rules count the words and the sentences of a text", () => {
  assert.equal(wordCount("Mehr Information zu diesem Bereich"), 5);
  assert.equal(wordCount("  "), 0);
  assert.equal(sentenceCount("Ein Satz. Und noch einer!"), 2);
  assert.equal(sentenceCount("Ohne Punkt"), 1);
});

test("a tooltip is one short sentence", () => {
  assert.equal(MAX_TOOLTIP_WORDS, 12);
  assert.ok(fitsTooltip("Einstellungen: Sprache, Design, Stimme"));
  assert.ok(!fitsTooltip("Dieser Text hat mehr als zwölf Wörter und ist deshalb kein Tooltip mehr"));
  assert.ok(!fitsTooltip("Zwei Sätze. Und noch einer."));
});

test("an explanation has at most three sentences", () => {
  assert.equal(MAX_GUIDANCE_SENTENCES, 3);
  assert.ok(fitsGuidance("Ein Satz. Und noch einer. Und ein dritter."));
  assert.ok(!fitsGuidance("Eins. Zwei. Drei. Vier."));
});

test("the key of an unknown place is not guessed", () => {
  assert.equal(guidanceKey("sentence"), "guide.sentence");
  assert.equal(guidanceKey("nowhere"), null);
});

test("every tooltip of the catalogue stays short", () => {
  for (const key of TEXT_KEYS.filter((entry) => entry.startsWith("tooltip."))) {
    assert.ok(fitsTooltip(DE_AT[key]), "German tooltip is too long: " + key);
    assert.ok(fitsTooltip(EN[key]), "English tooltip is too long: " + key);
  }
});

test("every explanation of the catalogue stays short", () => {
  for (const id of GUIDANCE_IDS) {
    const key = guidanceKey(id);
    assert.ok(key !== null, "the place has no key: " + id);
    assert.ok(fitsGuidance(DE_AT[key]), "German explanation is too long: " + key);
    assert.ok(fitsGuidance(EN[key]), "English explanation is too long: " + key);
  }
});
