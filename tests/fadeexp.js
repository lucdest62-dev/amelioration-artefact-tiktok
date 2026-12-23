const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const f=process.argv[2];const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 for(const mode of ['off','light','soft']){
  const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.addInitScript(m=>{localStorage.setItem('brat_text',JSON.stringify('un deux\ntrois quatre'));localStorage.setItem('brat_times','[0.5,1,1.5,2]');localStorage.setItem('brat_end','3');
    localStorage.setItem('brat_invT','[1.5,2]');localStorage.setItem('brat_settings_v3',JSON.stringify({clean4:1,fiV:1,flicker:0,flickerInv:0,pal:3,invFade:m,syncFix1:1}))},mode);
  await p.goto('file://'+f);await p.waitForTimeout(600);
  await p.setInputFiles('#file',process.cwd()+'/clicks.wav');
  await p.waitForFunction(()=>/Son prêt/.test(document.getElementById('status').textContent),null,{timeout:15000});
  await p.click('#export');await p.waitForFunction(()=>/Vidéo prête/.test(document.getElementById('status').textContent),null,{timeout:60000});
  const b64=await p.evaluate(async()=>{const r=await fetch(document.getElementById('out').src);const a=new Uint8Array(await r.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)});
  fs.writeFileSync('fx_'+mode+'.mp4',Buffer.from(b64,'base64'));
  console.log(mode,errs.join(' ')||'ok');
 }await b.close()})();
