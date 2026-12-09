/**
 * Browser checks of the update between two releases (REL-07).
 *
 * The checks build the application twice with two different revisions and
 * serve them from one origin. The worker of the project is the same file in
 * both releases, so the client has to notice the new release from the page
 * itself. The checks show that a returning client gets the new release,
 * that an incomplete release leaves the last usable release in place, and
 * that the old release can be served again without losing the saved
 * records.
 */

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ensureUnprotected, openDetails } from "./checks-support.mjs";
import { buildRelease, removeReleases, startReleaseServer } from "./release-builds.mjs";

/** The revision of the first release. */
const REVISION_A = "1111111111111111111111111111111111111111";

/** The revision of the second release. */
const REVISION_B = "2222222222222222222222222222222222222222";

/** The environment of the checks; it is built once and then shared. */
let environmentPromise = null;

/** The releases, the server and the page of the checks. */
async function environment(browser) {
  if (environmentPromise === null) {
    environmentPromise = createEnvironment(browser);
  }
  return environmentPromise;
}

async function createEnvironment(browser) {
  const directoryA = await buildRelease(REVISION_A, "release-a");
  const directoryB = await buildRelease(REVISION_B, "release-b");
  const server = await startReleaseServer();
  server.serve(directoryA);
  const context = await browser.newContext({ viewport: { width: 320, height: 680 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  await page.goto(server.origin);
  await page.waitForSelector("#board-grid .tile", { state: "attached" });
  return { server, context, page, directoryA, directoryB };
}

/** The revision of the shell that is running. */
async function revisionInUse(page) {
  return page.evaluate(
    () => document.querySelector('meta[name="phaircom-revision"]')?.getAttribute("content") ?? null,
  );
}

/** The revision the settings name for the person. */
async function visibleRevision(page) {
  await page.click("#open-settings");
  await page.click("#settings-tab-data");
  const shown = await page.locator("#update-revision").innerText();
  await page.click("#open-communicate");
  return shown;
}

/** Waits for the board and shows it, whatever page was open before. */
async function waitForBoard(page) {
  await page.waitForSelector("#board-grid .tile", { state: "attached" });
  await page.click("#open-communicate");
  await page.waitForSelector("#board-grid .tile", { state: "visible" });
}

/** Saves a board cell and a routine with synthetic content. */
async function saveSyntheticData(page) {
  await page.click("#open-prepare");
  await openDetails(page);
  await ensureUnprotected(page);
  await page.selectOption("#cell-select", "K-05");
  await page.fill("#cell-label", "Testfeld");
  await page.click("#apply-cell");
  await page.click("#copy-template");
  await page.fill("#routine-title", "Testroutine");
  await page.evaluate(() => {
    const field = document.getElementById("routine-title");
    field?.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await page.click("#save-routine");
}

/** The saved board cell and the saved routine of the profile. */
async function syntheticData(page) {
  await page.click("#open-communicate");
  const label = await page.locator('#board-grid [data-slot="K-05"] .tile-label').innerText();
  await page.click("#open-prepare");
  const routines = await page.locator("#template-select option").allTextContents();
  const routine = routines.find((entry) => entry.includes("Testroutine")) ?? "";
  return { label, routine: routine.length > 0, draft: routine.includes("Entwurf") };
}

/** The revision the cache of the shell holds. */
async function cachedRevision(page) {
  return page.evaluate(async () => {
    const names = await caches.keys();
    const name = names.find((entry) => entry.startsWith("phaircom-shell-"));
    if (name === undefined) {
      return null;
    }
    const cache = await caches.open(name);
    const entry = await cache.match("./phaircom-revision");
    return entry === undefined ? null : (await entry.text()).trim();
  });
}

/** Starts the profile again without a network and names the release. */
async function restartOffline(env, expected) {
  await env.context.setOffline(true);
  await env.page.reload();
  await waitForBoard(env.page);
  assert.equal(await revisionInUse(env.page), expected, "the profile starts again without a network");
  await env.context.setOffline(false);
}

/** The first check: a returning client sees the new release. */
async function checkNewRelease(page, context) {
  const env = await environment(context.browser());
  const workerA = await readFile(join(env.directoryA, "sw.js"), "utf8");
  const workerB = await readFile(join(env.directoryB, "sw.js"), "utf8");
  assert.equal(workerA, workerB, "the source of the worker is the same in both releases");

  await env.page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, {
    timeout: 20000,
  });
  await saveSyntheticData(env.page);
  assert.equal(await revisionInUse(env.page), REVISION_A, "the first release is in use");
  assert.match(
    await visibleRevision(env.page),
    new RegExp(REVISION_A.slice(0, 7)),
    "the settings name the release in use",
  );
  await restartOffline(env, REVISION_A);

  env.server.serve(env.directoryB);
  await env.page.reload();
  await waitForBoard(env.page);
  assert.equal(await revisionInUse(env.page), REVISION_B, "the new release is in use");
  assert.match(
    await visibleRevision(env.page),
    new RegExp(REVISION_B.slice(0, 7)),
    "the settings name the new release",
  );
  const saved = await syntheticData(env.page);
  assert.equal(saved.label, "Testfeld", "the saved board cell is still there");
  assert.equal(saved.routine, true, "the saved routine is still there");
  assert.equal(saved.draft, true, "the open draft is still a draft");
  assert.equal(await cachedRevision(env.page), REVISION_B, "the cache holds the new release");
  await restartOffline(env, REVISION_B);
}

/** The second check: an incomplete release keeps the last usable release. */
async function checkIncompleteRelease(page, context) {
  const env = await environment(context.browser());
  env.server.serveBroken();
  await env.page.reload();
  await waitForBoard(env.page);
  assert.equal(await revisionInUse(env.page), REVISION_B, "the last usable release stays in use");
  const saved = await syntheticData(env.page);
  assert.equal(saved.label, "Testfeld", "the saved board cell is still there");

  await env.page.click("#open-communicate");
  await env.page.getByRole("button", { name: "Hilfe", exact: true }).first().click();
  assert.equal(
    await env.page.locator("#sentence-text").innerText(),
    "Hilfe",
    "the core communication works",
  );

  env.server.serveMissing();
  await env.page.reload();
  await waitForBoard(env.page);
  assert.equal(
    await revisionInUse(env.page),
    REVISION_B,
    "the last usable release stays in use when the release is missing",
  );
  assert.equal(await cachedRevision(env.page), REVISION_B, "the cache holds the last usable release");
}

/** The third check: the old release can be served again. */
async function checkRollback(page, context) {
  const env = await environment(context.browser());
  env.server.serve(env.directoryA);
  await env.page.reload();
  await waitForBoard(env.page);
  assert.equal(await revisionInUse(env.page), REVISION_A, "the old release is in use again");
  const saved = await syntheticData(env.page);
  assert.equal(saved.label, "Testfeld", "the saved board cell is still there");
  assert.equal(saved.routine, true, "the saved routine is still there");
  assert.equal(saved.draft, true, "the open draft is still a draft");
  await removeReleases();
}

export function releaseChecks() {
  return [
    {
      id: "REL-07",
      name: "a returning client sees the new release and keeps its records",
      fn: checkNewRelease,
    },
    {
      id: "REL-07",
      name: "an incomplete release keeps the last usable release",
      fn: checkIncompleteRelease,
    },
    {
      id: "REL-07",
      name: "the old release can be served again without losing data",
      fn: checkRollback,
    },
  ];
}
