"use strict";

const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, readFileSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join, resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

const themeIds = ["linen", "light", "dark", "graphite", "contrast"];

function luminance(color) {
  const values = color.match(/\d+/g).slice(0, 3).map(component => {
    const n = Number(component) / 255;
    return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
  });
  return .2126 * values[0] + .7152 * values[1] + .0722 * values[2];
}

async function run() {
  const engine = process.env.PHAIRCOM_BROWSER_ENGINE || "chromium";
  const config = {
    chromium: [chromium, process.env.CHROMIUM_EXECUTABLE],
    webkit: [webkit, process.env.WEBKIT_EXECUTABLE],
  }[engine];
  assert(config, "Use chromium or webkit");
  const browser = await config[0].launch({executablePath:config[1]});
  const temp = mkdtempSync(join(tmpdir(),"phaircom-routine-theme-"));
  try {
    const page = await browser.newPage({viewport:{width:320,height:680}});
    const requests = [];
    await page.route(/^https?:\/\//u, route => {
      requests.push(route.request().url());
      return route.abort();
    });
    if (engine === "chromium") await page.context().setOffline(true);
    await page.goto(pathToFileURL(resolve(process.argv[2] || join(__dirname,"index.html"))).href);
    const theme = page.locator("#routine-theme");
    assert.equal(await theme.inputValue(),"linen");
    await page.locator("#template-select").selectOption("using-the-toilet");
    await page.locator("#copy-button").press("Enter");
    await page.locator("#copy-title").fill("Testablauf · Thema");
    await page.locator("#save-button").press("Enter");
    const storage = () => page.evaluate(() => JSON.stringify(localStorage));
    const saved = await storage();
    assert.notEqual(saved,"{}");
    const sameSteps = await page.locator("#preview-steps li").allTextContents();
    await page.locator("#copy-title").fill("Offener Entwurf · ä");
    const edit = await page.locator("#copy-title").inputValue();
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
      document.body.style.fontSize = "1rem";
    });
    const dimensions = () => page.locator("#copy-title, #save-button, #print-button, #docx-button, #routine-theme").evaluateAll(nodes =>
      nodes.map(n => { const {x,y,width,height} = n.getBoundingClientRect(); return [n.id,x+window.scrollX,y+window.scrollY,width,height]; }));
    let firstDocx;
    for (const id of themeIds) {
      const baseline = await dimensions();
      await theme.focus();
      await theme.selectOption(id);
      assert.equal(await theme.inputValue(),id);
      assert.equal(await page.locator("html").getAttribute("data-routine-theme"),id);
      assert(await theme.evaluate(node => document.activeElement === node));
      assert.deepEqual(await dimensions(),baseline);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),320);
      assert.equal(await page.locator("#copy-title").inputValue(),edit);
      assert.deepEqual(await page.locator("#preview-steps li").allTextContents(),sameSteps);
      assert.equal(await storage(),saved);
      const samples = await page.evaluate(() => {
        const css = selector => getComputedStyle(document.querySelector(selector));
        return [
          [css(".topbar").color,css(".topbar").backgroundColor,4.5],
          [css(".intro").color,css(".hero").backgroundColor,4.5],
          [css("#routine-theme").color,css("#routine-theme").backgroundColor,4.5],
          [css("#save-button").color,css("#save-button").backgroundColor,4.5],
          [css("#routine-theme").outlineColor,css("body").backgroundColor,3],
        ];
      });
      for (const [a,b,min] of samples) {
        const [hi,lo] = [luminance(a),luminance(b)].sort((x,y)=>y-x);
        assert((hi+.05)/(lo+.05) >= min,`${id}: insufficient contrast ${a} vs ${b}`);
      }
      const [download] = await Promise.all([
        page.waitForEvent("download"),page.locator("#docx-button").press("Enter"),
      ]);
      const file = join(temp,"routine.docx");
      await download.saveAs(file);
      const bytes = readFileSync(file);
      if (firstDocx) assert(bytes.equals(firstDocx),"Themes must not alter DOCX bytes");
      else firstDocx = bytes;
      await page.emulateMedia({media:"print"});
      assert(!(await theme.isVisible()));
      const print = page.locator(".print-sheet");
      assert.deepEqual(await print.evaluate(el => {
        const style = getComputedStyle(el);
        return [style.color,style.backgroundColor];
      }),["rgb(0, 0, 0)","rgb(255, 255, 255)"]);
      if (engine === "chromium") {
        const pdf = join(temp,"routine.pdf");
        await page.pdf({path:pdf,preferCSSPageSize:true});
        assert.match(execFileSync("pdfinfo",[pdf],{encoding:"utf8"}),/Page size:.+\(A4\)/u);
        const compact = str => str.replace(/\s+/gu,"");
        const pdfText = execFileSync("pdftotext",["-layout",pdf,"-"],{encoding:"utf8"});
        assert.equal(compact(pdfText),compact([edit,...sameSteps.map((step,i)=>`${i+1}. ${step}`)].join(" ")));
      }
      await page.emulateMedia({media:"screen"});
    }
    const names = {"de-AT":"Design",en:"Appearance",fr:"Apparence",it:"Aspetto",es:"Apariencia"};
    for (const [locale,name] of Object.entries(names)) {
      await page.locator("#ui-language").selectOption(locale);
      assert(await page.getByRole("combobox",{name,exact:true}).isVisible());
      assert.equal(await theme.inputValue(),"contrast");
      assert.equal(await page.locator("#copy-title").inputValue(),edit);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),320);
    }
    if (engine === "chromium") {
      await page.emulateMedia({forcedColors:"active"});
      await theme.focus();
      assert.equal(await theme.evaluate(el => getComputedStyle(el).outlineStyle),"solid");
    }
    assert.deepEqual(requests,[]);
    console.log(`PASS: ${engine}, five stable themes, preserved edits and document output, narrow doubled text.`);
  } finally {
    await browser.close();
    rmSync(temp,{recursive:true,force:true});
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
