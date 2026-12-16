/**
 * Browser checks of the symbol artwork (SYM-01, SYM-03, COM-02).
 *
 * The checks look at what a person sees: the drawing in the tile, the
 * result of the search and the place of the cell after a symbol is
 * written. The recognisability of a motif is a test with people and
 * stays open (F04-AC-01).
 */

import assert from "node:assert/strict";
import { setSetting } from "./checks-support.mjs";

export function symbolChecks() {
  return [
    { id: "SYM-01", name: "the tiles of the pilot board show their drawing", fn: async (page, context) => {
      const drawings = await page.locator("#board-grid .tile svg.symbol-image").count();
      assert.ok(drawings >= 12, "the tiles with a concept show their drawing");
      const hidden = await page
        .locator("#board-grid .tile svg.symbol-image")
        .first()
        .getAttribute("aria-hidden");
      assert.equal(hidden, "true", "the drawing is not read twice");
    }},
    { id: "SYM-03", name: "one concept stays one result", fn: async (page, context) => {
      await page.click("#open-prepare");
      for (const query of ["jause", "klo", "pause"]) {
        await page.fill("#symbol-search", query);
        await page.waitForSelector("#symbol-results .symbol-result", { state: "attached" });
        const results = await page.locator("#symbol-results .symbol-result").count();
        assert.equal(results, 1, "the query finds exactly one concept");
      }
    }},
    { id: "LAN-01", name: "a symbol is found with a word of any language", fn: async (page) => {
      await page.click("#open-prepare");
      await page.fill("#symbol-search", "merenda");
      await page.waitForSelector("#symbol-results .symbol-result", { state: "attached" });
      assert.equal(
        await page.locator("#symbol-results .symbol-result").count(),
        1,
        "the Italian word finds exactly one concept",
      );
      await setSetting(page, "settings-locale", "it");
      await page.fill("#symbol-search", "merenda");
      await page.waitForSelector("#symbol-results .symbol-result", { state: "attached" });
      const label = await page.locator("#symbol-results .symbol-result span").first().innerText();
      assert.equal(label, "Merenda", "the result shows the name in the language of the interface");
      await setSetting(page, "settings-locale", "de-AT");
    }},
    { id: "LAN-01", name: "a symbol speaks the language of the person", fn: async (page) => {
      await page.click("#open-prepare");
      await setSetting(page, "settings-locale", "fr");
      await page.fill("#symbol-search", "toilettes");
      await page.waitForSelector("#symbol-results .symbol-result", { state: "attached" });
      const meta = await page.locator("#symbol-results .symbol-result .symbol-meta").first().innerText();
      assert.match(
        meta,
        /voudrais aller aux toilettes/,
        "the result speaks the language of the person",
      );
      await setSetting(page, "settings-locale", "de-AT");
    }},
    { id: "COM-02", name: "a written symbol shows up in the cell and no cell changes its place", fn: async (page, context) => {
      await page.click("#open-prepare");
      const cell = await page.locator("#cell-select option").evaluateAll((options) => {
        const found = options.find((option) => (option.textContent ?? "").includes("Auswahl"));
        return found === undefined ? "" : found.value;
      });
      await page.selectOption("#cell-select", cell);
      assert.equal(
        await page.locator("#tile-" + cell + " svg.symbol-image").count(),
        0,
        "the chosen cell has no drawing yet",
      );
      const places = () =>
        page.locator("#board-grid .tile").evaluateAll((elements) =>
          elements.map((element) => {
            const rect = element.getBoundingClientRect();
            return [element.id, Math.round(rect.x), Math.round(rect.y)];
          }),
        );
      const before = await places();
      await page.fill("#symbol-search", "Jause");
      await page.waitForSelector("#symbol-results .symbol-result", { state: "attached" });
      await page.click("#symbol-results .symbol-result");
      await page.waitForSelector("#tile-" + cell + " svg.symbol-image", { state: "attached" });
      assert.deepEqual(await places(), before, "no cell changes its place");
      const name = await page.locator("#tile-" + cell).getAttribute("aria-label");
      assert.ok(name !== null && name.length > 0, "the cell keeps its name");
    }},
  ];
}
