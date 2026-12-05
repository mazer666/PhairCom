import assert from "node:assert/strict";
import { test } from "node:test";
import type { Concept, SymbolPack } from "../../src/core/types.js";
import {
  PROVENANCE_FIELDS,
  findAmbiguousMotifs,
  findDuplicateLabels,
  findSharedSearchTerms,
  formatProvenance,
  inventoryConcepts,
  missingProvenance,
  normalizeTerm,
  parseProvenance,
  searchConcepts,
} from "../../src/symbols/catalog.js";

function packOf(concepts: Concept[], version = "1.0.0"): SymbolPack {
  return { id: "pack.test", version, locale: "de-AT", concepts };
}

function concept(overrides: Partial<Concept> & { id: string }): Concept {
  return {
    label: overrides.id,
    speechText: "Text.",
    searchVariants: [],
    license: "CC BY 4.0",
    provenance: formatProvenance({ author: "Author", source: "Source", version: "1.0.0" }),
    reviewStatus: "draft",
    ...overrides,
  };
}

test("search matches the label and the agreed variants, ignoring the case (SYM-01)", () => {
  const pack = packOf([
    concept({ id: "a", label: "Jause", searchVariants: ["snack"] }),
    concept({ id: "b", label: "Toilette", searchVariants: ["klo", "wc"] }),
  ]);

  assert.deepEqual(searchConcepts(pack, "jause").map((entry) => entry.id), ["a"]);
  assert.deepEqual(searchConcepts(pack, "JAUSE").map((entry) => entry.id), ["a"]);
  assert.deepEqual(searchConcepts(pack, "Toilette").map((entry) => entry.id), ["b"]);
  assert.deepEqual(searchConcepts(pack, "klo").map((entry) => entry.id), ["b"]);
  assert.deepEqual(searchConcepts(pack, "WC").map((entry) => entry.id), ["b"]);
});

test("a concept that matches on label and variant is one search result (SYM-03)", () => {
  const pack = packOf([concept({ id: "a", label: "Pause", searchVariants: ["pause"] })]);

  const results = searchConcepts(pack, "Pause");

  assert.equal(results.length, 1);
  assert.equal(results[0]?.id, "a");
});

test("an empty or unknown query returns no result (negative case)", () => {
  const pack = packOf([concept({ id: "a", label: "Jause" })]);

  assert.deepEqual(searchConcepts(pack, ""), []);
  assert.deepEqual(searchConcepts(pack, "   "), []);
  assert.deepEqual(searchConcepts(pack, "xyz"), []);
});

test("the spoken text is not a search field (negative case)", () => {
  const pack = packOf([concept({ id: "a", label: "Jause", speechText: "Banane" })]);

  assert.deepEqual(searchConcepts(pack, "banane"), []);
});

test("concepts that share a label are reported as one group (SYM-03)", () => {
  const pack = packOf([
    concept({ id: "a", label: "Pause" }),
    concept({ id: "b", label: "pause" }),
    concept({ id: "c", label: "Fertig" }),
  ]);

  const duplicates = findDuplicateLabels(pack);

  assert.equal(duplicates.length, 1);
  assert.deepEqual(duplicates[0]?.map((entry) => entry.id), ["a", "b"]);
});

test("a pack without a shared label reports no duplicate group (negative case)", () => {
  const pack = packOf([concept({ id: "a", label: "Pause" }), concept({ id: "b", label: "Fertig" })]);

  assert.deepEqual(findDuplicateLabels(pack), []);
});

test("concepts that share one artwork reference are reported as an ambiguous motif (SYM-03)", () => {
  const concepts = [
    concept({ id: "a", label: "Pause", artwork: { id: "motif.pause", version: "1" } }),
    concept({ id: "b", label: "Pausenraum", artwork: { id: "motif.pause", version: "2" } }),
    concept({ id: "c", label: "Fertig", artwork: { id: "motif.fertig", version: "1" } }),
  ];

  const ambiguous = findAmbiguousMotifs(concepts);

  assert.equal(ambiguous.length, 1);
  assert.deepEqual(ambiguous[0]?.map((entry) => entry.id), ["a", "b"]);
});

