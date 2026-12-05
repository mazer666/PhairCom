"use strict";

const assert = require("node:assert/strict");
const { mkdtemp, readFile, rm } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

const engine = process.env.PHAIRCOM_BROWSER_ENGINE || "chromium";
const config = {
  chromium: [chromium, process.env.CHROMIUM_EXECUTABLE],
  webkit: [webkit, process.env.WEBKIT_EXECUTABLE],
}[engine];
assert(config, "Use chromium or webkit");

async function run() {
  const temp = await mkdtemp(join(tmpdir(), "phaircom-roundtrip-"));
  const browser = await config[0].launch({ executablePath: config[1] });
  const externalRequests = [], errors = [];
  try {
    async function fresh() {
      const context = await browser.newContext({viewport:{width:320,height:680}});
      if (engine === "chromium") await context.setOffline(true);
      await context.route(/^https?:\/\//, route => {
        externalRequests.push(route.request().url());
        return route.abort();
      });
      await context.addInitScript(() => {
        for (const key of ["localStorage", "sessionStorage", "indexedDB"]) {
          Object.defineProperty(window, key, {
            get() { throw new Error("This experiment cannot use browser storage"); },
          });
        }
      });
      const page = await context.newPage();
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(pathToFileURL(join(__dirname, "index.html")).href);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
      return { context, page };
    }
    const getDraft = page => Promise.all([
      page.locator("#title").inputValue(),
      page.locator("#steps input").evaluateAll(inputs => inputs.map(input => input.value)),
    ]);
    const assertControlsFit = async page => {
      const layout = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth,
        clipped: [...document.querySelectorAll("button")].flatMap(button => {
          const r = button.getBoundingClientRect();
          return r.width && (r.left < 0 || r.right > 320 || r.width < 44 || r.height < 44 ||
            button.scrollWidth > button.clientWidth + 1) ? [button.id] : [];
        }),
      }));
      assert.deepEqual(layout,{document:320,clipped:[]});
    };
    const choose = async (page, files) => {
      const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.locator("#open").press("Enter")]);
      await chooser.setFiles(files);
    };

    const first = await fresh();
    const title = "Åustrian ä, café & Öl";
    const steps = ["Erster Schritt", "", "Zuletzt: ü 😀"];
    await first.page.locator("#title").fill(title);
    await first.page.locator("#add").press("Enter");
    for (const [i, step] of steps.entries()) {
      await first.page.locator(`#step-${i+1}`).fill(step);
    }
    const [download] = await Promise.all([
      first.page.waitForEvent("download"), first.page.locator("#download").press("Enter"),
    ]);
    assert.equal(download.suggestedFilename(), "phaircom-routine.json");
    const file = join(temp, download.suggestedFilename());
    await download.saveAs(file);
    const valid = {format:"phaircom.experimental.routine",version:1,title,steps};
    const payload = JSON.stringify(valid) + "\n";
    assert.equal(await readFile(file, "utf8"), payload);
    await first.context.close();

    const second = await fresh();
    const page = second.page;
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    await assertControlsFit(page);
    const starting = await getDraft(page);
    assert.notDeepEqual(starting, [title, steps]);
    await choose(page, file);
    await page.locator("#source-preview").waitFor();
    assert.equal(await page.locator("#candidate-title").textContent(), title);
    assert.deepEqual(await page.locator("#candidate-steps li").allTextContents(), steps);
    await assertControlsFit(page);
    assert.deepEqual(await getDraft(page), starting);
    assert.equal(await page.locator("#apply").evaluate(node => document.activeElement === node), true);
    await page.locator("#cancel").press("Enter");
    assert.equal(await page.evaluate(() => document.activeElement.id), "open");
    assert(!(await page.locator("#source-preview").isVisible()));
    assert.deepEqual(await getDraft(page), starting);
    await choose(page, file);
    await page.locator("#source-preview").waitFor();
    await page.locator("#apply").press("Enter");
    assert.equal(await page.evaluate(() => document.activeElement.id), "title");
    assert.deepEqual(await getDraft(page), [title, steps]);

    const bytes = item => Buffer.from(JSON.stringify(item)+"\n");
    for (const [buffer, message] of [
      [bytes({...valid,version:2}), "Sicherungsversion"],
      [bytes({...valid,format:"anderes-format"}), "Dateiformat"],
      [bytes({...valid,steps:[]}), "ungültige Routinentexte"],
      [bytes({...valid,steps:Array(17).fill("a")}), "ungültige Routinentexte"],
      [bytes({...valid,title:"a".repeat(61)}), "ungültige Routinentexte"],
      [bytes({...valid,steps:["a".repeat(91)]}), "ungültige Routinentexte"],
      [bytes({...valid,steps:[42]}), "ungültige Routinentexte"],
      [bytes({...valid,steps:["erste Zeile\nzweite Zeile"]}), "ungültige Routinentexte"],
      [bytes({...valid,other:"Nicht übernehmen"}), "Sicherungsformat"],
      [Buffer.from(payload.replace('"version":1', '"version":1,"version":1')), "Sicherungsformat"],
      [Buffer.from([0xff,0xff]), "UTF-8"],
      [Buffer.concat([Buffer.from([0xef,0xbb,0xbf]), Buffer.from(payload)]), "UTF-8"],
      [Buffer.alloc(64*1024+1, 0x20), "zu groß"],
    ]) {
      // The discarded preview must never alter the active draft.
      await choose(page,{name:"neutral.json",mimeType:"application/json",buffer});
      await page.locator("#status").filter({hasText:message}).waitFor();
      assert.equal(await page.evaluate(() => document.activeElement.id), "open");
      await assertControlsFit(page);
      assert(await page.locator("#apply").isDisabled());
      assert(!(await page.locator("#source-preview").isVisible()));
      assert.deepEqual(await getDraft(page), [title, steps]);
    }
    for (const size of [1,16]) {
      const boundary = {format:valid.format,version:1,title:"a".repeat(60),steps:Array(size).fill("b".repeat(90))};
      await choose(page,{name:"neutral.json",mimeType:"application/json",buffer:bytes(boundary)});
      await page.locator("#source-preview").waitFor();
      assert.equal(await page.locator("#candidate-steps li").count(), size);
      await page.locator("#apply").press("Enter");
      assert.deepEqual(await getDraft(page), [boundary.title,boundary.steps]);
    }
    await page.reload();
    assert.deepEqual(await getDraft(page), starting);
    await second.context.close();
    assert.deepEqual(externalRequests, []);
    assert.deepEqual(errors, []);
    console.log(`PASS: ${engine} downloaded JSON into a fresh profile; preview, cancel, apply and non-destructive rejection; no app requests or storage.`);
  } finally {
    await browser.close();
    await rm(temp,{recursive:true,force:true});
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
