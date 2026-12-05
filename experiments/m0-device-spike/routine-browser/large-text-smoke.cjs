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
    const page = await browser.newPage({ viewport: { width: 320, height: 740 }, offline: engine === "chromium" });
    await page.route(/^https?:/, route => route.abort());
    await page.goto(pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, "index.html"))).href);
    const uiLanguage = page.locator("#ui-language");
    const steps = page.locator("#preview-steps li");
    const add = page.locator("#add-step-button");
    const undo = page.locator("#undo-structure-button");
    await page.locator("#copy-button").press("Enter");
    const original = await steps.allTextContents();
    assert(original.length > 0 && original.length < 16);
    const originalFont = await add.evaluate(el => parseFloat(getComputedStyle(el).fontSize));

    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
      document.body.style.fontSize = "1rem";
    });
    assert.equal(await add.evaluate(el => parseFloat(getComputedStyle(el).fontSize)), 2 * originalFont);
    for (const locale of ["de-AT", "en", "fr", "it", "es"]) {
      await uiLanguage.selectOption(locale);
      const geometry = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        clipped: [...document.querySelectorAll("button, select, input[type=text]")].filter(el => {
          if (!el.getClientRects().length) return false;
          const { left, right, width, height } = el.getBoundingClientRect();
          return left < -0.5 || right > innerWidth + 0.5 || width < 44 || height < 44 ||
            (el.tagName === "BUTTON" && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1));
        }).map(el => el.id || el.textContent.trim()),
      }));
      assert.deepEqual(geometry, { width: 320, clipped: [] }, locale);
      await add.press("Enter");
      assert.equal(await steps.count(), original.length + 1, locale);
      await undo.press("Enter");
      assert.deepEqual(await steps.allTextContents(), original, locale);
    }
    await page.emulateMedia({ media: "print" });
    assert(await page.locator(".print-sheet").isVisible());
    assert(!(await add.isVisible()));
    assert.deepEqual(await page.locator(".print-sheet li").allTextContents(), original);
    console.log(`PASS ${engine}: five interfaces at doubled text and 320 px; keyboard adds/undoes and print keeps the original steps`);
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
