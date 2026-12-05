"use strict";

// Test-only dependency; launch with Playwright available on Node's module path.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { chromium, firefox, webkit } = require("playwright");

const files = {
  "/": ["index.html", "text/html"],
  "/index.html": ["index.html", "text/html"],
  "/style.css": ["style.css", "text/css"],
  "/app.js": ["app.js", "text/javascript"],
  "/sw.js": ["sw.js", "text/javascript"],
};
const key = "phaircom.m0.theme.v1";

function applicationServer() {
  return http.createServer(async (req, res) => {
    const file = Object.hasOwn(files, req.url) && files[req.url];
    if (!file) return res.writeHead(404).end();
    res.writeHead(200, {"Content-Type":file[1], "Cache-Control":"no-store"});
    res.end(await fs.readFile(path.join(__dirname, file[0])));
  });
}

function luminance(text) {
  const values = text.match(/\d+/g).slice(0, 3).map(n => {
    const c = n / 255;
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  });
  return .2126 * values[0] + .7152 * values[1] + .0722 * values[2];
}

function contrast(a, b) {
  const levels = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (levels[0] + .05) / (levels[1] + .05);
}

async function checkThemes(page) {
  const theme = page.getByLabel("Design");
  assert.equal(await theme.inputValue(), "linen");
  const board = page.locator(".board button");
  const slots = () => board.evaluateAll(nodes => nodes.map(node => {
    const {x,y,width,height} = node.getBoundingClientRect();
    return [node.textContent,x,y,width,height];
  }));
  const original = await slots();
  assert.equal(original.length, 16);
  assert.deepEqual(original.slice(0, 4).map(s => s[0]), ["Nein","Stopp","Hilfe","Pause"]);
  assert(original.every(s => s[3] >= 44 && s[4] >= 44));
  await theme.focus();
  for (const id of ["light", "dark", "linen", "graphite", "contrast"]) {
    await theme.selectOption(id);
    assert.equal(await page.locator("html").getAttribute("data-theme"), id);
    assert(await theme.evaluate(node => node === document.activeElement));
    assert.deepEqual(await slots(), original);
    const pairs = await page.evaluate(() => {
      const tile = getComputedStyle(document.querySelector(".board button:not(.core)"));
      const core = getComputedStyle(document.querySelector(".board .core"));
      const canvas = getComputedStyle(document.body);
      const select = getComputedStyle(document.querySelector("#theme"));
      return [
        [tile.color, tile.backgroundColor, 4.5],
        [core.color, core.backgroundColor, 4.5],
        [canvas.color, canvas.backgroundColor, 4.5],
        [tile.borderTopColor, canvas.backgroundColor, 3],
        [core.backgroundColor, canvas.backgroundColor, 3],
        [select.outlineColor, canvas.backgroundColor, 3],
      ];
    });
    for (const [a,b,min] of pairs) assert(contrast(a,b) >= min, `${id}: ${a} vs ${b}`);
  }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
}

async function checkVisualOutput(page) {
  const help = page.getByRole("button", {name:"Hilfe", exact:true});
  await help.focus();
  await help.press("Enter");
  const status = page.locator("#utterance");
  assert.equal(await status.textContent(), "Hilfe");
  const stableTextContainer = page.locator("#utterance-text");
  const firstText = await stableTextContainer.evaluateHandle(node => node.firstChild);
  const originalContainer = await stableTextContainer.elementHandle();
  await help.press("Space");
  assert.equal(await status.textContent(), "Hilfe");
  assert(await firstText.evaluate(node => !node.isConnected));
  await firstText.dispose();
  assert(await originalContainer.evaluate(node => node === document.querySelector("#utterance-text")));
  await originalContainer.dispose();
  await stableTextContainer.evaluate(node => {
    window.testActivationCount = 0;
    new MutationObserver(records => { window.testActivationCount += records.length; })
      .observe(node, { childList: true });
  });
  const activationCount = () => page.evaluate(() => window.testActivationCount);
  let count = await activationCount();
  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  assert.equal(await activationCount() - count, 1, "A held Enter must activate the tile only once");
  assert(await help.evaluate(node => node === document.activeElement));
  assert.equal(await status.textContent(), "Hilfe");

  count = await activationCount();
  await help.press("Enter");
  await help.press("Enter");
  await help.press("Space");
  await help.click();
  await help.evaluate(button => button.click());
  assert.equal(await activationCount() - count, 5, "Discrete repeats, Space, and click activation must still work");
  await page.keyboard.press("Tab");
  assert(await page.getByRole("button", {name:"Pause", exact:true}).evaluate(node => node === document.activeElement));
  assert.equal(await activationCount() - count, 5, "Moving focus must not activate a tile");

  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), [key]);
}

