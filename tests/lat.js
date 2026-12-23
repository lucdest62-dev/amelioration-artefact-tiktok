// how long between the finger and the word on screen, for a tapper whose sync test says « 80 ms early »
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 for(const f of process.argv.slice(2)){
  const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.setItem('brat_settings_v3',JSON.stringify({clean4:1,fiV:1,tapLat:-80,tapCal:1,lagV:1,lagV2:1,lagV3:1}))});
  await p.goto('file://'+f);await p.waitForTimeout(500);
  await p.fill('#txt','un deux trois quatre cinq six sept huit neuf dix onze douze');
  await p.setInputFiles('#file',process.cwd()+'/song.wav');
  await p.waitForFunction(()=>/Son prêt/.test(document.getElementById('status').textContent),null,{timeout:15000});
  await p.click('#rec');await p.waitForTimeout(1200);
  const r=await p.evaluate(async()=>{const cv=document.getElementById('view'),g=cv.getContext('2d'),tap=document.getElementById('tap');
    const sig=()=>{const d=g.getImageData(0,0,cv.width,cv.height).data;let n=0;for(let i=0;i<d.length;i+=4*7)n=(n*31+d[i])>>>0;return n};
    const out=[];
    for(let k=0;k<8;k++){await new Promise(r=>setTimeout(r,350));const before=sig();const t0=performance.now();
      tap.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}));
      if(sig()!==before){out.push(0);continue} // already drawn inside the press
      let ms=null;for(let i=0;i<60;i++){await new Promise(r=>requestAnimationFrame(r));if(sig()!==before){ms=performance.now()-t0;break}}out.push(ms==null?999:Math.round(ms))}
    return out});
  console.log(f.split('/').pop().padEnd(16),'délai doigt → mot (ms):',r.join(' '),errs.join(' '));
 }await b.close()})();
