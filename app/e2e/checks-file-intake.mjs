/**
 * Browser checks of the bounded intake of a file (INT-03, LOC-03).
 *
 * The checks use synthetic files only: a file above the budget of a path, a
 * file just below the budget, a file that takes long to read and a storage
 * that is full. They show that a file above the budget is refused with a
 * named reason before it is read, that a read can be stopped, and that the
 * board keeps its cells and stays usable in every case.
 */

import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fillStorage, freeStorage } from "./checks-failures.mjs";

/** One mebibyte in bytes. */
const MIB = 1024 * 1024;

/** Waits until the visible notice shows the expected text. */
async function waitForNotice(page, pattern, id = "#app-notice") {
  await page.waitForFunction(
    (args) => new RegExp(args.source).test(document.querySelector(args.id)?.textContent ?? ""),
    { source: pattern.source, id },
    { timeout: 8000 },
  );
}

/**
 * Makes the file of the browser slow, as a device with little memory is.
 *
 * The stream of the file waits before every piece, so a read takes long
 * enough to be stopped. The change is undone at the end of the check.
 */
async function slowStream(page) {
  await page.evaluate(() => {
    const original = Blob.prototype.stream;
    window.__phaircomStream = original;
    Blob.prototype.stream = function (...args) {
      const reader = original.apply(this, args).getReader();
      return new ReadableStream({
        async pull(controller) {
          const step = await reader.read();
          if (step.done) {
            controller.close();
            return;
          }
          // The browser hands over the whole file at once; a device with
          // little memory gives the pieces one after the other.
          const value = step.value;
          for (let offset = 0; offset < value.byteLength; offset += 65536) {
            await new Promise((resolve) => setTimeout(resolve, 80));
            controller.enqueue(value.subarray(offset, Math.min(offset + 65536, value.byteLength)));
          }
        },
        cancel(reason) {
          return reader.cancel(reason);
        },
      });
    };
  });
}

/** Makes the file of the browser fast again. */
async function fastStream(page) {
  await page.evaluate(() => {
    if (window.__phaircomStream !== undefined) {
      Blob.prototype.stream = window.__phaircomStream;
    }
  });
}

/** A file of the given size, with the given content. */
function fileOf(size, content, name, type) {
  return { name, mimeType: type, buffer: Buffer.alloc(size, content) };
}

export function fileIntakeChecks() {
  return [
    { id: "INT-03", name: "a backup above the budget is refused before it is read", fn: async (page) => {
      const before = await page.locator("#board-grid .tile").count();
      await page.setInputFiles(
        "#import-backup",
        fileOf(9 * MIB, 120, "gross.phy", "application/json"),
      );
      await waitForNotice(page, /größer als erlaubt|larger than allowed/);
      assert.equal(
        await page.locator("#board-grid .tile").count(),
        before,
        "the board keeps its cells",
      );
    }},
    { id: "INT-03", name: "a package above the budget is refused before it is read", fn: async (page) => {
      const before = await page.locator("#board-grid .tile").count();
      await page.setInputFiles(
        "#import-package",
        fileOf(5 * MIB, 120, "gross.phy", "application/json"),
      );
      await waitForNotice(page, /größer als erlaubt|larger than allowed/);
      assert.equal(
        await page.locator("#board-grid .tile").count(),
        before,
        "the board keeps its cells",
      );
    }},
    { id: "INT-03", name: "an OBF file above the budget is refused before it is read", fn: async (page) => {
      const before = await page.locator("#board-grid .tile").count();
      await page.setInputFiles(
        "#import-obz",
        fileOf(9 * MIB, 120, "gross.obz", "application/zip"),
      );
      await waitForNotice(page, /größer als erlaubt|larger than allowed/);
      assert.equal(
        await page.locator("#board-grid .tile").count(),
        before,
        "the board keeps its cells",
      );
    }},
    { id: "INT-03", name: "a file just below the budget is read and the format names the reason", fn: async (page) => {
      const before = await page.locator("#board-grid .tile").count();
      await page.setInputFiles("#import-package", {
        name: "knapp.phy",
        mimeType: "application/json",
        buffer: Buffer.from(
          JSON.stringify({
            format: "phaircom.native",
            version: 1,
            kind: "board",
            payload: { filler: "x".repeat(3_500_000) },
          }),
          "utf-8",
        ),
      });
      await waitForNotice(page, /größer als die erlaubten|larger than the allowed/);
      const notice = await page.locator("#app-notice").textContent();
      assert.doesNotMatch(
        notice ?? "",
        /größer als erlaubt|larger than allowed/,
        "the door of the path let the file through",
      );
      assert.equal(
        await page.locator("#board-grid .tile").count(),
        before,
        "the board keeps its cells",
      );
    }},
    { id: "INT-03", name: "the board stays usable after a refusal", fn: async (page) => {
      await page.setInputFiles(
        "#import-package",
        fileOf(5 * MIB, 120, "gross.phy", "application/json"),
      );
      await waitForNotice(page, /größer als erlaubt|larger than allowed/);
      await page.click("#open-communicate");
      await page.locator("#board-grid .tile").first().click();
      assert.notEqual(
        await page.locator("#sentence-text").innerText(),
        "",
        "the board still collects the utterance",
      );
    }},
    { id: "INT-03", name: "a read that takes long can be stopped and the board stays", fn: async (page) => {
      await page.click("#open-prepare");
      await slowStream(page);
      const before = await page.locator("#board-grid .tile").count();
      await page.setInputFiles(
        "#import-package",
        fileOf(2 * MIB, 120, "langsam.phy", "application/json"),
      );
      await page.locator("#cancel-intake").waitFor({ state: "visible", timeout: 8000 });
      // The board answers while the file is read (INT-03).
      await page.click("#open-communicate");
      await page.locator("#board-grid .tile").first().click();
      assert.notEqual(
        await page.locator("#sentence-text").innerText(),
        "",
        "the board still collects the utterance while the file is read",
      );
      await page.keyboard.press("Escape");
      await waitForNotice(page, /abgebrochen|cancelled/);
      await fastStream(page);
      assert.equal(
        await page.locator("#board-grid .tile").count(),
        before,
        "the board keeps its cells after the cancel",
      );
      await page.locator("#board-grid .tile").first().click();
      assert.notEqual(
        await page.locator("#sentence-text").innerText(),
        "",
        "the board still works after the cancel",
      );
    }},
    { id: "LOC-03", name: "an import with a full storage names the reason and keeps the board", fn: async (page) => {
      await page.click("#open-prepare");
      const folder = await mkdtemp(join(tmpdir(), "phaircom-"));
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.click("#export-package"),
      ]);
      const target = join(folder, "board.phy");
      await download.saveAs(target);
      const buffer = await readFile(target);
      await fillStorage(page);
      const before = await page.locator("#board-grid .tile").count();
      await page.setInputFiles("#import-package", {
        name: "board.phy",
        mimeType: "application/json",
        buffer,
      });
      await waitForNotice(page, /Speichern nicht möglich/, "#storage-notice");
      await freeStorage(page);
      assert.equal(
        await page.locator("#board-grid .tile").count(),
        before,
        "the board keeps its cells",
      );
    }},
  ];
}