test("a concept without artwork is not reported as an ambiguous motif (negative case)", () => {
  const concepts = [
    concept({ id: "a", label: "Pause" }),
    concept({ id: "b", label: "Fertig" }),
    concept({ id: "c", label: "Jause", artwork: { id: "motif.jause", version: "1" } }),
  ];

  assert.deepEqual(findAmbiguousMotifs(concepts), []);
});

test("two meanings that share a search term are reported (SYM-03)", () => {
  const pack = packOf([
    concept({ id: "a", label: "Pause", searchVariants: ["pause"] }),
    concept({ id: "b", label: "Pausenplatz", searchVariants: ["pause"] }),
  ]);

  const shared = findSharedSearchTerms(pack);

  assert.equal(shared.length, 1);
  assert.deepEqual(shared[0]?.map((entry) => entry.id), ["a", "b"]);
});

test("every missing provenance field is named (SEC-01, F04-AC-01)", () => {
  const pack = packOf([
    concept({ id: "a", license: undefined, reviewStatus: undefined }),
    concept({ id: "b", provenance: undefined }),
    concept({ id: "c" }),
  ]);

  const gaps = missingProvenance(pack);

  assert.equal(gaps.length, 2);
  assert.deepEqual(gaps[0], {
    conceptId: "a",
    missingFields: ["license", "reviewStatus"],
  });
  assert.deepEqual(gaps[1], { conceptId: "b", missingFields: ["provenance"] });
});

test("a complete pack reports no provenance gap (negative case)", () => {
  const pack = packOf([concept({ id: "a" })]);

  assert.deepEqual(missingProvenance(pack), []);
  assert.deepEqual([...PROVENANCE_FIELDS], ["license", "provenance", "reviewStatus"]);
});

test("the inventory names id, author, source, license, version and review status (F04-AC-01)", () => {
  const pack = packOf([
    concept({
      id: "a",
      license: "CC BY 4.0",
      reviewStatus: "reviewed",
      provenance: formatProvenance({ author: "Author A", source: "Source A", version: "2.1.0" }),
    }),
  ]);

  const inventory = inventoryConcepts(pack);

  assert.deepEqual(inventory, [
    {
      id: "a",
      author: "Author A",
      source: "Source A",
      license: "CC BY 4.0",
      version: "2.1.0",
      reviewStatus: "reviewed",
    },
  ]);
});

test("a concept without its own version inherits the version of the pack (negative case)", () => {
  const pack = packOf([concept({ id: "a", provenance: "author=Author A; source=Source A" })], "3.0.0");

  const entry = inventoryConcepts(pack)[0];

  assert.equal(entry?.version, "3.0.0");
  assert.equal(entry?.author, "Author A");
});

test("the provenance values survive a round trip and unknown keys are ignored", () => {
  const values = { author: "Author A", source: "Source A", version: "1.2.3" };

  assert.deepEqual(parseProvenance(formatProvenance(values)), values);
  assert.deepEqual(parseProvenance("author=Author A; note=ignored"), {
    author: "Author A",
    source: "",
    version: "",
  });
});

test("the search functions do not change the pack they read (purity)", () => {
  const pack = packOf([
    concept({ id: "a", label: "Jause", searchVariants: ["snack"] }),
    concept({ id: "b", label: "Pause" }),
  ]);
  const before = JSON.stringify(pack);

  searchConcepts(pack, "jause");
  findDuplicateLabels(pack);
  findSharedSearchTerms(pack);
  missingProvenance(pack);
  inventoryConcepts(pack);

  assert.equal(JSON.stringify(pack), before);
});

test("the term normalisation ignores the case and the sentence punctuation", () => {
  assert.equal(normalizeTerm("  KANN ich? "), "kann ich");
  assert.equal(normalizeTerm("Pause."), "pause");
});
