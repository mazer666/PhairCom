"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const htmlPath = path.resolve(__dirname, "dist", "index.html");
const executablePath = process.env.CHROMIUM_EXECUTABLE;

async function withPersistentContext(userDataDir, callback) {
  const httpRequests = [];
  const pageErrors = [];

  const context = await chromium.launchPersistentContext(userDataDir, {
    executablePath,
    offline: true,
    viewport: { width: 900, height: 720 },
  });
  try {

    context.on("request", request => {
      if (/^https?:/i.test(request.url())) {
        httpRequests.push(request.url());
      }
    });

    const page = context.pages()[0] || await context.newPage();
    page.on("pageerror", error => pageErrors.push(error));

    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "load" });

    await callback(page);
  } finally {
    await context.close();
  }

  assert.deepEqual(httpRequests, [], "Unexpected HTTP requests");
  assert.deepEqual(pageErrors, [], "Unexpected page errors");
}

async function readLocalStorage(page) {
  return page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
}

async function run() {
  assert.equal(process.platform, "linux", "This regression must run on Linux");
  const htmlStat = await fs.stat(htmlPath);
  assert.ok(htmlStat.isFile(), "Missing staged desktop HTML");

  const temp = await fs.mkdtemp(path.join(os.tmpdir(), "phaircom-m0b-restart-"));
  const reusedUserDataDir = path.join(temp, "reused");
  const freshUserDataDir = path.join(temp, "fresh");

  let expectedLabels;

  try {
    await withPersistentContext(reusedUserDataDir, async page => {
      const buttons = page.getByRole("group", {
        name: "Kommunikationstafel",
      }).getByRole("button");
      const theme = page.getByLabel("Design");
      const utterance = page.locator("#utterance");

      assert.equal(await theme.inputValue(), "linen");
      assert.deepEqual(await readLocalStorage(page), {});
      assert.match(await page.locator("#offline-state").textContent(), /Desktop-Test-App/);

      expectedLabels = await buttons.allTextContents();
      assert.equal(expectedLabels.length, 16);
      assert.deepEqual(expectedLabels.slice(0, 4), [
        "Nein",
        "Stopp",
        "Hilfe",
        "Pause",
      ]);

      await theme.selectOption("contrast");
      assert.equal(await theme.inputValue(), "contrast");
      assert.deepEqual(await buttons.allTextContents(), expectedLabels);

      const help = buttons.getByText("Hilfe", { exact: true });
      await help.focus();
      await page.keyboard.press("Enter");
      assert.equal(await utterance.textContent(), "Hilfe");
      assert.deepEqual(await readLocalStorage(page), {"phaircom.m0.theme.v1": "contrast"});
    });

    await withPersistentContext(reusedUserDataDir, async page => {
      const buttons = page.getByRole("group", {
        name: "Kommunikationstafel",
      }).getByRole("button");
      const theme = page.getByLabel("Design");
      const utterance = page.locator("#utterance");

      assert.equal(await theme.inputValue(), "contrast");
      assert.deepEqual(await buttons.allTextContents(), expectedLabels);
      assert.equal(await utterance.textContent(), "");
      assert.deepEqual(await readLocalStorage(page), {"phaircom.m0.theme.v1": "contrast"});
    });

    await withPersistentContext(freshUserDataDir, async page => {
      const theme = page.getByLabel("Design");
      const utterance = page.locator("#utterance");

      assert.equal(await theme.inputValue(), "linen");
      assert.equal(await utterance.textContent(), "");
      assert.deepEqual(await readLocalStorage(page), {});
    });
  } finally {
    await fs.rm(temp, { recursive: true, force: true, maxRetries: 3 });
  }
  console.log("PASS on Linux Chromium: full profile restart retained only the theme; a fresh profile starts with linen. No native WebKitGTK claim.");
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
