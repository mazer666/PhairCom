/**
 * Browser checks of the order of the interface (D-030).
 *
 * The checks show that the page shows only what is needed, that the details
 * of the editor wait until they are asked for, that the state of the
 * application stands in one line, and that the question mark stands in few
 * places.
 */

import assert from "node:assert/strict";
import { closeDetails, openDetails } from "./checks-support.mjs";

export function layoutChecks() {
  return [
    { id: "GEN-04", name: "the header shows the title, the help and the settings only", fn: async (page) => {
      const controls = await page
        .locator(".app-controls button")
        .evaluateAll((elements) => elements.map((element) => element.id));
      assert.deepEqual(controls, ["open-help", "open-settings"], "the header has no more controls");
      assert.equal(
        await page.locator(".app-controls select").count(),
        0,
        "the settings are not in the header any more",
      );
    }},
    { id: "GEN-04", name: "the details of the editor wait until they are asked for", fn: async (page) => {
      await page.click("#open-prepare");
      await closeDetails(page);
      const closed = await page
        .locator("#routine-disclosure")
        .evaluate((details) => !details.open);
      assert.ok(closed, "the details start closed");
      await page.click("#routine-disclosure > summary");
      const open = await page
        .locator("#routine-disclosure")
        .evaluate((details) => details.open);
      assert.ok(open, "the details open on a click");
      await openDetails(page);
    }},
    { id: "DOC-01", name: "the question mark stands in five places", fn: async (page) => {
      const places = await page.locator("[data-guidance]").count();
      assert.equal(places, 5, "the interface explains five places");
      const marks = await page.locator(".guide-button").count();
      assert.ok(marks >= 5, "every explained place has its question mark");
    }},
    { id: "ACC-01", name: "the board stays usable with 200 percent root text", fn: async (page) => {
      await page.click("#open-communicate");
      await page.addStyleTag({ content: "html { font-size: 200%; }" });
      await page.waitForTimeout(300);
      const tiles = await page.locator("#board-grid .tile").count();
      assert.equal(tiles, 16, "every field is still on the board");
      const visible = await page.locator("#board-grid .tile").first().isVisible();
      assert.ok(visible, "the first field is still visible");
      await page.click("#board-grid .tile >> nth=0");
      const sentence = await page.locator("#sentence-text").innerText();
      assert.notEqual(sentence, "", "the board still collects the utterance");
      const bar = await page.locator("#sentence-actions button").first().isVisible();
      assert.ok(bar, "the sentence bar is still reachable");
      await page.addStyleTag({ content: "html { font-size: 100%; }" });
    }},
    { id: "REL-03", name: "the state of the application stands in one line", fn: async (page) => {
      const summary = await page.locator("#status-summary").textContent();
      assert.ok(summary !== null && summary.length > 0, "the line names a state");
      await page.click("#status-toggle");
      const details = await page.locator("#status-details li").count();
      assert.ok(details > 0, "the details show the texts");
      await page.click("#status-toggle");
    }},
  ];
}
