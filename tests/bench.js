const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
 for(const f of process.argv.slice(2)){const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.setItem('brat_text',JSON.stringify('un deux trois\nquatre cinq six sept'));localStorage.setItem('brat_times','[1,2,3,4,5,6,7]')});
  await p.goto('file://'+f);await p.waitForTimeout(600);
  const ms=await p.evaluate(()=>{const t0=performance.now();for(let i=0;i<300;i++)window.__render(3.5+i/600);return (performance.now()-t0)/300});
  console.log(f.split('/').pop(),'ms per frame:',ms.toFixed(2));}
 await b.close()})();
