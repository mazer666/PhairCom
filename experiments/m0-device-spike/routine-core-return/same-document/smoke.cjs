const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium,webkit}=require("playwright");
const url=pathToFileURL(path.resolve(process.argv[2])).href;
(async()=>{
 const engine=process.env.PHAIRCOM_BROWSER_ENGINE||"chromium";
 const browser=await ({chromium,webkit})[engine].launch({executablePath:process.env.BROWSER_EXECUTABLE||undefined});
 try{
 for(const action of ["Hilfe","Stopp"]){
  const c=await browser.newContext({viewport:{width:320,height:680}});try{
   const p=await c.newPage();p.setDefaultTimeout(5000);
   const external=[],errors=[];p.on("pageerror",e=>errors.push(e.message));await p.route(/^https?:/,r=>{external.push(r.request().url());return r.abort();});
   await p.goto(url);await p.evaluate(()=>document.documentElement.style.fontSize="200%");
   const el=id=>p.locator("#"+id), board=el("lab-board"), output=el("utterance"), button=name=>board.getByRole("button",{name,exact:true});
   const slots=()=>board.locator(".board button").evaluateAll(xs=>xs.map(e=>{const r=e.getBoundingClientRect();return [e.textContent,r.x,r.y+scrollY,r.width,r.height];}));
   const ids=await slots();assert.equal(ids.length,16);assert.ok(ids.every(([,x,y,w,h])=>w>=44&&h>=44&&x>=0&&x+w<=320));
   await el("template-select").selectOption("using-the-toilet");await el("copy-button").click();await el("add-step-button").click();
   await el("step-15").fill("Gespeicherter Testschritt");await el("save-button").click();
   const field=el("step-15");await field.fill("Start mittlere Ende");
   await p.keyboard.press("Home");for(let i=0;i<6;i++)await p.keyboard.press("ArrowRight");
   for(let i=0;i<8;i++)await p.keyboard.press("Shift+ArrowRight");
   const state=()=>field.evaluate(e=>[e.value,e.selectionStart,e.selectionEnd,e.selectionDirection]);
   const original=await state();
   assert.deepEqual(original.slice(0,3),["Start mittlere Ende",6,14]);
   const persisted=()=>p.evaluate(()=>JSON.stringify(localStorage));
   const snapshot=await persisted();
   await output.evaluate(e=>{e.dataset.changes="0";new MutationObserver(rs=>{e.dataset.changes=String(Number(e.dataset.changes)+rs.length);}).observe(e,{childList:true});});
   await p.keyboard.press("Tab");
   assert.equal(await p.locator(".board-jump:focus").count(),1);
   await p.keyboard.press("Enter");
   assert.equal(await button("Hilfe").evaluate(e=>e===document.activeElement),true);
   if(action==="Stopp")await p.keyboard.press("Shift+Tab");
   assert.equal(await button(action).evaluate(e=>e===document.activeElement),true);
   await p.keyboard.down("Enter");await p.keyboard.down("Enter");await p.keyboard.up("Enter");
   assert.equal(await output.textContent(),action);assert.equal(await output.getAttribute("data-changes"),"1");
   assert.deepEqual(await slots(),ids);
   for(let i=0;i<(action==="Hilfe"?3:2);i++)await p.keyboard.press("Shift+Tab");
   assert.equal(await el("lab-resume").evaluate(e=>e===document.activeElement),true);
   await p.keyboard.press("Enter");
   assert.equal(await field.evaluate(e=>e===document.activeElement),true);assert.deepEqual(await state(),original);
   const r=await field.boundingBox();assert.ok(r.y>=0&&r.y+r.height<=680);
   await el("forget-button").click();
   assert.equal(await el("cancel-forget").evaluate(e=>e===document.activeElement),true);
   await button(action).click();
   assert.equal(await output.getAttribute("data-changes"),"2");
   assert.equal(await el("forget-dialog").isVisible(),true);assert.deepEqual(await persisted(),snapshot);
   await el("cancel-forget").click();
   assert.equal(await el("forget-dialog").isVisible(),false);
   assert.equal(await el("forget-button").evaluate(e=>e===document.activeElement),true);
   await el("lab-resume").click();assert.deepEqual(await state(),original);
   await p.keyboard.insertText("TEST");assert.equal(await field.inputValue(),"Start TEST Ende");
   assert.deepEqual(await persisted(),snapshot);assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
   p.on("dialog",d=>d.accept());await p.reload();await el("template-select").selectOption("using-the-toilet");
   assert.equal(await el("step-15").inputValue(),"Gespeicherter Testschritt");
   assert.equal(await output.textContent(),"");
   await el("template-select").selectOption("wash-hands");
   await el("copy-button").click();await el("copy-title").fill("Andere Kopie");await el("save-button").click();
   await el("template-select").selectOption("using-the-toilet");
   await el("forget-button").click();assert.equal(await el("forget-dialog").isVisible(),true);
   await el("template-select").selectOption("wash-hands");
   assert.equal(await el("forget-dialog").isVisible(),false);
   assert.equal(await p.locator(".saved-routine-title").count(),2);
   await el("template-select").selectOption("using-the-toilet");
   await el("step-15").fill("Entwurf nach Löschung");
   await el("forget-button").click();
   await p.keyboard.press("Tab");
   assert.equal(await el("confirm-forget").evaluate(e=>e===document.activeElement),true);
   await p.keyboard.down("Enter");await p.keyboard.down("Enter");await p.keyboard.up("Enter");
   assert.deepEqual(await p.locator(".saved-routine-title").allTextContents(),["Andere Kopie"]);
   assert.equal(await el("step-15").inputValue(),"Entwurf nach Löschung");

   console.log("PASS",engine,browser.version(),action,"stable board, native keys, in-editor confirmation, precise draft return and reload");
  }finally{await c.close();}
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
