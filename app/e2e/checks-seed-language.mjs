/**
 * Browser checks of the language of the pilot content (LAN-01, #29).
 *
 * The pilot content - the three boards and the starter routines - is seed
 * content. A change of the content language never rewrites it (LAN-01); the
 * person asks for it with a command, and content of the person stays as it
 * is.
 *
 * The checks run in a window of their own, so the installation of the other
 * checks stays untouched.
 */

import assert from "node:assert/strict";
import { ensureUnprotected, setSetting } from "./checks-support.mjs";

/** The texts of the cells of the board that is shown. */
async function cellWords(page) {
  return page.locator("#board-grid .tile").allTextContents();
}

export function seedLanguageChecks() {
  return [
    { id: "LAN-01", name: "a change of the content language never rewrites the content", fn: async (page) => {
  const browser = page.context().browser();
  const context = await browser.newContext({ viewport: { width: 320, height: 680 } });
  const fresh = await context.newPage();
  fresh.setDefaultTimeout(10000);
  try {
    // the address without the route, so the fresh window opens the board
    await fresh.goto(page.url().split("#")[0]);
    await fresh.waitForSelector("#board-grid .tile");
    const german = await cellWords(fresh);
    assert.ok(german.some((word) => word.includes("Nein")), "the pilot starts in German");

    await setSetting(fresh, "settings-content-locale", "fr");
    const unchanged = await cellWords(fresh);
    assert.ok(
      unchanged.some((word) => word.includes("Nein")),
      "the content language alone leaves the board as it is",
    );

    await fresh.click("#open-prepare");
    await fresh.evaluate(() => {
      for (const details of document.querySelectorAll("details")) {
        details.open = true;
      }
    });
    await fresh.click("#recreate-pilot-content");
    await fresh.click("#open-communicate");
    const french = await cellWords(fresh);
    assert.ok(french.some((word) => word.includes("Non")), "the board speaks French now");
    assert.equal(
      french.some((word) => word.includes("Nein")),
      false,
      "no German cell is left on the board",
    );

    const routines = await fresh.locator("#template-select option").allTextContents();
    await fresh.click("#open-prepare");
    const titles = await fresh.locator("#template-select option").allTextContents();
    assert.ok(titles.some((title) => title.includes("Matin")), "the starter routine speaks French");
    assert.equal(
      titles.some((title) => title.includes("Morgen")),
      false,
      "no German routine is left",
    );
    assert.ok(routines.length > 0, "the routines are in the list");

    await ensureUnprotected(fresh);
    await fresh.selectOption("#cell-select", "K-05");
    await fresh.fill("#cell-label", "Mon mot");
    await fresh.click("#apply-cell");
    await setSetting(fresh, "settings-content-locale", "it");
    await fresh.click("#recreate-pilot-content");
    const notice = await fresh.locator("#app-notice").textContent();
    assert.ok((notice ?? "").trim().length > 0, "the command answers the person");
    await fresh.click("#open-communicate");
    const after = await cellWords(fresh);
    assert.ok(after.some((word) => word.includes("Mon mot")), "the own word of the person stays");
    assert.equal(
      after.some((word) => word.includes("Sì")),
      false,
      "the seed does not follow the language any more",
    );
  } finally {
    await context.close();
  }
    } },
  ];
}