async function checkLargeText(page) {
  const size = page.viewportSize();
  try {
    await page.setViewportSize({ width: 320, height: 740 });
    const grid = () => page.locator(".board button").evaluateAll(buttons => buttons.map(button => {
      const rect = button.getBoundingClientRect();
      return { label: button.textContent, left: rect.left, top: rect.top, right: rect.right,
        width: rect.width, height: rect.height, font: Number.parseFloat(getComputedStyle(button).fontSize),
        fits: button.scrollWidth <= button.clientWidth && button.scrollHeight <= button.clientHeight };
    }));
    const normal = await grid();
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    const enlarged = await grid();
    assert.equal(enlarged.length, 16);
    assert.deepEqual(enlarged.map(t => t.label), normal.map(t => t.label));
    assert.deepEqual(enlarged.slice(0, 4).map(t => t.label), ["Nein", "Stopp", "Hilfe", "Pause"]);
    const columns = [...new Set(enlarged.map(t => t.left))].sort((a, b) => a - b);
    const rows = [...new Set(enlarged.map(t => t.top))].sort((a, b) => a - b);
    assert.equal(columns.length, 4);
    assert.equal(rows.length, 4);
    assert(enlarged.every((t, i) => t.left === columns[i % 4] && t.top === rows[Math.floor(i / 4)]));
    assert(enlarged.every((t, i) => t.width >= 44 && t.height >= 44 &&
      t.left >= 0 && t.right <= 320 && t.font >= 2 * normal[i].font - 0.1 && t.fits));
    const layout = await page.evaluate(() => {
      const viewport = document.documentElement.clientWidth;
      const scrollWidth = document.documentElement.scrollWidth;
      const selectable = document.querySelector("#theme").getBoundingClientRect();
      if (scrollWidth === viewport) return {viewport, scrollWidth, selectableWidth:selectable.width};
      const overflowing = [...document.querySelectorAll("body *:not(script)")].flatMap(element => {
        const {left, right, width} = element.getBoundingClientRect();
        const ownOverflow = element.scrollWidth - element.clientWidth;
        return width > 0 && (left < -0.5 || right > viewport + 0.5 || ownOverflow > 1)
          ? [{node:element.localName, id:element.id, classes:element.getAttribute("class"),
              left, right, ownOverflow}] : [];
      });
      return {viewport, scrollWidth, selectableWidth:selectable.width, overflowing};
    });
    assert.equal(layout.viewport, 320, "The large-text check must use 320 CSS px");
    assert.equal(layout.scrollWidth, 320, JSON.stringify(layout));
    assert(layout.selectableWidth >= 44, "Theme picker must remain reachable");
    await page.getByLabel("Design").focus();
    for (const label of ["Nein", "Stopp", "Hilfe", "Pause"]) {
      await page.keyboard.press("Tab");
      const tile = page.getByRole("button", { name: label, exact: true });
      assert(await tile.evaluate(node => node === document.activeElement));
    }
    await page.keyboard.press("Space");
    assert.equal(await page.locator("#utterance").textContent(), "Pause");
  } finally {
    await page.evaluate(() => { document.documentElement.style.removeProperty("font-size"); });
    await page.setViewportSize(size);
  }
}

