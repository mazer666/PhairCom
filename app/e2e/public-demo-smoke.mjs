/**
 * Browser check of the staged public demo.
 *
 * The check serves the staged bundle with the exact response headers of the
 * public demo and drives it with the system Chromium. It shows that the
 * application starts under the strict policy, that the notices of the demo
 * are visible, that the published commit is named and that no request leaves
 * the origin.
 *
 * Usage:
 *   python3 deploy/cloudflare-preview/stage-app.py --public-demo
 *   cd app && node e2e/public-demo-smoke.mjs
 */

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const bundle = fileURLToPath(new URL("../../deploy/cloudflare-preview/dist/", import.meta.url));
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

/** The response headers of the staged bundle. */
async function headersOfBundle() {
  const text = await readFile(join(bundle, "_headers"), "utf-8");
  const headers = {};
  for (const line of text.split("\n")) {
    const match = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(line);
    if (match !== null) {
      headers[match[1]] = match[2];
    }
  }
  return headers;
}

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

async function serve(headers) {
  const server = createServer(async (request, response) => {
    const requested = normalize(decodeURIComponent((request.url || "/").split("?")[0]));
    const file = requested === "/" ? "index.html" : requested.replace(/^\/+/, "");
    try {
      const body = await readFile(join(bundle, file));
      response.writeHead(200, {
        "content-type": TYPES[extname(file)] || "application/octet-stream",
        ...headers,
      });
      response.end(body);
    } catch {
      response.writeHead(404, { ...headers }).end("not found");
    }
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

const problems = [];
function check(name, condition, detail) {
  if (condition) {
    console.log("ok   " + name);
  } else {
    problems.push(name + (detail ? ": " + detail : ""));
    console.log("FAIL " + name);
  }
}

async function main() {
  const headers = await headersOfBundle();
  const { server, port } = await serve(headers);
  const browser = await chromium.launch({ executablePath: findBrowser() });
  const consoleErrors = [];
  const foreign = [];
  try {
    const context = await browser.newContext({ viewport: { width: 320, height: 680 } });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });
    page.on("pageerror", (error) => consoleErrors.push(String(error)));
    page.on("request", (request) => {
      if (!request.url().startsWith("http://127.0.0.1:" + port)) {
        foreign.push(request.url());
      }
    });
    await page.goto("http://127.0.0.1:" + port + "/");
    await page.waitForSelector("#board-grid .tile");

    check("the application starts under the strict policy", true);
    check(
      "the notice of the public demo is visible",
      await page.locator(".demo-notice").isVisible(),
    );
    const stand = await page.locator(".demo-stand").innerText();
    check("the published commit is named", /Stand:\s*[0-9a-f]{7}/.test(stand), stand);
    check(
      "the notice warns against personal data",
      (await page.locator(".demo-notice").innerText()).includes("keine persönlichen oder sensiblen Daten"),
    );
    check(
      "the board of the application is usable",
      (await page.locator("#board-grid .tile").count()) > 0,
    );
    await page
      .waitForFunction(async () => (await navigator.serviceWorker.getRegistrations()).length > 0, undefined, {
        timeout: 20000,
      })
      .catch(() => undefined);
    const workers = await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
    check("the offline worker registers on the same origin", workers > 0);
    const shell = await page.evaluate(async () => {
      const names = await caches.keys();
      const entries = [];
      for (const name of names) {
        const cache = await caches.open(name);
        entries.push(...(await cache.keys()).map((item) => item.url));
      }
      return entries;
    });
    check("the offline preparation stores the shell", shell.length > 0, shell.join(", "));
    check("no request leaves the origin", foreign.length === 0, foreign.join(", "));
    check(
      "the policy raises no error in the browser",
      consoleErrors.length === 0,
      consoleErrors.join(" | "),
    );
  } finally {
    await browser.close();
    server.close();
  }
  if (problems.length > 0) {
    console.error("\n" + problems.join("\n"));
    process.exitCode = 1;
  }
}

await main();
