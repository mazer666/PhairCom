/**
 * Browser checks of the contrast of the core pictograms (SYM-01, ACC-01).
 *
 * Issue #34: in the dark design the line drawing of the four core
 * utterances stood on a tile of nearly the same colour and became
 * invisible. The checks measure what the browser really paints: the colour
 * of the informative parts of a pictogram against the surface they stand
 * on, in every design, in both styles, in the active and the focused tile
 * and in the forced colours mode.
 *
 * The measurements are printed, so the run itself is the evidence.
 */

import assert from "node:assert/strict";
import { CONTRAST_LIMIT, measureConcept } from "./contrast-measurement.mjs";

/** The five designs of the decision. */
const THEMES = ["hell", "dunkel", "leinen-petrol", "graphit-kobalt", "kontrast-plus"];

/** The two styles of the artwork. */
const STYLES = ["outline", "fill"];

/** The four core utterances of the pilot board, in their stable cells. */
const CORE = [
  { slot: "K-01", concept: "cross.nein", shapes: 2 },
  { slot: "K-02", concept: "cross.stopp", shapes: 1 },
  { slot: "K-03", concept: "cross.hilfe", shapes: 4 },
  { slot: "K-04", concept: "cross.pause", shapes: 2 },
];

/** The selector of the drawing of one core cell. */
function selectorOf(slot) {
  return "#tile-" + slot + " svg.symbol-image";
}

/**
 * Opens a page for the measurement.
 *
 * The page is measured with four device pixels per CSS pixel, so that a
 * thin stroke has pixels that the paint covers completely. The page has no
 * stored data of its own, so the checks set the design and the style in the
 * settings of the application.
 */
async function measurementPage(context, page) {
  const browser = context.browser();
  const measured = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 4,
  });
  const view = await measured.newPage();
  view.setDefaultTimeout(15000);
  // The page opens the board of the communication, not the page that the
  // run before left open.
  await view.goto(page.url().split("#")[0]);
  await view.waitForSelector("#board-grid .tile svg.symbol-image");
  return { context: measured, page: view };
}

/** Chooses a design in the settings of the application. */
async function setTheme(page, theme) {
  await page.click("#open-settings");
  await page.click("[data-settings-tab=presentation]");
  await page.selectOption("#settings-theme", theme);
}

/** Chooses a style of the drawings in the settings of the application. */
async function setStyle(page, style) {
  await page.click("#open-settings");
  await page.click("[data-settings-tab=symbols]");
  await page.selectOption("#settings-symbol-style", style);
}

/** Shows the board of the communication. */
async function showBoard(page) {
  await page.click("#open-communicate");
  await page.waitForSelector("#board-grid .tile svg.symbol-image");
}

/**
 * Measures the four core pictograms against the surface of their tile.
 *
 * Every role of a motif is measured on its own, so the check also finds a
 * part of the motif that has no contrast at all.
 */
async function measureCore(page) {
  const rows = [];
  for (const cell of CORE) {
    const result = await measureConcept(page, selectorOf(cell.slot));
    assert.ok(result.parts.length > 0, "the motif of " + cell.concept + " paints nothing on the tile");
    rows.push({ concept: cell.concept, surface: result.surface, parts: result.parts });
  }
  return rows;
}

/** The smallest ratio of the measurement and the part that carries it. */
function weakest(rows) {
  let worst = { contrast: Number.POSITIVE_INFINITY, concept: "", role: "", hex: "" };
  for (const row of rows) {
    for (const part of row.parts) {
      if (part.contrast < worst.contrast) {
        worst = { contrast: part.contrast, concept: row.concept, role: part.role, hex: part.hex };
      }
    }
  }
  return worst;
}

/** Writes the measured table into the output of the run. */
function report(label, rows) {
  for (const row of rows) {
    const parts = [...row.parts]
      .sort((first, second) => second.count - first.count)
      .slice(0, 3)
      .map((part) => part.role + " " + part.hex + " " + part.contrast.toFixed(2) + ":1")
      .join(", ");
    const worst = weakest([row]);
    console.log(
      "     " + label + " · " + row.concept + " · surface " + row.surface
      + " · " + parts + " · lowest " + worst.contrast.toFixed(2) + ":1",
    );
  }
}

