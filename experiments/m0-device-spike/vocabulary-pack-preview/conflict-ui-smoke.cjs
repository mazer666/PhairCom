const assert=require("node:assert/strict");
const { chromium, webkit }=require("playwright");
const { pathToFileURL }=require("node:url");
const { join }=require("node:path");
(async()=>{
  const engine=process.env.PHAIRCOM_BROWSER_ENGINE === "webkit" ? webkit : chromium;
  const browser=await engine.launch({executablePath:process.env.BROWSER_PATH});
  try {
    const page=await browser.newPage({viewport:{width:320,height:680}});
    page.setDefaultTimeout(4500);
    const faults=[];
    page.on("pageerror", e=>faults.push(e.message));
    await page.route(/^https?:/, route=>{faults.push(route.request().url());return route.abort();});
    await page.goto(pathToFileURL(join(__dirname,"index.html")).href);
    const initial=await page.evaluate(()=>JSON.stringify(localStorage));
    async function choose(name){
      const [chooser]=await Promise.all([page.waitForEvent("filechooser"),page.locator('input[type=file]').click()]);
      await chooser.setFiles(join(__dirname,"fixtures",name+".json"));
    }
    await choose("matching-and-new");
    await page.getByText("New choice",{exact:true}).waitFor();
    assert.equal(await page.locator("#entries dd").count(),1);
    await choose("changed-existing");
    await page.getByText(/^Conflict:/).waitFor();
    assert(await page.locator("#preview").isHidden());
    assert.equal(await page.locator("#entries dd").count(),0);
    assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),initial);
    await choose("immutable-match");
    await page.getByText(/^All entries already match/).waitFor();
    assert(await page.locator("#preview").isHidden());
    await choose("matching-and-new");
    await page.getByText("New choice",{exact:true}).waitFor();
    assert.equal(await page.locator("#entries dd").count(),1);
    await choose("different-locale");
    const translated=page.getByText("Etiqueta original",{exact:true});
    await translated.waitFor();
    assert.equal(await translated.getAttribute("lang"),"es");
    assert.deepEqual(faults,[]);
    console.log("PASS: actual chooser, whole-plan refusal for changed label, no partial preview; identical match unchanged, valid retried, no writes.");
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
