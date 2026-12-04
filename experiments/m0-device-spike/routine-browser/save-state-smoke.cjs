const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
    args: ["--no-sandbox"]
  });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 660 }, offline: true });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(pathToFileURL(join(__dirname, "index.html")).href);
    const copy = page.locator("#copy-button");
    const select = page.locator("#template-select");
    const title = page.locator("#copy-title");
    const badge = page.locator("#save-state");
    const check = async expected => assert.equal(await badge.innerText(), expected);
    await copy.click();
    await check("Noch nicht lokal gespeichert.");
    await page.locator("#save-button").click();
    await check("Lokal gespeichert.");
    const savedTitle = await title.inputValue();
    await title.fill("Nicht gespeicherte Testroutine");
    await check("Ungespeicherte Änderungen.");
    const first = await select.inputValue();
    const second = await select.locator("option").nth(1).getAttribute("value");
    assert(first !== second && second);
    await select.selectOption(second);
    await copy.click();
    await check("Noch nicht lokal gespeichert.");
    await select.selectOption(first);
    await check("Ungespeicherte Änderungen.");
    await title.fill(savedTitle);
    await check("Lokal gespeichert.");
    await page.locator("#add-step-button").click();
    await check("Ungespeicherte Änderungen.");
    await page.locator("#undo-structure-button").click();
    await check("Lokal gespeichert.");
    page.once("dialog", dialog => dialog.accept());
    await page.reload();
    await check("Lokal gespeichert.");
    await page.locator("#forget-button").click();
    await page.locator("#confirm-forget").click();
    await page.locator("#storage-note").getByText("Gespeicherte Kopie entfernt.").waitFor();
    await check("Noch nicht lokal gespeichert.");
    assert.equal(await title.inputValue(), savedTitle);
    assert.deepEqual(errors, []);
    console.log("PASS: save state keeps exact copies, unsaved edits, reversion, template switching, undo, reload and explicit removal distinct.");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
