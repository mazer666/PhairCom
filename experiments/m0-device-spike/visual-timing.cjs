"use strict";

// Synthetic diagnostic only. Both timestamps use the browser's monotonic clock.
const assert = require("node:assert/strict");
const os = require("node:os");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
const { chromium, webkit } = require("playwright");

const engine = process.env.PHAIRCOM_BROWSER_ENGINE || "chromium";
const executables = {
  chromium: process.env.CHROMIUM_EXECUTABLE,
  webkit: process.env.WEBKIT_EXECUTABLE,
};
const viewport = { width: 390, height: 844 };
const words = ["Nein", "Stopp", "Hilfe", "Pause", "Pause"];
const warmup = 10;
const attempts = 100;
const rank = (sorted, p) => sorted[Math.ceil(sorted.length * p) - 1];

async function run() {
  assert(["chromium", "webkit"].includes(engine), "Choose chromium or webkit");
  const browser = await (engine === "webkit" ? webkit : chromium).launch({
    executablePath: executables[engine],
    ...(engine === "chromium" ? { args: ["--no-sandbox"] } : {}),
  });
  const samples = [], failures = [];
  try {
    const page = await browser.newPage({ viewport, serviceWorkers: "block" });
    await page.route(/^https?:\/\//, route => route.abort());
    await page.goto(pathToFileURL(join(__dirname, "index.html")).href);
    const output = page.locator("#utterance");
    await output.waitFor({ state: "visible" });
    await page.evaluate(() => {
      const node = document.querySelector("#utterance-text");
      window.visualTrial = null;
      document.addEventListener("click", event => {
        if (!window.visualTrial) return;
        const trial = window.visualTrial;
        trial.clicks++;
        if (trial.clicks !== 1) return;
        trial.target = event.target.closest(".board button")?.textContent;
        trial.trusted = event.isTrusted;
        trial.start = performance.now();
        requestAnimationFrame(() => requestAnimationFrame(() => {
          trial.frame = performance.now();
        }));
      }, { capture: true });
      new MutationObserver(records => {
        if (window.visualTrial) window.visualTrial.changes += records.length;
      }).observe(node, { childList: true });
    });
    for (let i = 0; i < warmup + attempts; i++) {
      const word = words[i % words.length];
      try {
        await page.evaluate(() => { window.visualTrial = { clicks: 0, changes: 0 }; });
        await page.getByRole("button", { name: word, exact: true }).click({ timeout: 5000 });
        await page.waitForFunction(() => Number.isFinite(window.visualTrial.frame), null, { timeout: 2000 });
        const trial = await page.evaluate(() => window.visualTrial);
        assert.equal(trial.trusted, true, "untrusted activation");
        assert.equal(trial.target, word);
        assert.equal(trial.clicks, 1, "duplicate activation");
        assert.equal(trial.changes, 1, "missing or duplicate output update");
        assert.equal(await output.textContent(), word);
        assert(await output.isVisible());
        const duration = trial.frame - trial.start;
        assert(Number.isFinite(duration) && duration >= 0);
        if (i >= warmup) samples.push(duration);
      } catch (error) {
        failures.push({ phase: i < warmup ? "warmup" : "recorded", attempt: i + 1, word, error: error.message });
        // Do not continue with instrumentation callbacks from an invalid trial.
        break;
      }
    }
    const sorted = [...samples].sort((a, b) => a - b);
    const valid = failures.length === 0 && sorted.length === attempts;
    console.log(JSON.stringify({
      task: "B1 synthetic board click to subsequent frame (not observed screen paint)",
      engine, browser: browser.version(), os: os.platform(), arch: os.arch(), viewport, warmup,
      plannedAttempts: attempts, validSamples: samples.length, failures,
      milliseconds: valid ? { p50: rank(sorted, .5), p95: rank(sorted, .95), worst: sorted.at(-1), samples } : null,
    }));
    if (!valid) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
