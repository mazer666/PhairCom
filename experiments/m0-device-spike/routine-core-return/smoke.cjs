const assert=require("node:assert/strict");const path=require("node:path");const{pathToFileURL}=require("node:url");const{chromium,webkit}=require("playwright");
(async()=>{
  const name=process.env.PHAIRCOM_BROWSER_ENGINE || "chromium";
  const browser=await ({chromium,webkit}[name]).launch({executablePath:process.env.BROWSER_EXECUTABLE||undefined});
  const file=pathToFileURL(path.join(__dirname,"index.html")).href;
  try{
    for(const lane of ["keyboard","touch"]){
      const ctx=await browser.newContext({viewport:{width:320,height:680},hasTouch:lane==="touch"});
      try {
        const p=await ctx.newPage();p.setDefaultTimeout(5000);
        const requests=[];
        await p.route(/^https?:/,r=>{requests.push(r.request().url());return r.abort();});
        await p.goto(file);
        await p.evaluate(()=>document.documentElement.style.fontSize="200%");
        const box=p.locator("#draft");
        const output=p.locator("#output");
        const help=p.locator("#help"),stop=p.locator("#stop"),resume=p.locator("#resume");
        const focus=()=>p.evaluate(()=>document.activeElement?.id);
        const current=()=>box.evaluate(el=>[el.value,el.selectionStart,el.selectionEnd,el.selectionDirection]);
        const headerBounds=()=>p.evaluate(()=>["help","stop"].map(id=>{
          const r=document.getElementById(id).getBoundingClientRect();return [r.x,r.y,r.width,r.height];
        }));
        await box.focus();
        await p.keyboard.press("Control+a");
        await p.keyboard.insertText("Offener Entwurf · café / Καλημέρα");
        await p.keyboard.press("Shift+ArrowLeft");
        await p.keyboard.press("Shift+ArrowLeft");
        const before=await current();
        assert.equal(before[0],"Offener Entwurf · café / Καλημέρα");
        assert.equal(before[2]-before[1],2);
        const initialHistory=await p.evaluate(()=>history.length);
        const first=await headerBounds();
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
        if(lane==="keyboard"){
          assert.equal(await focus(),"draft");
          await p.keyboard.press("Shift+Tab");
          assert.equal(await focus(),"stop");
          await p.keyboard.press("Shift+Tab");
          assert.equal(await focus(),"help");
          await p.keyboard.press("Enter");
          assert.equal(await focus(),"help");
          assert.equal(await output.textContent(),"Ich brauche Hilfe.");
          await p.keyboard.press("Tab");
          assert.equal(await focus(),"stop");
          await p.keyboard.press("Space");
          assert.equal(await focus(),"stop");
          await p.keyboard.press("Tab");
          assert.equal(await focus(),"resume");
          await p.keyboard.press("Enter");
        }else{
          await p.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
          assert.ok(await p.evaluate(()=>scrollY>0));
          await help.tap();
          assert.equal(await output.textContent(),"Ich brauche Hilfe.");
          await stop.tap();
          const statusRect=await output.boundingBox();
          assert.ok(statusRect.y>=0&&statusRect.y+statusRect.height<=680);
          await resume.tap();
        }
        assert.equal(await output.textContent(),"Stopp.");
        assert.equal(await focus(),"draft");
        assert.deepEqual(await current(),before);
        const final=await headerBounds();
        for(let i=0;i<2;i++){
          assert.equal(final[i][0],first[i][0]);
          assert.equal(final[i][1],first[i][1]);
          assert.ok(final[i][2]>=44 && final[i][3]>=44);
        }
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
        assert.equal(p.url(),file);
        assert.equal(await p.evaluate(()=>history.length),initialHistory);
        assert.equal(await p.evaluate(()=>localStorage.length+sessionStorage.length),0);
        assert.deepEqual(requests,[]);
        console.log("PASS",name,browser.version(),lane,"Help + Stop, selection and draft restored, fixed button slots, no navigation");
      }finally{await ctx.close();}
    }
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
