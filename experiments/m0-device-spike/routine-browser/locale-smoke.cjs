const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

(async () => {
  const temp = mkdtempSync(join(tmpdir(), "phaircom-locales-"));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 660 }, offline: true });
    const outside = [];
    page.on("pageerror", error => outside.push(error.message));
    page.on("request", r => { if (/^https?:/.test(r.url())) outside.push(r.url()); });
    await page.goto(pathToFileURL(process.argv[2] || join(__dirname, "index.html")).href);
    const language = page.locator("#template-language");
    const selector = page.locator("#template-select");
    const originalTitle = page.locator("#original-title");
    const steps = page.locator("#original-steps li");
    const copyTitle = page.locator("#copy-title");
    const capture = async () => ({ title: await originalTitle.innerText(), steps: await steps.allTextContents() });
    const storageSnapshot = () => page.evaluate(() => JSON.stringify(localStorage));
    const keys = await selector.locator("option").evaluateAll(options => options.map(o => o.value));
    const expectedCounts = [11, 15, 12, 11, 11, 10];
    const englishTitles = ["Wash your hands", "Use the toilet", "Brush your teeth", "Leave home", "Prepare a snack", "Come home"];
    assert.equal(await language.inputValue(), "de-AT");
    assert.equal(await originalTitle.innerText(), "Hände waschen");

    for (let i = 0; i < keys.length; i++) {
      await selector.selectOption(keys[i]);
      const german = await capture();
      assert.equal(german.steps.length, expectedCounts[i]);
      const before = await storageSnapshot();
      await language.selectOption("en");
      assert.equal(await selector.inputValue(), keys[i]);
      assert.equal(await originalTitle.getAttribute("lang"), "en");
      assert.equal(await originalTitle.innerText(), englishTitles[i]);
      assert.equal(await steps.count(), expectedCounts[i]);
      assert.notDeepEqual(await steps.allTextContents(), german.steps);
      assert.equal(await storageSnapshot(), before);
      await language.selectOption("de-AT");
      assert.deepEqual(await capture(), german);
    }

    // Save an existing German copy, then leave its unsaved edit open.
    await selector.selectOption("wash-hands");
    await page.locator("#copy-button").click();
    await copyTitle.fill("Bestehende Testkopie");
    await page.locator("#save-button").click();
    const before = await storageSnapshot();
    await copyTitle.fill("Ungespeicherter Testentwurf");
    await language.selectOption("en");
    assert.equal(await copyTitle.inputValue(), "Ungespeicherter Testentwurf");
    assert.equal(await storageSnapshot(), before);

    // Copy an English original and check that actual PDF and DOCX contain it in order.
    await selector.selectOption("using-the-toilet");
    const english = await capture();
    assert.equal(english.steps[0], "Go to the toilet");
    assert.equal(english.steps[9], "Press the flush button");
    assert.equal(english.steps[10], "Open the door if needed. Go to the sink.");
    assert.equal(english.steps[14], "Dry your hands");
    await page.locator("#copy-button").click();
    assert.equal(await copyTitle.inputValue(), english.title);
    assert.deepEqual(await page.locator("#preview-steps li").allTextContents(), english.steps);
    await page.locator("#save-button").click();
    const savedEnglish = await storageSnapshot();
    await language.selectOption("de-AT");
    assert.equal(await originalTitle.innerText(), "Auf die Toilette gehen");
    assert.equal(await copyTitle.inputValue(), english.title);
    assert.equal(await storageSnapshot(), savedEnglish);

    const [download] = await Promise.all([
      page.waitForEvent("download"), page.locator("#docx-button").click()
    ]);
    const docx = join(temp, "routine.docx");
    await download.saveAs(docx);
    execFileSync("python3", [join(__dirname, "check-docx.py"), docx,
      JSON.stringify([english.title, ...english.steps]), "--language-unset"], { stdio: "inherit" });
    const pdf = join(temp, "routine.pdf");
    await page.pdf({ path: pdf, preferCSSPageSize: true });
    const sizes = execFileSync("pdfinfo", [pdf], { encoding: "utf8" });
    const size = sizes.match(/Page size:\s+([\d.]+) x ([\d.]+) pts \(A4\)/);
    assert(size && Math.abs(Number(size[1]) - 595.28) < 1 &&
      Math.abs(Number(size[2]) - 841.89) < 1, sizes);
    const pdfText = execFileSync("pdftotext", [pdf, "-"], { encoding: "utf8" }).replace(/\s+/g, " ");
    let previous = -1;
    for (const phrase of [english.title, ...english.steps]) {
      const current = pdfText.indexOf(phrase, previous + 1);
      assert(current > previous, `Missing or out of order in PDF: ${phrase}`);
      previous = current;
    }
    await selector.selectOption("wash-hands");
    assert.equal(await copyTitle.inputValue(), "Ungespeicherter Testentwurf");
    assert.deepEqual(await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth]), [320, 320]);
    await page.evaluate(() => { delete TEMPLATE_CONTENT_LOCALES.en["wash-hands"]; });
    await language.selectOption("en");
    assert.equal(await originalTitle.innerText(), "Hände waschen");
    assert(await page.locator("#template-language-status").isVisible());
    assert.equal(await copyTitle.inputValue(), "Ungespeicherter Testentwurf");
    assert.deepEqual(outside, []);
    console.log("PASS: six English originals, locale-independent edits/storage, visible fallback, editable DOCX and A4 PDF.");
  } finally {
    await browser.close();
    rmSync(temp, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
