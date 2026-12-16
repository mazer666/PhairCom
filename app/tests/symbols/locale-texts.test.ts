import assert from "node:assert/strict";
import { test as nodeTest } from "node:test";
import { conceptLabel, conceptSpeechText, searchConcepts } from "../../src/symbols/catalog.js";
import { CONCEPT_TEXTS } from "../../src/symbols/locale-texts/index.js";
import { starterPack } from "../../src/symbols/starter-pack.js";
import { resolveContent } from "../../src/ui/cell-content.js";
import { LOCALES } from "../../src/core/types.js";
import type { AppState, Locale } from "../../src/core/types.js";

/** The languages with a catalogue of texts, apart from the German base. */
const CATALOGUES: Locale[] = LOCALES.filter((locale) => locale !== "de-AT");

/** A state with the pack of the pilot and a content language. */
function stateWith(locale: Locale): AppState {
  return {
    boards: [],
    routines: [],
    packs: [starterPack()],
    preferences: {
      locale: "de-AT",
      contentLocale: locale,
      theme: "hell",
      protectedEditor: false,
    },
  };
}

nodeTest("every concept of the pilot pack has a name and a sentence in every language", () => {
  const pack = starterPack();
  assert.ok(pack.concepts.length > 0, "the pack has concepts");
  for (const locale of CATALOGUES) {
    const texts = CONCEPT_TEXTS[locale];
    assert.ok(texts !== undefined, locale + " has a catalogue");
    for (const concept of pack.concepts) {
      const name = texts.labels[concept.id];
      const sentence = texts.speech[concept.id];
      assert.ok(name !== undefined, locale + " needs a name for " + concept.id);
      assert.ok(name.trim().length > 0, locale + " has a name for " + concept.id);
      assert.ok(sentence !== undefined, locale + " needs a sentence for " + concept.id);
      assert.ok(sentence.trim().length > 0, locale + " has a sentence for " + concept.id);
    }
  }
});

nodeTest("the German name and the German sentence of the pack stay the base", () => {
  const pack = starterPack();
  const toilet = pack.concepts.find((concept) => concept.id === "situation.toilette");
  assert.ok(toilet !== undefined, "the pack has the concept");
  assert.equal(toilet.label, "Toilette");
  assert.equal(conceptLabel(toilet, "de-AT"), "Toilette");
  assert.equal(conceptSpeechText(toilet, "de-AT"), "Ich möchte zur Toilette.");
});

nodeTest("a symbol is found with a word of any language (LAN-01)", () => {
  const pack = starterPack();
  assert.deepEqual(
    searchConcepts(pack, "toilettes").map((concept) => concept.id),
    ["situation.toilette"],
  );
  assert.deepEqual(
    searchConcepts(pack, "merenda").map((concept) => concept.id),
    ["situation.jause"],
  );
  assert.deepEqual(
    searchConcepts(pack, "goûter").map((concept) => concept.id),
    ["situation.jause"],
  );
  assert.deepEqual(
    searchConcepts(pack, "wc").map((concept) => concept.id),
    ["situation.toilette"],
  );
});

nodeTest("the name and the sentence of a result follow the language of the person", () => {
  const pack = starterPack();
  const toilet = pack.concepts.find((concept) => concept.id === "situation.toilette");
  assert.ok(toilet !== undefined, "the pack has the concept");
  assert.equal(conceptLabel(toilet, "en"), "Toilet");
  assert.equal(conceptLabel(toilet, "fr"), "Toilettes");
  assert.equal(conceptLabel(toilet, "it"), "Toilette");
  assert.equal(conceptLabel(toilet, "es"), "Baño");
  assert.equal(conceptSpeechText(toilet, "en"), "I would like to go to the toilet.");
  assert.equal(conceptSpeechText(toilet, "fr"), "Je voudrais aller aux toilettes.");
  assert.equal(conceptSpeechText(toilet, "it"), "Vorrei andare in bagno.");
  assert.equal(conceptSpeechText(toilet, "es"), "Quisiera ir al baño.");
});

nodeTest("a concept without a text in a language keeps the text of the pack", () => {
  const unknown = { id: "test.unbekannt", label: "Eigenes Symbol", speechText: "Eigenes Symbol." };
  assert.equal(conceptLabel(unknown, "fr"), "Eigenes Symbol");
  assert.equal(conceptSpeechText(unknown, "fr"), "Eigenes Symbol.");
});

nodeTest("an empty cell takes the name and the sentence of the content language", () => {
  const result = resolveContent(stateWith("fr"), { symbolId: "situation.toilette" });
  assert.equal(typeof result, "object");
  if (typeof result === "string") {
    return;
  }
  assert.equal(result.label, "Toilettes");
  assert.equal(result.speechText, "Je voudrais aller aux toilettes.");
});

nodeTest("the own words of the person win over the text of the symbol", () => {
  const result = resolveContent(
    stateWith("fr"),
    { symbolId: "situation.toilette", label: "Mon mot", speechText: "Ma phrase" },
  );
  assert.equal(typeof result, "object");
  if (typeof result === "string") {
    return;
  }
  assert.equal(result.label, "Mon mot");
  assert.equal(result.speechText, "Ma phrase");
});
