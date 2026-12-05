"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

async function checkStepFocus(page, original) {
  await page.locator("#ui-language").selectOption("en");
  const isFocused = locator => locator.evaluate(el => el === document.activeElement);
  const control = (action, index) => page.locator(`[data-action="${action}"][data-step="${index}"]`);
  const steps = page.locator("#preview-steps li");
  const undo = page.locator("#undo-structure-button");
  const status = page.locator("#status");
  assert.equal(await status.getAttribute("role"), "status");
  assert.equal(await status.getAttribute("aria-live"), "polite");
  assert.equal(await status.getAttribute("aria-atomic"), "true");

  const firstMove = page.getByRole("button", { name: "Step 2: Move up", exact: true });
  await firstMove.press("Enter");
  assert(await control("up", 0).isDisabled());
  assert(await isFocused(page.getByRole("button", { name: "Step 1: Move down", exact: true })));
  assert.equal(await steps.first().textContent(), original[1]);
  assert.equal(await status.textContent(), `Moved step “${original[1]}” to position 1.`);
  await undo.press("Enter");
  assert(await isFocused(page.getByRole("textbox", { name: "Step 2", exact: true })));
  assert.deepEqual(await steps.allTextContents(), original);

  const last = original.length - 1;
  await control("down", last - 1).press("Enter");
  assert(await control("down", last).isDisabled());
  assert(await isFocused(control("up", last)));
  assert.equal(await steps.nth(last).textContent(), original[last - 1]);
  await undo.press("Enter");
  assert(await isFocused(page.locator(`#step-${last - 1}`)));
  assert.deepEqual(await steps.allTextContents(), original);

  for (let index = last; index > 1; index--) {
    await control("remove", index).press("Enter");
    assert(await isFocused(control("remove", index - 1)));
  }
  await page.getByRole("button", { name: "Remove step 2", exact: true }).press("Enter");
  assert(await control("remove", 0).isDisabled());
  assert(await isFocused(page.locator("#add-step-button")));
  assert.equal(await status.textContent(), `Removed step “${original[1]}”.`);
  await undo.press("Enter");
  assert(await isFocused(page.getByRole("textbox", { name: "Step 2", exact: true })));
  assert.deepEqual(await steps.allTextContents(), original.slice(0, 2));
  assert.equal(await status.textContent(), "The last step change was undone.");
}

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
    await page.emulateMedia({ media: "screen" });
    await checkStepFocus(page, original);
    console.log(`PASS ${engine}: keyboard focus is retained at step boundaries and after the last removal; status DOM names the action`);

  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
