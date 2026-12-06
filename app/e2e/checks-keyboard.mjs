/**
 * Browser checks of the keyboard path of the import and of the export
 * (ACC-01, GEN-04).
 *
 * The checks walk the page with the tab key only: the file input of the
 * import, the confirmation bar of the import and the two export buttons
 * are reached with the keyboard and used with the keyboard. The escape key
 * closes the bar of the import and changes nothing, exactly like the
 * button of cancelling does.
 *
 * The screen reader and the magnification need a person or a device; they
 * are not checked here and stay "not run" (ACC-01).
 */

import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const packageFile = fileURLToPath(new URL("../tests/fixtures/pilot-board.obf", import.meta.url));
const buildFolder = fileURLToPath(new URL("../build/", import.meta.url));

/** The file dialogs that were caught, for every page of the run. */
const caughtDialogs = new WeakMap();

/** The id of the control that has the focus right now. */
async function activeId(page) {
  return page.evaluate(() => document.activeElement?.id ?? "");
}

/**
 * Walks the tab order with the keyboard until the control has the focus.
 *
 * The walk starts at the first control of the page, so the order is the
 * one a keyboard user meets. Returns false when the control is not in the
 * order.
 */
async function tabTo(page, id, limit = 150) {
  await page.evaluate(() => {
    const first = document.querySelector(".skip-link");
    if (first instanceof HTMLElement) {
      first.focus();
    }
  });
  for (let step = 0; step < limit; step++) {
    if ((await activeId(page)) === id) {
      return true;
    }
    await page.keyboard.press("Tab");
  }
  return false;
}

/** Opens a workspace with the keyboard alone. */
async function openWorkspace(page, id) {
  const reached = await tabTo(page, id);
  assert.ok(reached, "the control of the workspace is reached with the tab key");
  await page.keyboard.press("Enter");
}

/**
 * Empties the file input, so that the browser reports the same file as a
 * new one and the change is reported again.
 */
async function resetFileInput(page, id) {
  await page.evaluate((wanted) => {
    const field = document.getElementById(wanted);
    if (field instanceof HTMLInputElement) {
      field.value = "";
    }
  }, id);
}

/**
 * Catches the file dialog of the browser.
 *
 * The handler stays with the page for the whole run, so that the dialog of
 * the browser is caught every time it opens.
 */
function catchFileDialog(page) {
  const known = caughtDialogs.get(page);
  if (known !== undefined) {
    return known;
  }
  const state = { count: 0 };
  page.on("filechooser", (dialog) => {
    state.count += 1;
    void dialog.setFiles(packageFile).catch(() => undefined);
  });
  caughtDialogs.set(page, state);
  return state;
}

