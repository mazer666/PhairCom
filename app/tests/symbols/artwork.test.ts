/**
 * Tests of the symbol artwork (SYM-01, SYM-03, F-04).
 *
 * The tests read the registry and the rendered markup. They do not open a
 * browser, because the artwork is plain data: a motif can be checked
 * without a screen.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ARTWORK_ENTRIES,
  ARTWORK_ID_PREFIX,
  ARTWORK_LICENSE,
  ARTWORK_REVIEW_STATUS,
  ARTWORK_VERSION,
  conceptOfVariant,
  conceptsWithArtwork,
  styleOfVariant,
  variantId,
} from "../../src/symbols/artwork.js";
import { ARTWORK_STYLES, artworkMarkup, artworkSvg } from "../../src/symbols/geometry/svg.js";
import { CONCEPT_ART } from "../../src/symbols/geometry/concepts.js";
import { PNG_SIZE, SYMBOL_FORMATS, pngFileName } from "../../src/symbols/geometry/png.js";
import { VIEW_BOX_SIZE } from "../../src/symbols/geometry/shapes.js";
import { starterPack } from "../../src/symbols/starter-pack.js";

/** The elements the renderer is allowed to write. */
const ALLOWED_ELEMENTS = ["path", "circle", "ellipse", "rect", "line"];

/** The attributes the renderer is allowed to write. */
const ALLOWED_ATTRIBUTES = [
  "class",
  "fill",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "transform",
  "d",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "x",
  "y",
  "width",
  "height",
  "x1",
  "y1",
  "x2",
  "y2",
];

test("every concept of the starter pack has an artwork with two variants", () => {
  const pack = starterPack();
  assert.equal(pack.concepts.length, 48, "the starter pack has 48 concepts");
  for (const concept of pack.concepts) {
    const entry = ARTWORK_ENTRIES.find((candidate) => candidate.conceptId === concept.id);
    assert.ok(entry !== undefined, "the concept has an artwork entry");
    assert.deepEqual(
      entry.variants.map((variant) => variant.style),
      [...ARTWORK_STYLES],
      "the concept has both styles",
    );
    for (const variant of entry.variants) {
      assert.equal(variant.id, variantId(concept.id, variant.style), "the variant has a stable id");
      assert.equal(variant.version, ARTWORK_VERSION, "the variant has a version");
      assert.equal(variant.license, ARTWORK_LICENSE, "the variant names the licence");
      assert.equal(variant.reviewStatus, ARTWORK_REVIEW_STATUS, "the variant names the review state");
      assert.ok(variant.provenance.includes("author="), "the variant names its author");
      assert.ok(variant.provenance.includes("source="), "the variant names its source");
    }
  }
});

test("a variant id names the concept and the style", () => {
  const id = variantId("cross.ja", "outline");
  assert.equal(id, ARTWORK_ID_PREFIX + ".cross.ja.outline");
  assert.equal(conceptOfVariant(id), "cross.ja");
  assert.equal(styleOfVariant(id), "outline");
  assert.equal(conceptOfVariant("cross.ja"), undefined, "a concept id is no variant id");
  assert.equal(conceptOfVariant(ARTWORK_ID_PREFIX + ".unknown.fill"), undefined);
  assert.equal(styleOfVariant(ARTWORK_ID_PREFIX + ".cross.ja.gold"), undefined);
});

test("every motif belongs to exactly one concept", () => {
  const ids = CONCEPT_ART.map((entry) => entry.id);
  assert.equal(new Set(ids).size, ids.length, "no concept draws a motif twice");
  assert.deepEqual([...ids].sort(), [...conceptsWithArtwork()].sort());
  for (const entry of CONCEPT_ART) {
    assert.ok(entry.shapes.length > 0, "the motif has at least one shape");
  }
});

test("the renderer writes only the elements and attributes it knows", () => {
  for (const entry of CONCEPT_ART) {
    for (const style of ARTWORK_STYLES) {
      const markup = artworkMarkup(entry.shapes, style);
      const elements = [...markup.matchAll(/<(\w+)/g)].map((match) => match[1] ?? "");
      for (const element of elements) {
        assert.ok(ALLOWED_ELEMENTS.includes(element), "the element is on the list");
      }
      const attributes = [...markup.matchAll(/\s(\w[w-]*)="/g)].map((match) => match[1] ?? "");
      for (const attribute of attributes) {
        assert.ok(ALLOWED_ATTRIBUTES.includes(attribute), "the attribute is on the list");
      }
      assert.ok(!markup.includes("<script"), "no script reaches the drawing");
      assert.ok(!markup.includes("javascript:"), "no script address reaches the drawing");
    }
  }
});

test("both styles of a concept draw the same motif", () => {
  for (const entry of CONCEPT_ART) {
    const filled = artworkMarkup(entry.shapes, "fill");
    const outlined = artworkMarkup(entry.shapes, "outline");
    const count = (markup: string): number => [...markup.matchAll(/<\w+/g)].length;
    assert.equal(count(filled), count(outlined), "the variants draw the same shapes");
    const filledDocument = artworkSvg(entry.shapes, "fill", entry.id);
    assert.ok(filledDocument.includes(`viewBox="0 0 ${VIEW_BOX_SIZE} ${VIEW_BOX_SIZE}"`));
    assert.ok(filledDocument.includes(`aria-label="${entry.id}"`), "the drawing names the concept");
  }
});

test("a picture file names the variant and its version", () => {
  assert.deepEqual([...SYMBOL_FORMATS], ["svg", "png"]);
  assert.equal(PNG_SIZE, 256);
  assert.equal(pngFileName(variantId("cross.ja", "fill"), ARTWORK_VERSION),
    ARTWORK_ID_PREFIX + ".cross.ja.fill." + ARTWORK_VERSION + ".png");
});
