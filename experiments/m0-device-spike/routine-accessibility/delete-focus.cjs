const assert=require("node:assert/strict");
const { chromium, webkit }=require("playwright");
const { pathToFileURL }=require("node:url");
(async()=>{
  const name=process.env.PHAIRCOM_BROWSER_ENGINE || "chromium";
  const browser=await ({chromium,webkit}[name]).launch({executablePath:process.env.BROWSER_EXECUTABLE || undefined});
  try {
    const page=await browser.newPage({viewport:{width:320,height:680}});
    page.setDefaultTimeout(5000);
    await page.route(/^https?:/,r=>r.abort());
    await page.goto(pathToFileURL(process.argv[2]).href);
    const save=async(name)=>{
      await page.locator("#copy-button").click();
      await page.locator("#copy-title").fill(name);
      await page.locator("#save-button").click();
    };
    await save("Prüfkopie A");
    await page.locator("#template-select").selectOption("using-the-toilet");
    await save("Prüfkopie B");
    const focus=()=>page.evaluate(()=>document.activeElement?.id || document.activeElement?.textContent?.trim());
    const seek=async(id)=>{
      for(let i=0;i<180;i++){
        if(await focus()===id)return;
        await page.keyboard.press("Tab");
      }
      throw Error("not reachable: "+id);
    };
    const labels=()=>page.locator("#saved-routine-list .saved-routine-title").allTextContents();
    assert.equal((await labels()).length,2);
    await seek("forget-button");
    await page.keyboard.press("Enter");
    await page.locator("#forget-dialog[open]").waitFor();
    assert.equal(await focus(),"Abbrechen");
    await page.keyboard.press("Escape");
    await page.locator("#forget-dialog").waitFor({state:"hidden"});
    assert.equal(await focus(),"forget-button");
    assert.equal((await labels()).length,2);
    await page.keyboard.press("Enter");
    await page.locator("#forget-dialog[open]").waitFor();
    await page.keyboard.press("Tab");
    assert.equal(await focus(),"confirm-forget");
    await page.keyboard.press("Enter");
    await page.locator("#forget-button").waitFor({state:"hidden"});
    assert.equal(await focus(),"copy-button");
    assert.deepEqual(await labels(),["Prüfkopie A"]);
    assert.equal(await page.locator("#copy-title").inputValue(),"Prüfkopie B");
    await page.reload();
    assert.deepEqual(await labels(),["Prüfkopie A"]);
    console.log("PASS",name,browser.version(),"keyboard-only cancel and confirm, focus recovery, second copy persisted");
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
