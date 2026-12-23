const {chromium}=require('playwright');const fs=require('fs');
(async()=>{
  const [file,out]=[process.argv[2],process.argv[3]];
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.setItem('brat_settings_v3',JSON.stringify({clean4:1,fiV:1,lagV:1,lagV2:1,lagV3:1,tapLat:-245,tapCal:1,tapCalT:Date.now()}))});await p.goto('file://'+file);await p.waitForTimeout(800);
  await p.fill('#txt','un deux trois\nquatre cinq');
  await p.setInputFiles('#file',process.cwd()+'/clicks.wav');
  await p.waitForFunction(()=>/Son prêt/.test(document.getElementById('status').textContent),null,{timeout:15000});
  await p.click('#rec');
  // tap exactly when the heard time crosses each click (like a perfect human)
  await p.evaluate(async()=>{
    const m=window.__dbg.media,tap=document.getElementById('tap');
    for(const c of [1,2,3,4,5]){
      while(m.currentTime<c)await new Promise(r=>setTimeout(r,1));
      tap.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}));
    }
    await new Promise(r=>setTimeout(r,600));
    tap.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); // end
  });
  await p.waitForTimeout(300);
  const times=await p.evaluate(()=>JSON.parse(localStorage.getItem('brat_times')));
  console.log('times',times.map(x=>x.toFixed(3)).join(' '));
  await p.click('#export');
  await p.waitForFunction(()=>/Vidéo prête|impossible|Erreur/.test(document.getElementById('status').textContent),null,{timeout:120000});
  console.log('status',await p.evaluate(()=>document.getElementById('status').textContent));
  const b64=await p.evaluate(async()=>{const r=await fetch(document.getElementById('out').src);const a=new Uint8Array(await r.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)});
  fs.writeFileSync(out,Buffer.from(b64,'base64'));
  console.log(errs.join('\n')||'no page errors');
  await b.close();
})();
