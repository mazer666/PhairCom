/**
 * Browser checks of the change preview (EDU-01, EDU-04).
 *
 * The preview stands above the buttons of the cell editor. It names the
 * change before the change is written, and the undo takes the change back.
 */

import assert from "node:assert/strict";
import { ensureUnprotected } from "./checks-support.mjs";

export function previewChecks() {
  return [
    { id: "EDU-01", name: "the preview names the change before it is written", fn: async (page) => {
      await page.click("#open-prepare");
      await ensureUnprotected(page);
      await page.selectOption("#cell-select", "K-05");
      await page.fill("#cell-label", "Vorschaufeld");
      const preview = page.locator("#change-preview");
      await preview.waitFor({ state: "visible" });
      const text = await preview.innerText();
      assert.match(text, /Vorschaufeld/, "the preview names the new text");
      assert.match(text, /Änderung übernehmen/, "the preview names the next step");
      const before = await page.locator("#tile-K-05 .tile-label").textContent();
      assert.notEqual(before, "Vorschaufeld", "the change is not written yet");
      await page.click("#apply-cell");
      const written = await page.locator("#tile-K-05 .tile-label").textContent();
      assert.equal(written, "Vorschaufeld", "the change is written");
      await page.click("#undo-edit");
      const taken = await page.locator("#tile-K-05 .tile-label").textContent();
      assert.notEqual(taken, "Vorschaufeld", "the undo takes the change back");
    }},
    { id: "EDU-01", name: "the preview names the visibility and the removal of a cell", fn: async (page) => {
      await page.click("#open-prepare");
      await ensureUnprotected(page);
      await page.selectOption("#cell-select", "K-05");
      const preview = page.locator("#change-preview");
      await preview.waitFor({ state: "visible" });
      const text = await preview.innerText();
      assert.match(text, /Feld ausblenden/, "the preview names the next step of the visibility");
      assert.match(text, /Feld entfernen/, "the preview names the next step of a removal");
      assert.match(text, /Änderung zurücknehmen/, "the preview names the way back");
    }},
  ];
}
