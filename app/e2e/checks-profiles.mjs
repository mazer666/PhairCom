/**
 * Browser checks of the separation of the profiles (GEN-02).
 *
 * The requirement asks for the same installation with self-managed editing
 * and with protected use, and it asks that the protection hinders neither
 * the communication nor the way home. The check drives both in one browser
 * with two profiles: the self-managed profile writes the change, the shared
 * device refuses it with a reason, and the two profiles stay apart.
 */

import assert from "node:assert/strict";
import { ensureUnprotected, openDetails, setChecked } from "./checks-support.mjs";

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

/** Waits until the visible notice shows the expected text. */
async function waitForNotice(page, pattern, id = "#app-notice") {
  await page.waitForFunction(
    (args) => new RegExp(args.source).test(document.querySelector(args.id)?.textContent ?? ""),
    { source: pattern.source, id },
    { timeout: 8000 },
  );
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

export function profileChecks() {
  return [
    { id: "GEN-02", name: "a self-managed profile edits and a shared device refuses", fn: async (page, context) => {
      const own = await openProfile(page, context);
      await ensureUnprotected(own.fresh);
      await writeCell(own.fresh, "K-05", "Selbst");
      assert.equal(
        await labelOf(own.fresh, "K-05"),
        "Selbst",
        "the self-managed profile writes the change",
      );

      await own.fresh.reload();
      await own.fresh.waitForSelector("#board-grid .tile");
      await writeCell(own.fresh, "K-05", "Selbst");
      assert.equal(
        await labelOf(own.fresh, "K-05"),
        "Selbst",
        "the self-managed profile stays editable after a restart",
      );

      const shared = await openProfile(page, context);
      await setChecked(shared.fresh, "settings-protected", true);
      await writeCell(shared.fresh, "K-05", "Fremd");
      await waitForNotice(shared.fresh, /Editor ist geschützt/);
      assert.equal(
        await labelOf(shared.fresh, "K-05"),
        "Ja",
        "the shared device keeps the board as it was",
      );

      await shared.fresh.getByRole("button", { name: "Hilfe", exact: true }).first().click();
      assert.equal(
        await shared.fresh.locator("#sentence-text").innerText(),
        "Hilfe",
        "the communication works while the editor is protected",
      );

      // The protection belongs to the profile and not to the session (D-056).
      await shared.fresh.reload();
      await shared.fresh.waitForSelector("#board-grid .tile");
      await writeCell(shared.fresh, "K-05", "Nochmal");
      await waitForNotice(shared.fresh, /Editor ist geschützt/);
      assert.equal(
        await labelOf(shared.fresh, "K-05"),
        "Ja",
        "the shared device stays protected after a restart",
      );

      const tiles = await shared.fresh.locator("#board-grid .tile").count();
      await shared.fresh.getByRole("button", { name: "Auswahl", exact: true }).first().click();
      assert.ok(
        (await shared.fresh.locator("#board-grid .tile").count()) < tiles,
        "the board that a cell opens is shown",
      );
      await shared.fresh.click("#return-home");
      assert.equal(
        await shared.fresh.locator("#board-grid .tile").count(),
        tiles,
        "the way home leads back to the home board",
      );

      await own.other.close();
      await shared.other.close();
    } },
  ];
}
