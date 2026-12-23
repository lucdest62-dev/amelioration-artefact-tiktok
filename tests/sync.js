const {chromium}=require('playwright');const fs=require('fs');
(async()=>{
  const file=process.argv[2],truth=JSON.parse(fs.readFileSync('song_truth.json'));
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.goto('file://'+file);await p.waitForTimeout(600);
  await p.fill('#txt',truth.map((_,i)=>'mot'+(i+1)).join(' '));
  await p.setInputFiles('#file',process.cwd()+'/song.wav');
  await p.waitForFunction(()=>/Son prêt/.test(document.getElementById('status').textContent),null,{timeout:15000});
  for(const session of [1,2,3]){
    await p.click('#rec');
    await p.evaluate(async truth=>{
      const m=window.__dbg.media,tap=document.getElementById('tap');let seed=session=>0;
      let r=12345;const rnd=()=>{r=(r*1103515245+12345)%2147483648;return r/2147483648};
      for(const c of truth){const late=0.09+(rnd()-0.5)*0.06; // a human: 90 ms late on average, ±30 ms
        while(m.currentTime<c+late)await new Promise(q=>setTimeout(q,1));
        tap.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}))}
      await new Promise(q=>setTimeout(q,400));tap.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}));
    },truth);
    await p.waitForTimeout(300);
    const r=await p.evaluate(()=>({times:JSON.parse(localStorage.getItem('brat_times')),raw:JSON.parse(localStorage.getItem('brat_rawT')),st:JSON.parse(localStorage.getItem('brat_settings_v3')),msg:document.getElementById('status').textContent,outLat:(window.__dbg.actx.outputLatency||0)+(window.__dbg.actx.baseLatency||0)}));
    const err=a=>{const e=a.map((x,i)=>(x-truth[i])*1000);const m=e.reduce((s,v)=>s+v,0)/e.length;const sd=Math.sqrt(e.reduce((s,v)=>s+(v-m)**2,0)/e.length);const mx=Math.max(...e.map(Math.abs));return `moyenne ${m.toFixed(0)} ms, dispersion ±${sd.toFixed(0)} ms, pire ${mx.toFixed(0)} ms`};
    console.log(`session ${session}: appuis bruts → ${err(r.raw)} | après calage → ${err(r.times)} | retard appris ${r.st.tapLat} ms`);
    console.log('   message:',r.msg);
  }
  console.log(errs.join('\n')||'no page errors');await b.close();
})();
