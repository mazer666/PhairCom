/**
 * Browser checks of the boundary of the backup (LOC-01, LOC-02).
 *
 * The requirement asks for a restore onto an installation that already holds
 * a board with the same identity: the existing board is kept by default, the
 * notice names what would be replaced, and cancelling changes nothing. The
 * checks drive the three decisions in the browser and read the written file,
 * so that the name and the scope of the backup are proved as well.
 */

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { ensureUnprotected, openDetails } from "./checks-support.mjs";

/** Opens the application in a second profile and waits for the board. */
async function openProfile(page, context) {
  const origin = page.url().split("#")[0];
  const other = await context.browser().newContext({ viewport: { width: 320, height: 680 } });
  const fresh = await other.newPage();
  fresh.setDefaultTimeout(10000);
  await fresh.goto(origin);
  await fresh.waitForSelector("#board-grid .tile");
  return { other, fresh };
}

/** Writes the backup of the profile and keeps the file on the disk. */
async function writeBackup(page) {
  await page.click("#open-prepare");
  await openDetails(page);
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.click("#export-backup"),
  ]);
  return { path: await file.path(), name: file.suggestedFilename() };
}

/** Writes a new label into a cell of the board. */
async function writeCell(page, slot, label) {
  await page.click("#open-prepare");
  await openDetails(page);
  await page.selectOption("#cell-select", slot);
  await page.fill("#cell-label", label);
  await page.click("#apply-cell");
}

/** The label of a cell on the board. */
async function labelOf(page, slot) {
  await page.click("#open-communicate");
  return page.locator(`#board-grid [data-slot="${slot}"] .tile-label`).innerText();
}

/** Reads a backup into a profile and waits for the decision of the person. */
async function readBackup(page, path) {
  await page.click("#open-prepare");
  await openDetails(page);
  // The file input keeps the file of the last import, and a second import
  // of the same file only reaches the application when the input is empty.
  await page.setInputFiles("#import-backup", []);
  await page.setInputFiles("#import-backup", path);
  await page.waitForSelector("#restore-decision:not([hidden])", { timeout: 8000 });
  return page.locator("#restore-text").innerText();
}

export function backupBoundaryChecks() {
  return [
    { id: "LOC-01", name: "the backup names its scope, its version and its day", fn: async (page, context) => {
      const own = await openProfile(page, context);
      const backup = await writeBackup(own.fresh);
      assert.match(
        backup.name,
        /^phaircom-full-v\d+-\d{4}-\d{2}-\d{2}\.phy$/,
        "the name of the file carries the scope, the version and the day",
      );
      const envelope = JSON.parse(await readFile(backup.path, "utf8"));
      assert.equal(envelope.scope, "full", "the file names the scope of the backup");
      assert.equal(envelope.name + ".phy", backup.name, "the name in the file is the name of the file");
      assert.ok(envelope.items.boards.length > 0, "the file holds the boards of the profile");
      assert.ok(envelope.items.routines.length > 0, "the file holds the routines of the profile");
      await own.other.close();
    } },

    { id: "LOC-02", name: "a restore onto the same board keeps, replaces and cancels", fn: async (page, context) => {
      const source = await openProfile(page, context);
      await ensureUnprotected(source.fresh);
      await writeCell(source.fresh, "K-05", "Testfeld");
      const backup = await writeBackup(source.fresh);

      const target = await openProfile(page, context);
      const preview = await readBackup(target.fresh, backup.path);
      assert.ok(preview.includes("Start"), "the notice names the board that would be replaced");
      await target.fresh.click("#restore-cancel");
      assert.equal(await labelOf(target.fresh, "K-05"), "Ja", "cancelling changes nothing");

      await readBackup(target.fresh, backup.path);
      await target.fresh.click("#restore-keep");
      assert.equal(await labelOf(target.fresh, "K-05"), "Ja", "the default keeps the board that exists");

      await readBackup(target.fresh, backup.path);
      await target.fresh.click("#restore-replace");
      assert.equal(await labelOf(target.fresh, "K-05"), "Testfeld", "the named board is replaced");
      const notice = await target.fresh.locator("#app-notice").innerText();
      assert.ok(
        notice.includes("vorherige Fassung"),
        "the notice names that the previous version stays available",
      );

      await source.other.close();
      await target.other.close();
    } },
  ];
}
