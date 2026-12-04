const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

async function smokeSteps() {
  const temp = mkdtempSync(join(tmpdir(), "phaircom-variable-steps-"));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
  try {
    const page = await browser.newPage({ offline: true, viewport: { width: 320, height: 730 } });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(pathToFileURL(join(__dirname, "index.html")).href);
    const copy = page.getByRole("button", { name: "Vorlage kopieren", exact: true });
    await copy.click();
    const add = page.getByRole("button", { name: "Schritt hinzufügen", exact: true });
    const undo = page.getByRole("button", { name: /rückgängig/i }).first();
    const step = n => page.getByRole("textbox", { name: `Schritt ${n}`, exact: true });
    const remove = n => page.getByRole("button", { name: new RegExp(`Schritt ${n}.*(entfernen|löschen)`, "i") });
    const preview = page.locator("#preview-steps li");

    const count = await preview.count();
    const last = count + 1;
    const originalSecond = await step(2).inputValue();
    await add.focus();
    await page.keyboard.press("Enter");
    assert.equal(await step(last).evaluate(el => el === document.activeElement), true);
    await step(last).fill("Mit einem Tuch nachwischen");
    await remove(2).click();
    assert.equal(await preview.count(), count);
    await step(1).fill("Hände gründlich nass machen");
    await undo.click();
    assert.equal(await preview.count(), last);
    assert.equal(await step(2).inputValue(), originalSecond);
    assert.equal(await step(1).inputValue(), "Hände gründlich nass machen");
    assert.equal(await step(last).inputValue(), "Mit einem Tuch nachwischen");
    await page.getByRole("button", { name: `Schritt ${last}: Nach oben` }).click();
    assert.equal(await step(last - 1).inputValue(), "Mit einem Tuch nachwischen");
    await undo.click();
    assert.equal(await step(last).inputValue(), "Mit einem Tuch nachwischen");
    assert.equal(await page.locator("#original-steps li").count(), count);

    await page.getByRole("button", { name: "Kopie lokal speichern" }).click();
    await page.reload();
    assert.equal(await step(last).inputValue(), "Mit einem Tuch nachwischen");
    const pdf = join(temp, "six-steps.pdf");
    await page.pdf({ path: pdf, preferCSSPageSize: true });
    assert.match(execFileSync("pdftotext", ["-layout", pdf, "-"], { encoding: "utf8" }), new RegExp(`${last}\\. Mit einem Tuch nachwischen`));
    const nextFile = page.waitForEvent("download");
    await page.getByRole("button", { name: "DOCX herunterladen" }).click();
    const file = await nextFile;
    const docx = join(temp, "six-steps.docx");
    await file.saveAs(docx);
    const expected = ["Hände waschen", ...await preview.allTextContents()];
    execFileSync("python3", [join(__dirname, "check-docx.py"), docx, JSON.stringify(expected)]);

    for (let i = last; i < 16; i++) await add.click();
    assert.equal(await preview.count(), 16);
    assert.equal(await page.locator("#step-count").innerText(), "Schritte: 16 von 16");
    assert(await add.isDisabled());
    await undo.click();
    assert.equal(await preview.count(), 15);
    for (let i = 15; i > 1; i--) await remove(i).click();
    assert.equal(await preview.count(), 1);
    assert(await remove(1).isDisabled());
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    const old = { schemaVersion: 1, templateId: "wash-hands", title: "Ältere Kopie",
      steps: ["Eins", "Zwei", "Drei", "Vier", "Fünf"] };
    await page.evaluate(record => localStorage.setItem("phaircom.m0.routine.wash-hands.v1",
      JSON.stringify(record)), old);
    page.once("dialog", dialog => dialog.accept());
    await page.reload();
    assert.equal(await page.getByRole("textbox", { name: "Titel", exact: true }).inputValue(), old.title);
    assert.deepEqual(await preview.allTextContents(), old.steps);
    assert.deepEqual(errors, []);
    console.log("PASS: keyboard add, remove and undo, move and undo, saved expanded copy after reload, PDF/DOCX content, 1–16 limits, 320px.");
  } finally {
    await browser.close();
    rmSync(temp, { recursive: true, force: true });
  }
}
smokeSteps().catch(error => { console.error(error); process.exitCode = 1; });
