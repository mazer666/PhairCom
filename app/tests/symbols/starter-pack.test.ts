import assert from "node:assert/strict";
import { test } from "node:test";
import { ARTWORK_ID_PREFIX } from "../../src/symbols/artwork.js";
import {
  findAmbiguousMotifs,
  findDuplicateLabels,
  findSharedSearchTerms,
  inventoryConcepts,
  missingProvenance,
  searchConcepts,
} from "../../src/symbols/catalog.js";
import {
  AGREED_SEARCH_TARGETS,
  CROSS_CONTEXT_COUNT,
  SITUATION_COUNT,
  STARTER_PACK_ID,
  STARTER_PACK_LOCALE,
  STARTER_PACK_VERSION,
  starterPack,
} from "../../src/symbols/starter-pack.js";

/** Terms that must not appear in pilot content: no school context, no personal data. */
const FORBIDDEN_TERMS = [
  "Schule",
  "schulisch",
  "Lehrer",
  "Lehrerin",
  "Klasse",
  "Klassenzimmer",
  "Unterricht",
  "Schulhof",
  "Herr",
  "Frau",
  "Adresse",
  "Telefon",
  "Geburtstag",
];

function assertNoForbiddenTerms(texts: string[]): void {
  for (const text of texts) {
    for (const term of FORBIDDEN_TERMS) {
      assert.equal(
        text.includes(term),
        false,
        `"${text}" must not contain the forbidden term "${term}"`,
      );
    }
    assert.equal(/\d/.test(text), false, `"${text}" must not contain digits`);
  }
}

test("the starter pack holds 48 concepts, 24 cross-context and 24 situational (SYM-01)", () => {
  const pack = starterPack();

  assert.equal(pack.concepts.length, 48);
  assert.equal(CROSS_CONTEXT_COUNT, 24);
  assert.equal(SITUATION_COUNT, 24);
  const cross = pack.concepts.filter((entry) => entry.id.startsWith("cross."));
  const situational = pack.concepts.filter((entry) => entry.id.startsWith("situation."));
  assert.equal(cross.length, 24);
  assert.equal(situational.length, 24);
});

test("the pack metadata names the id, the version and the pilot locale", () => {
  const pack = starterPack();

  assert.equal(pack.id, STARTER_PACK_ID);
  assert.equal(pack.version, STARTER_PACK_VERSION);
  assert.equal(pack.locale, STARTER_PACK_LOCALE);
});

test("every concept has a stable id, a label, a spoken text, variants and provenance (SYM-01)", () => {
  const pack = starterPack();
  const ids = pack.concepts.map((entry) => entry.id);

  assert.equal(new Set(ids).size, ids.length, "every concept id must be unique");
  assert.equal(new Set(pack.concepts.map((entry) => entry.label)).size, 48, "every label must be unique");
  for (const concept of pack.concepts) {
    assert.ok(concept.id !== "", "a concept needs an id");
    assert.ok(concept.label.trim() !== "", `"${concept.id}" needs a label`);
    assert.ok((concept.speechText ?? "").trim() !== "", `"${concept.id}" needs a spoken text`);
    assert.ok((concept.searchVariants ?? []).length > 0, `"${concept.id}" needs search variants`);
    assert.ok((concept.license ?? "").trim() !== "", `"${concept.id}" needs a license`);
    assert.ok((concept.provenance ?? "").trim() !== "", `"${concept.id}" needs provenance`);
  }
});

test("the pack stays a draft, now with the artwork of the pilot (SYM-01, F-04)", () => {
  const pack = starterPack();

  for (const concept of pack.concepts) {
    assert.equal(concept.reviewStatus, "draft", `"${concept.id}" must stay a draft`);
    assert.ok(concept.artwork !== undefined, `"${concept.id}" must name its artwork`);
    assert.ok(
      (concept.artwork?.id ?? "").startsWith(ARTWORK_ID_PREFIX + "." + concept.id),
      `"${concept.id}" must name the artwork of its own concept`,
    );
    assert.ok((concept.artwork?.version ?? "") !== "", "the artwork needs a version");
  }
  assert.deepEqual(missingProvenance(pack), []);
  assert.deepEqual(findDuplicateLabels(pack), []);
  assert.deepEqual(findSharedSearchTerms(pack), []);
  assert.deepEqual(findAmbiguousMotifs(pack.concepts), []);
});

test("the agreed search terms lead to the agreed matches (SYM-01, F04-AC-01)", () => {
  const pack = starterPack();

  for (const target of AGREED_SEARCH_TARGETS) {
    const results = searchConcepts(pack, target.query);
    assert.equal(results.length, 1, `"${target.query}" must lead to exactly one concept`);
    assert.equal(results[0]?.id, target.conceptId);
  }
  assert.equal(searchConcepts(pack, "Jause")[0]?.id, "situation.jause");
  assert.equal(searchConcepts(pack, "Toilette")[0]?.id, "situation.toilette");
  assert.equal(searchConcepts(pack, "Klo")[0]?.id, "situation.toilette");
  assert.equal(searchConcepts(pack, "Pause")[0]?.id, "cross.pause");
});

test("the delivery inventory lists every concept with all traceability fields (F04-AC-01)", () => {
  const pack = starterPack();

  const inventory = inventoryConcepts(pack);

  assert.equal(inventory.length, 48);
  for (const entry of inventory) {
    assert.ok(entry.id !== "");
    assert.ok(entry.author !== "", `"${entry.id}" needs an author`);
    assert.ok(entry.source !== "", `"${entry.id}" needs a source`);
    assert.ok(entry.license !== "", `"${entry.id}" needs a license`);
    assert.equal(entry.version, STARTER_PACK_VERSION);
    assert.equal(entry.reviewStatus, "draft");
  }
});

test("an unknown or empty query returns no result (negative case)", () => {
  const pack = starterPack();

  assert.deepEqual(searchConcepts(pack, "Sonnenblume"), []);
  assert.deepEqual(searchConcepts(pack, ""), []);
});

test("the starter content is synthetic and free of personal data", () => {
  const pack = starterPack();
  const texts = pack.concepts.flatMap((entry) => [
    entry.label,
    entry.speechText ?? "",
    ...(entry.searchVariants ?? []),
  ]);

  assertNoForbiddenTerms(texts);
});

test("every call returns a fresh pack that the caller may change (purity)", () => {
  const first = starterPack();
  first.concepts[0]!.label = "Geändert";

  const second = starterPack();

  assert.notEqual(second.concepts[0]?.label, "Geändert");
  assert.deepEqual(second.concepts.map((entry) => entry.id), starterPack().concepts.map((entry) => entry.id));
});
