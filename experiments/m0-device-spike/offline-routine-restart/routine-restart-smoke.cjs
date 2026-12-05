const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const { createServer } = require("node:http");
const { createHash } = require("node:crypto");
const { mkdtempSync, readFileSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { execFileSync } = require("node:child_process");

const pagePath = "/lab/routine.html";
const installPath = "/lab/install.html";
const marker = "PhairCom synthetic offline restart v1";
const bundle=process.argv[2];
assert(bundle,"Provide the directory containing the reviewed staged routine editor");
const html = readFileSync(join(bundle,"index.html"));
const lines=readFileSync(join(bundle,"_headers"),"utf8").trim().split(/\r?\n/u);
assert.equal(lines.shift(),"/*","Expected the single reviewed header block");
const headers=Object.fromEntries(lines.map(line=>{
  const at=line.indexOf(":");
  assert(at>0,"Invalid header line");
  return [line.slice(0,at).trim(),line.slice(at+1).trim()];
}));
const checker=join(__dirname,"../routine-browser/check-docx.py");
const setupHtml = `<!doctype html><meta charset="utf-8"><title>Offline install lab</title><script>window.registerLab=()=>navigator.serviceWorker.register("./sw.js")</script>`;
const worker = `
const CACHE = "phaircom-m0b-standalone-test-v1";
const FIXTURE = new URL("/lab/routine.html", self.location.origin).href;
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(async cache => {
  const request = new Request(FIXTURE, {cache:"reload",redirect:"error",credentials:"omit"});
  const result = await fetch(request);
  if (!result.ok || result.url !== FIXTURE) throw new Error("Exact fixture required");
  await cache.put(request,result);
})));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.url === FIXTURE && e.request.method === "GET") {
    e.respondWith(caches.open(CACHE).then(async c => await c.match(FIXTURE) || Response.error()));
  } else {
    e.respondWith(Response.error());
  }
});`;
const expected = createHash("sha256").update(html).digest("hex");
const candidateHtml = Buffer.from(html.toString().replace("<title>", "<title>Candidate "));
const candidateHash = createHash("sha256").update(candidateHtml).digest("hex");
const candidateWorker = worker.replaceAll("phaircom-m0b-standalone-test-v1","phaircom-m0b-standalone-test-v2");
const mode=process.env.PHAIRCOM_LAB_UPDATE||"reject";
assert(["none","reject","accept"].includes(mode));
const serveCandidate=mode==="accept";
let phase = 1;
let attemptedCandidateRequests = 0;

const engine = process.env.PHAIRCOM_BROWSER_ENGINE === "webkit" ? webkit : chromium;

(async()=>{
  const server=createServer((req,res)=>{
    if(req.url===pagePath && phase===2){
      attemptedCandidateRequests++;
      if(!serveCandidate){res.writeHead(503,{"cache-control":"no-store"}).end();return;}
    }
    const found=req.url===pagePath ? ["text/html; charset=utf-8",phase===2?candidateHtml:html] :
      req.url==="/lab/sw.js" ? ["text/javascript; charset=utf-8",phase===2?candidateWorker:worker] :
      req.url===installPath ? ["text/html; charset=utf-8",setupHtml] : null;
    if(req.method!=="GET" || !found){res.writeHead(404).end();return;}
    res.writeHead(200,req.url===pagePath ? {"content-type":found[0],...headers} : {"content-type":found[0],"cache-control":"no-store"}).end(found[1]);
  });
  const dir=mkdtempSync(join(tmpdir(),"phaircom-sw-profile-"));
  const blank=mkdtempSync(join(tmpdir(),"phaircom-sw-negative-"));
  const options={executablePath:process.env.BROWSER_PATH};
  let ctx;
  try {
    await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
    const local=`http://127.0.0.1:${server.address().port}`;
    const url=local+pagePath;
    ctx=await engine.launchPersistentContext(dir,options);
    let p=ctx.pages()[0]||await ctx.newPage();
    await p.goto(local+installPath);
    await p.evaluate(async()=>{
      await window.registerLab();
      await navigator.serviceWorker.ready;
    });
    await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);
    await p.goto(url);
    await p.locator("#template-select").selectOption("using-the-toilet");
    await p.locator("#copy-button").click();
    await p.locator("#copy-title").fill(marker);
    await p.locator("#save-button").click();
    await p.locator("#saved-routine-list button").waitFor();
    const expectedSteps = await p.locator("#preview-steps li").allTextContents();
    assert.equal(expectedSteps.length,15);
    const snapshot=await p.evaluate(()=>JSON.stringify(localStorage));
    assert(snapshot.includes(marker));
    await p.locator("#copy-title").fill("Unsaved synthetic change");
    assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),snapshot);
    if (mode!=="none") {
      phase=2;
      const lifecycle=await p.evaluate(async()=>{
        const reg=await navigator.serviceWorker.getRegistration("/lab/routine.html");
        const installingReached=new Promise((resolve,reject)=>{
          const timeout=setTimeout(()=>reject(new Error("No replacement finalized")),9000);
          const listener=()=>{
            const next=reg.installing;
            if(!next)return;
            const state=()=>{
              if(["installed","activated","redundant"].includes(next.state)){clearTimeout(timeout);resolve(next.state);}
            };
            next.addEventListener("statechange",state);
            state();
          };
          reg.addEventListener("updatefound",listener,{once:true});
        });
        const updateFailed=await reg.update().then(()=>false,()=>true);
        return {state:await installingReached,updateFailed};
      });
      assert.equal(attemptedCandidateRequests,1);
      if(serveCandidate){
        assert(["installed","activated"].includes(lifecycle.state),lifecycle.state);
      } else assert.equal(lifecycle.state,"redundant");
      assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),snapshot);
  
    }
    await ctx.close();ctx=null;
    await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));
    await assert.rejects(fetch(url), "Independent network request must fail with loopback server shut down");

    ctx=await engine.launchPersistentContext(dir,options);
    p=ctx.pages()[0]||await ctx.newPage();
    const res=await p.goto(url,{timeout:10000});
    assert.equal(res.status(),200);
    if(engine===chromium) assert.equal(res.fromServiceWorker(),true);
    assert.equal(createHash("sha256").update(await res.body()).digest("hex"),serveCandidate?candidateHash:expected);
    await p.locator("#saved-routine-list button").click();
    assert.equal(await p.locator("#copy-title").inputValue(),marker);
    assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),snapshot);
    assert.notEqual(await p.locator("#copy-title").inputValue(),"Unsaved synthetic change");

    assert.deepEqual(await p.locator("#preview-steps li").allTextContents(),expectedSteps);
    const [download] = await Promise.all([p.waitForEvent("download"),p.locator("#docx-button").click()]);
    const doc = join(dir,"routine.docx");
    await download.saveAs(doc);
    execFileSync("python3",[checker,doc,JSON.stringify([marker,...expectedSteps]),"--language-unset"],{stdio:"inherit"});
    if(engine===chromium) {
      const pdf = join(dir,"routine.pdf");
      await p.pdf({path:pdf,preferCSSPageSize:true});
      const pdfText = execFileSync("pdftotext",[pdf,"-"],{encoding:"utf8"});
      assert(pdfText.includes(marker));
      assert.match(execFileSync("pdfinfo",[pdf],{encoding:"utf8"}),/Page size: .+\(A4\)/);
    }
    assert(await p.evaluate(()=>navigator.serviceWorker.controller!==null));
    await assert.rejects(p.evaluate(async()=>await fetch("/lab/not-cached.html").then(r=>r.text())));
    await ctx.close();ctx=null;

    ctx=await engine.launchPersistentContext(blank,options);
    p=ctx.pages()[0]||await ctx.newPage();
    await assert.rejects(p.goto(url,{timeout:5000}),"A never-installed profile must fail");
    console.log(mode==="none" ? "PASS: saved routine reopened and exported after an offline cold relaunch." : serveCandidate ? "PASS: valid lab update replaces old HTML without changing local records." : "PASS: refused replacement leaves verified older HTML and local records unchanged after offline relaunch.");
  } finally{
    if(ctx)await ctx.close();
    if(server.listening)await new Promise(resolve=>server.close(resolve));
    rmSync(dir,{recursive:true,force:true});rmSync(blank,{recursive:true,force:true});
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
