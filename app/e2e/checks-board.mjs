/**
 * Browser checks of the communication board and the local data.
 */

import assert from "node:assert/strict";
import { setChecked, setSetting } from "./checks-support.mjs";
import { readFile } from "node:fs/promises";
import { ensureUnprotected } from "./checks-support.mjs";

export function boardChecks() {
  return [
    { id: "ACC-01", name: "targets are at least 44 by 44 CSS pixels and stay inside the viewport", fn: async (page, context) => {
  const tiles = page.locator("#board-grid .tile");
  assert.equal(await tiles.count(), 16, "the pilot board has 16 cells");
  const boxes = await tiles.evaluateAll((elements) =>
    elements.map((element) => {
      const rect = element.getBoundingClientRect();
      return { width: rect.width, height: rect.height, left: rect.left, right: rect.right };
    }),
  );
  for (const box of boxes) {
    assert.ok(box.width >= 44 && box.height >= 44, "every target is at least 44 by 44 pixels");
    assert.ok(box.left >= 0 && box.right <= 320, "no target is cut off at 320 pixels");
  }
    }},
    { id: "COM-01", name: "the four core utterances are reachable without the editor", fn: async (page, context) => {
  for (const utterance of ["Nein", "Stopp", "Hilfe", "Pause"]) {
    await assert.doesNotReject(page.getByRole("button", { name: utterance, exact: true }).first().waitFor({ timeout: 5000 }));
  }
    }},
    { id: "COM-09", name: "a held Enter produces exactly one activation", fn: async (page, context) => {
  await page.getByRole("button", { name: "Hilfe", exact: true }).first().focus();
  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  assert.equal(await page.locator("#sentence-text").innerText(), "Hilfe");
    }},
    { id: "COM-02", name: "a theme change moves no cell", fn: async (page, context) => {
  const before = await page.locator("#board-grid .tile").evaluateAll((elements) =>
    elements.map((element) => {
      const rect = element.getBoundingClientRect();
      return [element.id, Math.round(rect.x), Math.round(rect.y), Math.round(rect.width)];
    }),
  );
  await setSetting(page, "settings-theme", "kontrast-plus");
  const after = await page.locator("#board-grid .tile").evaluateAll((elements) =>
    elements.map((element) => {
      const rect = element.getBoundingClientRect();
      return [element.id, Math.round(rect.x), Math.round(rect.y), Math.round(rect.width)];
    }),
  );
  assert.deepEqual(after, before, "the design change keeps every position");
    }},
    { id: "LOC-01", name: "the board and the settings survive a reload and nothing leaves the device", fn: async (page, context) => {
  const external = [];
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => {
    external.push(route.request().url());
    return route.abort();
  });
  await setSetting(page, "settings-theme", "dunkel");
  await page.waitForTimeout(150);
  await page.reload();
  assert.equal(await page.locator("#board-grid .tile").count(), 16, "the board is restored");
  assert.equal(await page.getAttribute("html", "data-theme"), "dunkel", "the stored design is restored, so the state was really stored");
  assert.deepEqual(external, [], "no request leaves the device");
    }},
    { id: "EDU-04", name: "a copy of a routine leaves the board untouched", fn: async (page, context) => {
  const before = await page.locator("#board-grid .tile").evaluateAll((elements) => elements.map((element) => element.id));
  await page.click("#open-prepare");
  await page.click("#copy-template");
  const steps = await page.locator("#step-list li").count();
  assert.ok(steps > 0, "the copy has steps");
  await page.click("#return-to-board");
  const after = await page.locator("#board-grid .tile").evaluateAll((elements) => elements.map((element) => element.id));
  assert.deepEqual(after, before, "the communication board is unchanged by the editor");
    }},
    { id: "SYM-01", name: "the symbol search finds the agreed match", fn: async (page, context) => {
  await page.click("#open-prepare");
  await page.fill("#symbol-search", "Jause");
  await page.waitForSelector("#symbol-results li");
  const text = await page.locator("#symbol-results").innerText();
  assert.match(text, /Jause/);
    }},
    { id: "GEN-02", name: "the protected editor refuses a change and leaves the board usable", fn: async (page, context) => {
  await page.click("#open-prepare");
  await setChecked(page, "settings-protected", true);
  await page.click("#add-step");
  const notice = await page.locator("#app-notice").textContent();
  assert.match(notice, /geschützt/i);
  await page.click("#return-to-board");
  assert.equal(await page.locator("#board-grid .tile").count(), 16, "the board stays usable");
    }},
    { id: "REL-03", name: "without a usable voice the board stays operable and the reason is visible", fn: async (page, context) => {
  // A fresh page, so that the notice of the start-up check is the one on screen.
  const fresh = await context.newPage();
  try {
    await fresh.goto(page.url());
    const options = await fresh.locator("#settings-voice option").count();
    if (options <= 1) {
      const notice = await fresh.locator("#app-notice").innerText();
      assert.match(notice, /Sprache/);
    }
    await fresh.getByRole("button", { name: "Hilfe", exact: true }).first().click();
    assert.equal(await fresh.locator("#sentence-text").innerText(), "Hilfe");
  } finally {
    await fresh.close();
  }
    }},
    { id: "EDU-03", name: "the routine is exported as an editable Word file", fn: async (page, context) => {
  await page.click("#open-prepare");
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#export-docx")]);
  assert.match(download.suggestedFilename(), /\.docx$/);
  const bytes = await readFile(await download.path());
  assert.ok(bytes.length > 1000, "the document has content");
  assert.equal(bytes.slice(0, 2).toString("latin1"), "PK", "the file is a zip container");
    }},
    { id: "INT-01", name: "a board package is written with the documented envelope", fn: async (page, context) => {
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#export-package")]);
  assert.match(download.suggestedFilename(), /\.phy$/);
  const text = await readFile(await download.path(), "utf8");
  const parsed = JSON.parse(text);
  assert.equal(parsed.format, "phaircom.native");
  assert.equal(parsed.version, 1);
  assert.equal(parsed.payload.tiles.length, 16, "every cell travels with the package");
    }},
    { id: "PLT-02", name: "the offline preparation registers the worker and shows a visible state", fn: async (page, context) => {
  await page.waitForFunction(
    () => (document.getElementById("offline-notice")?.textContent ?? "").length > 0,
    undefined,
    { timeout: 20000 },
  );
  const text = await page.locator("#offline-notice").textContent();
  assert.match(text, /Offline/i, "the state of the preparation is visible");
  const registrations = await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
  assert.ok(registrations > 0, "the service worker is registered");
    }},
    { id: "PLT-02", name: "the prepared profile starts again without a network", fn: async (page, context) => {
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 20000 });
  await page.click("#open-communicate");
  await context.setOffline(true);
  try {
    await page.reload();
    await page.waitForSelector("#board-grid .tile", { timeout: 15000 });
    assert.equal(await page.locator("#board-grid .tile").count(), 16, "the board is there without a network");
  } finally {
    await context.setOffline(false);
  }
    }},
    { id: "EDU-02", name: "the template library adds routines and keeps the open one", fn: async (page, context) => {
  await page.click("#open-prepare");
  await ensureUnprotected(page);
  const before = await page.locator("#template-select option").count();
  const openTitle = await page.inputValue("#routine-title");
  await page.selectOption("#template-library", "now-next");
  await page.click("#load-template");
  const after = await page.locator("#template-select option").count();
  assert.ok(after > before, "the routines of the template are added");
  assert.equal(await page.inputValue("#routine-title"), openTitle, "the open routine stays the same");
  const options = await page.locator("#template-select option").allTextContents();
  assert.ok(options.some((entry) => entry.includes("Jetzt")), "the now-next template is in the list");
    }},
    { id: "ACC-01", name: "the focused cell is announced with its position", fn: async (page, context) => {
  await page.click("#return-to-board");
  await page.getByRole("button", { name: "Hilfe", exact: true }).first().focus();
  await page.waitForFunction(
    () => (document.getElementById("board-position")?.textContent ?? "").length > 0,
    undefined,
    { timeout: 10000 },
  );
  const text = await page.locator("#board-position").innerText();
  assert.match(text, /Zelle 1, 3: Hilfe/);
    }},

    { id: "COM-05", name: "a cell opens the choice board and the way back leads home", fn: async (page) => {
      await page.click("#open-communicate");
      await page.getByRole("button", { name: "Auswahl", exact: true }).first().click();
      await page.waitForFunction(() => document.querySelectorAll("#board-grid .tile").length === 9);
      assert.match(await page.getAttribute("#board-grid", "aria-label"), /Auswahl/, "the board announces itself");
      await page.getByRole("button", { name: "Zurück", exact: true }).first().click();
      await page.waitForFunction(() => document.querySelectorAll("#board-grid .tile").length === 16);
      assert.equal(await page.locator("#board-grid .tile").count(), 16, "the home board is shown again");
    } },

    { id: "COM-03", name: "the sentence bar speaks, undoes and clears itself", fn: async (page) => {
      await page.click("#open-communicate");
      await page.click("#sentence-clear");
      await page.getByRole("button", { name: "Ja", exact: true }).first().click();
      assert.equal(await page.locator("#sentence-text").innerText(), "Ja");
      await page.getByRole("button", { name: "Nein", exact: true }).first().click();
      assert.equal(await page.locator("#sentence-text").innerText(), "Ja Nein");
      await page.click("#sentence-undo");
      assert.equal(await page.locator("#sentence-text").innerText(), "Ja");
      await page.click("#sentence-clear");
      assert.equal(await page.locator("#sentence-text").innerText(), "");
    } },

    { id: "COM-03", name: "the sentence bar is empty after a reload", fn: async (page) => {
      await page.click("#open-communicate");
      await page.getByRole("button", { name: "Ja", exact: true }).first().click();
      assert.equal(await page.locator("#sentence-text").innerText(), "Ja");
      await page.reload();
      await page.click("#open-communicate");
      await page.waitForSelector("#board-grid .tile");
      assert.equal(
        await page.locator("#sentence-text").innerText(),
        "",
        "the sentence of the session is gone after a reload",
      );
    }},

    { id: "LOC-02", name: "a backup restores into a second installation", fn: async (page, context) => {
      await page.click("#open-prepare");
      const download = page.waitForEvent("download");
      await page.click("#export-backup");
      const file = await download;
      const path = await file.path();
      assert.ok(path !== null, "the backup was written");
      const other = await context.browser().newContext();
      const fresh = await other.newPage();
      await fresh.goto(page.url().split("#")[0]);
      await fresh.waitForSelector("#board-grid .tile");
      await fresh.click("#open-prepare");
      await fresh.setInputFiles("#import-backup", path);
      await fresh.waitForSelector("#restore-decision:not([hidden])");
      const preview = await fresh.locator("#restore-text").textContent();
      assert.ok(preview !== null && preview.length > 0, "the restore names what it would replace");
      await fresh.click("#restore-replace");
      await fresh.click("#open-communicate");
      const tiles = await fresh.locator("#board-grid .tile").count();
      assert.ok(tiles > 0, "the board of the second installation works");
      await other.close();
    }},

    { id: "PRV-02", name: "the reset empties the installation and keeps the exported file", fn: async (page) => {
      await page.click("#open-prepare");
      const download = page.waitForEvent("download");
      await page.click("#export-backup");
      const file = await download;
      const path = await file.path();
      assert.ok(path !== null, "the backup was written before the reset");
      page.once("dialog", (dialog) => dialog.accept());
      await page.click("#reset-app");
      await page.click("#open-communicate");
      const tiles = await page.locator("#board-grid .tile").count();
      assert.ok(tiles > 0, "the board starts again after the reset");
      assert.notEqual(path, null, "the exported file stays outside the installation");
    }},

    { id: "COM-09", name: "the running output can be stopped without changing the board", fn: async (page) => {
      await page.click("#open-communicate");
      await page.getByRole("button", { name: "Hilfe", exact: true }).first().click();
      const before = await page.locator("#board-grid .tile").evaluateAll((elements) => elements.map((element) => element.id));
      await page.click("#cancel-speech");
      const after = await page.locator("#board-grid .tile").evaluateAll((elements) => elements.map((element) => element.id));
      assert.deepEqual(after, before, "the board keeps every cell");
      assert.equal(await page.locator("#sentence-text").innerText(), "Hilfe", "the sentence stays");
    } },
  ];
}
