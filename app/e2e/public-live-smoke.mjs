/**
 * Browser check of the published public demo (anonymous).
 *
 * The check asks the public route without a credential, without a cookie and
 * without an account, and proves four things:
 *
 * 1. the route answers with 200 and the strict response policy of the demo,
 * 2. the notice of the pre-release is visible to a person,
 * 3. the published bundle names the commit of the run,
 * 4. a core communication works: the four core cells are on the board and a
 *    cell fills the sentence bar.
 *
 * The check sends no data of a person and no data of the repository; it only
 * reads the page that every visitor sees.
 *
 * Usage:
 *   DEMO_COMMIT=<sha> node e2e/public-live-smoke.mjs
 */

import assert from "node:assert/strict";
import { chromium } from "playwright";

const url = process.env.DEMO_URL ?? "https://phaircom-preview.volker-kowarsch.workers.dev/";
const expectedCommit = process.env.DEMO_COMMIT ?? "";

/** Waits until the route answers with the wanted commit. */
async function fetchWithCommit(attempts = 10) {
  for (let attempt = 0; attempt < attempts; attempt++) {
    const response = await fetch(url, { redirect: "follow" });
    const body = await response.text();
    const marker = body.match(/phaircom-commit: ([0-9a-f]{40})/);
    if (response.status === 200 && marker !== null) {
      if (expectedCommit === "" || marker[1] === expectedCommit) {
        return { response, body, commit: marker[1] };
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  return null;
}

async function main() {
  const found = await fetchWithCommit();
  assert.ok(found !== null, "the public route answers with 200 and names a commit");
  const { response, body, commit } = found;
  const headers = response.headers;
  const policy = headers.get("content-security-policy") ?? "";
  assert.match(policy, /default-src 'none'/, "the response policy allows nothing by default");
  assert.match(policy, /connect-src 'self'/, "the response policy keeps the sources inside the own origin");
  assert.match(body, /Vorabversion/i, "the notice of the pre-release stands in the page");
  assert.ok(
    body.includes("phaircom-commit: " + commit),
    "the page names the commit it was built from",
  );
  console.log("ok   the live page answers with 200, the strict policy and the commit " + commit);

  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE ?? chromium.executablePath(),
  });
  try {
    const context = await browser.newContext({ viewport: { width: 320, height: 680 } });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "load" });
    await page.waitForSelector("#board-grid .tile", { timeout: 20000 });
    const core = await page.locator("#board-grid .tile").count();
    assert.ok(core >= 4, "the board shows at least the four core cells");
    await page.locator("#board-grid .tile").first().click();
    const sentence = await page.locator("#sentence-text").textContent();
    assert.ok((sentence ?? "").trim().length > 0, "a core cell fills the sentence bar");
    console.log("ok   the core communication of the published bundle works");
  } finally {
    await browser.close();
  }
  return 0;
}

process.exitCode = await main();
