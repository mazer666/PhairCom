const assert = require("node:assert/strict");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const key = "phaircom.m0.routine.wash-hands.v1";
const url = pathToFileURL(join(__dirname, "index.html")).href;
const options = {
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  offline: true,
  viewport: { width: 320, height: 730 }
};
const title = (page) => page.getByRole("textbox", { name: "Titel", exact: true });
const save = (page) => page.getByRole("button", { name: "Kopie lokal speichern" });

async function smokeStorage() {
  const profile = mkdtempSync(join(tmpdir(), "phaircom-routine-profile-"));
  let context;
  try {
    context = await chromium.launchPersistentContext(profile, options);
    let page = context.pages()[0];
    await page.goto(url);
    await page.getByRole("button", { name: "Vorlage kopieren" }).click();
    const original = await page.locator("#original-steps li").allTextContents();
    await title(page).fill("Lokal gesicherte Beispielroutine");
    await page.getByRole("button", { name: "Schritt 2: Nach oben" }).click();
    assert.equal(await page.evaluate(k => window.localStorage.getItem(k), key), null);
    await save(page).click();
    assert.equal(await page.locator("#save-status").innerText(), "Kopie lokal gespeichert.");
    await title(page).fill("Nie gespeichert");
    await context.close();

    context = await chromium.launchPersistentContext(profile, options);
    page = context.pages()[0];
    await page.goto(url);
    assert.equal(await title(page).inputValue(), "Lokal gesicherte Beispielroutine");
    assert.equal(await page.locator("#preview-steps li").first().innerText(), original[1]);
    assert.equal(await page.locator("#original-steps li").first().innerText(), original[0]);
    const forget = page.getByRole("button", { name: "Gespeicherte Kopie entfernen" });
    await forget.click();
    await page.getByRole("button", { name: "Abbrechen", exact: true }).click();
    assert.notEqual(await page.evaluate(k => window.localStorage.getItem(k), key), null);
    await page.evaluate(() => window.localStorage.setItem("other-key", "unchanged"));
    await forget.click();
    await page.locator("#confirm-forget").click();
    await page.locator("#storage-note").getByText("Gespeicherte Kopie entfernt.").waitFor();
    assert.equal(await title(page).inputValue(), "Lokal gesicherte Beispielroutine");
    page.once("dialog", dialog => dialog.accept());
    await page.reload();
    assert.equal(await title(page).count(), 0);
    assert.equal(await page.evaluate(() => window.localStorage.getItem("other-key")), "unchanged");

    const broken = '{"schemaVersion":2,"title":"unknown"}';
    await page.evaluate(({k,v}) => window.localStorage.setItem(k,v), {k:key,v:broken});
    await page.reload();
    assert.match(await page.locator("#storage-note").innerText(), /nicht lesbar/);
    await page.getByRole("button", { name: "Vorlage kopieren" }).click();
    await save(page).click();
    assert.equal(await page.evaluate(k => window.localStorage.getItem(k), key), broken);
    await page.close();

    page = await context.newPage();
    await page.addInitScript(() => Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("Test blocked storage", "SecurityError"); }
    }));
    await page.goto(url);
    assert.match(await page.locator("#storage-note").innerText(), /nicht verfügbar/);
    await page.getByRole("button", { name: "Vorlage kopieren" }).click();
    await title(page).fill("Entwurf ohne Speicher");
    await save(page).click();
    assert.equal(await title(page).inputValue(), "Entwurf ohne Speicher");
    assert(await page.getByRole("button", { name: "DOCX herunterladen" }).isEnabled());
    assert.match(await page.locator("#save-status").innerText(), /Speichern hat nicht geklappt/);
    console.log("PASS: save, real profile restart offline, unsaved edits discarded, confirmed deletion, corrupt data retained, no-storage editing/export controls.");
  } finally {
    await context?.close();
    rmSync(profile, { recursive: true, force: true });
  }
}
smokeStorage().catch(error => { console.error(error); process.exitCode = 1; });
