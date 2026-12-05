"use strict";

// This function can run in a blank, isolated browser document or a Node fixture.
// Report a class only. Never return voice names or invoke synthesis.
async function observeVoices(timeoutMs) {
  let api;
  try {
    api = globalThis.speechSynthesis;
    if (typeof api?.getVoices !== "function") return "api-unavailable";
    if (typeof api.addEventListener !== "function" ||
        typeof api.removeEventListener !== "function") return "inventory-indeterminate";
  } catch {
    return "inventory-indeterminate";
  }

  return new Promise(resolve => {
    let timer;
    function finish(outcome) {
      clearTimeout(timer);
      api.removeEventListener("voiceschanged", changed);
      resolve(outcome);
    }
    function classify() {
      try {
        const voices = Array.from(api.getVoices());
        if (!voices.length) return "inventory-empty-unconfirmed";
        const matches = voices.filter(voice => /^de(?:-|$)/i.test(voice.lang));
        if (matches.some(voice => voice.localService === true)) return "german-local-reported";
        if (!matches.length) return "german-not-listed";
        return matches.every(voice => voice.localService === false)
          ? "german-remote-only-reported" : "german-locality-indeterminate";
      } catch {
        return "inventory-indeterminate";
      }
    }
    function changed() {
      const current = classify();
      if (current === "german-local-reported") finish(current);
    }
    try {
      api.addEventListener("voiceschanged", changed);
      timer = setTimeout(() => finish(classify()), timeoutMs);
      changed();
    } catch {
      clearTimeout(timer);
      resolve("inventory-indeterminate");
    }
  });
}

module.exports = { observeVoices };

if (require.main === module) {
  run().catch(error => { console.error(error); process.exitCode = 1; });
}

async function run() {
  const assert = require("node:assert/strict");
  const { chromium, webkit } = require("playwright");
  const engine = process.env.PHAIRCOM_BROWSER_ENGINE || "chromium";
  const config = {
    chromium: [chromium, process.env.CHROMIUM_EXECUTABLE],
    webkit: [webkit, process.env.WEBKIT_EXECUTABLE],
  }[engine];
  assert(config, "Use chromium or webkit");
  const browser = await config[0].launch({ executablePath: config[1] });
  try {
    const page = await browser.newPage({ serviceWorkers:"block" });
    const outside = [];
    await page.route(/^https?:\/\//, route => {
      outside.push(route.request().url());
      return route.abort();
    });
    if (engine === "chromium") await page.context().setOffline(true);
    await page.goto("about:blank");
    const result = await page.evaluate(observeVoices, 1200);
    assert.deepEqual(outside, []);
    console.log(JSON.stringify({ engine, version:browser.version(), result }));
  } finally {
    await browser.close();
  }
}
