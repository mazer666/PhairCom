/**
 * Browser checks of the write conflict between two tabs (LOC-03).
 *
 * The checks drive two tabs of the same browser profile: the second tab
 * shares the local storage with the first one, so a change of one tab is
 * newer data for the other one. The checks show that independent changes
 * both survive, that a change of the same record leads to a clear choice
 * and that the board stays usable throughout.
 */

import assert from "node:assert/strict";
import { ensureUnprotected, openDetails } from "./checks-support.mjs";

/** The key of the main state in the local store. */
const STATE_KEY = "state";

/** Changes the title of a routine and lets the application react. */
async function setRoutineTitle(page, title) {
  await page.evaluate((value) => {
    const field = document.getElementById("routine-title");
    if (field === null) {
      throw new Error("missing element routine-title");
    }
    field.value = value;
    field.dispatchEvent(new Event("change", { bubbles: true }));
  }, title);
}

/** Changes a cell of the board and writes the change. */
async function changeCell(page, cellId, label) {
  await page.selectOption("#cell-select", cellId);
  await page.fill("#cell-label", label);
  await page.click("#apply-cell");
}

/** Opens a second tab of the same profile. */
async function openSecondTab(page, context) {
  const other = await context.newPage();
  other.setDefaultTimeout(10000);
  await other.goto(page.url().split("#")[0]);
  await other.waitForSelector("#board-grid .tile", { state: "attached" });
  return other;
}

/** Shows the home board and opens the editor of the cells. */
async function openCellEditor(page) {
  await page.click("#open-communicate");
  await page.click("#return-home");
  await page.click("#open-prepare");
  await openDetails(page);
  await ensureUnprotected(page);
}

/** The raw state of the device. */
async function readStored(page) {
  return page.evaluate((key) => window.localStorage.getItem(key) ?? "", STATE_KEY);
}


