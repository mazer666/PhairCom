const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { once } = require("node:events");
const { readFileSync, mkdtempSync, rmSync } = require("node:fs");
const http = require("node:http");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { chromium, firefox, webkit } = require("playwright");

(async () => {
  const [name, assetPath, mode] = process.argv.slice(2);
  assert(["chromium", "firefox", "webkit"].includes(name) && assetPath &&
    (mode === undefined || mode === "--touch"),
    "Usage: node browser-engine-smoke.cjs <chromium|firefox|webkit> <staged-public-demo.html> [--touch]");
  const touchMode = mode === "--touch";
  assert(!touchMode || name !== "firefox",
    "Touch mode is not supported in Firefox because Playwright isMobile is unsupported.");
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
    const contextOptions = {
      viewport: { width: 320, height: 660 },
      serviceWorkers: "block"
    };
    if (touchMode) {
      contextOptions.hasTouch = true;
      contextOptions.isMobile = true;
    }
    const context = await browser.newContext(contextOptions);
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
      window.__testTouchEndCounts = Object.create(null);
      document.addEventListener("touchend", event => {
        if (!event.isTrusted) return;
        const target = event.target instanceof Element ? event.target : null;
        const button = target?.closest("button[data-test-touch-command]");
        const command = button?.getAttribute("data-test-touch-command");
        if (command) {
          window.__testTouchEndCounts[command] = (window.__testTouchEndCounts[command] || 0) + 1;
        }
      }, true);
    });

    const assertNoHorizontalOverflow = async () => {
      assert.deepEqual(
        await page.evaluate(() => [window.innerWidth, document.documentElement.scrollWidth]),
        [320, 320],
        "The 320 CSS px viewport must not have horizontal overflow"
      );
    };

    const counts = () => page.evaluate(() => ({ ...window.__testTouchEndCounts }));

    const tapCommand = async (locator, command) => {
      const metrics = await locator.evaluate((element, command) => {
        element.setAttribute("data-test-touch-command", command);
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return {
          width: rect.width,
          height: rect.height,
          visibility: style.visibility,
          pointerEvents: style.pointerEvents
        };
      }, command);
      assert.equal(metrics.visibility, "visible", `${command} must be visible`);
      assert.notEqual(metrics.pointerEvents, "none", `${command} must accept pointer input`);
      assert(metrics.width >= 44 && metrics.height >= 44,
        `${command} tap target must be at least 44x44 CSS px; got ${metrics.width}x${metrics.height}`);
      await locator.tap();
      await page.waitForFunction(
        name => window.__testTouchEndCounts[name] === 1,
        command,
        { timeout: 7500 }
      );
    };

    assert.equal((await page.goto(address)).status(), 200);
    assert(await page.getByText("Öffentliche Demo · Vorabversion", { exact: true }).isVisible());
    const select = page.getByRole("combobox", { name: "Vorlage", exact: true });
    const template = await select.getByRole("option", { name: "Auf die Toilette gehen", exact: true }).getAttribute("value");
    assert(template);
    await select.selectOption(template);
    const original = page.locator("#original-steps li");
    const expectedSteps = await original.allTextContents();
    assert(expectedSteps.length > 1 && expectedSteps.length < 16);
    const copyButton = page.getByRole("button", { name: "Vorlage kopieren", exact: true });
    if (touchMode) await tapCommand(copyButton, "copy");
    else await copyButton.click();
    const title = page.getByRole("textbox", { name: "Titel", exact: true });
    const exampleTitle = "Testroutine fürs WC – Übung";
    const newStep = "Noch einmal nachsehen";
    await title.fill(exampleTitle);
    const addButton = page.getByRole("button", { name: "Schritt hinzufügen", exact: true });
    if (touchMode) await tapCommand(addButton, "add");
    else await addButton.press("Enter");
    const last = expectedSteps.length + 1;
    await page.getByRole("textbox", { name: `Schritt ${last}`, exact: true }).fill(newStep);
    const moveUp = page.getByRole("button", { name: `Schritt ${last}: Nach oben`, exact: true });
    if (touchMode) await tapCommand(moveUp, "reorder");
    else await moveUp.press("Enter");
    if (!touchMode) {
      const focus = page.getByRole("button", { name: `Schritt ${last - 1}: Nach oben`, exact: true });
      assert(await focus.evaluate(el => el === document.activeElement));
    }
    const ordered = [...expectedSteps.slice(0, -1), newStep, expectedSteps.at(-1)];
    const preview = page.locator("#preview-steps li");
    assert.deepEqual(await preview.allTextContents(), ordered);
    assert.deepEqual(await original.allTextContents(), expectedSteps);

    const saveButton = page.getByRole("button", { name: "Kopie lokal speichern", exact: true });
    if (touchMode) await tapCommand(saveButton, "save");
    else await saveButton.click();
    await page.getByText("Kopie lokal gespeichert.", { exact: true }).waitFor();
    if (touchMode) assert.deepEqual(await counts(), { copy: 1, add: 1, reorder: 1, save: 1 });
    await page.reload();
    await select.selectOption(template);
    assert.equal(await title.inputValue(), exampleTitle);
    assert.deepEqual(await preview.allTextContents(), ordered);
    assert.deepEqual(await page.locator("#print-steps li").allTextContents(), ordered);
    await assertNoHorizontalOverflow();

    const printButton = page.getByRole("button", { name: "A4 drucken / PDF", exact: true });
    if (touchMode) await tapCommand(printButton, "print");
    else await printButton.click();
    assert.equal(await page.evaluate(() => window.testPrintCount), 1);
    const downloadButton = page.getByRole("button", { name: "DOCX herunterladen", exact: true });
    const [download] = await Promise.all([
      page.waitForEvent("download", { timeout: 10000 }),
      touchMode ? tapCommand(downloadButton, "download") : downloadButton.click()
    ]);
    const docx = join(temp, "routine.docx");
    await download.saveAs(docx);
    execFileSync("python3", [join(__dirname, "check-docx.py"), docx, JSON.stringify([exampleTitle, ...ordered])],
      { stdio: "inherit", timeout: 10000 });

    await assertNoHorizontalOverflow();
    if (touchMode) {
      assert.deepEqual(await counts(), { print: 1, download: 1 });
    } else {
      assert.deepEqual(await counts(), {});
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(unexpected, []);
    const inputEvidence = touchMode
      ? "TAP, trusted touchend=6 (copy/add/reorder/save/print/download), tap targets >=44 CSS px"
      : "keyboard, touchend=0";
    console.log(`PASS: ${name} ${browser.version()}, 320 CSS px, loopback only, ${inputEvidence}, copy re-open, exact A4 order after reload, real DOCX text, print handoff only.`);
  } finally {
    try { await browser?.close(); }
    finally {
      if (server.listening) await new Promise(resolve => server.close(resolve));
      rmSync(temp, { recursive: true, force: true });
    }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });