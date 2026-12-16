import assert from "node:assert/strict";
import { test as nodeTest } from "node:test";
import { conceptLabel, searchConcepts } from "../../src/symbols/catalog.js";
import { CONCEPT_LABELS } from "../../src/symbols/locale-labels/index.js";
import { starterPack } from "../../src/symbols/starter-pack.js";
import { LOCALES } from "../../src/core/types.js";
import type { Locale } from "../../src/core/types.js";

/** The languages with a catalogue of names, apart from the German base. */
const CATALOGUES: Locale[] = LOCALES.filter((locale) => locale !== "de-AT");

nodeTest("every concept of the pilot pack has a name in every language", () => {
  const pack = starterPack();
  assert.ok(pack.concepts.length > 0, "the pack has concepts");
  for (const locale of CATALOGUES) {
    const labels = CONCEPT_LABELS[locale];
    assert.ok(labels !== undefined, locale + " has a catalogue");
    for (const concept of pack.concepts) {
      const name = labels[concept.id];
      assert.ok(name !== undefined, locale + " needs a name for " + concept.id);
      assert.ok(name.trim().length > 0, locale + " has a name for " + concept.id);
    }
  }
});

nodeTest("the German name of the pack stays the base", () => {
  const pack = starterPack();
  const toilet = pack.concepts.find((concept) => concept.id === "situation.toilette");
  assert.ok(toilet !== undefined, "the pack has the concept");
  assert.equal(toilet.label, "Toilette");
  assert.equal(conceptLabel(toilet, "de-AT"), "Toilette");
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

nodeTest("the name of a result follows the language of the person", () => {
  const pack = starterPack();
  const toilet = pack.concepts.find((concept) => concept.id === "situation.toilette");
  assert.ok(toilet !== undefined, "the pack has the concept");
  assert.equal(conceptLabel(toilet, "en"), "Toilet");
  assert.equal(conceptLabel(toilet, "fr"), "Toilettes");
  assert.equal(conceptLabel(toilet, "it"), "Toilette");
  assert.equal(conceptLabel(toilet, "es"), "Baño");
});

nodeTest("a concept without a name in a language keeps the name of the pack", () => {
  const unknown = { id: "test.unbekannt", label: "Eigenes Symbol", speechText: "Eigenes Symbol." };
  assert.equal(conceptLabel(unknown, "fr"), "Eigenes Symbol");
});