/** Makes the local storage of the tab refuse every write, as a full device does. */
async function fillStorage(page) {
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

/** Lets the local storage of the tab write again. */
async function freeStorage(page) {
  await page.evaluate(() => {
    window.__phaircomFull = false;
  });
}

/** The labels of the tiles of the board. */
async function tileLabels(page) {
  return page.locator("#board-grid .tile").allTextContents();
}

/** Waits for the bar of the conflict and checks the three choices. */
async function expectConflictBar(page) {
  await page.waitForSelector("#conflict-decision:not([hidden])");
  const bar = await page.locator("#conflict-text").innerText();
  assert.match(bar, /neuere Daten|neuer als/, "the bar names the condition");
  assert.ok(await page.locator("#conflict-records li").count() > 0, "the bar names the record");
  assert.ok(await page.locator("#conflict-keep").isVisible(), "the first choice is offered");
  assert.ok(await page.locator("#conflict-takeover").isVisible(), "the second choice is offered");
  assert.ok(await page.locator("#conflict-cancel").isVisible(), "the third choice is offered");
}

/** The board of the second tab stays usable while the conflict is open. */
async function assertBoardStaysUsable(page) {
  await page.click("#open-communicate");
  await page.getByRole("button", { name: "Hilfe", exact: true }).first().click();
  assert.notEqual(
    await page.locator("#sentence-text").innerText(),
    "",
    "the communication board stays usable while the conflict is open",
  );
  await page.click("#open-prepare");
}

/** The three choices are carried out and the draft stays open. */
async function assertDecisions(second, first) {
  await second.click("#conflict-cancel");
  await second.waitForSelector("#conflict-decision[hidden]", { state: "attached" });
  assert.match(await readStored(first), /Text aus Tab A/, "cancelling changes nothing on the device");
  await second.click("#apply-cell");
  await second.waitForSelector("#conflict-decision:not([hidden])");
  await second.click("#conflict-keep");
  await second.waitForSelector("#conflict-decision[hidden]", { state: "attached" });
  assert.match(await readStored(first), /Text aus Tab A/, "the data on the device stays unchanged");
  await second.click("#apply-cell");
  await second.waitForSelector("#conflict-decision:not([hidden])");
  await second.click("#conflict-takeover");
  await second.waitForSelector("#conflict-decision[hidden]", { state: "attached" });
  assert.match(await readStored(first), /Text aus Tab B/, "the state of the tab is written");
  assert.equal(
    await second.inputValue("#cell-label"),
    "Text aus Tab B",
    "the draft stays open after the decision",
  );
}

export function conflictChecks() {
  return [
    { id: "LOC-03", name: "two tabs that change different records keep both changes", fn: async (page, context) => {
  await openCellEditor(page);
  // The second tab reads the state before the first tab changes it.
  const other = await openSecondTab(page, context);
  try {
    await openCellEditor(other);
    // The first tab changes a cell of the board.
    await changeCell(page, "K-05", "Text aus Tab A");
    // The second tab changes the title of a routine: a different record.
    await setRoutineTitle(other, "Routine aus Tab B");
    await other.waitForTimeout(200);

    await page.reload();
    await page.waitForSelector("#board-grid .tile", { state: "attached" });
    const labels = await tileLabels(page);
    assert.ok(
      labels.some((label) => label.includes("Text aus Tab A")),
      "the change of the first tab survived the reload",
    );
    await page.click("#open-prepare");
    const routines = await page.locator("#template-select option").allTextContents();
    assert.ok(
      routines.some((entry) => entry.includes("Routine aus Tab B")),
      "the change of the second tab survived the reload",
    );
    const stored = await readStored(page);
    assert.match(stored, /Text aus Tab A/, "the device holds the change of the first tab");
    assert.match(stored, /Routine aus Tab B/, "the device holds the change of the second tab");
  } finally {
    await other.close();
  }
    }},

    { id: "LOC-03", name: "two tabs that change the same record get a clear choice", fn: async (page, context) => {
  await openCellEditor(page);
  const other = await openSecondTab(page, context);
  try {
    await openCellEditor(other);
    // The first tab changes the cell K-07.
    await changeCell(page, "K-07", "Text aus Tab A");
    // The second tab changes the same cell in another way.
    await changeCell(other, "K-07", "Text aus Tab B");

    await expectConflictBar(other);
    const stored = await readStored(page);
    assert.match(stored, /Text aus Tab A/, "the device keeps the data of the first tab");
    assert.doesNotMatch(stored, /Text aus Tab B/, "nothing was overwritten silently");
    assert.equal(
      await other.inputValue("#cell-label"),
      "Text aus Tab B",
      "the open draft of the editor is not lost",
    );
    await assertBoardStaysUsable(other);
    await assertDecisions(other, page);
  } finally {
    await other.close();
  }
    }},

    { id: "LOC-03", name: "a full storage in a second tab is named and the board stays usable", fn: async (page, context) => {
  const other = await openSecondTab(page, context);
  try {
    await openCellEditor(other);
    await fillStorage(other);
    await changeCell(other, "K-09", "Text bei vollem Speicher");
    await other.waitForFunction(
      () => /Speicher freigeben|Speichern nicht möglich/.test(
        document.querySelector("#storage-notice")?.textContent ?? ""
      ),
      undefined,
      { timeout: 8000 },
    );
    assert.match(
      await other.locator("#storage-notice").innerText(),
      /Speicher freigeben/,
      "the reason and the next step are named",
    );
    await other.click("#open-communicate");
    await other.getByRole("button", { name: "Hilfe", exact: true }).first().click();
    assert.notEqual(
      await other.locator("#sentence-text").innerText(),
      "",
      "the board still works while the storage is full",
    );
    const stored = await readStored(page);
    assert.doesNotMatch(
      stored,
      /Routine bei vollem Speicher/,
      "nothing was written while the storage refused it",
    );
  } finally {
    await freeStorage(other);
    await other.close();
  }
    }},
    { id: "LOC-03", name: "an interrupted write in a second tab is named and the board stays usable", fn: async (page, context) => {
  const other = await openSecondTab(page, context);
  try {
    await other.evaluate((key) => {
      window.localStorage.setItem(key + ".pending", "{}");
    }, STATE_KEY);
    await other.reload();
    await other.click("#open-communicate");
    await other.waitForSelector("#board-grid .tile", { state: "attached" });
    await other.waitForFunction(
      () => /unterbrochen/.test(document.querySelector("#storage-notice")?.textContent ?? ""),
      undefined,
      { timeout: 8000 },
    );
    await other.getByRole("button", { name: "Hilfe", exact: true }).first().click();
    assert.notEqual(
      await other.locator("#sentence-text").innerText(),
      "",
      "the board still works",
    );
  } finally {
    await other.evaluate((key) => {
      window.localStorage.removeItem(key + ".pending");
    }, STATE_KEY);
    await other.close();
  }
    }},
  ];
}
