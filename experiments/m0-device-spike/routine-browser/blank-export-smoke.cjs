"use strict";

const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const labels = {
  "de-AT": ["Ohne Titel", "Ohne Beschriftung"],
  en: ["Untitled routine", "Unlabeled step"],
  fr: ["Routine sans titre", "Étape sans texte"],
  it: ["Routine senza titolo", "Passaggio senza testo"],
  es: ["Rutina sin título", "Paso sin texto"],
};

async function run() {
  const temp = mkdtempSync(join(tmpdir(), "phaircom-localized-exports-"));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
  try {
    const page = await browser.newPage({ offline: true });
    const unexpected = [];
    page.on("pageerror", error => unexpected.push(error.message));
    page.on("request", request => { if (/^https?:/.test(request.url())) unexpected.push(request.url()); });
    await page.goto(pathToFileURL(process.argv[2] || join(__dirname, "index.html")).href);
    await page.locator("#copy-button").click();
    await page.locator("#copy-title").fill("");
    await page.locator("#step-0").fill("");
    await page.locator("#step-1").fill("Test café & Öl");
    await page.locator("#save-button").click();
    const snapshot = await page.evaluate(() => JSON.stringify(localStorage));
    assert.notEqual(snapshot, "{}", "The test needs an actual saved copy");
    const untouched = (await page.locator("#preview-steps li").allTextContents()).slice(1);
    for (const locale of ["en", "fr", "it", "es", "de-AT", "en"]) {
      const [title, step] = labels[locale];
      const steps = [step, ...untouched];
      await page.locator("#ui-language").selectOption(locale);
      assert.equal(await page.locator("#template-language").inputValue(), "de-AT");
      assert.equal(await page.locator("#copy-title").inputValue(), "");
      assert.equal(await page.locator("#step-0").inputValue(), "");
      assert.equal(await page.locator("#step-1").inputValue(), "Test café & Öl");
      for (const prefix of ["preview", "print"]) {
        assert.equal(await page.locator(`#${prefix}-title`).textContent(), title);
        assert.deepEqual(await page.locator(`#${prefix}-steps li`).allTextContents(), steps);
      }
      const [download] = await Promise.all([
        page.waitForEvent("download"), page.locator("#docx-button").click(),
      ]);
      const doc = join(temp, `${locale}.docx`);
      await download.saveAs(doc);
      execFileSync("python3", [join(__dirname, "check-docx.py"), doc, JSON.stringify([title, ...steps])]);
      const pdf = join(temp, `${locale}.pdf`);
      await page.pdf({ path: pdf, preferCSSPageSize: true });
      assert.match(execFileSync("pdfinfo", [pdf], { encoding: "utf8" }), /Page size: .+\(A4\)/);
      const text = execFileSync("pdftotext", [pdf, "-"], { encoding: "utf8" }).replace(/\s+/gu, " ");
      assert(text.includes(title) && text.includes(step) && text.includes("Test café & Öl"));
      assert.equal(await page.evaluate(() => JSON.stringify(localStorage)), snapshot);
    }
    await page.reload();
    assert.equal(await page.locator("#ui-language").inputValue(), "de-AT");
    assert.equal(await page.locator("#copy-title").inputValue(), "");
    assert.equal(await page.locator("#step-0").inputValue(), "");
    assert.equal(await page.locator("#step-1").inputValue(), "Test café & Öl");
    assert.equal(await page.evaluate(() => JSON.stringify(localStorage)), snapshot);
    assert.deepEqual(unexpected, []);
    console.log("PASS: localized placeholders in five UI languages, preview, A4 PDF and editable DOCX; stored content unchanged");
  } finally {
    await browser.close();
    rmSync(temp, { recursive: true, force: true });
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
