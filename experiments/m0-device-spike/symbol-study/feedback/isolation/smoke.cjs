const assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),{chromium,webkit}=require("playwright");
const [editor,board,feedback]=process.argv.slice(2);
if(!editor||!board||!feedback)throw new Error("Usage: node smoke.cjs REVIEWED_EDITOR BOARD_DIRECTORY FEEDBACK_HTML");
const shell=`<!doctype html><meta charset="utf-8"><title>Private feedback isolation harness</title><style>body{margin:0}button{min-height:44px}iframe{display:block;width:100%;height:330px;border:0}[hidden]{display:none!important}</style>
<button id="open" type="button" aria-expanded="false">Feedbackbereich öffnen</button>
<section id="feedback" aria-label="Separater Feedbackbereich" hidden><button id="close" type="button">Zum Entwurf zurück</button></section>
<iframe title="Routineneditor" src="/routine.html"></iframe><iframe title="Kommunikationstafel" src="/board/index.html"></iframe>
<script>
const open=document.querySelector("#open"), section=document.querySelector("#feedback");
open.onclick=()=>{open.setAttribute("aria-expanded","true");section.hidden=false;let frame=section.querySelector("iframe");if(!frame){frame=document.createElement("iframe");frame.title="Feedback";frame.src="/feedback.html";frame.onload=()=>frame.contentDocument.querySelector("#reference").focus();section.append(frame);}else{frame.contentDocument.querySelector("#reference").focus();}};
document.querySelector("#close").onclick=()=>{section.hidden=true;open.setAttribute("aria-expanded","false");open.focus();};
</script>`;
const files={
 "/routine.html":[editor,"text/html"],
 "/board/index.html":[path.join(board,"index.html"),"text/html"],
 "/board/style.css":[path.join(board,"style.css"),"text/css"],
 "/board/app.js":[path.join(board,"app.js"),"text/javascript"],
 "/feedback.html":[feedback,"text/html"]
};
function verifyTarget(value,id){
 const u=new URL(value);
 assert.equal(u.origin+u.pathname,"https://github.com/mazer666/PhairCom/issues/new");
 assert.equal(u.hash,"");assert.equal(u.username,"");assert.equal(u.password,"");
 assert.deepEqual([...u.searchParams],[["template","symbol-feedback.yml"],["symbol_id",id],["catalog_ref","TEST-ONLY"]]);
}
(async()=>{
 let browser;const srv=http.createServer((req,res)=>{
 if(req.url==="/"){res.writeHead(200,{"content-type":"text/html; charset=utf-8"});res.end(shell);return;}
 const file=files[req.url];if(!file){res.writeHead(404);res.end();return;}
 res.writeHead(200,{"content-type":file[1]+"; charset=utf-8"});res.end(fs.readFileSync(file[0]));
 });
 await new Promise(r=>srv.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+srv.address().port;
 try{
  const engine=process.env.PHAIRCOM_BROWSER_ENGINE||"chromium";
  browser=await ({chromium,webkit})[engine].launch({executablePath:process.env.BROWSER_EXECUTABLE||undefined});
  const c=await browser.newContext({viewport:{width:320,height:680},serviceWorkers:"block"});try{
   const external=[],paths=[];await c.route("**/*",route=>{const u=new URL(route.request().url());if(u.origin!==origin||(u.pathname!=="/"&&!files[u.pathname])){external.push(u.href);return route.abort();}paths.push(u.pathname);return route.continue();});
   const p=await c.newPage();p.setDefaultTimeout(5000);const errors=[];p.on("pageerror",e=>errors.push(e.message));await p.goto(origin);
   const editorFrame=p.frameLocator('iframe[title="Routineneditor"]'), boardFrame=p.frameLocator('iframe[title="Kommunikationstafel"]');
   await editorFrame.locator("#copy-button").click();
   await editorFrame.locator("#copy-title").fill("SAVED_ONLY_ß_猫");
   await editorFrame.locator("#step-0").fill("SAVED_STEP_é_試");
   await editorFrame.locator("#save-button").click();
   await editorFrame.locator("#template-select").selectOption("using-the-toilet");
   await editorFrame.locator("#copy-button").click();
   await editorFrame.locator("#copy-title").fill("UNSAVED_ONLY_ä_🦉");
   const field=editorFrame.locator("#step-0");
   await field.fill("DRAFT_STEP_é_Ω");
   await p.keyboard.press("Home");for(let i=0;i<5;i++)await p.keyboard.press("Shift+ArrowRight");
   const draft=()=>field.evaluate(e=>[e.value,e.selectionStart,e.selectionEnd,e.selectionDirection]);
   const original=await draft();assert.deepEqual(original.slice(0,3),["DRAFT_STEP_é_Ω",0,5]);
   const saved=()=>editorFrame.locator("body").evaluate(()=>JSON.stringify(localStorage));
   const snapshot=await saved();for(const t of ["SAVED_ONLY","SAVED_STEP"])assert.ok(snapshot.includes(t));
   assert.ok(!snapshot.includes("UNSAVED_ONLY"));
   const utterance=boardFrame.locator("#utterance");
   await boardFrame.getByRole("button",{name:"Stopp",exact:true}).click();
   assert.equal(await utterance.textContent(),"Stopp");
   assert.ok(!paths.includes("/feedback.html"));
   await p.locator("#open").focus();await p.keyboard.press("Enter");
   const f=p.frameLocator('iframe[title="Feedback"]'), ref=f.locator("#reference"), preview=f.locator("#target-preview");
   await f.locator("#reference:focus").waitFor();
   assert.equal(await preview.isVisible(),false);assert.equal(paths.filter(x=>x==="/feedback.html").length,1);
   await p.keyboard.press("ArrowDown");assert.equal(await ref.inputValue(),"sample-2");
   await p.keyboard.press("Tab");await p.keyboard.press("Tab");
   assert.ok(await f.locator("#check-target:focus").count());
   await p.keyboard.press("Enter");await preview.waitFor();
   const target=await preview.textContent();verifyTarget(target,"TEST-ONLY-2");
   assert.throws(()=>verifyTarget(target+"&draft=SAVED_ONLY","TEST-ONLY-2"));
   assert.ok(!target.includes("UNSAVED")&&!target.includes("STEP")&&!target.includes("SAVED"));
   assert.equal(await f.locator('a[href],form').count(),0);
   await p.keyboard.press("Tab");assert.ok(await f.locator("#cancel:focus").count());
   await p.keyboard.press("Enter");assert.equal(await preview.isVisible(),false);
   assert.ok(await f.locator("#reference:focus").count());
   await p.keyboard.press("Shift+Tab");assert.ok(await p.locator("#close:focus").count());await p.keyboard.press("Enter");
   assert.ok(await p.locator("#open:focus").count());assert.equal(await p.locator("#feedback").isVisible(),false);
   await field.focus();assert.deepEqual(await draft(),original);
   assert.equal(await editorFrame.locator("#copy-title").inputValue(),"UNSAVED_ONLY_ä_🦉");
   assert.equal(await saved(),snapshot);assert.equal(await utterance.textContent(),"Stopp");
   await boardFrame.getByRole("button",{name:"Hilfe",exact:true}).click();
   assert.equal(await utterance.textContent(),"Hilfe");
   assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
   console.log("PASS",engine,browser.version(),"only allowed public identifiers, no external requests, isolated draft and board");
  }finally{await c.close();}
 }finally{if(browser)await browser.close();await new Promise(r=>srv.close(r));}
})().catch(err=>{console.error(err);process.exitCode=1;});
