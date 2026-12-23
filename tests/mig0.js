const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const f=process.argv[2];const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 const ctx=await b.newContext({viewport:{width:1280,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 // a rhythm recorded with the old drift: finger at 0.96, 1.96… saved 245 ms later; word 3 was dragged by hand to 3.00
 await p.goto('file://'+f);
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('brat_text',JSON.stringify('un deux trois quatre cinq'));
   localStorage.setItem('brat_times','[1.205,2.205,3.0,4.205,5.205]');localStorage.setItem('brat_rawT','[1.205,2.205,null,4.205,5.205]');
   localStorage.setItem('brat_invT','[2.215]');localStorage.setItem('brat_end','5.9');
   localStorage.setItem('brat_settings_v3',JSON.stringify({clean4:1,fiV:1,lagV:1,lagV2:1,lagV3:1,tapLat:0,tapCal:1}))});
 const read=()=>p.evaluate(()=>({times:localStorage.getItem('brat_times'),inv:localStorage.getItem('brat_invT'),end:localStorage.getItem('brat_end'),fix:JSON.parse(localStorage.getItem('brat_settings_v3')).syncFix1}));
 await p.reload();await p.waitForTimeout(9000);
 console.log('1er lancement :',JSON.stringify(await read()));
 console.log('message       :',await p.evaluate(()=>document.getElementById('status').textContent));
 await p.reload();await p.waitForTimeout(3000);
 console.log('2e lancement  :',JSON.stringify(await read()));
 // export: words must land on the finger
 
 await p.waitForFunction(()=>/Son prêt/.test(document.getElementById('status').textContent),null,{timeout:15000});
 
 
 
 
 console.log(errs.join('\n')||'no page errors');await b.close()})();
