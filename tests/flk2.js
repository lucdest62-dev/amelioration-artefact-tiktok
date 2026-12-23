const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
 for(const [lab,set] of [['réglage enregistré à 100 %',{clean4:1,fiV:1,pal:3,flickerInv:100}],['nouvel utilisateur',{clean4:1}]]){
  const p=await (await b.newContext()).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.addInitScript(s=>{localStorage.setItem('brat_text',JSON.stringify('un deux trois'));localStorage.setItem('brat_times','[0.5,1,1.5]');localStorage.setItem('brat_end','6');localStorage.setItem('brat_invT','[1]');localStorage.setItem('brat_settings_v3',JSON.stringify(s))},set);
  await p.goto('file://'+process.argv[2]);await p.waitForTimeout(500);
  const r=await p.evaluate(()=>{const g=document.getElementById('view').getContext('2d');const bg=[],tx=[];for(let f=0;f<60;f++){window.__render(2+f/30);bg.push(g.getImageData(5,5,1,1).data[0])}
    return {min:Math.min(...bg),max:Math.max(...bg),jump:bg.slice(1).reduce((a,v,i)=>a+Math.abs(v-bg[i]),0)/(bg.length-1),slider:document.getElementById('flickerInv').value}});
  console.log(lab.padEnd(28),'fond noir de',r.min,'à',r.max,'| saut moyen',r.jump.toFixed(1),'| curseur',r.slider+'%',errs.join(' '));
 }await b.close()})();
