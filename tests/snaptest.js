const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
 for(const f of process.argv.slice(2)){const p=await (await b.newContext()).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  // words at 1.00, 1.50, 2.00, 2.20 ; black/white pressed: 0.90 (a bit early), 1.70 (late), 2.12 (between two close words), 2.95 (far from any word)
  await p.addInitScript(()=>{localStorage.setItem('brat_text',JSON.stringify('un deux trois quatre'));localStorage.setItem('brat_times','[1,1.5,2,2.2]');localStorage.setItem('brat_end','4');
    localStorage.setItem('brat_invT','[0.9,1.7,2.12,2.95]');localStorage.setItem('brat_settings_v3',JSON.stringify({clean4:1,fiV:1,fiV2:1,syncFix1:1,snap:'off'}))});
  await p.goto('file://'+f);await p.waitForTimeout(500);
  // when does the screen actually turn black / white? scan the picture every 1/120 s
  const r=await p.evaluate(()=>{const g=document.getElementById('view').getContext('2d');let prev=null;const ch=[];
    for(let i=0;i<=420;i++){const t=0.5+i/120;window.__render(t);const v=g.getImageData(5,5,1,1).data[0]<128;if(prev!==null&&v!==prev)ch.push(t.toFixed(3));prev=v}return ch});
  console.log(f.split('/').pop().padEnd(15),'noir/blanc changent à :',r.join('  '),errs.join(' '));
 }await b.close()})();
