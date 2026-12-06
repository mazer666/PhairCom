/**
 * Browser checks of the keyboard shortcuts (D-024, DOC-01, GEN-04, ACC-01).
 *
 * The checks show that the help area lists the keys that are really set,
 * that a changed key works in the application, that a key of the browser is
 * refused, and that the keys can be switched off as a whole.
 */

import assert from "node:assert/strict";

/** Opens the section "Bedienung" of the settings. */
async function openOperation(page) {
  await page.click("#open-settings");
  await page.click("[data-settings-tab=operation]");
}

export function shortcutChecks() {
  return [
    { id: "DOC-01", name: "the help area lists the keys that are set", fn: async (page) => {
      await page.click("#open-communicate");
      await page.click("#open-help");
      const sheet = page.locator("#help-panel .shortcut-sheet");
      assert.ok(await sheet.isVisible(), "the list of the keys is shown");
      assert.match(await sheet.innerText(), /Satz sprechen/, "the actions are named");
      assert.match(await sheet.innerText(), /Leertaste/, "the key of the sentence is named");
      await page.click("#help-panel button");
    }},
    { id: "GEN-04", name: "a changed key works in the application", fn: async (page) => {
      await openOperation(page);
      const row = page.locator("#settings-shortcuts .shortcut-list li").nth(7);
      await row.locator(".shortcut-change").click();
      await page.keyboard.press("F2");
      assert.match(await row.locator(".shortcut-key").innerText(), /F2/, "the new key is shown");
      await page.click("#open-communicate");
      await page.keyboard.press("F2");
      assert.ok(await page.locator("#workspace-settings").isVisible(), "the new key opens the settings");
      await page.click("#settings-back");
    }},
    { id: "DOC-02", name: "a key of the browser is refused", fn: async (page) => {
      await openOperation(page);
      const row = page.locator("#settings-shortcuts .shortcut-list li").first();
      await row.locator(".shortcut-change").click();
      await page.keyboard.press("F5");
      assert.match(
        await page.locator("#app-notice").textContent(),
        /gehört dem Browser/,
        "the reason is named",
      );
      assert.match(await row.locator(".shortcut-key").innerText(), /Leertaste/, "the key stays");
    }},
    { id: "ACC-01", name: "the keys can be switched off as a whole", fn: async (page) => {
      await openOperation(page);
      await page.uncheck("#settings-keyboard");
      await page.click("#open-communicate");
      await page.keyboard.press("Alt+S");
      assert.ok(await page.locator("#workspace-communicate").isVisible(), "the key does nothing");
      await openOperation(page);
      await page.check("#settings-keyboard");
    }},
  ];
}