async function checkTouch(page) {
  await page.evaluate(() => {
    window.__phaircomTouch = { pointers: 0, pointerType: "", utterances: 0 };
    document.querySelector(".board").addEventListener("pointerdown", event => {
      if (event.pointerType === "touch") {
        window.__phaircomTouch.pointers++;
        window.__phaircomTouch.pointerType = event.pointerType;
      }
    }, true);
    new MutationObserver(records => {
      window.__phaircomTouch.utterances += records.length;
    }).observe(document.querySelector("#utterance-text"), { childList: true });
  });

  const status = page.locator("#utterance");
  const tap = async label => {
    const before = await page.evaluate(() => ({ ...window.__phaircomTouch }));
    await page.getByRole("button", { name: label, exact: true }).tap();
    const after = await page.evaluate(() => ({ ...window.__phaircomTouch }));
    assert.equal(after.pointers, before.pointers + 1, "one touch pointerdown per tap");
    assert.equal(after.pointerType, "touch");
    assert.equal(after.utterances, before.utterances + 1, "one utterance per touch");
    assert.equal(await status.textContent(), label);
  };

  for (const label of ["Nein", "Stopp", "Hilfe", "Pause"]) await tap(label);
  await tap("Hilfe");
  await tap("Hilfe"); // Intentional repeat of the same tile.
}

async function checkPrint(page) {
  await page.emulateMedia({media:"print"});
  assert(!(await page.getByLabel("Design").isVisible()));
  assert(!(await page.locator("#utterance").isVisible()));
  assert.equal(await page.locator(".board .core").first().evaluate(n => getComputedStyle(n).color), "rgb(0, 0, 0)");
  if (process.env.PHAIRCOM_PRINT_PDF) await page.pdf({path:process.env.PHAIRCOM_PRINT_PDF, preferCSSPageSize:true});
  await page.emulateMedia({media:"screen"});
}

async function measurePreparedRestarts({browser, engine, userAgent, profile, options, url, server}) {
  const planned = 20;
  const attempts = [];
  for (let i = 1; i <= planned; i++) {
    assert(!server.listening, "The benchmark origin must stay stopped");
    let context, stage = "process launch";
    const start = performance.now();
    const elapsed = () => Math.round(performance.now()-start);
    const milestones = {};
    try {
      context = await browser.launchPersistentContext(profile, {...options, timeout:8000});
      milestones.processReady = elapsed();
      if (engine === "chromium") await context.setOffline(true);
      const page = context.pages()[0];
      page.setDefaultTimeout(5000);
      stage = "navigation";
      await page.goto(url, {timeout:8000});
      milestones.navigationReady = elapsed();
      stage = "service-worker controller";
      await page.waitForFunction(() => navigator.serviceWorker.controller?.state === "activated");
      milestones.controllerReady = elapsed();
      stage = "core action";
      const output = page.locator("#utterance");
      assert.equal(await output.textContent(), "");
      const tile = page.getByRole("button", {name:"Nein", exact:true});
      await tile.click();
      assert.equal(await output.textContent(), "Nein");
      assert(await output.isVisible());
      attempts.push({index:i, status:"PASS", ms:elapsed(), milestones});
    } catch (error) {
      attempts.push({index:i, status:"FAIL", stage, ms:elapsed(), milestones,
        reason:error.message.split("\n")[0]});
    } finally {
      if (context) await context.close();
    }
    // A consistently unavailable profile is a useful diagnostic, not a reason to burn time.
    if (attempts.filter(attempt => attempt.status === "FAIL").length >= 3) break;
  }
  const times = attempts.filter(attempt => attempt.status === "PASS").map(attempt => attempt.ms).sort((a,b) => a-b);
  const rank = q => times[Math.ceil(times.length*q)-1];
  const failed = attempts.length - times.length;
  console.log("B3_DIAGNOSTIC " + JSON.stringify({
    engine, userAgent, os:os.platform(), arch:os.arch(), viewport:options.viewport,
    planned, attempts, failed, unrun:planned-attempts.length,
    successfulOnlyMs:times.length ? {p50:rank(.5),p95:rank(.95),worst:times.at(-1)} : null,
  }));
  assert.equal(times.length, planned, "All planned stopped-origin trials must complete");
}

