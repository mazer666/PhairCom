const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium,webkit}=require("playwright");
const url=pathToFileURL(path.resolve(process.argv[2])).href;
const wording={
 "de-AT":["Papierformat","A4 · Ausschneidekarten","Karten am Bildschirm (keine Seitenansicht)"],
 fr:["Mise en page","A4 · Cartes à découper","Cartes à l’écran (sans aperçu de page)"]
};
(async()=>{
 const engine=process.env.PHAIRCOM_BROWSER_ENGINE||"chromium";
 const browser=await ({chromium,webkit})[engine].launch({executablePath:process.env.BROWSER_EXECUTABLE||undefined});
 try{
 for(const lang of Object.keys(wording)){
  const c=await browser.newContext({viewport:{width:320,height:680},acceptDownloads:true});try{
   const p=await c.newPage();p.setDefaultTimeout(5000);
   const external=[];await p.route(/^https?:/,r=>{external.push(r.request().url());return r.abort();});
   await p.addInitScript(()=>{window.printFormats=[];window.print=()=>window.printFormats.push(document.documentElement.dataset.printFormat||"list");});
   await p.goto(url);await p.evaluate(()=>document.documentElement.style.fontSize="200%");
   const el=id=>p.locator("#"+id), [label,option,heading]=wording[lang];
   await el("ui-language").selectOption(lang);
   await el("template-language").selectOption(lang);
   await el("copy-button").click();
   await el("save-button").click();
   const field=el("step-0");await field.fill("Start mittlere Ende");
   await p.keyboard.press("Home");for(let i=0;i<6;i++)await p.keyboard.press("ArrowRight");
   for(let i=0;i<8;i++)await p.keyboard.press("Shift+ArrowRight");
   const state=()=>field.evaluate(e=>[e.value,e.selectionStart,e.selectionEnd,e.selectionDirection]);
   const original=await state();
   assert.deepEqual(original.slice(0,3),["Start mittlere Ende",6,14]);
   const storage=()=>p.evaluate(()=>JSON.stringify(localStorage));
   const snapshot=await storage();
   const fmt=p.getByRole("combobox",{name:label,exact:true});
   const focus=()=>p.evaluate(()=>document.activeElement?.id);
   const seek=async(id)=>{for(let i=0;i<100;i++){if(await focus()===id)return;await p.keyboard.press("Tab");}throw Error("not reachable: "+id);};
   await seek("print-format");
   assert.equal(await fmt.inputValue(),"list");
   assert.equal(await el("screen-card-preview").isVisible(),false);
   const focused=await fmt.evaluate(e=>[e.matches(":focus-visible"),getComputedStyle(e).outlineStyle,parseFloat(getComputedStyle(e).outlineWidth)]);
   assert.deepEqual(focused,[true,"solid",3]);
   await p.keyboard.press("ArrowDown");
   assert.equal(await fmt.inputValue(),"cards");
   assert.equal(await fmt.locator("option:checked").textContent(),option);
   assert.equal(await focus(),"print-format");
   assert.equal(await el("screen-card-label").textContent(),heading);
   assert.equal(await el("screen-card-preview").isVisible(),true);
   assert.equal(await el("preview-steps").isVisible(),false);
   const cards=p.locator("#screen-cards li");
   assert.deepEqual(await cards.locator("span").allTextContents(),await p.locator("input[id^=step-]").evaluateAll(e=>e.map(x=>x.value.trim())));
   const first=await cards.nth(0).boundingBox(),second=await cards.nth(1).boundingBox();
   assert.ok(first&&second&&first.x===second.x&&first.y+first.height<second.y);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
   for(const id of ["print-format","print-button","docx-button"]){
    const r=await el(id).boundingBox();assert.ok(r.height>=44&&r.x>=0&&r.x+r.width<=320,id+" clipped or undersized "+JSON.stringify(r));
   }
   await seek("print-button");await p.keyboard.press("Enter");
   assert.deepEqual(await p.evaluate(()=>window.printFormats),["cards"]);
   await seek("docx-button");const dl=p.waitForEvent("download");await p.keyboard.press("Enter");
   assert.match((await dl).suggestedFilename(),/\.docx$/i);
   await fmt.focus();await p.keyboard.press("ArrowUp");
   assert.equal(await fmt.inputValue(),"list");assert.equal(await el("screen-card-preview").isVisible(),false);
   assert.equal(await el("preview-steps").isVisible(),true);
   await field.focus();assert.deepEqual(await state(),original);
   assert.equal(await storage(),snapshot);assert.deepEqual(external,[]);
   console.log("PASS",engine,browser.version(),lang,"keyboard/layout/visible focus/Print handoff/Word/draft");
  }finally{await c.close();}
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
