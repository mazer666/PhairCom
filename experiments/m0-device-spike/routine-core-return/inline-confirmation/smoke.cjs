const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium,webkit}=require("playwright");
(async()=>{
 const engine=process.env.PHAIRCOM_BROWSER_ENGINE||"chromium";
 const browser=await ({chromium,webkit})[engine].launch({executablePath:process.env.BROWSER_EXECUTABLE||undefined});
 const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,"index.html"))).href;
 try{
  for(const height of [320,680]){
   const page=await browser.newPage({viewport:{width:320,height}});page.setDefaultTimeout(5000);
   const requests=[];await page.route(/^https?:/,r=>{requests.push(r.request().url());return r.abort();});
   await page.goto(url);await page.evaluate(()=>document.documentElement.style.fontSize="200%");
   const el=id=>page.locator("#"+id), focus=()=>page.evaluate(()=>document.activeElement?.id||document.activeElement?.dataset.delete);
   const box=el("draft"), current=()=>box.evaluate(e=>[e.value,e.selectionStart,e.selectionEnd,e.selectionDirection]);
   const rows=()=>page.locator("#saved > div").evaluateAll(xs=>xs.map(e=>e.id));
   const opener=id=>page.locator('[data-delete="'+id+'"]');
   const storage=()=>page.evaluate(()=>[JSON.stringify(localStorage),JSON.stringify(sessionStorage)]);
   const snapshot=await storage();
   await box.focus();await page.keyboard.press("Home");for(let i=0;i<6;i++)await page.keyboard.press("ArrowRight");
   for(let i=0;i<8;i++)await page.keyboard.press("Shift+ArrowRight");
   const before=await current();assert.deepEqual(before.slice(0,3),["Start mittlere Ende",6,14]);
   await page.keyboard.press("Tab");assert.equal(await focus(),"a");
   await page.keyboard.down("Enter");await page.keyboard.down("Enter");await page.keyboard.up("Enter");
   assert.equal(await focus(),"cancel");assert.equal(await el("confirmation").isVisible(),true);
   assert.equal(await el("question").textContent(),"Kopie A endgültig löschen?");
   assert.equal(await opener("b").isDisabled(),true);
   assert.deepEqual(await rows(),["row-a","row-b"]);
   for(const [id,message] of [["help","Ich brauche Hilfe."],["stop","Stopp."]]){
    const target=await el(id).boundingBox();
    assert.ok(target.width>=44&&target.height>=44&&target.y>=0&&target.y+target.height<=height);
    await el(id).click();assert.equal(await el("core-status").textContent(),message);
    assert.deepEqual(await rows(),["row-a","row-b"]);
   }
   await el("resume").click();assert.equal(await focus(),"draft");assert.deepEqual(await current(),before);
   const field=await box.boundingBox(), sticky=await page.locator("header").boundingBox();
   assert.ok(Math.min(field.y+field.height,height)-Math.max(field.y,sticky.y+sticky.height)>=44);
   await page.keyboard.press("Tab");assert.equal(await focus(),"cancel");
   await page.keyboard.press("Enter");
   assert.equal(await el("confirmation").isVisible(),false);assert.equal(await focus(),"a");
   assert.deepEqual(await rows(),["row-a","row-b"]);
   await page.keyboard.press("Tab");assert.equal(await focus(),"b");
   await page.keyboard.press("Enter");assert.equal(await focus(),"cancel");
   assert.equal(await el("question").textContent(),"Kopie B endgültig löschen?");
   await page.keyboard.press("Tab");assert.equal(await focus(),"confirm");
   await page.keyboard.down("Enter");await page.keyboard.down("Enter");await page.keyboard.up("Enter");
   assert.deepEqual(await rows(),["row-a"]);assert.equal(await focus(),"list-title");
   assert.equal(await el("delete-status").textContent(),"Kopie B gelöscht.");
   await el("resume").click();assert.equal(await focus(),"draft");assert.deepEqual(await current(),before);
   await page.keyboard.insertText("TEST");assert.equal(await box.inputValue(),"Start TEST Ende");
   assert.deepEqual(await storage(),snapshot);assert.deepEqual(requests,[]);assert.equal(page.url(),url);
   await page.close();
   console.log("PASS",engine,browser.version(),"320 x",height,"blocked repeat, Help/Stop, cancel, only B removed, exact resume");
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
