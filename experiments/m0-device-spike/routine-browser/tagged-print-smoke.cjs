"use strict";

const assert = require("node:assert/strict");
const { execFileSync, spawnSync } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join, resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

function checkStructure(pdf, title, steps) {
  const info = execFileSync("pdfinfo",[pdf],{encoding:"utf8"});
  assert.match(info,/^Tagged:\s+yes$/mu,"Expected tagged PDF");
  assert.match(info,/^Page size:.+\(A4\)$/mu);
  const tree = execFileSync("pdfinfo",["-struct-text",pdf],{encoding:"utf8"});
  assert.deepEqual(tree.match(/\b(H1|L|LI|Lbl) \(block\)/gu),[
    "H1 (block)","L (block)",...steps.flatMap(() => ["LI (block)","Lbl (block)"]),
  ],"One heading followed by a list with a label per item");
  assert.match(tree,/\/ListNumbering \/Decimal/u);
  const content = [...tree.matchAll(/^\s*"([^"]*)"$/gmu)].map(match=>match[1]).filter(Boolean);
  assert.deepEqual(content,[title,...steps.flatMap((step,i)=>[`${i+1}. `,step])]);
}

async function run() {
  const help = spawnSync("pdfinfo",["-h"],{encoding:"utf8"});
  if (help.error || !(help.stdout+help.stderr).includes("-struct-text")) {
    console.log("NOT RUN: installed Poppler does not expose pdfinfo -struct-text");
    return;
  }
  const temp = mkdtempSync(join(tmpdir(),"phaircom-tagged-print-"));
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE});
  try {
    const page = await browser.newPage({offline:true});
    await page.addInitScript(() => { window.printCalls = 0; window.print = () => window.printCalls++; });
    await page.goto(pathToFileURL(resolve(process.argv[2] || join(__dirname,"index.html"))).href);
    const title = "Testablauf";
    await page.locator("#template-select").selectOption("using-the-toilet");
    await page.locator("#copy-button").press("Enter");
    await page.locator("#copy-title").fill(title);
    const steps = await page.locator("#preview-steps li").allTextContents();
    assert.equal(steps.length,15);
    await page.locator("#print-button").press("Enter");
    assert.equal(await page.evaluate(() => window.printCalls),1);
    await page.emulateMedia({media:"print"});
    assert(!(await page.locator("#app").isVisible()));
    assert(!(await page.locator("footer").isVisible()));
    assert(await page.locator("#print-sheet").isVisible());
    assert.equal(await page.locator("#print-sheet > h1").textContent(),title);
    assert.deepEqual(await page.locator("#print-sheet > ol > li").allTextContents(),steps);
    const tagged = join(temp,"tagged.pdf");
    await page.pdf({path:tagged,preferCSSPageSize:true,tagged:true});
    checkStructure(tagged,title,steps);
    const untagged = join(temp,"untagged.pdf");
    await page.pdf({path:untagged,preferCSSPageSize:true,tagged:false});
    assert.throws(() => checkStructure(untagged,title,steps), /Expected tagged PDF/);
    console.log("PASS: Chromium A4 heading, numbered list and reading order; untagged negative control rejected.");
  } finally {
    await browser.close();
    rmSync(temp,{recursive:true,force:true});
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
