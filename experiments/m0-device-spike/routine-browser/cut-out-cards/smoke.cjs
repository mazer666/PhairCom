const assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),{execFileSync}=require("node:child_process"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const url=pathToFileURL(path.resolve(process.argv[2])).href;
const norm=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"phaircom-card-pdf-"));
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||undefined});
 try{
 for(const lang of ["de-AT","en","fr","it","es"]){
  const c=await browser.newContext({viewport:{width:320,height:680},acceptDownloads:true});try{
   const p=await c.newPage();const net=[];await p.route(/^https?:/,r=>{net.push(r.request().url());return r.abort();});await p.goto(url);
   const el=id=>p.locator("#"+id);const field=el("print-format");
   await el("ui-language").selectOption(lang);
   await el("template-language").selectOption(lang);
   await el("template-select").selectOption("using-the-toilet");
   await el("copy-button").click();
   await el("save-button").click();
   const state=()=>p.evaluate(()=>JSON.stringify(localStorage));
   const snapshot=await state();
   const download=async(mode)=>{
    await field.selectOption(mode);
    const d=p.waitForEvent("download");await el("docx-button").click();
    return fs.readFileSync(await (await d).path());
   };
   assert.equal(await field.inputValue(),"list");
   if(lang==="de-AT")assert.deepEqual(await download("list"),await download("cards"));
   await field.selectOption("cards");
   const prove=async(n)=>{
    const fields=p.locator("input[id^=step-]");
    const expected=await fields.evaluateAll(xs=>xs.map(e=>e.value.trim()));
    assert.equal(expected.length,n);assert.ok(expected.every(Boolean));
    const printText=await p.locator("#print-cards li span").allTextContents();
    assert.deepEqual(await p.locator("#print-cards .card-routine").allTextContents(),Array(n).fill(await el("copy-title").inputValue()));
    assert.deepEqual(printText,expected);
    const filename=path.join(dir,lang+"-"+n+".pdf");
    await p.emulateMedia({media:"print"});
    await p.pdf({path:filename,preferCSSPageSize:true,printBackground:false});
    const info=execFileSync("pdfinfo",[filename],{encoding:"utf8"});
    assert.match(info,new RegExp("Pages:\\s+"+Math.ceil(n/4)+"\\b"));assert.match(info,/Page size:\s+59[45](?:\.\d+)? x 84[12](?:\.\d+)? pts/);
    const pages=execFileSync("pdftotext",["-raw",filename,"-"],{encoding:"utf8"}).split("\f").filter(t=>t.trim());
    assert.equal(pages.length,Math.ceil(n/4));
    for(let i=0;i<pages.length;i++){
     const text=norm(pages[i]).replace(/W\s+W/g,"WW");let cursor=0;
     for(let j=i*4;j<Math.min(n,i*4+4);j++){
      const tag=(j+1)+" / "+n, off=text.indexOf(tag,cursor);
      assert.ok(off>=cursor,lang+"/"+n+": missing ordinal "+tag+" in "+text);
      const step=norm(expected[j]);const next=text.indexOf(step,off+tag.length);
      assert.ok(next>=off+tag.length,lang+"/"+n+": missing whole step: "+step+" from "+text);
      cursor=next+step.length;
     }
    }
    await p.emulateMedia({media:"print"});
    const fits=await p.locator("#print-cards li").evaluateAll(xs=>xs.every(e=>e.scrollWidth<=e.clientWidth&&e.scrollHeight<=e.clientHeight));
    assert.ok(fits);
    await p.emulateMedia({media:"screen"});
    console.log("PASS",lang,n,pages.length,"A4 pages, full ordered numbered steps");
   };
   await prove(15);
   await el("add-step-button").click();
   await el("step-15").fill("W".repeat(90));
   await prove(16);
   for(let i=15;i>0;i--)await p.locator('button[data-action="remove"][data-step="'+i+'"]').click();
   await prove(1);
   assert.equal(await state(),snapshot);assert.deepEqual(net,[]);
   if(lang==="de-AT"){
    p.on("dialog",d=>d.accept());await p.reload();assert.equal(await field.inputValue(),"list");
   }
  }finally{await c.close();}
 }
 }finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1;});
