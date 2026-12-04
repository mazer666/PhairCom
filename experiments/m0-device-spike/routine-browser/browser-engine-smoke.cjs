const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { once } = require("node:events");
const { readFileSync, mkdtempSync, rmSync } = require("node:fs");
const http = require("node:http");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { chromium, firefox, webkit } = require("playwright");

(async () => {
  const [name, assetPath] = process.argv.slice(2);
  assert(["chromium", "firefox", "webkit"].includes(name) && assetPath,
    "Usage: node browser-engine-smoke.cjs <chromium|firefox|webkit> <staged-public-demo.html>");
  const asset = readFileSync(assetPath, "utf8");
  assert(asset.includes("Öffentliche Demo · Vorabversion"), "Stage with --public-demo first");
  const server = http.createServer((request, response) => {
    if (request.method !== "GET" || request.url !== "/") {
      response.writeHead(404, { Connection: "close" }).end();
      return;
    }
    response.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8", Connection: "close", "Cache-Control": "no-store"
    }).end(asset);
  });
  const temp = mkdtempSync(join(tmpdir(), "phaircom-browser-engine-"));
  let browser;
  try {
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = `http://127.0.0.1:${server.address().port}/`;
    const engine = { chromium, firefox, webkit }[name];
    browser = await engine.launch({
      executablePath: process.env.PHAIRCOM_BROWSER_EXECUTABLE || undefined,
      timeout: 15000
    });
    const context = await browser.newContext({ viewport: { width: 320, height: 660 }, serviceWorkers: "block" });
    const unexpected = [];
    await context.route(/^https?:\/\//, route => {
      if (route.request().url() === address && route.request().method() === "GET") return route.continue();
      unexpected.push(route.request().url());
      return route.abort();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(7500);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(() => {
      window.testPrintCount = 0;
      window.print = () => { window.testPrintCount += 1; };
    });

    assert.equal((await page.goto(address)).status(), 200);
    assert(await page.getByText("Öffentliche Demo · Vorabversion", { exact: true }).isVisible());
    const select = page.getByRole("combobox", { name: "Vorlage", exact: true });
    const template = await select.getByRole("option", { name: "Auf die Toilette gehen", exact: true }).getAttribute("value");
    assert(template);
    await select.selectOption(template);
    const original = page.locator("#original-steps li");
    const expectedSteps = await original.allTextContents();
    assert(expectedSteps.length > 1 && expectedSteps.length < 16);
    await page.getByRole("button", { name: "Vorlage kopieren", exact: true }).click();
    const title = page.getByRole("textbox", { name: "Titel", exact: true });
    const exampleTitle = "Testroutine fürs WC – Übung";
    const newStep = "Noch einmal nachsehen";
    await title.fill(exampleTitle);
    await page.getByRole("button", { name: "Schritt hinzufügen", exact: true }).press("Enter");
    const last = expectedSteps.length + 1;
    await page.getByRole("textbox", { name: `Schritt ${last}`, exact: true }).fill(newStep);
    await page.getByRole("button", { name: `Schritt ${last}: Nach oben`, exact: true }).press("Enter");
    const focus = page.getByRole("button", { name: `Schritt ${last - 1}: Nach oben`, exact: true });
    assert(await focus.evaluate(el => el === document.activeElement));
    const ordered = [...expectedSteps.slice(0, -1), newStep, expectedSteps.at(-1)];
    const preview = page.locator("#preview-steps li");
    assert.deepEqual(await preview.allTextContents(), ordered);
    assert.deepEqual(await original.allTextContents(), expectedSteps);

    await page.getByRole("button", { name: "Kopie lokal speichern", exact: true }).click();
    await page.getByText("Kopie lokal gespeichert.", { exact: true }).waitFor();
    await page.reload();
    await select.selectOption(template);
    assert.equal(await title.inputValue(), exampleTitle);
    assert.deepEqual(await preview.allTextContents(), ordered);
    assert.deepEqual(await page.evaluate(() => [window.innerWidth, document.documentElement.scrollWidth]), [320, 320]);

    await page.getByRole("button", { name: "A4 drucken / PDF", exact: true }).click();
    assert.equal(await page.evaluate(() => window.testPrintCount), 1);
    const pending = page.waitForEvent("download", { timeout: 10000 });
    await page.getByRole("button", { name: "DOCX herunterladen", exact: true }).click();
    const download = await pending;
    const docx = join(temp, "routine.docx");
    await download.saveAs(docx);
    execFileSync("python3", [join(__dirname, "check-docx.py"), docx, JSON.stringify([exampleTitle, ...ordered])],
      { stdio: "inherit", timeout: 10000 });

    assert.deepEqual(errors, []);
    assert.deepEqual(unexpected, []);
    console.log(`PASS: ${name} ${browser.version()}, 320 CSS px, loopback only, keyboard order/focus, copy re-open, real DOCX, print handoff only.`);
  } finally {
    try { await browser?.close(); }
    finally {
      if (server.listening) await new Promise(resolve => server.close(resolve));
      rmSync(temp, { recursive: true, force: true });
    }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
