"use strict";

const assert = require("node:assert/strict");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

async function run() {
  assert(process.argv.length === 3, "Supply one generated review-card HTML file");
  const engine = process.env.PHAIRCOM_BROWSER_ENGINE || "chromium";
  const config = {
    chromium: [chromium, process.env.CHROMIUM_EXECUTABLE],
    webkit: [webkit, process.env.WEBKIT_EXECUTABLE],
  }[engine];
  assert(config, "Use chromium or webkit");
  const browser = await config[0].launch({ executablePath: config[1] });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 600 }, deviceScaleFactor: 2 });
    const outside = [];
    await page.route(/^https?:\/\//, route => {
      outside.push(route.request().url());
      return route.abort();
    });
    if (engine === "chromium") await page.context().setOffline(true);
    await page.goto(pathToFileURL(resolve(process.argv[2])).href);
    const image = page.getByRole("img", { name: "Bildmotiv" });
    assert.equal(await page.locator("img").count(), 1);
    assert.deepEqual(await image.evaluate(node => [
      node.width, node.height, node.naturalWidth, node.naturalHeight,
    ]), [72, 72, 72, 72]);
    assert(await image.isVisible());
    assert.equal(await page.locator("body").innerText(), "");
    assert.equal(await page.locator("script, input, button, form, iframe, a").count(), 0);
    assert.deepEqual(outside, []);
    console.log(`PASS: ${engine}, one 72 px card, no visible hints, inputs or network`);
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
