const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

async function run() {
  const engine = process.argv[2] || "chromium";
  const executablePath = process.env.PHAIRCOM_BROWSER_EXECUTABLE;
  const browser = await (engine === "webkit" ? webkit : chromium).launch({executablePath, headless: true});
  const context = await browser.newContext({ viewport: {width:320,height:780}});
  const fixture = pathToFileURL(path.join(__dirname, "index.html")).href;
  const requests = [];
  await context.route(/^https?:/, route => { requests.push(route.request().url()); return route.abort(); });
  const page = await context.newPage();
  const key = "phaircom.m0.synthetic-artwork-choice.v1";
  const saved = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  const choice = () => page.locator("#picture-text").textContent();
  const checkBase = async () => {
    for (const [k,v] of [["label","Example concept"],["voice","Example concept"],["slot","1"]]) {
      assert.equal(await page.locator("#"+k).textContent(),v);
    }
    assert.equal(await page.getByRole("region",{name:"Tile preview"}).getByRole("button").count(),0);
    assert.equal(await page.getByText("Draft triangle").count(),0);
  };
  try {
    await page.goto(fixture);
    await page.evaluate(() => {document.documentElement.style.fontSize="200%";});
    const dim=await page.evaluate(() => [document.documentElement.clientWidth,document.documentElement.scrollWidth]);
    assert.deepEqual(dim,[320,320]);
    assert.equal(await choice(),"Outline circle");
    await checkBase();
    const recommended=page.getByRole("radio",{name:"Outline circle (recommended)"});
    await recommended.focus();
    await page.keyboard.press("ArrowDown");
    assert.equal(await choice(),"Solid circle");
    assert.deepEqual(await saved(),{id:"solid",version:1});
    await page.reload();
    assert.equal(await choice(),"Solid circle");
    await page.goto(fixture+"?catalog=remove-solid");
    assert.match(await choice(),/unavailable/);
    assert.deepEqual(await saved(),{id:"solid",version:1});
    await checkBase();
    await page.getByRole("button",{name:"Use recommended picture"}).focus();
    await page.keyboard.press("Enter");
    assert.deepEqual(await saved(),{id:"outline",version:1});
    await page.getByRole("button",{name:"Undo picture change"}).focus();
    await page.keyboard.press("Enter");
    assert.match(await choice(),/unavailable/);
    assert.deepEqual(await saved(),{id:"solid",version:1});
    assert.equal(await page.evaluate(()=>document.activeElement.id),"default");
    await page.goto(fixture);
    await page.getByRole("button",{name:"Use recommended picture"}).click();
    assert.equal(await choice(),"Outline circle");
    await page.goto(fixture+"?catalog=recommend-solid");
    assert.equal(await choice(),"Outline circle");
    assert.deepEqual(await saved(),{id:"outline",version:1});
    assert.equal(await page.getByRole("radio").first().getAttribute("type"),"radio");
    assert.equal(await page.getByRole("radio",{name:"Solid circle (recommended)"}).count(),1);
    await checkBase();
    assert.deepEqual(requests,[]);
    console.log("PASS",engine,"synthetic picture choice, keyboard, offline file reload, missing art, undo, unchanged older choice, 320px double text");
  } finally {await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
