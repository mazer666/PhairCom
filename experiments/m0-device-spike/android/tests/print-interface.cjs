"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

const files = {
  "/": ["index.html", "text/html"],
  "/app.js": ["app.js", "text/javascript"],
  "/style.css": ["style.css", "text/css"],
  "/speech.js": ["speech.js", "text/javascript"],
  "/print.js": ["print.js", "text/javascript"],
};

async function run() {
  const host = http.createServer(async (req, res) => {
    const file = Object.hasOwn(files, req.url) && files[req.url];
    if (!file) return res.writeHead(404).end();
    res.writeHead(200, {"Content-Type": file[1]});
    res.end(await fs.readFile(path.join(__dirname, "..", "dist", file[0])));
  });
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE || undefined});
  try {
    await new Promise(resolve => host.listen(0, "127.0.0.1", resolve));
    const page = await browser.newPage({viewport:{width:390,height:844}, isMobile:true, hasTouch:true});
    const external = [];
    const url = `http://127.0.0.1:${host.address().port}/`;
    await page.route("**/*", route => {
      if (route.request().url().startsWith(url)) return route.continue();
      external.push(route.request().url());
      return route.abort();
    });
    await page.addInitScript(() => {
      window.calls = [];
      window.printer = "open";
      window.__TAURI__ = {core:{invoke:async (...args) => {
        window.calls.push(args);
        if (window.printer === "error") throw Error("mock platform failure");
        if (window.printer === "wait") return new Promise(resolve => { window.completePrint = resolve; });
        return "dialog-requested";
      }}};
    });
    await page.goto(url);
    const print = page.getByRole("button", {name:"A4 drucken"});
    const utterance = page.locator("#utterance");
    const printStatus = page.locator("#print-state");
    assert.ok((await print.boundingBox()).height >= 44);
    await print.evaluate(node => node.click());
    await print.focus();
    await page.locator("#theme").selectOption("dark");
    await page.getByRole("button", {name:"Hilfe", exact:true}).tap();
    assert.equal(await utterance.textContent(), "Hilfe");
    assert.deepEqual(await page.evaluate(() => calls), []);
    await page.evaluate(() => { window.printer = "wait"; });
    await print.press("Enter");
    assert.equal(await print.getAttribute("aria-disabled"), "true");
    await print.press("Space");
    assert.deepEqual(await page.evaluate(() => calls), [["open_a4_print"]]);
    await page.evaluate(() => window.completePrint("dialog-requested"));
    await printStatus.filter({hasText:"Druckdialog angefordert"}).waitFor();
    assert.equal(await utterance.textContent(), "Hilfe");
    await page.evaluate(() => { window.printer = "error"; });
    await print.tap();
    await printStatus.filter({hasText:"Druckdialog nicht verfügbar"}).waitFor();
    await page.getByRole("button", {name:"Pause", exact:true}).tap();
    assert.equal(await utterance.textContent(), "Pause");
    assert.deepEqual(await page.evaluate(() => calls), [["open_a4_print"], ["open_a4_print"]]);
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), ["phaircom.m0.theme.v1"]);
    assert.deepEqual(external, []);
    console.log("PASS: explicit keyboard/touch only, 44 px, argument-free IPC, double-activation guard, visible fallback, unchanged board and no external requests.");
  } finally {
    await browser.close();
    if (host.listening) host.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
