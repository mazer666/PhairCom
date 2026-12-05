/**
 * Browser smoke test for the M1 application.
 *
 * Serves the built bundle from a local static server and drives it with the
 * system Chromium. Every check names the requirement it belongs to, and the
 * script exits non-zero on the first failure.
 *
 * Usage: npm run build && npm run test:browser
 */

import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../dist-app/", import.meta.url));

/** Chromium of the machine, or the one named by the environment. */
function findBrowser() {
  const candidates = [
    process.env.BROWSER_EXECUTABLE,
    "/usr/local/bin/chromium",
    "/usr/bin/chromium",
    "/usr/local/bin/google-chrome",
    "/usr/bin/google-chrome",
  ].filter((value) => typeof value === "string" && value.length > 0);
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }
  return undefined;
}

const executablePath = findBrowser();
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

function serve() {
  const server = createServer(async (request, response) => {
    const requested = normalize(decodeURIComponent((request.url || "/").split("?")[0]));
    const file = requested === "/" ? "index.html" : requested.replace(/^\/+/, "");
    try {
      const body = await readFile(join(root, file));
      response.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
      response.end(body);
    } catch {
      response.writeHead(404).end("not found");
    }
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

const checks = [];
function check(id, name, fn) {
  checks.push({ id, name, fn });
}

/**
 * Makes sure that the editor is self-managed.
 *
 * A check that protects the editor leaves the protection on, so every check
 * that changes prepared content has to ask for the state it needs.
 */
async function ensureUnprotected(page) {
  const pressed = await page.getAttribute("#toggle-protection", "aria-pressed");
  if (pressed === "true") {
    await page.click("#toggle-protection");
  }
}

check("ACC-01", "targets are at least 44 by 44 CSS pixels and stay inside the viewport", async (page) => {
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
});

check("COM-01", "the four core utterances are reachable without the editor", async (page) => {
  for (const utterance of ["Nein", "Stopp", "Hilfe", "Pause"]) {
    await assert.doesNotReject(page.getByRole("button", { name: utterance, exact: true }).first().waitFor({ timeout: 5000 }));
  }
});

check("COM-09", "a held Enter produces exactly one activation", async (page) => {
  await page.getByRole("button", { name: "Hilfe", exact: true }).first().focus();
  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  assert.equal(await page.locator("#sentence-text").innerText(), "Hilfe");
});

check("COM-02", "a theme change moves no cell", async (page) => {
  const before = await page.locator("#board-grid .tile").evaluateAll((elements) =>
    elements.map((element) => {
      const rect = element.getBoundingClientRect();
      return [element.id, Math.round(rect.x), Math.round(rect.y), Math.round(rect.width)];
    }),
  );
  await page.selectOption("#ui-theme", "kontrast-plus");
  const after = await page.locator("#board-grid .tile").evaluateAll((elements) =>
    elements.map((element) => {
      const rect = element.getBoundingClientRect();
      return [element.id, Math.round(rect.x), Math.round(rect.y), Math.round(rect.width)];
    }),
  );
  assert.deepEqual(after, before, "the design change keeps every position");
});

check("LOC-01", "the board and the settings survive a reload and nothing leaves the device", async (page, context) => {
  const external = [];
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => {
    external.push(route.request().url());
    return route.abort();
  });
  await page.selectOption("#ui-theme", "dunkel");
  await page.waitForTimeout(150);
  await page.reload();
  assert.equal(await page.locator("#board-grid .tile").count(), 16, "the board is restored");
  assert.equal(await page.getAttribute("html", "data-theme"), "dunkel", "the stored design is restored, so the state was really stored");
  assert.deepEqual(external, [], "no request leaves the device");
});

check("EDU-04", "a copy of a routine leaves the board untouched", async (page) => {
  const before = await page.locator("#board-grid .tile").evaluateAll((elements) => elements.map((element) => element.id));
  await page.click("#open-prepare");
  await page.click("#copy-template");
  const steps = await page.locator("#step-list li").count();
  assert.ok(steps > 0, "the copy has steps");
  await page.click("#return-to-board");
  const after = await page.locator("#board-grid .tile").evaluateAll((elements) => elements.map((element) => element.id));
  assert.deepEqual(after, before, "the communication board is unchanged by the editor");
});

check("SYM-01", "the symbol search finds the agreed match", async (page) => {
  await page.click("#open-prepare");
  await page.fill("#symbol-search", "Jause");
  await page.waitForSelector("#symbol-results li");
  const text = await page.locator("#symbol-results").innerText();
  assert.match(text, /Jause/);
});

check("GEN-02", "the protected editor refuses a change and leaves the board usable", async (page) => {
  await page.click("#open-prepare");
  await page.click("#toggle-protection");
  await page.click("#add-step");
  const notice = await page.locator("#app-notice").innerText();
  assert.match(notice, /geschützt/i);
  await page.click("#return-to-board");
  assert.equal(await page.locator("#board-grid .tile").count(), 16, "the board stays usable");
});

check("REL-03", "without a usable voice the board stays operable and the reason is visible", async (page, context) => {
  // A fresh page, so that the notice of the start-up check is the one on screen.
  const fresh = await context.newPage();
  try {
    await fresh.goto(page.url());
    const options = await fresh.locator("#voice-select option").count();
    if (options <= 1) {
      const notice = await fresh.locator("#app-notice").innerText();
      assert.match(notice, /Sprache/);
    }
    await fresh.getByRole("button", { name: "Hilfe", exact: true }).first().click();
    assert.equal(await fresh.locator("#sentence-text").innerText(), "Hilfe");
  } finally {
    await fresh.close();
  }
});

check("EDU-03", "the routine is exported as an editable Word file", async (page) => {
  await page.click("#open-prepare");
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#export-docx")]);
  assert.match(download.suggestedFilename(), /\.docx$/);
  const bytes = await readFile(await download.path());
  assert.ok(bytes.length > 1000, "the document has content");
  assert.equal(bytes.slice(0, 2).toString("latin1"), "PK", "the file is a zip container");
});

check("INT-01", "a board package is written with the documented envelope", async (page) => {
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#export-package")]);
  assert.match(download.suggestedFilename(), /\.phy$/);
  const text = await readFile(await download.path(), "utf8");
  const parsed = JSON.parse(text);
  assert.equal(parsed.format, "phaircom.native");
  assert.equal(parsed.version, 1);
  assert.equal(parsed.payload.tiles.length, 16, "every cell travels with the package");
});

check("PLT-02", "the offline preparation registers the worker and shows a visible state", async (page) => {
  await page.waitForFunction(
    () => (document.getElementById("offline-notice")?.textContent ?? "").length > 0,
    undefined,
    { timeout: 20000 },
  );
  const text = await page.locator("#offline-notice").innerText();
  assert.match(text, /Offline/i, "the state of the preparation is visible");
  const registrations = await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
  assert.ok(registrations > 0, "the service worker is registered");
});

check("PLT-02", "the prepared profile starts again without a network", async (page, context) => {
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 20000 });
  await context.setOffline(true);
  try {
    await page.reload();
    await page.waitForSelector("#board-grid .tile", { timeout: 15000 });
    assert.equal(await page.locator("#board-grid .tile").count(), 16, "the board is there without a network");
  } finally {
    await context.setOffline(false);
  }
});

