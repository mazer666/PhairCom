"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

async function run() {
  const engine = process.env.PHAIRCOM_BROWSER_ENGINE || "chromium";
  const browserType = new Map([["chromium", chromium], ["webkit", webkit]]).get(engine);
  if (!browserType) throw new Error("Choose chromium or webkit");
  const executablePath = engine === "webkit" ? process.env.WEBKIT_EXECUTABLE : process.env.CHROMIUM_EXECUTABLE;
  const browser = await browserType.launch({ executablePath });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 760 }, offline: engine === "chromium" });
    const requested = [];
    const errors = [];
    page.on("request", request => { if (/^https?:/.test(request.url())) requested.push(request.url()); });
    page.on("pageerror", error => errors.push(error.message));
    await page.route(/^https?:/, route => route.abort());
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
        writeText: async value => {
          if (window.denyTestClipboard) throw new Error("Denied in smoke test");
          window.copiedForTest = value;
        },
      } });
    });
    const url = pathToFileURL(path.join(__dirname, "index.html"));
    url.searchParams.set("symbol_id", "not-from-the-catalog");
    await page.goto(url.href);
    const select = page.getByLabel("Testreferenz", { exact: true });
    const preview = page.locator("#target-preview");
    const confirm = page.getByRole("button", { name: "Ziel prüfen" });
    const copy = page.getByRole("button", { name: "Referenz kopieren" });
    assert.equal(await select.inputValue(), "sample-1");
    assert.equal(await preview.isVisible(), false);
    await select.focus();
    await page.keyboard.press("Tab");
    assert(await copy.evaluate(el => document.activeElement === el));
    await page.keyboard.press("Tab");
    assert(await confirm.evaluate(el => document.activeElement === el));
    await page.keyboard.press("Enter");
    const expected = new URL("https://github.com/mazer666/PhairCom/issues/new?template=symbol-feedback.yml");
    expected.searchParams.set("symbol_id", "TEST-ONLY-1");
    expected.searchParams.set("catalog_ref", "TEST-ONLY");
    assert.equal(await preview.textContent(), expected.href);
    assert.equal(await page.locator("a, form").count(), 0);
    await preview.focus();
    await page.keyboard.press("Escape");
    assert.equal(await preview.isVisible(), false);
    assert(await confirm.evaluate(el => document.activeElement === el));

    await confirm.click();
    await select.selectOption("sample-2");
    assert.equal(await preview.isVisible(), false);
    await confirm.click();
    expected.searchParams.set("symbol_id", "TEST-ONLY-2");
    assert.equal(await preview.textContent(), expected.href);
    await page.getByRole("button", { name: "Abbrechen" }).click();
    assert.equal(await preview.isVisible(), false);
    assert(await select.evaluate(el => document.activeElement === el));

    await copy.click();
    const publicReference = "TEST-ONLY Symbol 2 · TEST-ONLY-2 · TEST-ONLY";
    assert.equal(await page.evaluate(() => window.copiedForTest), publicReference);
    await page.evaluate(() => { window.denyTestClipboard = true; });
    await copy.click();
    const fallback = page.getByLabel("Öffentliche Referenz zum manuellen Kopieren");
    assert.equal(await fallback.inputValue(), publicReference);
    assert(await fallback.evaluate(el => document.activeElement === el && el.readOnly));

    await select.evaluate(el => {
      el.add(new Option("Imported item", "imported-private-image", true, true));
      el.dispatchEvent(new Event("change"));
    });
    await confirm.click();
    assert.equal(await preview.isVisible(), false);
    assert.equal(await fallback.isVisible(), false);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    assert.deepEqual(requested, []);
    assert.deepEqual(errors, []);
    assert.equal(page.url(), url.href);
    console.log(`PASS ${engine}: separate offline feedback, keyboard and cancel, fixed references, clipboard fallback, no transmission`);
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
