/**
 * Browser smoke test for the M1 application.
 *
 * Serves the built bundle from a local static server and drives it with the
 * system Chromium. Every check names the requirement it belongs to, and the
 * script exits non-zero on the first failure.
 *
 * The checks live in `checks-board.mjs` (board and local data),
 * `checks-editor.mjs` (preparation workspace) and `checks-language.mjs`
 * (interface language), so every file stays small.
 *
 * Usage: npm run build && npm run test:browser
 */

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { boardChecks } from "./checks-board.mjs";
import { editorChecks } from "./checks-editor.mjs";
import { previewChecks } from "./checks-preview.mjs";
import { languageChecks } from "./checks-language.mjs";
import { symbolChecks } from "./checks-symbols.mjs";
import { symbolContrastChecks } from "./checks-symbol-contrast.mjs";
import { settingsChecks } from "./checks-settings.mjs";
import { lifecycleChecks } from "./checks-lifecycle.mjs";
import { guidanceChecks } from "./checks-guidance.mjs";
import { shortcutChecks } from "./checks-shortcuts.mjs";
import { failureChecks } from "./checks-failures.mjs";
import { templateChecks } from "./checks-templates.mjs";
import { layoutChecks } from "./checks-layout.mjs";
import { updateChecks } from "./checks-update.mjs";
import { releaseChecks } from "./checks-release-update.mjs";
import { quietChecks } from "./checks-quiet.mjs";
import { exchangeChecks } from "./checks-exchange.mjs";
import { obzChecks } from "./checks-obz.mjs";
import { obfExportChecks } from "./checks-obf-export.mjs";
import { routinePackageChecks } from "./checks-routine-package.mjs";
import { profileChecks } from "./checks-profiles.mjs";
import { backupBoundaryChecks } from "./checks-backup-boundary.mjs";
import { touchChecks } from "./checks-touch.mjs";
import { keyboardChecks } from "./checks-keyboard.mjs";
import { conflictChecks } from "./checks-conflict.mjs";
import { narrowBoardChecks } from "./checks-narrow-board.mjs";
import { fileIntakeChecks } from "./checks-file-intake.mjs";
import { focusChecks } from "./checks-focus.mjs";
import { speechChecks } from "./checks-speech.mjs";
import { voiceLossChecks } from "./checks-voice-loss.mjs";
import { coreIntentChecks } from "./checks-core-intents.mjs";
import { contentLanguageChecks } from "./checks-content-language.mjs";
import { seedLanguageChecks } from "./checks-seed-language.mjs";
import { helpLanguageChecks } from "./checks-help-language.mjs";
import { openDetails } from "./checks-support.mjs";

const root = fileURLToPath(new URL("../dist-app/", import.meta.url));

/**
 * Chromium of the machine, the one named by the environment, or the one
 * that Playwright installed.
 *
 * The workflow installs the browser of Playwright, so that the checks of
 * the workflow and the checks of the machine of the project are the
 * same checks in the same browser family.
 */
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

// Without a system browser the browser of Playwright is used; the
// workflow installs it before the checks.
const executablePath = findBrowser() ?? chromium.executablePath();
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

/** Serves the built bundle on a free port of the loopback interface. */
function serve() {
  const server = createServer(async (request, response) => {
    const requested = normalize(decodeURIComponent((request.url || "/").split("?")[0]));
    const file = requested === "/" ? "index.html" : requested.replace(/^\/+/, "");
    try {
      const body = await readFile(join(root, file));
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

async function main() {
  const { server, port } = await serve();
  const browser = await chromium.launch({ executablePath });
  const failures = [];
  try {
    const context = await browser.newContext({ viewport: { width: 320, height: 680 } });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    await page.goto("http://127.0.0.1:" + port + "/");
    await page.waitForSelector("#board-grid .tile");
    // The details of the editor wait until a check asks for them.
    await openDetails(page);

    for (const item of [
      ...boardChecks(),
      ...editorChecks(),
      ...languageChecks(),
      ...symbolChecks(),
      ...settingsChecks(),
      ...lifecycleChecks(),
      ...guidanceChecks(),
      ...shortcutChecks(),
      ...failureChecks(),
      ...templateChecks(),
      ...contentLanguageChecks(),
      ...seedLanguageChecks(),
      ...helpLanguageChecks(),
      ...layoutChecks(),
      ...narrowBoardChecks(),
      ...updateChecks(),
      ...releaseChecks(),
      ...quietChecks(),
      ...exchangeChecks(),
      ...obzChecks(),
      ...obfExportChecks(),
      ...routinePackageChecks(),
      ...profileChecks(),
      ...backupBoundaryChecks(),
      ...touchChecks(),
      ...keyboardChecks(),
      ...fileIntakeChecks(),
      ...focusChecks(),
      ...speechChecks(),
      ...voiceLossChecks(),
      // The core checks change a cell of the board and take the change
      // back, so they run after the checks that count the cells.
      ...coreIntentChecks(),
      // The preview checks come last: they change the editor and must not
      // disturb the order of the other checks.
      ...previewChecks(),
      // The conflict checks drive two tabs and change the state of the
      // installation, so they run after every other check.
      ...conflictChecks(),
      // The contrast checks come after them: they change the design and the
      // style of the drawings and put the state back before they end.
      ...symbolContrastChecks(),
    ]) {
      try {
        // The details of the editor wait until they are asked for; a check
        // that needs one opens it.
        await openDetails(page);
        await item.fn(page, context);
        console.log("ok   " + item.id + " · " + item.name);
      } catch (error) {
        failures.push(item.id + " · " + item.name + ": " + error.message);
        console.log("FAIL " + item.id + " · " + item.name);
      }
    }
  } finally {
    await browser.close();
    // The connections that the browser keeps open would hold the process
    // after the last check, so the run would never end (CI-POLICY).
    server.closeAllConnections();
    server.close();
  }
  if (failures.length > 0) {
    console.error("\n" + failures.join("\n"));
    process.exitCode = 1;
  }
  // The browser process and the driver of Playwright keep the process of Node
  // alive after the last check, so the step of the workflow would never end
  // and the run would be cancelled. The checks are done, so the script ends
  // here with its result (CI-POLICY).
  process.exit(process.exitCode ?? 0);
}

await main();

