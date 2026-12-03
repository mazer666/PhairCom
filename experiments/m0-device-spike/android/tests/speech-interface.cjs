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
    const page = await browser.newPage();
    await page.addInitScript(() => {
      window.calls = [];
      window.nextResult = "unavailable";
      window.__TAURI__ = {core:{invoke:async (command, args) => {
        window.calls.push({command, args});
        if (command === "speech_prepare") return "requested";
        if (command === "speech_stop") return "stopped";
        if (window.nextResult === "error") throw Error("mock platform failure");
        return window.nextResult;
      }}};
    });
    await page.goto(`http://127.0.0.1:${host.address().port}/`);
    const status = page.locator("#utterance");
    const voice = page.getByLabel("Lokale Stimme verwenden");
    const fallback = page.locator("#speech-state");
    const help = page.getByRole("button", {name:"Hilfe", exact:true});
    await help.focus();
    await help.press("Enter");
    assert.equal(await status.textContent(), "Hilfe");
    assert.deepEqual(await page.evaluate(() => calls), []);
    await voice.check();
    await help.focus();
    assert.deepEqual(await page.evaluate(() => calls), [{command:"speech_prepare", args:undefined}]);
    await help.press("Enter");
    await fallback.filter({hasText:"Keine Sprachausgabe"}).waitFor();
    assert.equal(await status.textContent(), "Hilfe");
    assert.deepEqual(await page.evaluate(() => calls.at(-1)), {command:"speak_slot", args:{slot:2}});
    await page.evaluate(() => { window.nextResult = "error"; });
    await help.press("Space");
    await fallback.filter({hasText:"Keine Sprachausgabe"}).waitFor();
    assert.equal(await status.textContent(), "Hilfe");
    await page.evaluate(() => { window.nextResult = "completed"; });
    await help.press("Enter");
    assert.equal(await fallback.textContent(), "");
    assert.equal(await status.textContent(), "Hilfe");
    await voice.uncheck();
    await help.press("Enter");
    assert.equal((await page.evaluate(() => calls.at(-1))).command, "speech_stop");
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), []);
    console.log("PASS: staged UI with simulated native bridge; default silent, no speech on focus, numeric slot only, visible fallback, repeat, disable without persistence.");
  } finally {
    await browser.close();
    if (host.listening) host.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
