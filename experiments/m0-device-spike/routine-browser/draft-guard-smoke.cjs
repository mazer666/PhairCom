const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
    args: ["--no-sandbox"]
  });
  const url = pathToFileURL(join(__dirname, "index.html")).href;
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 660 }, offline: true });
    const errors = [];
    const dialogTypes = [];
    let accept = false;
    page.on("pageerror", error => errors.push(error.message));
    page.on("dialog", async dialog => {
      dialogTypes.push(dialog.type());
      await (accept ? dialog.accept() : dialog.dismiss());
    });
    const select = page.locator("#template-select");
    const title = page.locator("#copy-title");
    const notice = page.locator("#draft-warning");
    const open = () => page.locator("#copy-button").click();
    const save = () => page.locator("#save-button").click();

    await page.goto(url);
    const first = await select.inputValue();
    const second = await select.locator("option").nth(1).getAttribute("value");
    assert.equal(await notice.count(), 1);
    assert(await notice.isHidden());
    await open();
    assert(await notice.isVisible());
    assert.match(await notice.innerText(), /nicht.*gespeichert/i);
    assert.match(await select.getAttribute("aria-describedby"), /draft-warning/);
    assert.equal(await page.evaluate(() => localStorage.length), 0);
    await save();
    assert(await notice.isHidden());
    const savedTitle = await title.inputValue();
    await title.fill("Entwurf in erster Vorlage");
    await select.selectOption(second);
    assert(await notice.isVisible(), "A hidden draft must keep the warning visible");

    // Cancel a real reload rather than testing a synthetic BeforeUnloadEvent.
    const cdp = await page.context().newCDPSession(page);
    const prompt = page.waitForEvent("dialog", { timeout: 5000 });
    await cdp.send("Page.reload");
    assert.equal((await prompt).type(), "beforeunload");
    await cdp.detach();
    assert.deepEqual(dialogTypes, ["beforeunload"]);
    assert.equal(await select.inputValue(), second);
    await select.selectOption(first);
    assert.equal(await title.inputValue(), "Entwurf in erster Vorlage");
    await title.fill(savedTitle);
    assert(await notice.isHidden());
    await page.reload();
    assert.deepEqual(dialogTypes, ["beforeunload"], "A matching copy must not prompt");

    // Only the explicit save is persistent after choosing to leave.
    await title.fill("Nicht gespeicherter Test");
    await select.selectOption(second);
    await open();
    await save();
    assert(await notice.isVisible(), "Saving one template must not clear another draft");
    accept = true;
    await page.reload();
    assert.deepEqual(dialogTypes, ["beforeunload", "beforeunload"]);
    assert.equal(await title.inputValue(), savedTitle);
    assert(await notice.isHidden());

    await page.locator("#forget-button").click();
    await page.locator("#confirm-forget").click();
    await page.locator("#storage-note").getByText("Gespeicherte Kopie entfernt.").waitFor();
    assert.deepEqual(dialogTypes, ["beforeunload", "beforeunload"]);
    assert(await notice.isVisible(), "Removing persistence does not close the editor");
    assert.equal(await title.inputValue(), savedTitle);
    await save();
    assert(await notice.isHidden());
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    assert.deepEqual(errors, []);

    const noStore = await browser.newPage({ offline: true });
    await noStore.addInitScript(() => Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("Test blocked storage", "SecurityError"); }
    }));
    await noStore.goto(url);
    await noStore.locator("#copy-button").click();
    await noStore.locator("#save-button").click();
    assert(await noStore.locator("#draft-warning").isVisible());
    assert.match(await noStore.locator("#save-status").innerText(), /nicht geklappt/);
    assert(await noStore.locator("#docx-button").isEnabled());
    console.log("PASS: native reload cancel and accept, hidden drafts, reversion, explicit save/deletion, denied storage, narrow offline UI.");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
