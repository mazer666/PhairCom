/**
 * Browser checks of the guidance of the interface (DOC-01, ACC-01, GEN-04).
 *
 * The checks show that the question mark opens one explanation at a time,
 * that the explanation is reachable with the keyboard and that the tooltip
 * appears when a control has the focus and disappears with the escape key.
 */

import assert from "node:assert/strict";

export function guidanceChecks() {
  return [
    { id: "DOC-01", name: "the question mark opens one explanation at a time", fn: async (page) => {
      await page.click("#open-communicate");
      await page.click('#sentence-actions .guide-button[data-guide-id="sentence"]');
      const sentence = page.locator('#sentence-actions .guidance-text[data-guide-id="sentence"]');
      assert.ok(await sentence.isVisible(), "the explanation of the sentence bar is open");
      assert.match(await sentence.innerText(), /Satz sammelt/, "the explanation has its text");
      await page.click("#open-prepare");
      await page.click('#cell-actions .guide-button[data-guide-id="cells"]');
      assert.ok(await sentence.isHidden(), "the other explanation is closed");
      assert.ok(
        await page.locator('#cell-actions .guidance-text[data-guide-id="cells"]').isVisible(),
        "the new explanation is open",
      );
    }},
    { id: "ACC-01", name: "the question mark opens with the keyboard", fn: async (page) => {
      await page.click("#open-communicate");
      await page.locator('#sentence-actions .guide-button[data-guide-id="sentence"]').focus();
      await page.keyboard.press("Enter");
      assert.ok(
        await page.locator('#sentence-actions .guidance-text[data-guide-id="sentence"]').isVisible(),
        "the explanation is open",
      );
      await page.keyboard.press("Escape");
      assert.ok(
        await page.locator('#sentence-actions .guidance-text[data-guide-id="sentence"]').isHidden(),
        "the escape key closes the explanation",
      );
    }},
    { id: "GEN-04", name: "the tooltip follows the focus of the control", fn: async (page) => {
      await page.click("#open-communicate");
      await page.locator("#open-settings").focus();
      const tooltip = page.getByRole("tooltip");
      await tooltip.waitFor({ state: "visible", timeout: 2000 });
      assert.match(await tooltip.innerText(), /Einstellungen/, "the tooltip names the settings");
      await page.keyboard.press("Escape");
      assert.ok(await tooltip.isHidden(), "the escape key closes the tooltip");
    }},
  ];
}
