const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
(async () => {
  const engine=process.env.PHAIRCOM_BROWSER_ENGINE === "webkit" ? webkit : chromium;
  const browser=await engine.launch({executablePath:process.env.BROWSER_PATH});
  try {
    const page=await browser.newPage({viewport:{width:320,height:680}});
    page.setDefaultTimeout(4500);
    const faults=[];
    page.on("pageerror", e=>faults.push(e.message));
    await page.route(/^https?:/, route=>{faults.push(route.request().url());return route.abort();});
    await page.goto(pathToFileURL(join(__dirname,"index.html")).href);
    const status=page.getByRole("status");
    const file=page.locator('input[type=file]');
    async function choose(name) {
      const [chooser]=await Promise.all([page.waitForEvent("filechooser"),file.click()]);
      if (name === "too-large") {
        await chooser.setFiles({ name: "too-large.json", mimeType: "application/json", buffer: Buffer.alloc(17 * 1024, 32) });
      } else {
        await chooser.setFiles(join(__dirname,"fixtures",name+".json"));
      }
    }
    const before=await page.evaluate(()=>JSON.stringify(localStorage));
    for (const bad of ["unsupported", "duplicate", "unexpected-key", "too-large", "malformed"]){
      await choose("valid");
      await page.getByText("Lávese las manos",{exact:true}).waitFor();
      const ready=await status.textContent();
      assert(ready.trim());
      await choose(bad);
      await page.getByText("Lávese las manos",{exact:true}).waitFor({state:"hidden"});
      await page.getByText(/Rejected/).waitFor();
      assert.notEqual(await status.textContent(),ready);
    }
    await choose("plain-text");
    await page.getByText("<svg>sí & é</svg>",{exact:true}).waitFor();
    assert(await page.getByText("<svg>sí & é</svg>",{exact:true}).isVisible());
    assert.equal(await page.locator("svg").count(),0);
    await page.getByRole("button",{name:/clear|cancel/i}).click();
    assert.equal(await file.inputValue(),"");
    assert(await file.evaluate(e=>document.activeElement===e));
    assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),before);
    assert.deepEqual(faults,[]);
    console.log("PASS: native file chooser, valid Unicode, rejected five invalid packs, literal markup, clear/focus, no storage/network.");
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
