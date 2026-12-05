const assert=require("node:assert/strict"), http=require("node:http"), fs=require("node:fs"), path=require("node:path"), {chromium,webkit}=require("playwright");
const editorFile=path.resolve(process.argv[2]||"");
const boardRoot=path.resolve(process.argv[3]||"");
if(process.argv.length!==4)throw Error("Usage: node verify-sidecar.cjs /path/to/reviewed/index.html /path/to/board-directory");
const files={"/routine.html":"text/html","/index.html":"text/html","/app.js":"text/javascript","/style.css":"text/css"};
const main='<!doctype html><meta charset="utf-8"><title>Private split context test</title><style>body{margin:0}iframe{display:block;width:100%;height:330px;border:0}</style><iframe title="Editor" src="/routine.html"></iframe><iframe title="Board" src="/index.html"></iframe><dialog id=shell><button autofocus>Cancel synthetic confirmation</button></dialog>';
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url==="/"){res.writeHead(200,{"content-type":"text/html"});res.end(main);}else if(files[req.url]){res.writeHead(200,{"content-type":files[req.url]});res.end(fs.readFileSync(req.url==="/routine.html"?editorFile:path.join(boardRoot,req.url.slice(1))));}else{res.writeHead(404);res.end();}});
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve)); const origin="http://127.0.0.1:"+server.address().port;
 let browser;try{
 const engine=process.env.PHAIRCOM_BROWSER_ENGINE||"chromium";
 browser=await ({chromium,webkit})[engine].launch({executablePath:process.env.BROWSER_EXECUTABLE||undefined});
 for(const type of ["editor-frame","parent"]){
  const c=await browser.newContext({viewport:{width:320,height:680},serviceWorkers:"block"}); try{
   const unexpected=[]; await c.route("**/*",route=>{const url=new URL(route.request().url());if(url.origin===origin&&(url.pathname==="/"||files[url.pathname]))return route.continue();unexpected.push(url.href);return route.abort();});
   const p=await c.newPage();p.setDefaultTimeout(5000);await p.goto(origin);
   const editor=p.frameLocator('iframe[title="Editor"]'), board=p.frameLocator('iframe[title="Board"]');
   await editor.locator("#template-select").selectOption("using-the-toilet");
   await editor.locator("#copy-button").click();await editor.locator("#save-button").click();
   const stored=()=>editor.locator("body").evaluate(()=>JSON.stringify(localStorage));
   const snapshot=await stored();
   const field=editor.locator("#step-14");
   await field.fill("Start mittlere Ende");
   await p.keyboard.press("Home");for(let i=0;i<6;i++)await p.keyboard.press("ArrowRight");
   for(let i=0;i<8;i++)await p.keyboard.press("Shift+ArrowRight");
   const state=()=>field.evaluate(e=>[e.value,e.selectionStart,e.selectionEnd,e.selectionDirection]);
   const original=await state();
   assert.deepEqual(original.slice(0,3),["Start mittlere Ende",6,14]);
   const output=board.locator("#utterance");
   const help=board.getByRole("button",{name:"Hilfe",exact:true});
   const stop=board.getByRole("button",{name:"Stopp",exact:true});
   if(type==="editor-frame"){
    await editor.locator("#forget-button").click();
    const modal=editor.locator("#forget-dialog");
    assert.equal(await modal.evaluate(e=>e.open),true);
    assert.equal(await modal.evaluate(e=>e.ownerDocument.activeElement.textContent.trim()),"Abbrechen");
    await help.click();assert.equal(await output.textContent(),"Hilfe");
    assert.equal(await modal.evaluate(e=>e.open),true);
    await stop.focus();await p.keyboard.press("Tab");
    assert.equal(await help.evaluate(e=>e.ownerDocument.activeElement===e),true);
    assert.equal(await modal.evaluate(e=>e.open),true);
    assert.equal(await stored(),snapshot);
    await modal.getByRole("button",{name:"Abbrechen",exact:true}).click();
    assert.equal(await modal.evaluate(e=>e.open),false);
    assert.equal(await editor.locator("#forget-button").evaluate(e=>e.ownerDocument.activeElement===e),true);
   }else{
    await help.scrollIntoViewIfNeeded();
    const r=await help.boundingBox(); assert.ok(r&&r.height>0);
    const shell=p.locator("#shell");
    await shell.evaluate(e=>e.showModal());
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2);
    assert.equal(await output.textContent(),"");
    assert.equal(await shell.evaluate(e=>e.open),true);
    await p.keyboard.press("Escape");assert.equal(await shell.evaluate(e=>e.open),false);
    await help.click();assert.equal(await output.textContent(),"Hilfe");
   }
   await field.focus();assert.deepEqual(await state(),original);
   assert.equal(await stored(),snapshot);assert.deepEqual(unexpected,[]);
   console.log("PASS",engine,browser.version(),type,"expected board availability, no delete and exact selection on explicit refocus");
  }finally{await c.close();}
 }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(err=>{console.error(err);process.exitCode=1;});
