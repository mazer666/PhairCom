const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

async function smokeTemplates() {
  const temp = mkdtempSync(join(tmpdir(), "phaircom-template-library-"));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
  try {
    const page = await browser.newPage({ offline: true, viewport: { width: 320, height: 730 } });
    const errors = [];
    const network = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("request", r => { if (/^https?:/.test(r.url())) network.push(r.url()); });
    await page.goto(pathToFileURL(join(__dirname, "index.html")).href);
    const select = page.getByRole("combobox", { name: /vorlage/i });
    const defaultId = await select.evaluate(el => el.value);
    const options = await select.evaluate(el => [...el.options].map(x => ({ id:x.value, title:x.text })));
    assert.equal(options.length, 6);
    assert.equal(defaultId, "wash-hands");
    for (const opt of options) {
      await select.selectOption(opt.id);
      assert.equal(await page.locator("#original-title").innerText(), opt.title);
      const n = await page.locator("#original-steps li").count();
      assert(n >= 4 && n <= 7);
    }

    const toilet = options.find(x => /toilette/i.test(x.title));
    assert(toilet);
    await select.selectOption(defaultId);
    const open = () => page.getByRole("button", { name: "Vorlage kopieren", exact: true }).click();
    const title = page.getByRole("textbox", { name: "Titel", exact: true });
    const save = () => page.getByRole("button", { name: "Kopie lokal speichern" }).click();
    await open();
    await title.fill("Waschbeispiel gespeichert");
    await save();
    await title.fill("Waschbeispiel nicht gespeichert");
    await select.selectOption(toilet.id);
    await open();
    await title.fill("Toilettenbeispiel gespeichert");
    await save();
    await select.selectOption(defaultId);
    assert.equal(await title.inputValue(), "Waschbeispiel nicht gespeichert");
    assert.equal(await page.locator("#original-title").innerText(), "Hände waschen");
    page.once("dialog", dialog => dialog.accept());
    await page.reload();
    await select.selectOption(defaultId);
    assert.equal(await title.inputValue(), "Waschbeispiel gespeichert");
    await select.selectOption(toilet.id);
    assert.equal(await title.inputValue(), "Toilettenbeispiel gespeichert");
    assert.equal(await page.locator("#original-steps li").count(), 7);

    const pdf = join(temp, "routine.pdf");
    await page.pdf({ path: pdf, preferCSSPageSize: true });
    const text = execFileSync("pdftotext", ["-layout", pdf, "-"], { encoding: "utf8" });
    assert.match(text, /Toilettenbeispiel gespeichert/);
    assert.doesNotMatch(text, /Waschbeispiel/);
    const awaiting = page.waitForEvent("download");
    await page.getByRole("button", { name: "DOCX herunterladen" }).click();
    const file = await awaiting;
    const docx = join(temp, "routine.docx");
    await file.saveAs(docx);
    const expected = ["Toilettenbeispiel gespeichert", ...await page.locator("#preview-steps li").allTextContents()];
    execFileSync("python3", [join(__dirname, "check-docx.py"), docx, JSON.stringify(expected)]);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    assert.deepEqual(network, []);
    assert.deepEqual(errors, []);
    console.log("PASS: six templates, isolated saved and unsaved copies, selected routine PDF/DOCX, offline 320px.");
  } finally {
    await browser.close();
    rmSync(temp, { recursive: true, force: true });
  }
}
smokeTemplates().catch(error => { console.error(error); process.exitCode = 1; });
