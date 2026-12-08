/**
 * Tests of the contrast of the symbol artwork (SYM-01, ACC-01, issue #34).
 *
 * The tests read the colours of the artwork and the paper of the interface.
 * They do not open a browser: the rendered measurement is in the browser
 * checks of the application.
 */

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import {
  ACCENT_COLOR,
  BODY_COLOR,
  GROUND_COLOR,
  INK_COLOR,
} from "../../src/symbols/geometry/svg.js";
import { CONTRAST_LIMIT, contrastOfHex } from "../../src/symbols/contrast.js";

/** The paper of the sheet, the ground of a printed sheet. */
const PAPER = "#ffffff";

/**
 * The stylesheet of the interface, where the paper of the drawing stands.
 *
 * The test runs from the compiled file, so the sheet lies three levels up.
 */
function readStyles(): string {
  const compiled = new URL("../../../src/ui/styles.css", import.meta.url);
  if (existsSync(compiled)) {
    return readFileSync(compiled, "utf-8");
  }
  return readFileSync(new URL("../../src/ui/styles.css", import.meta.url), "utf-8");
}

const STYLES = readStyles();

test("every colour of the artwork reaches 3:1 on the paper of the drawing", () => {
  for (const colour of [INK_COLOR, BODY_COLOR, ACCENT_COLOR]) {
    const onPaper = contrastOfHex(colour, GROUND_COLOR);
    assert.ok(
      onPaper >= CONTRAST_LIMIT,
      colour + " reaches only " + onPaper.toFixed(2) + ":1 on the paper of the drawing",
    );
  }
});

test("every colour of the artwork reaches 3:1 on white paper", () => {
  for (const colour of [INK_COLOR, BODY_COLOR, ACCENT_COLOR]) {
    const onPaper = contrastOfHex(colour, PAPER);
    assert.ok(
      onPaper >= CONTRAST_LIMIT,
      colour + " reaches only " + onPaper.toFixed(2) + ":1 on white paper",
    );
  }
});

test("the paper of the drawing is the paper of the interface", () => {
  const token = GROUND_COLOR.toLowerCase();
  assert.ok(
    STYLES.includes("--symbol-paper: " + token),
    "the interface uses the paper of the drawing as the ground of the pictogram",
  );
});

test("the two colours of the flat style stay apart", () => {
  const apart = contrastOfHex(BODY_COLOR, ACCENT_COLOR);
  assert.ok(apart >= 2, "the body and the accent differ by " + apart.toFixed(2) + ":1");
});
