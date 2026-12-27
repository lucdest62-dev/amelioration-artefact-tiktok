// Kinetic Studio : tap, bascules automatiques, export MP4 dans chaque format. Usage : node kinetic.js <html> <dossier de sortie>
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{
  const file=path.resolve(process.argv[2]),out=process.argv[3]||'.';let bad=0;const ok=(c,m)=>{console.log(c?'ok  ':'FAIL',m);if(!c)bad++};
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  for(const [name,opt] of [['desktop',{viewport:{width:1280,height:900}}],['phone',devices['iPhone 13']]]){
    const p=await (await b.newContext(opt)).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
    await p.goto('file://'+file);await p.waitForTimeout(3200);
    const tab=async i=>{if(name==='phone'){await p.click(`#mtabs button:nth-of-type(${i+1})`);await p.waitForTimeout(700)}};
    await p.screenshot({path:`${out}/${name}_0.png`});
    await p.fill('#txt','un deux trois quatre cinq six sept\nhuit neuf');await p.click('#cutBtn');
    const cut=await p.inputValue('#txt');ok(cut==='UN DEUX\nTROIS\nQUATRE\ncinq six\nsept\nHUIT NEUF','découpe : '+JSON.stringify(cut));
    await p.click('#cutBtn');ok(/^un deux trois quatre/.test(await p.inputValue('#txt')),'retour au texte');
    await p.fill('#txt','UN DEUX\nTROIS\nquat/re');
    await tab(1);await p.setInputFiles('#file',path.join(__dirname,'clicks.wav'));
    await p.waitForFunction(()=>/Son prêt/.test(document.getElementById('status').textContent),null,{timeout:15000});await p.waitForTimeout(900);
    await tab(2);await p.click('#rec');
    await p.evaluate(async()=>{const m=window.__dbg.media,tap=document.getElementById('tap');
      for(const c of [1,2,3,4,5,6]){while(m.currentTime<c)await new Promise(r=>setTimeout(r,1));tap.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}))}});
    await p.waitForTimeout(500);await p.screenshot({path:`${out}/${name}_2.png`});
    const times=await p.evaluate(()=>JSON.parse(localStorage.getItem('kin_times')));
    ok(times.every((x,i)=>x!=null&&Math.abs(x-i-1)<0.08),'tap '+times.map(x=>x&&x.toFixed(2)));
    console.log('auto',JSON.stringify(await p.evaluate(()=>window.__auto())));
    for(const f of name==='desktop'?['16:9','9:16','4:5','1:1']:['9:16']){
      await tab(3);await p.click(`#fmt [data-v="${f}"]`);await p.waitForTimeout(300);await p.screenshot({path:`${out}/${name}_3.png`});
      await tab(4);await p.click('#export');
      await p.waitForFunction(()=>/Vidéo prête|impossible|Erreur/.test(document.getElementById('status').textContent),null,{timeout:200000});
      const s=await p.evaluate(()=>document.getElementById('status').textContent);ok(/Vidéo prête/.test(s),f+' '+s);
      const b64=await p.evaluate(async()=>{const a=new Uint8Array(await (await fetch(document.getElementById('out').src)).arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)});
      fs.writeFileSync(`${out}/${name}_${f.replace(':','x')}.mp4`,Buffer.from(b64,'base64'));
    }
    await p.waitForTimeout(400);await p.screenshot({path:`${out}/${name}_4.png`});
    const wide=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(wide<=0,'pas de débordement '+wide);
    ok(!errs.length,'erreurs : '+errs.join(' | '));
  }
  await b.close();process.exit(bad?1:0);
})();
