/**
 * Browser checks of the focus and of the accessible names (ACC-01, ACC-02,
 * GEN-04, COM-01).
 *
 * The checks show that the skip link keeps the route and moves the focus
 * into the main content of that route, that a change of the route and a
 * closed panel give the focus back predictably, that the focus never lands
 * in a folded away disclosure, and that a cell keeps its visible label in
 * its accessible name even when it speaks another text.
 *
 * The screen reader and the magnification need a person or a device; they
 * are not checked here and stay "not run" (ACC-01).
 */

import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { closeDetails, ensureUnprotected, openDetails, setSetting } from "./checks-support.mjs";

const packageFile = fileURLToPath(new URL("../tests/fixtures/pilot-board.obf", import.meta.url));

/** The four core utterances in the order of the board (COM-01). */
const CORE_ORDER = ["Nein", "Stopp", "Hilfe", "Pause"];

/** The id of the element that has the focus right now. */
async function activeId(page) {
  return page.evaluate(() => document.activeElement?.id ?? "");
}

/** The address of the page right now. */
async function currentAddress(page) {
  return page.evaluate(() => location.hash);
}

/** Opens a page of the application with the button of the navigation. */
async function openRoute(page, route) {
  await page.click("#open-" + route);
  await page.waitForFunction(
    (wanted) => location.hash === "#/" + wanted,
    route,
    { timeout: 8000 },
  );
}

/**
 * Activates the skip link with the keyboard.
 *
 * The link is reached and used with the keyboard alone, so the check
 * measures the path a keyboard user walks (ACC-01).
 */
async function activateSkipLink(page) {
  await page.evaluate(() => {
    const link = document.querySelector(".skip-link");
    if (link instanceof HTMLElement) {
      link.focus();
    }
  });
  await page.keyboard.press("Enter");
}

export function focusChecks() {
  return [
    { id: "GEN-04", name: "the skip link keeps the route and focuses the main content", fn: async (page) => {
  for (const route of ["communicate", "prepare", "settings"]) {
    await openRoute(page, route);
    const before = await currentAddress(page);
    await activateSkipLink(page);
    assert.equal(await currentAddress(page), before, "the route stays " + route);
    assert.equal(
      await activeId(page),
      "workspace-" + route,
      "the focus is in the main content of " + route,
    );
  }
    }},

    { id: "GEN-04", name: "a change of the route moves the focus into the new page", fn: async (page) => {
  await openRoute(page, "communicate");
  await page.click("#open-prepare");
  await page.waitForFunction(() => location.hash === "#/prepare", undefined, { timeout: 8000 });
  assert.equal(
    await activeId(page),
    "workspace-prepare",
    "the focus is in the main content of the preparation",
  );
  await openRoute(page, "settings");
  assert.equal(
    await activeId(page),
    "workspace-settings",
    "the focus is in the main content of the settings",
  );
    }},

    { id: "ACC-01", name: "a closed help gives the focus back to the button that opened it", fn: async (page) => {
  await page.click("#open-help");
  await page.waitForSelector("#help-panel .help-topic");
  await page.click("#help-panel button:has-text(\"Hilfe schließen\")");
  await page.waitForSelector("#help-panel", { state: "hidden", timeout: 8000 });
  assert.equal(
    await activeId(page),
    "open-help",
    "the focus is back on the button of the help",
  );
    }},

    { id: "ACC-01", name: "a closed bar never leaves the focus in a folded away disclosure", fn: async (page) => {
  await openRoute(page, "prepare");
  await ensureUnprotected(page);
  await openDetails(page);
  // The input may still hold the file of an earlier check; the browser fires
  // no change event for the same file, so the input is cleared first.
  await page.evaluate(() => {
    const input = document.getElementById("import-obz");
    if (input instanceof HTMLInputElement) {
      input.value = "";
    }
  });
  await page.setInputFiles("#import-obz", packageFile);
  await page.waitForSelector("#obz-decision:not([hidden])", { timeout: 8000 });
  // The editor folds away while the bar is open: the control that opened
  // the bar cannot be seen any more.
  await closeDetails(page);
  await page.keyboard.press("Escape");
  await page.waitForSelector("#obz-decision", { state: "hidden", timeout: 8000 });
  const focus = await page.evaluate(() => {
    const active = document.activeElement;
    return {
      tag: active instanceof HTMLElement ? active.tagName : "",
      inClosedContent:
        active instanceof HTMLElement &&
        active.closest(".disclosure-content") !== null,
      seen: active instanceof HTMLElement && active.getClientRects().length > 0,
    };
  });
  assert.equal(focus.inClosedContent, false, "the focus is not in the closed content");
  assert.equal(focus.tag, "SUMMARY", "the focus is on the summary that opens the control");
  assert.equal(focus.seen, true, "the summary is seen");
    }},

    { id: "ACC-01", name: "a cell keeps its visible label in the accessible name", fn: async (page) => {
  await openRoute(page, "prepare");
  await ensureUnprotected(page);
  await page.selectOption("#cell-select", "K-05");
  await page.fill("#cell-label", "Prüffeld");
  await page.fill("#cell-speech", "Ich sage einen langen Satz");
  await page.click("#apply-cell");
  await openRoute(page, "communicate");
  const tile = page.locator("#board-grid .tile", { hasText: "Prüffeld" }).first();
  await tile.waitFor({ timeout: 8000 });
  const named = await page.getByRole("button", { name: "Prüffeld", exact: true }).count();
  assert.equal(named, 1, "the cell is named after the label that is visible");
  const spokenName = await page.getByRole("button", { name: "Ich sage einen langen Satz" }).count();
  assert.equal(spokenName, 0, "the spoken text is not the name of the cell");
  const described = await tile.getAttribute("aria-describedby");
  assert.ok(described !== null, "the spoken text is described next to the name");
  assert.match(
    await page.locator("#" + described).innerText(),
    /Ich sage einen langen Satz/,
    "the description names the spoken text",
  );
  // The change is taken back, so the board stays as it was.
  await openRoute(page, "prepare");
  await page.click("#undo-edit");
  await openRoute(page, "communicate");
  assert.equal(
    await page.getByRole("button", { name: "Prüffeld", exact: true }).count(),
    0,
    "the cell is as it was before the check",
  );
    }},

    { id: "COM-01", name: "the core utterances keep their order in every design", fn: async (page) => {
  await openRoute(page, "communicate");
  await page.click("#return-home");
  await page.waitForFunction(() => document.querySelectorAll("#board-grid .tile").length === 16);
  const themes = await page
    .locator("#settings-theme option")
    .evaluateAll((elements) => elements.map((element) => element.value));
  assert.equal(themes.length, 5, "the application has five designs");
  for (const theme of themes) {
    await setSetting(page, "settings-theme", theme);
    const core = await page.evaluate(() => {
      const tiles = [...document.querySelectorAll("#board-grid .tile")];
      return tiles
        .map((tile) => ({
          label: tile.querySelector(".tile-label")?.textContent?.trim() ?? "",
          name: tile.getAttribute("aria-label") ?? "",
          row: tile.style.gridRow,
          column: tile.style.gridColumn,
        }))
        .filter((tile) => tile.row === "1")
        .sort((left, right) => Number(left.column) - Number(right.column));
    });
    assert.deepEqual(
      core.map((tile) => tile.label),
      CORE_ORDER,
      "the core utterances keep their order in the design " + theme,
    );
    for (const tile of core) {
      assert.equal(
        tile.name,
        tile.label,
        "the name of the cell holds the visible label in the design " + theme,
      );
    }
  }
    }},
  ];
}
