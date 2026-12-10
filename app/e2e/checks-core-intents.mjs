/**
 * Browser checks of the core meanings of the pilot (COM-01, #33).
 *
 * The four core meanings must stay reachable on every board, also after a
 * change of a cell, on every prepared board and without a network. The checks
 * drive the real interface, so they see what a person sees.
 */

import assert from "node:assert/strict";
import { ensureUnprotected } from "./checks-support.mjs";

/** The four core meanings of the pilot. */
const CORE_UTTERANCES = ["Nein", "Stopp", "Hilfe", "Pause"];

/** Waits until every core meaning is on the shown board. */
async function coreMeaningsAreThere(page) {
  for (const utterance of CORE_UTTERANCES) {
    await assert.doesNotReject(
      page.getByRole("button", { name: utterance, exact: true }).first().waitFor({ timeout: 5000 }),
      "the meaning " + utterance + " is reachable",
    );
  }
}

/** Opens the board with the everyday situations; it has free cells. */
async function openDailyBoard(page) {
  await page.getByRole("button", { name: "Auswahl", exact: true }).first().click();
  await page.waitForFunction(() => document.querySelectorAll("#board-grid .tile").length === 9);
  await page.getByRole("button", { name: "Alltag", exact: true }).first().click();
  await page.waitForFunction(() => document.querySelectorAll("#board-grid .tile").length === 9);
}

/** Goes back to the home board. */
async function backHome(page) {
  await page.getByRole("button", { name: "Zurück", exact: true }).first().click();
  await page.waitForFunction(() => document.querySelectorAll("#board-grid .tile").length === 16);
}

export function coreIntentChecks() {
  return [
    { id: "COM-01", name: "every prepared board offers the four core meanings", fn: async (page) => {
      await coreMeaningsAreThere(page);
      await page.getByRole("button", { name: "Auswahl", exact: true }).first().click();
      await page.waitForFunction(() => document.querySelectorAll("#board-grid .tile").length === 9);
      await coreMeaningsAreThere(page);
      await page.getByRole("button", { name: "Alltag", exact: true }).first().click();
      await page.waitForFunction(() => document.querySelectorAll("#board-grid .tile").length === 9);
      await coreMeaningsAreThere(page);
      await backHome(page);
    }},

    { id: "COM-01", name: "a new word on a core cell keeps the core meaning (#33)", fn: async (page) => {
      await openDailyBoard(page);
      await page.click("#open-prepare");
      await ensureUnprotected(page);
      await page.selectOption("#cell-select", "K-03");
      await page.fill("#cell-label", "Wasser");
      await page.fill("#cell-speech", "Wasser");
      // The person says: the cell does not mean the core meaning any more.
      // The draft becomes a new cell and the core cell stays.
      page.once("dialog", (dialog) => dialog.dismiss());
      await page.click("#apply-cell");
      const options = await page.locator("#cell-select option").evaluateAll(
        (elements) => elements.map((element) => element.textContent ?? ""),
      );
      assert.ok(options.some((entry) => entry.includes("Hilfe")), "the core cell stays");
      assert.ok(options.some((entry) => entry.includes("Wasser")), "the draft became a new cell");
      await page.click("#undo-edit");
      const after = await page.locator("#cell-select option").evaluateAll(
        (elements) => elements.map((element) => element.textContent ?? ""),
      );
      assert.ok(after.some((entry) => entry.includes("Hilfe")), "the core cell is still there");
      assert.equal(after.some((entry) => entry.includes("Wasser")), false, "the draft is taken back");
      await page.click("#return-to-board");
      const help = page.locator("#tile-K-03");
      assert.equal(await help.getAttribute("aria-label"), "Hilfe", "the name of the cell is the word");
      assert.ok(
        (await help.getAttribute("class") ?? "").includes("tile-with-symbol"),
        "the symbol of the core meaning stays on the cell",
      );
      await backHome(page);
    }},

    { id: "PLT-02", name: "the core meanings stay reachable without a network", fn: async (page, context) => {
      await page.waitForFunction(
        () => navigator.serviceWorker.controller !== null,
        undefined,
        { timeout: 20000 },
      );
      await page.click("#open-communicate");
      await context.setOffline(true);
      try {
        await page.reload();
        await page.waitForSelector("#board-grid .tile", { timeout: 15000 });
        await coreMeaningsAreThere(page);
      } finally {
        await context.setOffline(false);
      }
    }},
  ];
}
