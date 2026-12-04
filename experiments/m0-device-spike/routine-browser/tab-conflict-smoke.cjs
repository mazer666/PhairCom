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
  const key = "phaircom.m0.routine.wash-hands.v1";
  try {
    const context = await browser.newContext({ viewport: { width: 320, height: 660 }, offline: true });
    const [a, b] = [await context.newPage(), await context.newPage()];
    const errors = [];
    for (const page of [a, b]) page.on("pageerror", error => errors.push(error.message));
    const title = page => page.locator("#copy-title");
    const select = page => page.locator("#template-select");
    const save = page => page.locator("#save-button").click();
    const copy = page => page.locator("#copy-button").click();
    const stored = page => page.evaluate(k => localStorage.getItem(k), key);
    const forget = page => page.locator("#forget-button");
    const confirmDelete = page => page.locator("#confirm-forget").click();

    await a.goto(url);
    await copy(a);
    await title(a).fill("Originale gespeicherte Testroutine");
    await save(a);
    await b.goto(url);
    assert.equal(await title(b).inputValue(), "Originale gespeicherte Testroutine");

    const first = await select(b).inputValue();
    const second = await select(b).locator("option").nth(1).getAttribute("value");
    await title(b).fill("Entwurf aus dem alten Tab");
    await select(b).selectOption(second);
    await copy(b);
    await save(b);
    assert.equal(await b.locator("#save-state").innerText(), "Lokal gespeichert.");

    await title(a).fill("Neuer gespeicherter Stand");
    await save(a);
    const newer = await stored(a);
    await select(b).selectOption(first);
    await save(b);
    assert.equal(await stored(b), newer, "A stale draft must not overwrite the newer record");
    assert.equal(await title(b).inputValue(), "Entwurf aus dem alten Tab");
    assert.match(await b.locator("#save-status").innerText(), /anderen Tab.*DOCX oder PDF/);
    const download = b.waitForEvent("download");
    await b.locator("#docx-button").click();
    assert.match((await download).suggestedFilename(), /\.docx$/);

    await forget(b).click();
    assert.equal(await b.locator("#forget-dialog button:focus").innerText(), "Abbrechen");
    await b.keyboard.press("Escape");
    assert(await b.locator("#forget-dialog").isHidden());
    assert.equal(await b.locator(":focus").getAttribute("id"), "forget-button");
    assert.equal(await stored(b), newer);
    await forget(b).click();
    await confirmDelete(b);
    await b.locator("#storage-note").getByText(/anderen Tab/).waitFor();
    assert.equal(await stored(b), newer, "A stale tab must not delete the newer record");
    assert.match(await b.locator("#storage-note").innerText(), /anderen Tab/);
    assert(await b.locator("#draft-warning").isVisible());

    // Stage a real change in the other tab while the delete dialog is open.
    await forget(a).click();
    assert(await a.getByRole("dialog", { name: "Gespeicherte Kopie entfernen?" }).isVisible());
    const changedDuringPrompt = JSON.stringify({ ...JSON.parse(newer), title: "Während Bestätigung geändert" });
    await a.evaluate(k => {
      window.testStorageChange = new Promise(resolve => {
        function onStorage(event) {
          if (event.key !== k) return;
          window.removeEventListener("storage", onStorage);
          resolve(event.newValue);
        }
        window.addEventListener("storage", onStorage);
      });
    }, key);
    await b.evaluate(({ k, value }) => localStorage.setItem(k, value), { k: key, value: changedDuringPrompt });
    assert.equal(await a.evaluate(() => window.testStorageChange), changedDuringPrompt);
    await confirmDelete(a);
    await a.locator("#storage-note").getByText(/anderen Tab/).waitFor();
    assert.equal(await stored(a), changedDuringPrompt,
      "Confirmation must not delete a value written after the dialog opened");

    const accept = dialog => dialog.accept();
    a.on("dialog", accept);
    await a.reload();
    await forget(a).click();
    a.off("dialog", accept);
    await confirmDelete(a);
    await a.locator("#storage-note").getByText("Gespeicherte Kopie entfernt.").waitFor();
    assert.equal(await stored(a), null);
    assert.equal(await title(a).inputValue(), "Während Bestätigung geändert");
    await save(a);
    assert.equal(JSON.parse(await stored(a)).title, "Während Bestätigung geändert");

    const brandNew = await context.newPage();
    await brandNew.goto(url);
    const third = await select(a).locator("option").nth(2).getAttribute("value");
    for (const page of [a, brandNew]) {
      await select(page).selectOption(third);
      await copy(page);
    }
    await title(a).fill("Zuerst gespeichert");
    await save(a);
    await title(brandNew).fill("Zu spät gespeichert");
    await save(brandNew);
    assert.match(await brandNew.locator("#save-status").innerText(), /anderen Tab/);
    const observer = await context.newPage();
    await observer.goto(url);
    await select(observer).selectOption(third);
    assert.equal(await title(observer).inputValue(), "Zuerst gespeichert");

    const corrupt = "{nicht lesbar}";
    await a.evaluate(({k, corrupt}) => localStorage.setItem(k, corrupt), {k:key, corrupt});
    const repair = await context.newPage();
    await repair.goto(url);
    assert.match(await repair.locator("#storage-note").innerText(), /nicht lesbar/);
    await forget(repair).click();
    await confirmDelete(repair);
    await repair.locator("#storage-note").getByText("Gespeicherte Kopie entfernt.").waitFor();
    assert.equal(await stored(repair), null, "Explicit removal can clear an unchanged corrupt record");
    assert.deepEqual(errors, []);
    console.log("PASS: stale save/delete refused; second tab preserved; independent template, editable DOCX, timed confirmation, delete/re-save work offline.");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
