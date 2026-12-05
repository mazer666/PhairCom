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
    await page.addInitScript(() => {
      const original=File.prototype.text;
      const waiting=[];
      File.prototype.text=function() {
        if(this.name==="slow.json"){
          return new Promise(resolve=>waiting.push(resolve));
        }
        return original.call(this);
      };
      window.pendingSlowReads=()=>waiting.length;
      window.resolveSlowRead=async()=>{
        waiting.shift()(JSON.stringify({version:1,locale:"es",entries:[{id:"demo-old",label:"Stale old preview"}]}));
        // Flush the read continuation and one subsequent task before taking evidence.
        await new Promise(resolve=>setTimeout(resolve,0));
      };
    });
    await page.goto(pathToFileURL(join(__dirname,"index.html")).href);
    const file=page.locator('input[type=file]');
    async function choose(name){
      const [chooser]=await Promise.all([page.waitForEvent("filechooser"),file.click()]);
      await chooser.setFiles(join(__dirname,"fixtures",name+".json"));
    }
    await choose("slow");
    await page.waitForFunction(()=>window.pendingSlowReads()===1);
    await page.getByRole("button",{name:"Cancel preview"}).click();
    await page.evaluate(()=>window.resolveSlowRead());
    assert.match(await page.getByRole("status").textContent(),/cancelled/u);
    assert(await page.locator("#preview").isHidden());
    await choose("slow");
    await page.waitForFunction(()=>window.pendingSlowReads()===1);
    await choose("valid");
    await page.getByText("Lávese las manos",{exact:true}).waitFor();
    await page.evaluate(()=>window.resolveSlowRead());
    assert(await page.getByText("Lávese las manos",{exact:true}).isVisible());
    assert.equal(await page.getByText("Stale old preview",{exact:true}).count(),0);
    console.log("PASS: delayed chooser read cannot revive a cancelled or superseded preview.");
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
