/**
 * Browser checks of the failure states (LOC-03, INT-03, GEN-02, GEN-04).
 *
 * The checks drive the states that used to be covered by unit tests only:
 * a storage that is full, a package that is not valid, a package that is too
 * large or reaches out to another place, and an editor that is protected.
 * In every case the reason is named and the board stays usable.
 */

import assert from "node:assert/strict";
import { setChecked } from "./checks-support.mjs";

/** Makes the local storage refuse every write, as a full device does. */
export async function fillStorage(page) {
  await page.evaluate(() => {
    window.__phaircomFull = true;
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (window.__phaircomFull === true) {
        throw new DOMException("quota", "QuotaExceededError");
      }
      return original.call(this, key, value);
    };
  });
}

/** Lets the local storage write again. */
export async function freeStorage(page) {
  await page.evaluate(() => {
    window.__phaircomFull = false;
  });
}

/** Waits until the visible notice shows the expected text. */
async function waitForNotice(page, pattern, id = "#app-notice") {
  await page.waitForFunction(
    (args) => new RegExp(args.source).test(document.querySelector(args.id)?.textContent ?? ""),
    { source: pattern.source, id },
    { timeout: 8000 },
  );
}

export function failureChecks() {
  return [
    { id: "LOC-03", name: "an interrupted write is named and the board stays usable", fn: async (page) => {
      await page.evaluate(() => {
        window.localStorage.setItem("state.pending", "{}");
      });
      await page.reload();
      await page.click("#open-communicate");
      await page.waitForSelector("#board-grid .tile");
      await waitForNotice(page, /unterbrochen/, "#storage-notice");
      await page.locator("#board-grid .tile").first().click();
      assert.notEqual(
        await page.locator("#sentence-text").innerText(),
        "",
        "the board still works",
      );
    }},
    { id: "GEN-04", name: "a cell that does not fit is refused and the board stays", fn: async (page) => {
      const before = await page.locator("#board-grid .tile").count();
      await page.click("#open-prepare");
      await page.fill("#cell-label", "Ein neues Feld");
      await page.click("#add-cell");
      await waitForNotice(page, /keine freie Zelle/);
      assert.equal(
        await page.locator("#board-grid .tile").count(),
        before,
        "the board keeps its cells",
      );
    }},
    { id: "LOC-03", name: "a full storage names the reason and keeps the board", fn: async (page) => {
      await page.click("#open-settings");
      await page.click("[data-settings-tab=presentation]");
      await fillStorage(page);
      await page.selectOption("#settings-theme", "dunkel");
      await waitForNotice(page, /Speichern nicht möglich/, "#storage-notice");
      const notice = await page.locator("#storage-notice").textContent();
      assert.match(notice, /Speicher freigeben/, "the next step is named");
      await page.click("#open-communicate");
      await page.locator("#board-grid .tile").first().click();
      assert.notEqual(
        await page.locator("#sentence-text").innerText(),
        "",
        "the board still works",
      );
      await freeStorage(page);
    }},
    { id: "INT-03", name: "a package that is not valid is refused with a reason", fn: async (page) => {
      const before = await page.locator("#board-grid .tile").count();
      await page.setInputFiles("#import-package", {
        name: "kaputt.phy",
        mimeType: "application/json",
        buffer: Buffer.from("{kein json", "utf-8"),
      });
      await waitForNotice(page, /JSON/, "#app-notice");
      const notice = await page.locator("#app-notice").textContent();
      assert.match(notice, /JSON/, "the reason is named");
      assert.equal(
        await page.locator("#board-grid .tile").count(),
        before,
        "the board is unchanged",
      );
    }},
    { id: "INT-03", name: "a package that is too large or reaches out is refused", fn: async (page) => {
      const before = await page.locator("#board-grid .tile").count();
      await page.setInputFiles("#import-package", {
        name: "zu-gross.phy",
        mimeType: "application/json",
        buffer: Buffer.from(
          JSON.stringify({
            format: "phaircom.native",
            version: 1,
            kind: "board",
            payload: { filler: "x".repeat(2_200_000) },
          }),
          "utf-8",
        ),
      });
      await waitForNotice(page, /größer als die erlaubten/);
      await page.setInputFiles("#import-package", {
        name: "extern.phy",
        mimeType: "application/json",
        buffer: Buffer.from(
          JSON.stringify({
            format: "phaircom.native",
            version: 1,
            kind: "board",
            payload: {
              id: "board.test",
              title: "Test",
              locale: "de-AT",
              columns: 4,
              rows: 4,
              revision: 1,
              tiles: [
                {
                  id: "K-01",
                  label: "https://beispiel.org/bild.png",
                  position: { row: 0, column: 0 },
                },
              ],
            },
          }),
          "utf-8",
        ),
      });
      await waitForNotice(page, /externe Adresse|aktiven Inhalt/);
      assert.equal(
        await page.locator("#board-grid .tile").count(),
        before,
        "the board is unchanged",
      );
    }},
    { id: "GEN-02", name: "the protected editor refuses with a reason", fn: async (page) => {
      await setChecked(page, "settings-protected", true);
      await page.click("#open-prepare");
      await page.fill("#cell-label", "Neuer Text");
      await page.click("#apply-cell");
      await waitForNotice(page, /Editor ist geschützt/);
      await page.click("#open-communicate");
      await page.locator("#board-grid .tile").first().click();
      assert.notEqual(
        await page.locator("#sentence-text").innerText(),
        "",
        "the board still works",
      );
      await setChecked(page, "settings-protected", false);
    }},
  ];
}
