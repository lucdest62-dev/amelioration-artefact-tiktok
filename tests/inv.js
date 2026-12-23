const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
 for(const [pal,mode] of [[1,undefined],[1,'black'],[3,undefined],[5,undefined]]){
  const p=await (await b.newContext()).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.addInitScript(([pal,mode])=>{localStorage.setItem('brat_text',JSON.stringify('un deux trois'));localStorage.setItem('brat_times','[0.5,1,1.5]');localStorage.setItem('brat_end','4');
    localStorage.setItem('brat_invT','[1.2,2.2]');const st={clean4:1,pal,flicker:0,flickerInv:0};if(mode){st.invMode=mode;st.invModeV=1}localStorage.setItem('brat_settings_v3',JSON.stringify(st))},[pal,mode]);
  await p.goto('file://'+process.argv[2]);await p.waitForTimeout(500);
  const px=await p.evaluate(()=>[0.8,1.6,2.6].map(t=>{window.__render(t);const d=document.getElementById('view').getContext('2d').getImageData(5,5,1,1).data;return '#'+[d[0],d[1],d[2]].map(x=>x.toString(16).padStart(2,'0')).join('')}));
  const hint=await p.evaluate(()=>document.getElementById('palHint').textContent);
  console.log(`couleur ${pal} mode ${mode||'défaut'} : avant ${px[0]} → inversé ${px[1]} → retour ${px[2]} | ${hint}`,errs.join(' '));
 }
 await b.close()})();
