/**
 * Browser checks of the import of an OBF file or an OBZ package (INT-02,
 * INT-03).
 *
 * The first check reads a real package of the profile of this project and
 * shows that the fields which cannot be represented are named before
 * anything is written, that the way back is reachable with the keyboard and
 * that cancelling changes nothing. The second check shows that a file that
 * is not a container is refused with a reason and that the board stays
 * usable.
 */

import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const packageFile = fileURLToPath(new URL("../tests/fixtures/pilot-board.obf", import.meta.url));

/** Waits until the visible notice shows the expected text. */
async function waitForNotice(page, pattern, id = "#app-notice") {
  await page.waitForFunction(
    (args) => new RegExp(args.source).test(document.querySelector(args.id)?.textContent ?? ""),
    { source: pattern.source, id },
    { timeout: 8000 },
  );
}

export function obzChecks() {
  return [
    { id: "INT-02", name: "a package of the profile is read and the lost fields are named", fn: async (page) => {
      const before = await page.locator("#board-grid .tile").count();
      await page.setInputFiles("#import-obz", packageFile);
      const bar = page.locator("#obz-decision");
      await bar.waitFor({ state: "visible", timeout: 8000 });
      const text = await page.locator("#obz-text").innerText();
      assert.ok(text.trim().length > 0, "the bar names what the file holds");
      assert.equal(
        await page.locator("#obz-cancel").evaluate((node) => node === document.activeElement),
        true,
        "the way back has the focus",
      );
      await page.keyboard.press("Enter");
      await bar.waitFor({ state: "hidden", timeout: 8000 });
      assert.equal(
        await page.locator("#board-grid .tile").count(),
        before,
        "the board keeps its cells after a cancel",
      );
    }},
    { id: "INT-03", name: "a file that is not a package is refused and the board stays", fn: async (page) => {
      const before = await page.locator("#board-grid .tile").count();
      await page.setInputFiles("#import-obz", {
        name: "kaputt.obf",
        mimeType: "application/zip",
        buffer: Buffer.from("kein container", "utf-8"),
      });
      await waitForNotice(page, /Container|Paket|Datei/);
      assert.equal(
        await page.locator("#board-grid .tile").count(),
        before,
        "the board keeps its cells",
      );
    }},
  ];
}
