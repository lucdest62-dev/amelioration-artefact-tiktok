const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const truth=JSON.parse(fs.readFileSync('song_truth.json'));
 const b=await chromium.launch();const p=await (await b.newContext()).newPage();
 await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(500);
 await p.setInputFiles('#file',process.cwd()+'/song.wav');
 await p.waitForFunction(()=>/Son prêt/.test(document.getElementById('status').textContent));
 const P=await p.evaluate(()=>window.__onsets().peaks.map(x=>[+x.t.toFixed(3),+x.s.toFixed(2)]));
 console.log('peaks',P.length);
 for(const t of truth){console.log(t, P.filter(x=>Math.abs(x[0]-t)<0.12).map(x=>`${((x[0]-t)*1000).toFixed(0)}ms s=${x[1]}`).join(' | '))}
 const drums=P.filter(x=>truth.every(t=>Math.abs(x[0]-t)>0.12));console.log('drum peaks strengths',drums.slice(0,12).map(x=>x[1]).join(' '));
 await b.close()})();
