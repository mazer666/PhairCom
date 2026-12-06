/**
 * Browser checks of the preparation workspace: cell editor, print preview, help, notices and the restore decision.
 */

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { ensureUnprotected } from "./checks-support.mjs";

export function editorChecks() {
  return [
    { id: "EDU-01", name: "a change of a cell can be taken back", fn: async (page, context) => {
  await page.click("#open-prepare");
  await ensureUnprotected(page);
  await page.selectOption("#cell-select", "K-05");
  await page.fill("#cell-label", "Testfeld");
  await page.click("#apply-cell");
  assert.equal(await page.inputValue("#cell-label"), "Testfeld", "the cell has the new label");
  await page.click("#undo-edit");
  assert.equal(await page.inputValue("#cell-label"), "Ja", "the change was taken back");
    }},
    { id: "EDU-05", name: "the print preview shows the pages of the routine", fn: async (page, context) => {
  await page.click("#open-prepare");
  const pages = await page.locator("#print-pages .print-page").count();
  assert.ok(pages >= 1, "the preview shows at least one page");
  const steps = await page.locator("#print-pages .print-page li").count();
  assert.ok(steps > 0, "the page holds the steps of the routine");
    }},
    { id: "DOC-01", name: "the help opens with the roles and closes again", fn: async (page, context) => {
  await page.click("#open-help");
  await page.waitForSelector("#help-panel .help-topic");
  const text = await page.locator("#help-panel").innerText();
  assert.match(text, /Tastatur/);
  assert.match(text, /Sicherung/);
  await page.click("#help-panel button:has-text(\"Hilfe schließen\")");
  assert.ok(await page.locator("#help-panel").isHidden(), "the help closes again");
    }},
    { id: "GEN-04", name: "the way back to the home board stays visible", fn: async (page, context) => {
  await page.click("#open-communicate");
  assert.ok(await page.locator("#return-home").isVisible(), "the way home is visible");
  assert.ok(await page.locator("#back-one").isVisible(), "the way back is visible");
    }},
    { id: "PRV-02", name: "the export names the data class that leaves the device", fn: async (page, context) => {
  await page.click("#open-prepare");
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#export-package")]);
  assert.match(download.suggestedFilename(), /\.phy$/);
  const notice = await page.locator("#app-notice").textContent();
  assert.match(notice, /Benutzerdaten/, "the notice names the data class");
    }},
    { id: "LOC-02", name: "a backup shows what it would replace before anything is written", fn: async (page, context) => {
  await page.click("#open-prepare");
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#export-backup")]);
  await page.setInputFiles("#import-backup", await download.path());
  await page.waitForSelector("#restore-decision:not([hidden])");
  const text = await page.locator("#restore-text").innerText();
  assert.match(text, /Sicherung/);
  await page.click("#restore-cancel");
  assert.ok(await page.locator("#restore-decision").isHidden(), "the decision bar closes again");
    }},

    { id: "EDU-01", name: "a cell moves to the chosen free cell and can be taken back", fn: async (page) => {
      await page.click("#open-communicate");
      await page.getByRole("button", { name: "Auswahl", exact: true }).first().click();
      await page.click("#open-prepare");
      await ensureUnprotected(page);
      await page.selectOption("#cell-select", "K-01");
      const target = await page.locator("#cell-target option").first().getAttribute("value");
      assert.ok(target !== null, "the board has a free cell");
      await page.selectOption("#cell-target", target);
      page.once("dialog", (dialog) => dialog.accept());
      await page.click("#move-cell");
      const moved = await page.locator("#cell-select option").evaluateAll((elements) => elements.map((element) => element.value));
      assert.ok(moved.includes(target), "the cell is on the chosen cell");
      await page.click("#undo-edit");
      const restored = await page.locator("#cell-select option").evaluateAll((elements) => elements.map((element) => element.value));
      assert.ok(restored.includes("K-01"), "the change was taken back");
      await page.click("#open-communicate");
      await page.getByRole("button", { name: "Zurück", exact: true }).first().click();
    } },
  ];
}
