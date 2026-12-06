/**
 * Browser checks of the quiet page (D-032).
 *
 * The checks show that the header can be hidden and shown again, that the
 * help opens and closes again, and that the settings close with the save
 * button and show the board.
 */

import assert from "node:assert/strict";

export function quietChecks() {
  return [
    { id: "GEN-04", name: "the header can be hidden and shown again", fn: async (page) => {
      await page.click("#toggle-header");
      assert.ok(await page.locator("#app-header").isHidden(), "the header is hidden");
      assert.equal(
        await page.locator("#toggle-header").getAttribute("aria-pressed"),
        "true",
        "the switch carries the state",
      );
      const label = await page.locator("#toggle-header").getAttribute("aria-label");
      assert.ok(label !== null && label.includes("zeigen"), "the button names the next action");
      await page.click("#toggle-header");
      assert.ok(await page.locator("#app-header").isVisible(), "the header is back");
      assert.equal(
        await page.locator("#toggle-header").getAttribute("aria-pressed"),
        "false",
        "the switch carries the state",
      );
    }},
    { id: "DOC-01", name: "the help opens and closes again", fn: async (page) => {
      await page.click("#open-help");
      assert.ok(await page.locator("#help-panel").isVisible(), "the help is open");
      assert.equal(
        await page.locator("#open-help").getAttribute("aria-expanded"),
        "true",
        "the button carries the state",
      );
      await page.click("#open-help");
      assert.ok(await page.locator("#help-panel").isHidden(), "the help is closed again");
      assert.equal(
        await page.locator("#open-help").getAttribute("aria-expanded"),
        "false",
        "the button carries the state",
      );
    }},
    { id: "GEN-04", name: "the settings close with save and return", fn: async (page) => {
      await page.click("#open-settings");
      assert.ok(await page.locator("#workspace-settings").isVisible(), "the settings are open");
      await page.click("#settings-save-back");
      assert.ok(await page.locator("#workspace-settings").isHidden(), "the settings are closed");
      assert.ok(
        await page.locator("#workspace-communicate").isVisible(),
        "the board is shown again",
      );
    }},
  ];
}
