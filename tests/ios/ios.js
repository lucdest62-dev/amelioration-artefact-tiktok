const {webkit,devices}=require('playwright');const fs=require('fs');
(async()=>{
  const [file,out]=[process.argv[2],process.argv[3]];
  const b=await webkit.launch();
  const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.goto('file://'+file);await p.waitForTimeout(2600);
  console.log('UA',await p.evaluate(()=>navigator.userAgent.slice(0,90)));
  console.log('caps',await p.evaluate(()=>JSON.stringify({phoneLayout:document.documentElement.classList.contains('m'),VideoEncoder:!!window.VideoEncoder,AudioEncoder:!!window.AudioEncoder,MediaRecorder:!!window.MediaRecorder,canvasFilter:(()=>{const c=document.createElement('canvas').getContext('2d');c.filter='blur(2px)';return c.filter==='blur(2px)'})()})));
  await p.locator('#mtabs button').nth(0).tap();await p.waitForTimeout(500);
  await p.fill('#txt','un deux trois\nquatre cinq');
  await p.locator('#mtabs button').nth(1).tap();await p.waitForTimeout(500);
  await p.setInputFiles('#file',process.cwd()+'/../clicks.wav');
  await p.waitForFunction(()=>window.__dbg.media.duration>0,null,{timeout:20000});
  console.log('sound loaded, duration',await p.evaluate(()=>window.__dbg.media.duration.toFixed(2)));
  await p.waitForTimeout(800);
  console.log('active tab after picking sound:',await p.evaluate(()=>[...document.querySelectorAll('.wrap>.card')].findIndex(c=>c.classList.contains('tab-on'))));
  await p.locator('#rec').tap();
  await p.waitForFunction(()=>window.__dbg.media.currentTime>0.05,null,{timeout:8000});
  const r=await p.evaluate(async()=>{
    const m=window.__dbg.media,tap=document.getElementById('tap');const lag=[];
    for(const c of [1,2,3,4,5]){while(m.currentTime<c)await new Promise(r=>setTimeout(r,1));
      tap.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,pointerType:'touch'}))}
    await new Promise(r=>setTimeout(r,600));
    tap.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,pointerType:'touch'}));
    return {outLat:window.__dbg.actx.outputLatency||0,base:window.__dbg.actx.baseLatency||0,state:window.__dbg.actx.state};
  });
  await p.waitForTimeout(300);
  console.log('audio engine',JSON.stringify(r));
  console.log('times',await p.evaluate(()=>localStorage.getItem('brat_times')));
  // preview: does the text follow the sound?
  await p.locator('#mtabs button').nth(3).tap();await p.waitForTimeout(600);
  await p.locator('#play').tap();await p.waitForTimeout(2300);
  const pv=await p.evaluate(()=>{const c=document.getElementById('view'),g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data;let k=0;for(let i=0;i<d.length;i+=4*97)if(d[i]<100)k++;return {t:window.__dbg.media.currentTime.toFixed(2),darkPixels:k}});
  console.log('preview at',pv.t,'s — text pixels on screen:',pv.darkPixels);
  await p.screenshot({path:'../ios_style.png'});
  await p.locator('#pause').tap();
  // export
  await p.locator('#mtabs button').nth(4).tap();await p.waitForTimeout(600);
  const t0=Date.now();await p.locator('#export').tap();
  await p.waitForFunction(()=>/Vidéo prête|impossible|Erreur|rien enregistré|bloqué/.test(document.getElementById('status').textContent),null,{timeout:180000});
  console.log('export',((Date.now()-t0)/1000).toFixed(1)+'s:',await p.evaluate(()=>document.getElementById('status').textContent));
  await p.screenshot({path:'../ios_export.png'});
  const b64=await p.evaluate(async()=>{const v=document.getElementById('out');if(!v.src)return '';const r=await fetch(v.src);const a=new Uint8Array(await r.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)});
  if(b64)fs.writeFileSync(out,Buffer.from(b64,'base64'));
  console.log(errs.join('\n')||'no page errors');
  await b.close();
})().catch(e=>{console.error('TEST FAILED',e.message);process.exit(1)});
