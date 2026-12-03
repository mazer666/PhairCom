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
};

async function run() {
  const host = http.createServer(async (req, res) => {
    const file = Object.hasOwn(files, req.url) && files[req.url];
    if (!file) return res.writeHead(404).end();
    res.writeHead(200, {"Content-Type": file[1]});
    res.end(await fs.readFile(path.join(__dirname, "dist", file[0])));
  });
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE || undefined});
  try {
    await new Promise(resolve => host.listen(0, "127.0.0.1", resolve));
    const page = await browser.newPage({viewport:{width:900,height:720}});
    const url = `http://127.0.0.1:${host.address().port}/`;
    const requests = [];
    page.on("request", req => requests.push(req.url()));
    await page.goto(url);
    const buttons = page.getByRole("group", {name:"Kommunikationstafel"}).getByRole("button");
    const labels = await buttons.allTextContents();
    assert.equal(labels.length, 16);
    assert.deepEqual(labels.slice(0,4), ["Nein", "Stopp", "Hilfe", "Pause"]);
    const theme = page.getByLabel("Design");
    const utterance = page.locator("#utterance");
    const help = buttons.getByText("Hilfe", {exact:true});
    for (const choice of ["light", "dark", "linen", "graphite", "contrast"]) {
      await theme.selectOption(choice);
      assert.deepEqual(await buttons.allTextContents(), labels);
      await help.press("Enter");
      assert.equal(await utterance.textContent(), "Hilfe");
    }
    await page.reload();
    assert.equal(await theme.inputValue(), "contrast");
    assert.equal(await utterance.textContent(), "");
    assert.match(await page.locator("#offline-state").textContent(), /Desktop-Test-App/);
    assert.ok(requests.every(req => [url, url + "app.js", url + "style.css"].includes(req)));
    assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0);
    assert.equal(await page.evaluate(() => typeof window.__TAURI__), "undefined");
    console.log("PASS: staged desktop resources, 5 themes, 16 stable slots, keyboard communication, theme reload, no speech-state persistence, external request or service worker.");
  } finally {
    await browser.close();
    if (host.listening) host.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
