/**
 * Measures the communication board on narrow screens (issue #32).
 *
 * The script serves the built bundle from the local directory app/dist-app
 * on the loopback interface and drives it with the Chromium of the machine,
 * the same way the browser checks do it.
 *
 * For every combination of theme, orientation and root text size it
 * records:
 * - the width of the document against the width of the viewport,
 * - the elements that reach over the right edge of the viewport,
 * - the box of each of the four core cells (Nein, Stopp, Hilfe, Pause) with
 *   the size of its label and the check for a truncated text.
 *
 * The report is written to app/build/narrow-board-report.json.
 *
 * Usage: npm run build && node scripts/measure-narrow-board.mjs
 */

import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const appRoot = fileURLToPath(new URL("../", import.meta.url));
const bundleRoot = join(appRoot, "dist-app");
const reportPath = join(appRoot, "build", "narrow-board-report.json");

/** The themes of the decision D-030. */
const THEMES = ["hell", "dunkel", "leinen-petrol", "graphit-kobalt", "kontrast-plus"];

/** The slots of the four core utterances on every board (D-023). */
const CORE_SLOTS = ["K-01", "K-02", "K-03", "K-04"];

/** The orientations that are measured. */
const ORIENTATIONS = [
  { name: "portrait", width: 320, height: 680 },
  { name: "landscape", width: 680, height: 320 },
];

/** The root text sizes that are measured. */
const TEXT_SCALES = [
  { name: "100%", percent: 100 },
  { name: "200%", percent: 200 },
];

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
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

/** A short name of an element for the report. */
function describe(element) {
  const id = element.id === "" ? "" : "#" + element.id;
  const cls = element.className === undefined || element.className === "" ? "" : "." + String(element.className).trim().split(/\s+/).join(".");
  return element.tagName.toLowerCase() + id + cls;
}

/** Measures the page in the browser and returns the numbers of the report. */
async function measure(page, theme, orientation, scale) {
  await page.evaluate((value) => {
    document.documentElement.dataset["theme"] = value;
  }, theme);
  await page.addStyleTag({ content: "html { font-size: " + scale.percent + "%; }" });
  await page.waitForTimeout(200);
  return page.evaluate((slots) => {
    const round = (value) => Math.round(value * 100) / 100;
    const describe = (element) => {
      const id = element.id === "" ? "" : "#" + element.id;
      const cls = element.className === undefined || element.className === ""
        ? ""
        : "." + String(element.className).trim().split(/\s+/).join(".");
      return element.tagName.toLowerCase() + id + cls;
    };
    const root = document.documentElement;
    const clientWidth = root.clientWidth;
    const boxes = [];
    for (const slot of slots) {
      const tile = document.getElementById("tile-" + slot);
      if (tile === null) {
        boxes.push({ slot, present: false });
        continue;
      }
      const rect = tile.getBoundingClientRect();
      const label = tile.querySelector(".tile-label");
      const labelRect = label === null ? null : label.getBoundingClientRect();
      const style = window.getComputedStyle(tile);
      boxes.push({
        slot,
        present: true,
        text: tile.textContent.trim(),
        x: round(rect.x),
        y: round(rect.y),
        width: round(rect.width),
        height: round(rect.height),
        right: round(rect.right),
        insideViewportWidth: rect.left >= -0.5 && rect.right <= clientWidth + 0.5,
        hitTargetOk: rect.width >= 44 && rect.height >= 44,
        overflowX: style.overflowX,
        labelWidth: labelRect === null ? null : round(labelRect.width),
        labelHeight: labelRect === null ? null : round(labelRect.height),
        labelTruncated: label === null
          ? false
          : label.scrollWidth > label.clientWidth + 1 || label.scrollHeight > label.clientHeight + 1,
        gridColumn: tile.style.gridColumn,
        gridRow: tile.style.gridRow,
      });
    }
    const overflow = [];
    for (const element of document.querySelectorAll("body *")) {
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        continue;
      }
      if (rect.right > clientWidth + 0.5) {
        overflow.push({
          element: describe(element),
          right: round(rect.right),
          width: round(rect.width),
          text: (element.textContent || "").trim().slice(0, 30),
        });
      }
    }
    overflow.sort((a, b) => b.right - a.right);
    return {
      viewportWidth: clientWidth,
      rootFontSizePx: round(parseFloat(window.getComputedStyle(root).fontSize)),
      documentScrollWidth: root.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      horizontalScroll: root.scrollWidth > clientWidth,
      coreBoxes: boxes,
      overflowElements: overflow.slice(0, 12),
    };
  }, CORE_SLOTS);
}

function round(value) {
  return Math.round(value * 100) / 100;
}

async function main() {
  const { server, port } = await serve();
  const browser = await chromium.launch({ executablePath: findBrowser() });
  const report = { measuredAt: new Date().toISOString(), runs: [] };
  try {
    for (const orientation of ORIENTATIONS) {
      const context = await browser.newContext({
        viewport: { width: orientation.width, height: orientation.height },
      });
      const page = await context.newPage();
      await page.goto("http://127.0.0.1:" + port + "/");
      await page.waitForSelector("#board-grid .tile");
      for (const theme of THEMES) {
        for (const scale of TEXT_SCALES) {
          const values = await measure(page, theme, orientation, scale);
          report.runs.push({
            theme,
            orientation: orientation.name,
            text: scale.name,
            ...values,
          });
          console.log(
            theme + " | " + orientation.name + " | " + scale.name
              + " | viewport " + values.viewportWidth
              + " | document " + values.documentScrollWidth
              + " | root " + values.rootFontSizePx + "px"
              + " | hscroll " + values.horizontalScroll,
          );
          for (const box of values.coreBoxes) {
            console.log(
              "    " + box.slot + " " + (box.text ?? "-")
                + " x=" + box.x + " y=" + box.y + " " + box.width + "x" + box.height
                + " inside=" + box.insideViewportWidth + " hit=" + box.hitTargetOk
                + " truncated=" + box.labelTruncated,
            );
          }
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  await mkdir(join(appRoot, "build"), { recursive: true });
  await writeFile(reportPath, JSON.stringify(report, null, 2) + "\n");
  console.log("report: " + reportPath);
}

await main();
