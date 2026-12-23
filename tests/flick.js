const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
 for(const [label,pal,mode,fi] of [['Noir choisi, mode blanc↔couleur',2,undefined,100],['Blanc choisi (inversion = noir)',3,undefined,100],['Mode ta couleur↔noir, vert',1,'black',100],['Noir choisi, curseur à 200 %',2,undefined,200]]){
  const p=await (await b.newContext()).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.addInitScript(([pal,mode,fi])=>{localStorage.setItem('brat_text',JSON.stringify('un deux trois'));localStorage.setItem('brat_times','[0.5,1,1.5]');localStorage.setItem('brat_end','6');
    localStorage.setItem('brat_invT','[1.2]');const st={clean4:1,fiV:1,pal,flicker:60,flickerInv:fi};if(mode){st.invMode=mode;st.invModeV=1}localStorage.setItem('brat_settings_v3',JSON.stringify(st))},[pal,mode,fi]);
  await p.goto('file://'+process.argv[2]);await p.waitForTimeout(500);
  const v=await p.evaluate(()=>{const g=document.getElementById('view').getContext('2d');const out=[];for(let f=0;f<30;f++){window.__render(2+f/30);out.push(g.getImageData(5,5,1,1).data[0])}return out});
  console.log(label.padEnd(36),'fond de',Math.min(...v),'à',Math.max(...v),'/255',errs.join(' '));
 }await b.close()})();
