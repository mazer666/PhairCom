/**
 * Browser checks of the exchange with a program outside the application
 * (INT-01, INT-02 preparation, SEC-01).
 *
 * The application writes a board as a package. The check catches that
 * download and puts the file into "app/build", so that the independent
 * program under "scripts/independent" can read it and compare a round trip.
 * The second check shows that the application still refuses a package with
 * active content; that rule stays as it is (SEC-01, INT-03).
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

/** A package of the application that carries active content. */
function packageWithActiveContent() {
  return JSON.stringify({
    format: "phaircom.native",
    version: 1,
    kind: "board",
    payload: {
      id: "board.active",
      title: "Aktiv",
      locale: "de-AT",
      columns: 1,
      rows: 1,
      revision: 1,
      tiles: [
        {
          id: "K-01",
          label: "javascript:alert(1)",
          position: { row: 0, column: 0 },
        },
      ],
    },
  });
}

export function exchangeChecks() {
  return [
    { id: "INT-01", name: "the exported package is placed for the independent reader", fn: async (page) => {
      await mkdir(buildFolder, { recursive: true });
      await page.click("#open-prepare");
      const [download] = await Promise.all([page.waitForEvent("download"), page.click("#export-package")]);
      assert.match(download.suggestedFilename(), /.phy$/);
      const target = join(buildFolder, "board-export.phy");
      await download.saveAs(target);
      const text = await readFile(target, "utf8");
      const parsed = JSON.parse(text);
      assert.equal(parsed.format, "phaircom.native", "the package names the format of the application");
      assert.equal(parsed.version, 1, "the package names the version of the application");
      assert.equal(parsed.kind, "board", "the package holds a board");
      assert.ok(parsed.payload.tiles.length > 0, "the package carries the cells of the board");
      assert.ok(parsed.payload.tiles[0].position, "the package carries the position of the cells");
    }},
    { id: "SEC-01", name: "a package with active content is refused and the board stays", fn: async (page) => {
      const before = await page.locator("#board-grid .tile").count();
      await page.setInputFiles("#import-package", {
        name: "aktiv.phy",
        mimeType: "application/json",
        buffer: Buffer.from(packageWithActiveContent(), "utf-8"),
      });
      await waitForNotice(page, /aktiven Inhalt|externe Adresse/);
      assert.equal(
        await page.locator("#board-grid .tile").count(),
        before,
        "the board keeps its cells",
      );
    }},
  ];
}
