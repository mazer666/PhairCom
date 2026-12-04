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
    const metadata = execFileSync("pdfinfo", [pdf], { encoding: "utf8" });
    const pages = Number(/^Pages:\s+(\d+)$/mu.exec(metadata)?.[1]);
    assert(pages >= 3, "Long routines must paginate across A4 sheets");
    const size = metadata.match(/^Page size:\s+([\d.]+) x ([\d.]+)/mu);
    assert(size && Math.abs(+size[1] - 595.28) < 1 && Math.abs(+size[2] - 841.89) < 1);
    const pdfText = execFileSync("pdftotext", ["-layout", pdf, "-"], { encoding: "utf8" });
    assert.equal(compact(pdfText), compact([title, ...expected.map((value, i) => `${i + 1}. ${value}`)].join(" ")));

    const downloadReady = page.waitForEvent("download");
    await page.locator("#docx-button").click();
    const docx = join(temp, "routine.docx");
    await (await downloadReady).saveAs(docx);
    execFileSync("python3", [join(__dirname, "check-docx.py"), docx, JSON.stringify([title, ...expected])]);
    assert.deepEqual(network, []);
    assert.deepEqual(errors, []);
    console.log("PASS: saved 16-step copy, 320px offline layout, ordered preview, multi-page A4 PDF and matching editable DOCX.");
  } finally {
    await browser.close();
    rmSync(temp, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
