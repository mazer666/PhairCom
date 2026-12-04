const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

async function smoke() {
  const temp = mkdtempSync(join(tmpdir(), "phaircom-routine-"));
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined
  });
  const errors = [];
  const network = [];
  try {
    const context = await browser.newContext({ viewport: { width: 320, height: 730 }, offline: true });
    const page = await context.newPage();
    await page.addInitScript(() => { window.print = () => { window.testPrintCount = (window.testPrintCount || 0) + 1; }; });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (req) => { if (/^https?:/.test(req.url())) network.push(req.url()); });
    await page.goto(pathToFileURL(join(__dirname, "index.html")).href);
    const original = await page.locator("#original-steps li").allTextContents();
    assert(original.length >= 10);
    assert(original.some(step => /Seife/.test(step)));
    const n = original.length;
    await page.getByRole("button", { name: "Vorlage kopieren" }).focus();
    await page.keyboard.press("Enter");
    const title = page.getByRole("textbox", { name: "Titel", exact: true });
    assert.equal(await title.evaluate((node) => node === document.activeElement), true);
    await title.fill("Meine Wasch-Routine");
    await page.getByRole("textbox", { name: "Schritt 2", exact: true }).fill("Seife vom Spender nehmen");
    await page.getByRole("button", { name: "Schritt 2: Nach oben" }).focus();
    await page.keyboard.press("Space");
    const move = (n, direction) => page.getByRole("button", {
      name: `Schritt ${n}: Nach ${direction}`, exact: true
    });
    const focused = locator => locator.evaluate(node => node === document.activeElement);
    const step = n => page.getByRole("textbox", { name: `Schritt ${n}`, exact: true });
    const undo = page.getByRole("button", { name: /rückgängig/i }).first();
    assert(await move(1, "oben").isDisabled());
    assert(await focused(move(1, "unten")));
    assert.match(await page.locator("#status").innerText(), /auf Position 1 verschoben/);
    await page.keyboard.press("Tab");
    assert(await focused(page.getByRole("button", { name: "Schritt 1 entfernen", exact: true })));

    await move(n - 2, "unten").focus();
    await page.keyboard.press("Enter");
    assert(await focused(move(n - 1, "unten")), "The same arrow remains focused on an interior move");
    await page.keyboard.press("Space");
    assert(await move(n, "unten").isDisabled());
    assert(await focused(move(n, "oben")));
    assert.equal(await step(n).inputValue(), original[n - 3]);
    assert.match(await page.locator("#status").innerText(), new RegExp(`auf Position ${n} verschoben`));
    await page.keyboard.press("Tab");
    assert(await focused(page.getByRole("button", { name: `Schritt ${n} entfernen`, exact: true })));
    await undo.focus();
    await page.keyboard.press("Enter");
    assert(await focused(step(n - 1)));
    assert.equal(await step(n - 1).inputValue(), original[n - 3]);
    await move(n - 1, "oben").focus();
    await page.keyboard.press("Enter");
    const expected = ["Seife vom Spender nehmen", original[0], ...original.slice(2)];
    assert.deepEqual(await page.locator("#preview-steps li").allTextContents(), expected);
    assert.deepEqual(await page.locator("#original-steps li").allTextContents(), original);
    await page.getByRole("link", { name: "Zur Vorlage" }).click();
    await page.getByRole("button", { name: "Zur bearbeiteten Kopie" }).click();
    assert.equal(await title.inputValue(), "Meine Wasch-Routine");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    const visibleButtons = page.getByRole("button");
    for (const button of await visibleButtons.all()) {
      assert((await button.boundingBox()).height >= 44);
    }
    await page.getByRole("button", { name: "A4 drucken / PDF" }).click();
    assert.equal(await page.evaluate(() => window.testPrintCount), 1);
    const pdf = process.env.PHAIRCOM_PRINT_PDF || join(temp, "routine.pdf");
    await page.pdf({ path: pdf, preferCSSPageSize: true });
    const info = execFileSync("pdfinfo", [pdf], { encoding: "utf8" });
    assert.match(info, /^Pages:\s+[1-9]\d*$/m);
    const size = info.match(/^Page size:\s+([\d.]+) x ([\d.]+) pts/m);
    assert(size && Math.abs(+size[1] - 595.28) < 1 && Math.abs(+size[2] - 841.89) < 1);
    const text = execFileSync("pdftotext", ["-layout", pdf, "-"], { encoding: "utf8" });
    assert.match(text, /Meine Wasch-Routine/);
    expected.forEach((value, i) => assert(text.includes(`${i + 1}. ${value}`)));
    assert.doesNotMatch(text, /PhairCom|Druckvorschau|Zur Vorlage|Vorlage kopieren/);
    const docx = process.env.PHAIRCOM_EXPORT_DOCX || join(temp, "routine.docx");
    const saveDocx = async (target) => {
      const fileReady = page.waitForEvent("download");
      await page.getByRole("button", { name: "DOCX herunterladen" }).click();
      const file = await fileReady;
      assert.equal(file.suggestedFilename(), "PhairCom-Routine.docx");
      await file.saveAs(target);
    };
    const checkDocx = (file, values) => console.log(execFileSync("python3",
      [join(__dirname, "check-docx.py"), file, JSON.stringify(values)], { encoding: "utf8" }).trim());
    await saveDocx(docx);
    checkDocx(docx, ["Meine Wasch-Routine", ...expected]);
    const special = "Äußeres & <vor> – H𐐷";
    await title.fill(special);
    const specialDocx = join(temp, "unicode.docx");
    await saveDocx(specialDocx);
    checkDocx(specialDocx, [special, ...expected]);
    await title.fill("W".repeat(60));
    for (let i = 1; i <= n; i++) await page.getByRole("textbox", { name: `Schritt ${i}`, exact: true }).fill("W".repeat(90));
    const maxPdf = join(temp, "long.pdf");
    await page.pdf({ path: maxPdf, preferCSSPageSize: true });
    const maxText = execFileSync("pdftotext", [maxPdf, "-"], { encoding: "utf8" });
    assert.equal((maxText.match(/W/g) || []).length, 60 + n * 90);
    page.once("dialog", dialog => dialog.accept());
    await page.reload();
    assert.equal(await page.getByRole("textbox", { name: "Titel", exact: true }).count(), 0);
    assert.deepEqual(errors, []);
    assert.deepEqual(network, []);
    console.log(`PASS: Chromium ${browser.version()}, offline file URL, 320px, keyboard copy/move, unchanged template, ordered A4 PDF, max-length text retained, reset on reload.`);
  } finally {
    await browser.close();
    rmSync(temp, { recursive: true, force: true });
  }
}
smoke().catch((error) => { console.error(error); process.exitCode = 1; });
