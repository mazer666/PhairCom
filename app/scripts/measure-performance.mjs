/**
 * Measures the performance of the browser profile against the budgets of
 * app/src/core/performance-budgets.ts (PERF-01).
 *
 * The script works without a network: it serves the built bundle from the
 * local directory app/dist-app on the loopback interface and drives it with
 * the Chromium of the machine, the same way the browser checks do it.
 *
 * The report is written to app/build/performance-report.json. The script
 * ends with the exit code 1 when a budget is not kept.
 *
 * Usage: npm run build && node scripts/measure-performance.mjs
 */

import { createServer } from "node:http";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import {
  PERFORMANCE_BUDGETS,
  checkPerformanceBudgets,
} from "../src/core/performance-budgets.ts";

const appRoot = fileURLToPath(new URL("../", import.meta.url));
const bundleRoot = join(appRoot, "dist-app");
const reportPath = join(appRoot, "build", "performance-report.json");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

/** The field of the measurement that belongs to a budget. */
const FIELDS = {
  "bundle-size": "bundleSizeKiB",
  "time-to-first-visible-field": "timeToFirstVisibleFieldMs",
  "time-to-first-possible-input": "timeToFirstPossibleInputMs",
  "visible-feedback-latency": "visibleFeedbackMs",
  "local-storage-footprint": "localStorageKiB",
};

/** The Chromium of the machine, or the one named by the environment. */
function findBrowser() {
  const candidates = [
    process.env.BROWSER_EXECUTABLE,
    "/usr/local/bin/chromium",
    "/usr/bin/chromium",
    "/usr/local/bin/google-chrome",
    "/usr/bin/google-chrome",
  ].filter((value) => typeof value === "string" && value.length > 0);
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }
  return undefined;
}

/** The size of every file of the built bundle, in bytes. */
async function sizeOfBundle(directory) {
  let total = 0;
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      continue;
    }
    const path = join(directory, entry.name);
    const info = await stat(path);
    total += info.size;
    files.push({ name: entry.name, bytes: info.size });
  }
  files.sort((left, right) => right.bytes - left.bytes);
  return { total, files };
}

/** Serves the built bundle on a free port of the loopback interface. */
function serve() {
  const server = createServer(async (request, response) => {
    const requested = normalize(decodeURIComponent((request.url || "/").split("?")[0]));
    const file = requested === "/" ? "index.html" : requested.replace(/^\/+/, "");
    try {
      const body = await readFile(join(bundleRoot, file));
      response.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
      response.end(body);
    } catch {
      response.writeHead(404).end("not found");
    }
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

/**
 * Records the moments of the first visible cell and of the first visible
 * feedback. The script runs in the page, before the application starts, so
 * no cell of the board can be missed.
 */
const OBSERVER = `
  window.__perf = { visible: null, input: null, feedback: null, painted: null };
  document.addEventListener("click", () => {
    if (window.__perf.input === null) {
      window.__perf.input = performance.now();
    }
  }, true);
  const poll = () => {
    if (window.__perf.visible === null) {
      const grid = document.getElementById("board-grid");
      const tile = grid === null ? null : grid.querySelector(".tile");
      if (tile !== null) {
        const box = tile.getBoundingClientRect();
        if (box.width > 0 && box.height > 0) {
          window.__perf.visible = performance.now();
          tile.click();
        }
      }
    }
    if (window.__perf.feedback === null) {
      const sentence = document.getElementById("sentence-text");
      if (sentence !== null && (sentence.textContent || "").trim() !== "") {
        window.__perf.feedback = performance.now();
        requestAnimationFrame(() => {
          window.__perf.painted = performance.now();
        });
      }
    }
    if (window.__perf.visible === null || window.__perf.painted === null) {
      setTimeout(poll, 4);
    }
  };
  poll();
`;

/** The measurements of one run of the browser profile. */
async function measure(page, port) {
  await page.addInitScript(OBSERVER);
  await page.goto("http://127.0.0.1:" + port + "/", { waitUntil: "load" });
  await page.waitForFunction(
    () => window.__perf.visible !== null && window.__perf.feedback !== null,
    null,
    { timeout: 15000 },
  );
  const marks = await page.evaluate(() => ({ ...window.__perf }));
  // The state of the application is written when a setting changes, so the
  // measurement of the local data follows a real write.
  await page.evaluate(() => {
    const theme = document.getElementById("settings-theme");
    if (theme === null) {
      throw new Error("missing element settings-theme");
    }
    theme.value = "graphit-kobalt";
    theme.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await page.waitForFunction(() => window.localStorage.length > 0, null, { timeout: 15000 });
  const storage = await page.evaluate(() => {
    let bytes = 0;
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      bytes += (key === null ? 0 : key.length) + (localStorage.getItem(key) || "").length;
    }
    return bytes;
  });
  const input = marks.input ?? marks.visible;
  const painted = marks.painted ?? marks.feedback;
  return {
    timeToFirstVisibleFieldMs: Math.round(marks.visible),
    timeToFirstPossibleInputMs: Math.round(painted),
    visibleFeedbackMs: Math.round(painted - input),
    localStorageBytes: storage,
  };
}

/** Rounds a byte count to KiB with two decimals. */
function toKiB(bytes) {
  return Math.round((bytes / 1024) * 100) / 100;
}

async function main() {
  const executablePath = findBrowser();
  if (executablePath === undefined) {
    console.error("no chromium found; the measurement needs a browser");
    process.exitCode = 2;
    return;
  }
  const bundle = await sizeOfBundle(bundleRoot);
  const { server, port } = await serve();
  const browser = await chromium.launch({ executablePath });
  let result;
  try {
    const context = await browser.newContext({ viewport: { width: 320, height: 680 } });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    result = await measure(page, port);
  } finally {
    await browser.close();
    server.close();
  }
  const measurement = {
    bundleSizeKiB: toKiB(bundle.total),
    timeToFirstVisibleFieldMs: result.timeToFirstVisibleFieldMs,
    timeToFirstPossibleInputMs: result.timeToFirstPossibleInputMs,
    visibleFeedbackMs: result.visibleFeedbackMs,
    localStorageKiB: toKiB(result.localStorageBytes),
  };
  const violations = checkPerformanceBudgets(measurement);
  const report = {
    measuredAt: new Date().toISOString(),
    system: {
      platform: process.platform,
      arch: process.arch,
      node: process.version,
      browser: executablePath,
    },
    bundle: { totalBytes: bundle.total, files: bundle.files },
    measurement,
    budgets: PERFORMANCE_BUDGETS,
    violations,
    note:
      "The values belong to the reference system above. The measurement on the named " +
      "minimum devices of D-009 is NOT RUN and is not replaced by these values.",
  };
  await mkdir(join(appRoot, "build"), { recursive: true });
  await writeFile(reportPath, JSON.stringify(report, null, 2) + "\n", "utf8");
  for (const budget of PERFORMANCE_BUDGETS) {
    const value = measurement[FIELDS[budget.name]];
    const state = value <= budget.value ? "ok  " : "FAIL";
    console.log(state + " " + budget.name + ": " + value + " " + budget.unit + " (limit " + budget.value + " " + budget.unit + ")");
  }
  console.log("\nreport: " + reportPath);
  if (violations.length > 0) {
    const lines = violations.map((entry) => entry.budget + ": " + entry.measured + " " + entry.unit + " over the limit of " + entry.limit + " " + entry.unit);
    console.error("\n" + lines.join("\n"));
    process.exitCode = 1;
  }
}

await main();
