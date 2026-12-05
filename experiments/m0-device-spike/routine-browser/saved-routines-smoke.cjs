const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
  try {
    const context = await browser.newContext({
      isMobile: true, hasTouch: true, offline: true, viewport: { width: 320, height: 660 }
    });
    const page = await context.newPage();
    context.setDefaultTimeout(7500);
    const errors = [];
    context.on("request", r => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
    context.on("page", tab => tab.on("pageerror", e => errors.push(e.message)));
    page.on("pageerror", e => errors.push(e.message));
    const url = pathToFileURL(process.argv[2] || join(__dirname, "index.html")).href;
    const nav = page.locator("#saved-routines");
    const title = page.locator("#copy-title");
    const select = page.locator("#template-select");
    const save = page.locator("#save-button");
    const routine = (tab, id) => tab.locator(`#saved-routine-list button[data-template-id="${id}"]`);
    const first = "wash-hands";
    const second = "using-the-toilet";
    const bad = "brushing-teeth";
    const literalTitle = '<b>Nur Text</b> ' + 'ä'.repeat(43);

    await page.goto(url);
    assert(!await nav.isVisible());
    await page.evaluate(id => localStorage.setItem(`phaircom.m0.routine.${id}.v1`, "{broken"), bad);
    await page.locator("#copy-button").tap();
    await title.fill(literalTitle);
    await save.tap();
    await routine(page, first).waitFor();
    assert((await routine(page, first).innerText()).includes(literalTitle));
    assert.equal(await routine(page, first).locator("b").count(), 0);

    await select.selectOption(second);
    await page.locator("#copy-button").tap();
    await title.fill("Zweite gespeicherte Testroutine");
    await save.tap();
    await routine(page, second).waitFor();
    assert.equal(await routine(page, bad).count(), 0);
    await page.reload();
    assert.deepEqual(await nav.locator("button").evaluateAll(nodes => nodes.map(n => n.dataset.templateId)), [first, second]);

    await title.fill("Noch nicht gespeicherter Entwurf");
    await routine(page, second).tap();
    assert.equal(await select.inputValue(), second);
    assert.equal(await title.inputValue(), "Zweite gespeicherte Testroutine");
    assert.equal(await page.evaluate(() => document.activeElement.id), "copy-heading");
    assert(await page.locator("#copy-heading").evaluate(element => {
      const bounds = element.getBoundingClientRect();
      return bounds.top >= 0 && bounds.bottom <= innerHeight;
    }));
    await routine(page, first).press("Enter");
    assert.equal(await title.inputValue(), "Noch nicht gespeicherter Entwurf");
    assert(await page.locator("#draft-warning").isVisible());
    assert(await nav.locator("button").evaluateAll(nodes => nodes.every(node =>
      node.getBoundingClientRect().width >= 44 && node.getBoundingClientRect().height >= 44)));
    assert.deepEqual(await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth]), [320, 320]);

    const other = await context.newPage();
    await routine(page, second).focus();
    await other.goto(url);
    await routine(other, second).tap();
    await other.locator("#copy-title").fill("Kopie aus zweitem Tab");
    await other.locator("#save-button").tap();
    await routine(page, second).getByText("Kopie aus zweitem Tab", { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => document.activeElement.dataset.templateId), second);
    assert.equal(await title.inputValue(), "Noch nicht gespeicherter Entwurf");
    await other.locator("#forget-button").tap();
    await other.locator("#confirm-forget").tap();
    await routine(page, second).waitFor({ state: "detached" });
    assert.equal(await title.inputValue(), "Noch nicht gespeicherter Entwurf");
    assert.deepEqual(errors, []);
    console.log("PASS: one tap and Enter, stable valid list, literal long title, draft preserved, other-tab updates, no overflow or network.");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
