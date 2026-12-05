const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const { pathToFileURL } = require("node:url");
(async () => {
  const name = process.env.PHAIRCOM_BROWSER_ENGINE || "chromium";
  const engine = {chromium,webkit}[name];
  const browser = await engine.launch({executablePath:process.env.BROWSER_EXECUTABLE || undefined});
  try {
    const page = await browser.newPage({viewport:{width:320,height:680}});
    page.setDefaultTimeout(5000);
    await page.route(/^https?:/, r => r.abort());
    await page.goto(pathToFileURL(process.argv[2]).href);
    const snapshot = () => page.locator("body").ariaSnapshot();
    const tabTo = async (id, limit=120) => {
      for(let n=0;n<limit;n++) {
        if(await page.evaluate(() => document.activeElement?.id) === id) return;
        await page.keyboard.press("Tab");
      }
      throw Error("not reachable by Tab: "+id);
    };
    const exactLabels = (tree) => {
      assert.match(tree,/combobox "Sprache der Bedienoberfläche"/u);
      assert.match(tree,/combobox "Sprache der Vorlage"/u);
      assert.match(tree,/textbox "Schritt 1"/u);
    };
    const initial=await snapshot();
    assert.match(initial,/heading "Meine Routinen" \[level=1\]/u);
    assert.doesNotMatch(initial,/textbox "Schritt 1"/u);
    await tabTo("copy-button");
    await page.keyboard.press("Enter");
    const tree = await snapshot();
    assert.match(tree,/heading "Routine bearbeiten" \[level=2\]/u);
    exactLabels(tree);
    assert.match(tree,/button "Schritt 1: Nach oben".*\[disabled\]/u);
    await tabTo("step-0");
    await page.keyboard.press("Control+a");
    await page.keyboard.type("AX-Synthetisch");
    await tabTo("save-button");
    await page.keyboard.press("Enter");
    const saved=await snapshot();
    assert.match(saved,/status: Kopie lokal gespeichert\./u);
    assert.match(saved,/textbox "Schritt 1".*AX-Synthetisch/u);
    await page.locator('label[for="step-0"]').evaluate(el => el.removeAttribute("for"));
    const control=await snapshot();
    assert.throws(() => exactLabels(control), {name:"AssertionError"});
    const field=await page.locator("#step-0").ariaSnapshot();
    assert.match(field,/textbox/u);
    assert.doesNotMatch(field,/textbox "Schritt 1"/u);
    console.log("PASS",name,browser.version(),"real keyboard copy/edit/save, ARIA tree, negative label control");
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
