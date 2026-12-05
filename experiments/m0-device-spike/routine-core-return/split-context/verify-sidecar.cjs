const assert=require("node:assert/strict"), http=require("node:http"), fs=require("node:fs"), path=require("node:path"), {chromium,webkit}=require("playwright");
const editorFile=path.resolve(process.argv[2]||"");
const boardRoot=path.resolve(process.argv[3]||"");
if(process.argv.length!==4)throw Error("Usage: node verify-sidecar.cjs /path/to/reviewed/index.html /path/to/board-directory");
const files={"/routine.html":"text/html","/index.html":"text/html","/app.js":"text/javascript","/style.css":"text/css"};
const main='<!doctype html><meta charset="utf-8"><title>Private split context test</title><style>body{margin:0}iframe{display:block;width:100%;height:330px;border:0}</style><iframe title="Editor" src="/routine.html"></iframe><iframe title="Board" src="/index.html"></iframe>';
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url==="/"){res.writeHead(200,{"content-type":"text/html"});res.end(main);}else if(files[req.url]){res.writeHead(200,{"content-type":files[req.url]});res.end(fs.readFileSync(req.url==="/routine.html"?editorFile:path.join(boardRoot,req.url.slice(1))));}else{res.writeHead(404);res.end();}});
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve)); const origin="http://127.0.0.1:"+server.address().port;
 let browser;try{
 const engine=process.env.PHAIRCOM_BROWSER_ENGINE||"chromium";
 browser=await ({chromium,webkit})[engine].launch({executablePath:process.env.BROWSER_EXECUTABLE||undefined});
 for(const name of ["Hilfe","Stopp"]){
  const c=await browser.newContext({viewport:{width:320,height:680},serviceWorkers:"block"}); try{
   const unexpected=[]; await c.route("**/*",route=>{const url=new URL(route.request().url());if(url.origin===origin&&(url.pathname==="/"||files[url.pathname]))return route.continue();unexpected.push(url.href);return route.abort();});
   const p=await c.newPage();p.setDefaultTimeout(5000);await p.goto(origin);
   const editor=p.frameLocator('iframe[title="Editor"]'), board=p.frameLocator('iframe[title="Board"]');
   await editor.locator("#template-select").selectOption("using-the-toilet");
   await editor.locator("#copy-button").click();
   await editor.locator("#add-step-button").click();
   assert.equal(await editor.locator("input[id^=step-]").count(),16);
   const field=editor.locator("#step-15");await field.fill("Start mittlere Ende");
   await p.keyboard.press("Home"); for(let i=0;i<6;i++)await p.keyboard.press("ArrowRight");
   for(let i=0;i<8;i++)await p.keyboard.press("Shift+ArrowRight");
   const state=()=>field.evaluate(e=>[e.value,e.selectionStart,e.selectionEnd,e.selectionDirection]);
   const before=await editor.locator("input[id^=step-]").evaluateAll(xs=>xs.map(e=>e.value));
   const storage=()=>editor.locator("body").evaluate(()=>[JSON.stringify(localStorage),JSON.stringify(sessionStorage)]);
   const persisted=await storage();
   const original=await state();
   assert.deepEqual(original.slice(0,3),["Start mittlere Ende",6,14]);
   await board.locator("#utterance").evaluate(e=>{e.dataset.changes="0";new MutationObserver(records=>{e.dataset.changes=String(Number(e.dataset.changes)+records.length);}).observe(e,{childList:true});});
   await board.getByRole("button",{name,exact:true}).click();
   assert.equal(await board.locator("#utterance").textContent(),name);
   assert.equal(await board.locator("#utterance").getAttribute("data-changes"),"1");
   assert.deepEqual(await state(),original);
   await field.focus();
   assert.deepEqual(await state(),original);
   assert.equal(await field.evaluate(e=>e===e.ownerDocument.activeElement),true);
   await p.keyboard.insertText("TEST");
   assert.equal(await field.inputValue(),"Start TEST Ende");
   assert.deepEqual(await editor.locator("input[id^=step-]").evaluateAll(xs=>xs.map(e=>e.value)),[...before.slice(0,15),"Start TEST Ende"]);
   assert.deepEqual(await storage(),persisted);
   assert.equal(await board.locator("#utterance").getAttribute("data-changes"),"1");
   assert.deepEqual(unexpected,[]);
   console.log("PASS",engine,browser.version(),name,"single visual update and exact selection on explicit editor refocus");
  }finally{await c.close();}
 }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(err=>{console.error(err);process.exitCode=1;});
