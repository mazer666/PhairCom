const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const compact = text => text.replace(/\s+/gu, "");
const title = "Außentest & überprüfbare Reihenfolge";
const fixture = Array.from({ length: 16 }, (_, index) =>
  `ÄÖ-${index + 1}: ${"W".repeat(78)} & Ö${index + 1}`.slice(0, 90)
);
const expected = [fixture[1], fixture[0], ...fixture.slice(2)];

function countA4Pages(pdf) {
  const summary = execFileSync("pdfinfo", [pdf], { encoding:"utf8" });
  const pages = Number(/^Pages:\s+(\d+)$/mu.exec(summary)?.[1]);
  assert(pages > 0, "A searchable PDF must have pages");
  const metadata = execFileSync("pdfinfo", ["-f", "1", "-l", String(pages), pdf], { encoding:"utf8" });
  const sizes = [...metadata.matchAll(/^Page\s+\d+\s+size:\s+([\d.]+) x ([\d.]+)/gmu)];
  assert.equal(sizes.length, pages);
  assert(sizes.every(([,w,h]) => Math.abs(+w - 595.28) < 1 && Math.abs(+h - 841.89) < 1),
    "Every page must be A4 portrait");
  return pages;
}

function checkWholeSteps(pdfText, steps) {
  const sheets = pdfText.split("\f").map(compact).filter(Boolean);
  for (const [index, step] of steps.entries()) {
    const numberedStep = compact(`${index + 1}. ${step}`);
    assert.equal(sheets.filter(sheet => sheet.includes(numberedStep)).length, 1,
      `Step ${index + 1} must be complete on one page`);
  }
  return sheets.length;
}

assert.throws(() => checkWholeSteps("1. A split\fstep", ["A split step"]),
  /Step 1 must be complete on one page/);
assert.equal(checkWholeSteps("1. A wrapped\nstep\f2. Another step", ["A wrapped step", "Another step"]), 2);

(async () => {
  const temp = mkdtempSync(join(tmpdir(), "phaircom-export-parity-"));
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
    args: ["--no-sandbox"]
  });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 680 }, offline: true });
    const network = [], errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("request", request => {
      if (/^https?:/u.test(request.url())) network.push(request.url());
    });
    let printCalls = 0;
    await page.exposeFunction("recordTestPrint", () => { printCalls += 1; });
    await page.addInitScript(() => { window.print = () => window.recordTestPrint(); });
    await page.goto(pathToFileURL(join(__dirname, "index.html")).href);
    const select = page.locator("#template-select");
    const option = await select.locator("option").nth(1).getAttribute("value");
    assert(option && option !== await select.inputValue());
    await select.selectOption(option);
    await page.locator("#copy-button").click();
    const preview = page.locator("#preview-steps li");
    const original = await page.locator("#original-steps li").allTextContents();
    for (let count = await preview.count(); count < 16; count += 1) {
      await page.locator("#add-step-button").click();
    }
    await page.locator("#copy-title").fill(title);
    for (const [index, value] of fixture.entries()) {
      await page.getByRole("textbox", { name: `Schritt ${index + 1}`, exact: true }).fill(value);
    }
    await page.locator('[data-action="up"][data-step="1"]').press("Enter");
    assert.deepEqual(await preview.allTextContents(), expected);
    await page.locator("#save-button").click();
    await page.reload();
    await select.selectOption(option);
    assert.equal(await page.locator("#copy-title").inputValue(), title);
    assert.deepEqual(await preview.allTextContents(), expected);
    assert.deepEqual(await page.locator("#original-steps li").allTextContents(), original);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);

    await page.locator("#print-button").click();
    assert.equal(printCalls, 1);
    const pdf = join(temp, "routine.pdf");
    await page.pdf({ path: pdf, preferCSSPageSize: true });
    const pages = countA4Pages(pdf);
    assert(pages >= 3, "The browser fixture must exercise multi-page output");
    const pdfText = execFileSync("pdftotext", ["-layout", pdf, "-"], { encoding: "utf8" });
    assert.equal(compact(pdfText), compact([title, ...expected.map((value, i) => `${i + 1}. ${value}`)].join(" ")));
    assert.equal(checkWholeSteps(pdfText, expected), pages, "All A4 pages must contain content");

    const downloadReady = page.waitForEvent("download");
    await page.locator("#docx-button").click();
    const docx = join(temp, "routine.docx");
    await (await downloadReady).saveAs(docx);
    execFileSync("python3", [join(__dirname, "check-docx.py"), docx, JSON.stringify([title, ...expected])]);
    const libreOffice = process.env.PHAIRCOM_LIBREOFFICE_EXECUTABLE;
    if (libreOffice) {
      // Convert the exported DOCX in a separate process and temporary profile.
      const docxPdf = join(temp, "office", "routine.pdf");
      execFileSync(libreOffice, [
        `-env:UserInstallation=${pathToFileURL(join(temp, "office-profile")).href}`,
        "--headless", "--convert-to", "pdf", "--outdir", join(temp, "office"), docx,
      ], { stdio:"pipe", timeout:45000 });
      const officePages = countA4Pages(docxPdf);
      const text = execFileSync("pdftotext", ["-layout", docxPdf, "-"], { encoding:"utf8" });
      assert.equal(compact(text), compact([title, ...expected.map((value, i) => `${i + 1}. ${value}`)].join(" ")));
      assert.equal(checkWholeSteps(text, expected), officePages);
      console.log(`PASS: LibreOffice rendered the exported DOCX as ${officePages} A4 pages, with all steps intact`);
    } else {
      console.log("NOT RUN: LibreOffice DOCX pagination (no executable selected)");
    }
    assert.deepEqual(network, []);
    assert.deepEqual(errors, []);
    console.log(`PASS: 16 whole ordered steps on ${pages} browser A4 pages; local copy and editable DOCX match.`);
  } finally {
    await browser.close();
    rmSync(temp, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
