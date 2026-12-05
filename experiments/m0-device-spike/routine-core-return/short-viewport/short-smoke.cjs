const assert=require("node:assert/strict");const path=require("node:path");const{pathToFileURL}=require("node:url");const{chromium,webkit}=require("playwright");
(async()=>{
  const name=process.env.PHAIRCOM_BROWSER_ENGINE || "chromium";
  const browser=await ({chromium,webkit}[name]).launch({executablePath:process.env.BROWSER_EXECUTABLE||undefined});
  const file=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,"long.html"))).href;
  try {
    const p=await browser.newPage({viewport:{width:320,height:680}});
    p.setDefaultTimeout(5000);
    const requests=[];
    await p.route(/^https?:/,r=>{requests.push(r.request().url());return r.abort();});
    await p.goto(file);
    await p.evaluate(()=>document.documentElement.style.fontSize="200%");
    const focus=()=>p.evaluate(()=>document.activeElement?.id);
    const fields=p.locator("textarea");
    const values=()=>fields.evaluateAll(xs=>xs.map(e=>e.value));
    const slots=()=>p.evaluate(()=>["help","stop"].map(id=>{
      const r=document.getElementById(id).getBoundingClientRect();return [r.x,r.y,r.width,r.height];
    }));
    assert.equal(await fields.count(),16);
    assert.equal(await p.locator(".jump").count(),4);
    const targetHeight=Number(process.argv[3]);
    assert.ok([240,320].includes(targetHeight));
    for(const n of [1,8,13,16]){
      const group=Math.ceil(n/4);
      const box=p.locator("#draft-"+n);
      await p.setViewportSize({width:320,height:680});
      await box.focus();
      await p.keyboard.press("Control+a");
      await p.keyboard.insertText("Offener Entwurf "+n+" · café Καλημέρα");
      await p.keyboard.press("Shift+ArrowLeft");
      await p.keyboard.press("Shift+ArrowLeft");
      const read=()=>box.evaluate(el=>[el.value,el.selectionStart,el.selectionEnd,el.selectionDirection]);
      const exact=await read();
      assert.equal(exact[2]-exact[1],2);
      const all=await values();
      await p.setViewportSize({width:320,height:targetHeight});
      const initial=await slots();
      let count=0;
      do{
        await p.keyboard.press("Tab");
        count++;
        assert.ok(count<=4,"jump not reachable within four Tab presses");
      }while(await focus()!=="jump-"+group);
      assert.equal(count,group*4-n+1);
      await p.keyboard.press("Enter");
      assert.equal(await focus(),"help");
      await p.keyboard.press("Space");
      assert.equal(await p.locator("#output").textContent(),"Ich brauche Hilfe.");
      await p.keyboard.press("Tab");
      assert.equal(await focus(),"stop");
      await p.keyboard.press("Enter");
      assert.equal(await p.locator("#output").textContent(),"Stopp.");
      for(const id of ["#help","#stop","#resume","#output"]){
        const r=await p.locator(id).boundingBox();
        assert.ok(r.y>=0&&r.y+r.height<=targetHeight&&r.x>=0&&r.x+r.width<=320,id+" clipped "+JSON.stringify(r));
        if(id!=="#output")assert.ok(r.height>=44&&r.width>=44,id+" undersized");
      }
      await p.keyboard.press("Tab");
      assert.equal(await focus(),"resume");
      await p.keyboard.press("Enter");
      assert.equal(await focus(),"draft-"+n);
      assert.deepEqual(await read(),exact);
      const targetRect=await box.boundingBox(), headerRect=await p.locator("header").boundingBox();
      assert.ok(Math.min(targetRect.y+targetRect.height,targetHeight)-Math.max(targetRect.y,headerRect.y+headerRect.height)>=44,"returned field is clipped by sticky header");
      assert.deepEqual(await values(),all);
      const after=await slots();
      assert.deepEqual(after,initial);
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
      assert.equal(p.url(),file);
      assert.deepEqual(requests,[]);
      console.log("PASS",name,browser.version(),"height",targetHeight,"field",n,"native Tab presses to group jump",count);
    }
    assert.equal(await p.evaluate(()=>localStorage.length+sessionStorage.length),0);
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