async function run() {
  const engine = process.env.PHAIRCOM_BROWSER_ENGINE || "chromium";
  const browser = new Map([["chromium", chromium], ["firefox", firefox], ["webkit", webkit]]).get(engine);
  if (!browser) throw new Error('PHAIRCOM_BROWSER_ENGINE must be "chromium", "firefox", or "webkit"');
  if (engine !== "chromium" && process.env.PHAIRCOM_PRINT_PDF) {
    throw new Error("PHAIRCOM_PRINT_PDF requires Chromium");
  }
  const executablePath = {
    chromium: process.env.CHROMIUM_EXECUTABLE,
    firefox: process.env.FIREFOX_EXECUTABLE,
    webkit: process.env.WEBKIT_EXECUTABLE,
  }[engine];
  const profile = await fs.mkdtemp(path.join(os.tmpdir(), "phaircom-smoke-"));
  const server = applicationServer();
  const options = {executablePath:executablePath || undefined, viewport:{width:390,height:844}, headless:true};
  let context;
  try {
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    const url = `http://127.0.0.1:${server.address().port}/`;
    context = await browser.launchPersistentContext(profile, options);
    let page = context.pages()[0];
    const userAgent = await page.evaluate(() => navigator.userAgent);
    console.log(engine, userAgent);
    const initialDocument = await page.goto(url);
    assert.equal(await initialDocument.headerValue("cache-control"), "no-store");
    await page.locator("#offline-state").filter({hasText:"Für den Offline-Start"}).waitFor();
    await checkThemes(page);
    console.log("PASS: 5 themes, fixed 4×4 slots, 44 px, focus and selected static contrast pairs");
    await checkVisualOutput(page);
    console.log("PASS: keyboard visual output, deliberate repeat, no saved utterance");
    await checkLargeText(page);
    console.log("PASS: 200% root text size at 320 CSS px, stable slots and keyboard path");
    await checkPrint(page);
    console.log("PASS: grayscale print CSS with settings and utterance hidden");
    await context.close();
    context = undefined;
    await new Promise(resolve => server.close(resolve));
    if (process.env.PHAIRCOM_RESTART_TIMING === "1") {
      await measurePreparedRestarts({browser, engine, userAgent, profile, options, url, server});
      return;
    }
    context = await browser.launchPersistentContext(profile, options);
    // The local origin is stopped for every run. Only Chromium additionally
    // simulates browser offline mode; this can block WPE service-worker navigation.
    assert(!server.listening, "Offline restart requires a stopped origin");
    if (engine === "chromium") await context.setOffline(true);
    page = context.pages()[0];
    await page.goto(url);
    await page.waitForFunction(() => navigator.serviceWorker.controller?.state === "activated", null, {timeout: 10000});
    assert.equal(await page.getByLabel("Design").inputValue(), "contrast");
    assert.equal(await page.locator("#utterance").textContent(), "");
    const no = page.getByRole("button", {name:"Nein", exact:true});
    if (engine === "firefox") await no.press("Enter");
    else await no.click();
    assert.equal(await page.locator("#utterance").textContent(), "Nein");
    console.log("PASS: prepared offline cold start after browser restart with server stopped");
    await page.evaluate(k => localStorage.setItem(k, "invalid"), key);
    await page.reload();
    assert.equal(await page.getByLabel("Design").inputValue(), "linen");
    await context.close();
    context = undefined;
    context = await browser.launchPersistentContext(profile, { ...options, viewport:{width:320,height:740}, hasTouch:engine !== "firefox" });
    await context.addInitScript(() => Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("Test", "SecurityError"); },
    }));
    if (engine === "chromium") await context.setOffline(true);
    page = context.pages()[0];
    await page.goto(url);
    assert.equal(await page.evaluate(() => {
      try { void window.localStorage; return false; }
      catch (error) { return error.name === "SecurityError"; }
    }), true, "Storage-denial fixture must be active");
    await page.getByLabel("Design").selectOption("light");
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
    assert(await page.locator("#theme-state").isVisible());
    const stop = page.getByRole("button", {name:"Stopp", exact:true});
    if (engine === "firefox") await stop.press("Enter");
    else await stop.click();
    assert.equal(await page.locator("#utterance").textContent(), "Stopp");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    console.log("PASS: safe theme fallback; blocked storage leaves design & communication usable at 320 px");
    assert(!server.listening, "Touch path must run with the local origin stopped");
    if (engine === "firefox") {
      console.log("NOT RUN: touch emulation is outside the Firefox keyboard profile");
    } else {
      await checkTouch(page);
      console.log("PASS: each of the four core tiles and a deliberate repeat emit one update per touch");
    }
  } finally {
    if (context) await context.close();
    if (server.listening) server.close();
    await fs.rm(profile, {recursive:true, force:true});
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
