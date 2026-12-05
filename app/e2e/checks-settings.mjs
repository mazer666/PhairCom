/**
 * Browser checks of the settings page (GEN-04, ACC-01, SYM-01, LOC-01).
 *
 * The checks show that the page has its own address, that its sections can
 * be reached with the keyboard, that a setting changes the app at once and
 * that a setting of the session is not written with the data.
 */

import assert from "node:assert/strict";

export function settingsChecks() {
  return [
    { id: "COM-03", name: "the escape key clears the sentence bar", fn: async (page, context) => {
      await page.click("#open-communicate");
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: "Hilfe", exact: true }).first().click();
      assert.match(
        await page.locator("#sentence-text").innerText(),
        /Hilfe/,
        "the cell is in the bar",
      );
      await page.keyboard.press("Escape");
      assert.equal(await page.locator("#sentence-text").innerText(), "", "the bar is empty again");
    }},
    { id: "GEN-04", name: "the settings page has its own address", fn: async (page, context) => {
      await page.click("#open-settings");
      assert.equal(await page.evaluate(() => window.location.hash), "#/settings", "the address names the page");
      assert.ok(await page.locator("#workspace-settings").isVisible(), "the settings are shown");
      assert.ok(await page.locator("#workspace-communicate").isHidden(), "the board is not shown");
      await page.click("#open-communicate");
      assert.ok(await page.locator("#workspace-communicate").isVisible(), "the board comes back");
    }},
    { id: "ACC-01", name: "the sections of the settings move with the arrow keys", fn: async (page, context) => {
      await page.click("#open-settings");
      await page.locator("#settings-tab-presentation").focus();
      await page.keyboard.press("ArrowRight");
      assert.equal(
        await page.locator("#settings-tab-symbols").getAttribute("aria-selected"),
        "true",
        "the next section is chosen",
      );
      assert.ok(await page.locator("#settings-panel-symbols").isVisible(), "the section shows its content");
      assert.ok(await page.locator("#settings-panel-presentation").isHidden(), "the other section is hidden");
    }},
    { id: "SYM-01", name: "the style of the symbols follows the setting", fn: async (page, context) => {
      await page.click("#open-communicate");
      const painted = "#board-grid .tile svg.symbol-image [fill=\"#145A53\"]";
      assert.ok(await page.locator(painted).count() > 0, "the filled style paints surfaces");
      await page.click("#open-settings");
      await page.click("[data-settings-tab=symbols]");
      await page.selectOption("#settings-symbol-style", "outline");
      await page.click("#open-communicate");
      assert.equal(await page.locator(painted).count(), 0, "the outline style paints no surface");
      await page.click("#open-settings");
      await page.click("[data-settings-tab=symbols]");
      await page.selectOption("#settings-symbol-style", "fill");
    }},
    { id: "LOC-01", name: "a setting stays after a reload and the session does not", fn: async (page, context) => {
      await page.click("#open-settings");
      await page.click("[data-settings-tab=symbols]");
      await page.selectOption("#settings-symbol-format", "png");
      await page.click("[data-settings-tab=presentation]");
      await page.selectOption("#settings-theme", "dunkel");
      await page.reload();
      await page.waitForFunction(
        () => document.documentElement.dataset.theme !== undefined,
        undefined,
        { timeout: 10000 },
      );
      await page.click("#open-settings");
      assert.equal(
        await page.evaluate(() => document.documentElement.dataset.theme),
        "dunkel",
        "the design stays",
      );
      await page.click("[data-settings-tab=symbols]");
      assert.equal(
        await page.locator("#settings-symbol-format").inputValue(),
        "svg",
        "the format of the session is not written with the data",
      );
    }},
  ];
}
