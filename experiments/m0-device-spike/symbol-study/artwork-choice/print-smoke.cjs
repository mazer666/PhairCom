const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs/promises");
const os = require("node:os");
const { execFileSync } = require("node:child_process");
const { pathToFileURL } = require("node:url");

async function run() {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(),"phaircom-artwork-pdf-"));
  const browser = await chromium.launch({executablePath:process.env.PHAIRCOM_BROWSER_EXECUTABLE,headless:true});
  const context = await browser.newContext({viewport:{width:320,height:780}});
  const fixture = pathToFileURL(path.join(__dirname,"index.html")).href;
  const page = await context.newPage();
  const requests = [];
  await context.route(/^https?:/, route => { requests.push(route.request().url()); return route.abort(); });
  async function check(name, missing=false) {
    const pdf=path.join(temp,name+".pdf");
    await page.pdf({path:pdf,preferCSSPageSize:true,printBackground:false});
    const info=execFileSync("pdfinfo",[pdf],{encoding:"utf8"});
    assert.match(info,/Pages:\s+1\b/);
    const dimensions=/Page size:\s+([\d.]+) x ([\d.]+) pts/.exec(info);
    assert.ok(dimensions);
    assert.ok(Math.abs(+dimensions[1]-595.28)<1.6&&Math.abs(+dimensions[2]-841.89)<1.6);
    const txt=execFileSync("pdftotext",[pdf,"-"],{encoding:"utf8"});
    const lines=txt.trim().split(/\r?\n/).filter(Boolean);
    assert.deepEqual(lines,missing?["Example concept","Saved picture unavailable."]:["Example concept"]);
    execFileSync("pdftoppm",["-singlefile","-r","144","-gray",pdf,path.join(temp,name)]);
  }
  try {
    await page.goto(fixture);
    await check("outline");
    await page.getByRole("radio",{name:"Solid circle",exact:true}).check();
    await page.reload();
    await check("solid");
    await page.goto(fixture+"?catalog=remove-solid");
    await check("missing",true);
    execFileSync("python3",["-c",`
from pathlib import Path
from PIL import Image, ImageStat
import sys
d=Path(sys.argv[1])
dpi=144
px=lambda mm: round(mm*dpi/25.4)
def shade(case,x,y):
    with Image.open(d/(case+".pgm")) as image:
        gray=image.convert("L")
        return ImageStat.Stat(gray.crop((px(x-0.8),px(y-0.8),px(x+0.8),px(y+0.8)))).mean[0]
def ink(case):
    with Image.open(d/(case+".pgm")) as image:
        region=image.convert("L").crop((px(12),px(12),px(36),px(36)))
        hist=region.histogram()
        return sum(hist[:160]) / (region.width * region.height)
# Reject both a wrong fill and ink anywhere in the missing-art region.
assert 0.06 < ink("outline") < 0.19
assert 0.37 < ink("solid") < 0.54
assert ink("missing") == 0
# SVG centre at (24,24) mm; left edge of circle at about (15.4,24) mm.
assert shade("solid",24,24)<25
assert shade("outline",24,24)>230
assert shade("outline",15.4,24)<200
assert shade("missing",24,24)>245
assert shade("missing",15.4,24)>245
`,temp]);
    assert.deepEqual(requests,[]);
    console.log("PASS Chromium A4 grayscale PDF: actual outline / solid / missing artwork; exact label; controls excluded");
  } finally { await browser.close(); await fs.rm(temp,{recursive:true,force:true}); }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