export function symbolContrastChecks() {
  return [
    { id: "SYM-01", name: "the four core pictograms reach 3:1 in every design and both styles", fn: async (page, context) => {
      const measured = await measurementPage(context, page);
      try {
        for (const name of THEMES) {
          for (const kind of STYLES) {
            await setTheme(measured.page, name);
            await setStyle(measured.page, kind);
            await showBoard(measured.page);
            const rows = await measureCore(measured.page);
            report(name + " / " + kind, rows);
            const worst = weakest(rows);
            assert.ok(
              worst.contrast >= CONTRAST_LIMIT,
              name + " / " + kind + ": " + worst.concept + " (" + worst.role + " " + worst.hex
                + ") reaches only " + worst.contrast.toFixed(2) + ":1",
            );
          }
        }
      } finally {
        await measured.context.close();
      }
    }},
    { id: "SYM-01", name: "the core pictograms keep 3:1 in the active and the focused tile", fn: async (page, context) => {
      const measured = await measurementPage(context, page);
      try {
        for (const name of THEMES) {
          await setTheme(measured.page, name);
          await showBoard(measured.page);
          await measured.page.click("#tile-K-03");
          const active = await measureCore(measured.page);
          report(name + " / active", active);
          const worstActive = weakest(active);
          assert.ok(
            worstActive.contrast >= CONTRAST_LIMIT,
            name + " active: " + worstActive.concept + " reaches only "
              + worstActive.contrast.toFixed(2) + ":1",
          );
          await measured.page.keyboard.press("Escape");
          await measured.page.focus("#tile-K-04");
          const focused = await measureCore(measured.page);
          report(name + " / focused", focused);
          const worstFocused = weakest(focused);
          assert.ok(
            worstFocused.contrast >= CONTRAST_LIMIT,
            name + " focused: " + worstFocused.concept + " reaches only "
              + worstFocused.contrast.toFixed(2) + ":1",
          );
        }
      } finally {
        await measured.context.close();
      }
    }},
    { id: "ACC-01", name: "the core pictograms keep 3:1 in the forced colours mode", fn: async (page, context) => {
      const measured = await measurementPage(context, page);
      try {
        await measured.page.emulateMedia({ forcedColors: "active" });
        await setTheme(measured.page, "dunkel");
        await showBoard(measured.page);
        for (const kind of STYLES) {
          await setStyle(measured.page, kind);
          await showBoard(measured.page);
          const rows = await measureCore(measured.page);
          report("dunkel / forced colors / " + kind, rows);
          const worst = weakest(rows);
          assert.ok(
            worst.contrast >= CONTRAST_LIMIT,
            "forced colors / " + kind + ": " + worst.concept + " reaches only "
              + worst.contrast.toFixed(2) + ":1",
          );
        }
      } finally {
        await measured.page.emulateMedia({ forcedColors: "none" });
        await measured.context.close();
      }
    }},
    { id: "SYM-03", name: "the core cells keep their id, their place and their shapes", fn: async (page) => {
      await showBoard(page);
      const cells = await page.locator("#board-grid .tile").evaluateAll((tiles) =>
        tiles.map((tile) => ({
          id: tile.id,
          row: tile.style.gridRow,
          column: tile.style.gridColumn,
          shapes: tile.querySelectorAll("svg.symbol-image path, svg.symbol-image line").length,
          viewBox: tile.querySelector("svg.symbol-image")?.getAttribute("viewBox") ?? "",
        })),
      );
      for (const cell of CORE) {
        const found = cells.find((entry) => entry.id === "tile-" + cell.slot);
        assert.ok(found !== undefined, "the core cell " + cell.slot + " is on the board");
        assert.equal(found.viewBox, "0 0 64 64", "the drawing keeps its grid");
        assert.equal(found.shapes, cell.shapes, "the motif of " + cell.concept + " keeps its shapes");
        assert.ok(found.row !== "" && found.column !== "", "the cell keeps its place");
      }
    }},
  ];
}