/** Waits until the file dialog of the browser was caught. */
async function waitForDialog(state, target, timeoutMs = 3000) {
  const start = Date.now();
  while (state.count < target && Date.now() - start < timeoutMs) {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  return state.count >= target;
}

/**
 * Opens the file dialog of the import with the keyboard and reads the file.
 *
 * The input is emptied first, so that the browser reports the file as a
 * new one. The key is pressed again when the dialog of the browser does
 * not open, because the browser of the run does not always show it.
 */
async function importWithKeyboard(page) {
  await resetFileInput(page, "import-obz");
  const reached = await tabTo(page, "import-obz");
  assert.ok(reached, "the file input of the import is reached with the tab key");
  const dialogs = catchFileDialog(page);
  for (let attempt = 0; attempt < 3; attempt++) {
    const before = dialogs.count;
    await page.keyboard.press("Enter");
    if (await waitForDialog(dialogs, before + 1)) {
      break;
    }
  }
  await page.locator("#obz-decision").waitFor({ state: "visible", timeout: 8000 });
}

/**
 * Closes the bar of the import with the escape key.
 *
 * The key has to close the bar without a click; the bar that stays open
 * means that the keyboard path is broken.
 */
async function closeWithEscape(page) {
  await page.keyboard.press("Escape");
  const closed = await page
    .locator("#obz-decision")
    .waitFor({ state: "hidden", timeout: 8000 })
    .then(() => true)
    .catch(() => false);
  assert.ok(closed, "the escape key closes the bar of the import");
}

export function keyboardChecks() {
  return [
    { id: "ACC-01", name: "the file input of the import is reached and opened with the keyboard", fn: async (page) => {
      await openWorkspace(page, "open-prepare");
      await importWithKeyboard(page);
      assert.equal(
        await activeId(page),
        "obz-cancel",
        "the way back of the bar has the focus after the file was read",
      );
      await closeWithEscape(page);
    }},
    { id: "ACC-01", name: "the escape key closes the bar of the import without changing anything", fn: async (page) => {
      await openWorkspace(page, "open-communicate");
      const tile = await page.locator("#board-grid .tile").first().getAttribute("id");
      assert.ok(tile !== null, "the board has a cell");
      const reached = await tabTo(page, tile);
      assert.ok(reached, "a cell of the board is reached with the tab key");
      await page.keyboard.press("Enter");
      const sentence = await page.locator("#sentence-text").textContent();
      assert.notEqual(sentence, "", "the cell filled the sentence bar");
      const cells = await page.locator("#board-grid .tile").count();
      await openWorkspace(page, "open-prepare");
      await importWithKeyboard(page);
      await closeWithEscape(page);
      assert.equal(
        await page.locator("#sentence-text").textContent(),
        sentence,
        "the escape key does not clear the sentence bar",
      );
      assert.equal(
        await page.locator("#board-grid .tile").count(),
        cells,
        "the escape key writes no board",
      );
      const notice = await page.locator("#app-notice").textContent();
      assert.match(notice ?? "", /nichts verändert/, "the notice names the cancel");
      assert.equal(
        await activeId(page),
        "import-obz",
        "the focus goes back to the control that opened the import",
      );
    }},
    { id: "ACC-01", name: "the two export buttons are reached and written with the keyboard", fn: async (page) => {
      await openWorkspace(page, "open-prepare");
      const reached = await tabTo(page, "export-obf");
      assert.ok(reached, "the button of the OBF file is reached with the tab key");
      const file = page.waitForEvent("download", { timeout: 8000 });
      await page.keyboard.press("Enter");
      const written = await file;
      assert.match(written.suggestedFilename(), /\.obf$/, "the file is an OBF file");
      await written.cancel();
      const second = await tabTo(page, "export-obz");
      assert.ok(second, "the button of the package is reached with the tab key");
      const packageDownload = page.waitForEvent("download", { timeout: 8000 });
      await page.keyboard.press("Enter");
      const writtenPackage = await packageDownload;
      assert.match(writtenPackage.suggestedFilename(), /\.obz$/, "the file is an OBZ package");
      await writtenPackage.cancel();
    }},
    { id: "ACC-01", name: "the escape key closes the bar of the restore without changing anything", fn: async (page) => {
      await openWorkspace(page, "open-prepare");
      await mkdir(buildFolder, { recursive: true });
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.click("#export-backup"),
      ]);
      const target = join(buildFolder, "keyboard-backup.phy");
      await download.saveAs(target);
      await page.setInputFiles("#import-backup", target);
      const bar = page.locator("#restore-decision");
      await bar.waitFor({ state: "visible", timeout: 8000 });
      await page.keyboard.press("Escape");
      const closed = await bar
        .waitFor({ state: "hidden", timeout: 8000 })
        .then(() => true)
        .catch(() => false);
      assert.ok(closed, "the escape key closes the bar of the restore");
      const notice = await page.locator("#app-notice").textContent();
      assert.match(notice ?? "", /nichts verändert/, "the notice names the cancel");
      assert.equal(
        await activeId(page),
        "import-backup",
        "the focus goes back to the control that opened the restore",
      );
    }},
    { id: "GEN-04", name: "the way back to the board stays reachable while the bar of the import is open", fn: async (page) => {
      await openWorkspace(page, "open-prepare");
      await importWithKeyboard(page);
      assert.ok(
        await page.locator("#return-to-board").isVisible(),
        "the way back to the board is visible while the bar is open",
      );
      const reached = await tabTo(page, "return-to-board");
      assert.ok(reached, "the way back to the board is reached with the tab key");
      assert.ok(
        await page.locator("#obz-decision").isVisible(),
        "the bar of the import does not block the way back",
      );
      await closeWithEscape(page);
    }},
  ];
}
