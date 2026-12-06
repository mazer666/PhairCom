/**
 * Browser checks of the update path (REL-07).
 *
 * The checks show that data of a newer version is named, that the board
 * stays usable and that the data is not overwritten, and that the settings
 * offer the repair with its two actions.
 */

import assert from "node:assert/strict";

/** The key of the main state in the local store. */
const STATE_KEY = "state";

/** Waits for the board, whatever page is shown. */
async function waitForBoard(page) {
  await page.locator("#board-grid .tile").first().waitFor({ state: "attached" });
}

export function updateChecks() {
  return [
    { id: "REL-07", name: "data of a newer version is named and stays untouched", fn: async (page) => {
      const original = await page.evaluate((key) => window.localStorage.getItem(key), STATE_KEY);
      const newer = JSON.stringify({ version: 99, boards: [], routines: [], packs: [] });
      await page.evaluate((args) => window.localStorage.setItem(args.key, args.value), {
        key: STATE_KEY,
        value: newer,
      });
      await page.click("#open-communicate");
      await page.reload();
      await waitForBoard(page);

      const tiles = await page.locator("#board-grid .tile").count();
      assert.ok(tiles > 0, "the board stays usable");
      await page.click("#status-toggle");
      const notice = await page.locator("#status-details li#update-notice").textContent();
      assert.ok(notice !== null && notice.includes("neueren Version"), "the condition is named");
      await page.click("#status-toggle");

      await page.click("#open-settings");
      await page.click("#settings-tab-data");
      assert.ok(await page.locator("#update-block").isVisible(), "the settings show the update block");
      assert.ok(await page.locator("#update-export").isVisible(), "the raw data can be secured");
      assert.ok(await page.locator("#update-reset").isVisible(), "the repair can be carried out");
      assert.equal(await page.locator("#update-apply").isVisible(), false, "no update is waiting");

      const stored = await page.evaluate((key) => window.localStorage.getItem(key), STATE_KEY);
      assert.equal(stored, newer, "the data of the newer version is not overwritten");

      await page.evaluate((args) => {
        if (args.value === null) {
          window.localStorage.removeItem(args.key);
        } else {
          window.localStorage.setItem(args.key, args.value);
        }
      }, { key: STATE_KEY, value: original });
      await page.click("#open-communicate");
      await page.reload();
      await waitForBoard(page);
    }},
  ];
}
