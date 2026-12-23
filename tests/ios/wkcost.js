const {webkit,chromium,devices}=require('playwright');
(async()=>{for(const [name,bt] of [['webkit',webkit],['chromium',chromium]]){
 const b=await bt.launch();const p=await (await b.newContext(devices['iPhone 13'])).newPage();
 await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 await p.addInitScript(()=>{localStorage.setItem('brat_text',JSON.stringify('un deux trois quatre cinq six'))});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(2500);
 const r=await p.evaluate(()=>{const out=[];const W=['un','deux','trois','quatre','cinq','six'];for(let k=1;k<=6;k++){document.getElementById('txt').value=W.slice(0,k).join(' ')+' x'+k;document.getElementById('txt').dispatchEvent(new Event('input'));const t0=performance.now();window.__render(null);out.push(Math.round(performance.now()-t0))}return out});
 console.log(name.padEnd(9),'temps pour dessiner un nouveau mot (ms):',r.join(' '));await b.close()}})();
