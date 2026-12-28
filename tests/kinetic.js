// Kinetic Studio : tap, noir et blanc à la main seulement, export MP4 dans chaque format. Usage : node kinetic.js <html> <dossier de sortie> [desktop|phone] [format]  (sans les deux derniers : tout)
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{
  const file=path.resolve(process.argv[2]),out=process.argv[3]||'.';let bad=0;const ok=(c,m)=>{console.log(c?'ok  ':'FAIL',m);if(!c)bad++};
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  for(const [name,opt] of [['desktop',{viewport:{width:1280,height:900}}],['phone',devices['iPhone 13']]].filter(x=>!process.argv[4]||x[0]===process.argv[4])){
    const p=await (await b.newContext(opt)).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
    await p.goto('file://'+file);await p.waitForTimeout(3200);
    const tab=async i=>{if(name==='phone'){await p.click(`#mtabs button:nth-of-type(${i+1})`);await p.waitForTimeout(700)}};
    await p.screenshot({path:`${out}/${name}_0.png`});
    await p.fill('#txt','un deux trois quatre cinq six sept\nhuit neuf');await p.click('#cutBtn');
    const cut0=await p.inputValue('#txt');ok(cut0==='UN DEUX TROIS\nQUATRE CINQ SIX SEPT\nHUIT NEUF','découpe en phrases : '+JSON.stringify(cut0));
    await p.click('#cutBtn');
    // trop long : la suite passe à l'écran suivant, jamais plus de 5 mots ni de 22 caractères
    await p.fill('#txt','ENCORE UN SOIR OÙ JE PENSE À TOI SOUS LA PLUIE DE PARIS');const scr=await p.evaluate(()=>window.__bw().S);ok(scr.length>=3&&scr.every(s=>s.length<=22&&s.split(' ').length<=5),'écrans : '+scr.join(' / '));
    await p.fill('#txt','un deux trois quatre cinq six sept\nhuit neuf');await p.click('#look [data-v="mots"]');await p.click('#cutBtn');
    const cut=await p.inputValue('#txt');ok(cut==='UN DEUX\nTROIS\nQUATRE\nCINQ SIX\nSEPT\nHUIT NEUF','découpe : '+JSON.stringify(cut));
    await p.click('#cutBtn');ok(/^un deux trois quatre/.test(await p.inputValue('#txt')),'retour au texte');
    await p.click('#look [data-v="phrases"]');await p.fill('#txt','UN DEUX | TROIS\nquat/re');
    await tab(1);await p.setInputFiles('#file',path.join(__dirname,'clicks.wav'));
    await p.waitForFunction(()=>/Son prêt/.test(document.getElementById('status').textContent),null,{timeout:15000});await p.waitForTimeout(900);
    await tab(2);await p.click('#rec');
    await p.evaluate(async()=>{const m=window.__dbg.media,tap=document.getElementById('tap');
      for(const c of [1,2,3,4,5,6]){while(m.currentTime<c)await new Promise(r=>setTimeout(r,1));tap.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}))}});
    await p.waitForTimeout(500);await p.screenshot({path:`${out}/${name}_2.png`});
    const times=await p.evaluate(()=>JSON.parse(localStorage.getItem('kin_times')));
    ok(times.every((x,i)=>x!=null&&Math.abs(x-i-1)<0.08),'tap '+times.map(x=>x&&x.toFixed(2)));
    // noir et blanc à la main
    await tab(3);await p.waitForTimeout(500);
    const smp=()=>p.evaluate(()=>{const r=[],c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('2d',{willReadFrequently:true}),v=document.getElementById('view');for(let t=0.02;t<6.8;t+=0.05){window.__render(t);g.drawImage(v,2,2,1,1,0,0,1,1);r.push(g.getImageData(0,0,1,1).data[0]<90?1:0)}return r.join('')});
    const s1=await smp(),s0=s1;ok(!s1.includes('1'),'le fond ne bouge jamais tout seul');ok(await p.locator('#beat').count()===0,'plus de réglage automatique');
    await p.click('#bw button:nth-of-type(2)');const s2=await smp();const df=[...s2].map((x,i)=>x!==s1[i]?0.02+i*0.05:null).filter(x=>x!=null);
    ok(df.length>17&&Math.min(...df)>1.9&&Math.max(...df)<3.1,'un mot touché : seul ce mot change ('+Math.min(...df).toFixed(2)+' à '+Math.max(...df).toFixed(2)+' s)');
    await p.screenshot({path:`${out}/${name}_bw.png`});
    await p.click('#bwU');ok(await smp()===s1,'annuler');
    await p.click('#bwW');ok(!(await smp()).includes('1'),'tout blanc');await p.click('#bwB');ok(!(await smp()).includes('0'),'tout noir');
    await p.click('#bwA');const s3=await smp();ok(s3.includes('1')&&s3.includes('0'),'un écran sur deux');
    await p.click('#bwW');
    await p.evaluate(()=>{const e=document.getElementById('scrub');e.value=2.5;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))});await p.click('#bwHere');ok((await smp())!==s0,'inverser ici, lecture arrêtée');await p.click('#bwU');
    // pendant la lecture : « Inverser ici » bascule là où on est, et le fond reste ensuite
    await p.click('#bwW');await p.click('#play');await p.waitForFunction(()=>window.__dbg.media.currentTime>2.4,null,{timeout:15000});await p.click('#bwHere');await p.waitForTimeout(1200);
    const live=await p.evaluate(()=>window.__bw().invT.length);await p.click('#pause').catch(()=>{});const s4=await smp();ok(live===1&&/^0+1+$/.test(s4),'inverser en pleine lecture : une seule bascule');
    for(const f of name==='desktop'?['16:9','9:16','4:5','1:1'].filter(x=>!process.argv[5]||x===process.argv[5]):['9:16']){
      await tab(3);await p.click(`#fmt [data-v="${f}"]`);await p.waitForTimeout(300);await p.screenshot({path:`${out}/${name}_3.png`});
      await tab(4);await p.click('#export');
      await p.waitForFunction(()=>/Vidéo prête|impossible|Erreur/.test(document.getElementById('status').textContent),null,{timeout:200000});
      const s=await p.evaluate(()=>document.getElementById('status').textContent);ok(/Vidéo prête/.test(s),f+' '+s);
      const b64=await p.evaluate(async()=>{const a=new Uint8Array(await (await fetch(document.getElementById('out').src)).arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)});
      fs.writeFileSync(`${out}/${name}_${f.replace(':','x')}.mp4`,Buffer.from(b64,'base64'));
    }
    await p.waitForTimeout(400);await p.screenshot({path:`${out}/${name}_4.png`});
    await p.reload();await p.waitForTimeout(1500);await tab(3);await p.waitForTimeout(500);
    ok(await p.locator('#bw button').count()===5&&await p.evaluate(()=>typeof window.__cloudOK!=='undefined'||!!window.__bw().C.length),'projet retrouvé après rechargement');
    // un projet de l'ancienne version (bascules automatiques) repart sur un fond fixe
    await p.evaluate(()=>{const k='kin_settings_v3',o=JSON.parse(localStorage.getItem(k));o.beat='2';delete o.manV;o.invX=[1.3,2.2];localStorage.setItem(k,JSON.stringify(o));localStorage.setItem('kin_invT','[1.3,2.2]')});
    await p.reload();await p.waitForTimeout(1500);await tab(3);await p.waitForTimeout(400);ok(!(await smp()).includes('1'),'ancien projet : fond fixe');
    const wide=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(wide<=0,'pas de débordement '+wide);
    ok(!errs.length,'erreurs : '+errs.join(' | '));
  }
  await b.close();process.exit(bad?1:0);
})();
