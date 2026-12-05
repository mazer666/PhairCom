const assert = require("node:assert/strict");
const http = require("node:http");
const path = require("node:path");
const fs = require("node:fs");
const { chromium, webkit } = require("playwright");

(async () => {
  const name = process.env.PHAIRCOM_BROWSER_ENGINE || "chromium";
  const engine = {chromium,webkit}[name];
  const html = fs.readFileSync(path.join(__dirname,"index.html"));
  const traffic = [];
  const server = http.createServer((req,res) => {
    traffic.push([req.method,req.url]);
    if(req.method!=="GET" || req.url!=="/"){
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"}).end(html);
  });
  await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
  let browser;
  try {
    browser = await engine.launch({executablePath:process.env.BROWSER_EXECUTABLE || undefined});
    const p = await browser.newPage({viewport:{width:320,height:720}});
    p.setDefaultTimeout(5000);
    const origin = "http://127.0.0.1:" + server.address().port + "/";
    const outbound = [];
    await p.route("**/*",route => {
      if(route.request().url() === origin && route.request().isNavigationRequest()) return route.continue();
      outbound.push(route.request().url());
      return route.abort();
    });
    await p.goto(origin);
    await p.evaluate(() => {
      document.documentElement.style.fontSize="200%";
      localStorage.setItem("lab-control","two synthetic saved routines");
      sessionStorage.setItem("lab-control","session sentinel");
    });
    const pane = p.locator("#preview");
    const status = p.locator("#status");
    const open = p.locator("#draft");
    const snapshot = () => p.evaluate(() => ({
      local:{...localStorage},session:{...sessionStorage},
      titles:document.querySelector("#existing").textContent,
      draft:document.querySelector("#draft").value
    }));
    await open.fill("Nicht gespeicherter Testentwurf ä");
    const before = await snapshot();
    const records = [
      {id:"bag",title:"Andere Fassung · café",steps:["<b>Nur Text</b>",""]},
      {id:"evening",title:"Abend · Καλημέρα",steps:["Licht aus"]}
    ];
    const encode = (r,v=1) => JSON.stringify({format:"phaircom-synthetic-preview",version:v,routines:r});
    async function choose(raw){
      const [chooser]=await Promise.all([p.waitForEvent("filechooser"),p.locator("#file").click()]);
      await chooser.setFiles({name:"synthetic.json",mimeType:"application/json",buffer:Buffer.from(raw)});
    }
    await choose(encode(records));
    await pane.waitFor();
    assert.match(await status.textContent(), /2 Einträge, 1 Konflikt/);
    assert.match(await pane.textContent(), /Konflikt mit „Rucksack packen“.*vorhandene Kopie behalten/su);
    assert.match(await pane.textContent(), /Abend · Καλημέρα.*Neuer Eintrag/su);
    assert.equal(await pane.locator("b").count(),0);
    assert.match(await pane.textContent(), /<b>Nur Text<\/b>/);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth),320);
    assert.deepEqual(await snapshot(),before);
    await p.locator("#file").focus();
    await p.keyboard.press("Tab");
    assert.equal(await p.evaluate(() => document.activeElement.id),"close");
    await p.keyboard.press("Enter");
    await pane.waitFor({state:"hidden"});
    assert.equal(await p.evaluate(() => document.activeElement.id),"file");
    assert.deepEqual(await snapshot(),before);
    await choose(encode(records));
    await pane.waitFor();
    for(const bad of [
      encode(records,2), encode([records[0], records[0]]),
      encode([records[0],{...records[1],steps:[]}]),
      encode([records[0],{...records[1],title:"x".repeat(9000)}]),
      '{'+'"version":1,'+encode(records).slice(1),
      encode([records[0],{...records[1],extra:true}]),
      encode([records[0],{...records[1],title:"\uD800"}])
    ]){
      await choose(bad);
      await status.getByText(/Datei abgelehnt/).waitFor();
      assert.equal(await pane.isVisible(),false);
      assert.equal(await pane.locator("li").count(),0);
      assert.deepEqual(await snapshot(),before);
    }
    assert.deepEqual(traffic,[["GET","/"]]);
    assert.deepEqual(outbound,[]);
    console.log("PASS",name,browser.version(),"real chooser, one conflict plus new row, all-or-none rejection, 320px double text, unchanged storage and draft.");
  } finally {
    if(browser) await browser.close();
    await new Promise(resolve=>server.close(resolve));
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