check("EDU-02", "the template library adds routines and keeps the open one", async (page) => {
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
});

check("ACC-01", "the focused cell is announced with its position", async (page) => {
  await page.click("#return-to-board");
  await page.getByRole("button", { name: "Hilfe", exact: true }).first().focus();
  await page.waitForFunction(
    () => (document.getElementById("board-position")?.textContent ?? "").length > 0,
    undefined,
    { timeout: 10000 },
  );
  const text = await page.locator("#board-position").innerText();
  assert.match(text, /Zelle 1, 3: Hilfe/);
});

async function main() {
  const { server, port } = await serve();
  const browser = await chromium.launch({ executablePath });
  const failures = [];
  try {
    const context = await browser.newContext({ viewport: { width: 320, height: 680 } });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    await page.goto("http://127.0.0.1:" + port + "/");
    await page.waitForSelector("#board-grid .tile");

    for (const item of checks) {
      try {
        await item.fn(page, context);
        console.log("ok   " + item.id + " · " + item.name);
      } catch (error) {
        failures.push(item.id + " · " + item.name + ": " + error.message);
        console.log("FAIL " + item.id + " · " + item.name);
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  if (failures.length > 0) {
    console.error("\n" + failures.join("\n"));
    process.exitCode = 1;
  }
}

await main();
