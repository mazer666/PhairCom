/**
 * Browser checks of the prepared boards and the lifecycle (COM-01, EDU-04).
 *
 * The checks walk through the three prepared boards of the pilot and
 * through the lifecycle of a copy of a routine, in the interface and not in
 * the domain.
 */

import assert from "node:assert/strict";

/** The four core utterances that every prepared board carries (COM-01). */
const CORE = ["Nein", "Stopp", "Hilfe", "Pause"];

export function lifecycleChecks() {
  return [
    { id: "COM-01", name: "three prepared boards carry the four core utterances", fn: async (page, context) => {
      await page.click("#open-communicate");
      const checkBoard = async () => {
        for (const utterance of CORE) {
          const button = page.getByRole("button", { name: utterance, exact: true }).first();
          assert.ok(await button.isVisible(), "the core utterance is on the board");
          await button.click();
        }
        assert.ok(await page.locator("#help-panel").isHidden(), "no dialog covers the board");
        assert.ok(await page.locator("#restore-decision").isHidden(), "no decision bar covers the board");
      };

      await checkBoard();
      await page.getByRole("button", { name: "Auswahl", exact: true }).first().click();
      await page.waitForFunction(() =>
        (document.getElementById("board-grid")?.getAttribute("aria-label") ?? "").includes("Auswahl"),
      );
      await checkBoard();
      await page.getByRole("button", { name: "Alltag", exact: true }).first().click();
      await page.waitForFunction(() =>
        (document.getElementById("board-grid")?.getAttribute("aria-label") ?? "").includes("Alltag"),
      );
      await checkBoard();
      await page.getByRole("button", { name: "Zurück", exact: true }).first().click();
      await page.waitForFunction(() => document.querySelectorAll("#board-grid .tile").length === 16);
      assert.equal(await page.locator("#board-grid .tile").count(), 16, "the home board is shown again");
    }},

    { id: "EDU-04", name: "a copy is discarded with a confirmation and the board stays", fn: async (page, context) => {
      await page.click("#open-prepare");
      const offered = await page.locator("#template-select option").count();
      const boards = await page.locator("#board-grid .tile").count();

      page.once("dialog", (dialog) => dialog.dismiss());
      await page.click("#delete-routine");
      await page.waitForTimeout(200);
      assert.equal(
        await page.locator("#template-select option").count(),
        offered,
        "cancelling removes nothing",
      );

      await page.click("#copy-template");
      await page.waitForFunction((count) =>
        document.querySelectorAll("#template-select option").length === count + 1,
        offered,
      );
      const inUse = await page.locator("#template-select option", { hasText: "Aktiv" }).allTextContents();
      assert.equal(inUse.length, 1, "one routine is in use");

      page.once("dialog", (dialog) => dialog.accept());
      await page.click("#delete-routine");
      await page.waitForFunction((count) =>
        document.querySelectorAll("#template-select option").length === count,
        offered,
      );
      const stillInUse = await page.locator("#template-select option", { hasText: "Aktiv" }).allTextContents();
      assert.deepEqual(stillInUse, inUse, "the routine in use stays in use");
      assert.equal(
        await page.locator("#board-grid .tile").count(),
        boards,
        "the board stays untouched",
      );
    }},
  ];
}
