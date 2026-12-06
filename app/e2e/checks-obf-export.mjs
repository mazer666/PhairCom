/**
 * Browser checks of the export of a board as an OBF file and as an OBZ
 * package (INT-02).
 *
 * The first check writes the file with the button of the interface, proves
 * that the file on the disk is a container of the profile and reads it back
 * with the import of the application. The second check writes the package
 * and shows that it holds the boards with the navigation between them.
 *
 * The files are placed in "app/build", so that the independent program
 * under "scripts/independent" can read them as well.
 */

import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const buildFolder = fileURLToPath(new URL("../build/", import.meta.url));

/** Waits until the visible notice shows the expected text. */
async function waitForNotice(page, pattern, id = "#app-notice") {
  await page.waitForFunction(
    (args) => new RegExp(args.source).test(document.querySelector(args.id)?.textContent ?? ""),
    { source: pattern.source, id },
    { timeout: 8000 },
  );
}

/** The bytes of a written file, read from the disk. */
async function bytesOf(name) {
  const data = await readFile(join(buildFolder, name));
  return data;
}

/** Writes the board with a button of the interface and keeps the file. */
async function writeWith(page, button, name) {
  await mkdir(buildFolder, { recursive: true });
  await page.click("#open-prepare");
  const [download] = await Promise.all([page.waitForEvent("download"), page.click(button)]);
  assert.match(download.suggestedFilename(), /\.(obf|obz)$/, "the file has the extension of its kind");
  await download.saveAs(join(buildFolder, name));
  return download.suggestedFilename();
}

/** Reads a written file back with the import of the application. */
async function readBack(page, name) {
  await page.setInputFiles("#import-obz", join(buildFolder, name));
  const bar = page.locator("#obz-decision");
  await bar.waitFor({ state: "visible", timeout: 8000 });
  const text = await page.locator("#obz-text").innerText();
  return text;
}

export function obfExportChecks() {
  return [
    { id: "INT-02", name: "the board is written as an OBF file and read back", fn: async (page) => {
      const before = await page.locator("#board-grid .tile").count();
      await writeWith(page, "#export-obf", "board-export.obf");
      const bytes = await bytesOf("board-export.obf");
      assert.equal(bytes[0], 0x50, "the file starts with the signature of a ZIP file");
      assert.equal(bytes[1], 0x4b, "the file starts with the signature of a ZIP file");
      const text = bytes.toString("latin1");
      assert.ok(text.includes("metadata.json"), "the container holds the metadata document");
      assert.ok(text.includes('"format": 1'), "the metadata document names the version of the format");
      assert.ok(text.includes("board.pilot.start"), "the metadata document holds the board");
      const notice = await readBack(page, "board-export.obf");
      assert.ok(notice.trim().length > 0, "the import names what the file holds");
      await page.click("#obz-accept");
      await page.locator("#obz-decision").waitFor({ state: "hidden", timeout: 8000 });
      assert.equal(
        await page.locator("#board-grid .tile").count(),
        before,
        "the board keeps its cells after the round trip",
      );
      const label = await page.locator("#board-grid .tile").first().innerText();
      assert.ok(label.includes("Nein"), "the first cell keeps its caption");
    }},
    { id: "INT-02", name: "the board is written as an OBZ package with its navigation", fn: async (page) => {
      await writeWith(page, "#export-obz", "board-export.obz");
      const bytes = await bytesOf("board-export.obz");
      const text = bytes.toString("latin1");
      assert.ok(text.includes("metadata.json"), "the package holds the metadata document");
      const root = /"pages": \[\s*\{\s*"id":\s*"([^"]+)"/.exec(text);
      assert.ok(root !== null, "the package names the board in the root");
      const targets = [...text.matchAll(/"load_board": \{\s*"id":\s*"([^"]+)"/g)].map((entry) => entry[1]);
      assert.ok(targets.length > 0, "the board holds a navigation target");
      for (const target of targets) {
        if (target === root[1]) {
          continue;
        }
        assert.ok(
          text.includes(`documents/${target}/metadata.json`),
          "the package holds the document of the board " + target,
        );
      }
      await waitForNotice(page, /Fassungsnummer|revision|Lebenszyklus|lifecycle/);
    }},
  ];
}
