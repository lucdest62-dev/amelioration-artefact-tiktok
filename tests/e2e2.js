const {chromium,devices}=require('playwright');
(async()=>{
  const file=process.argv[2];
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  // 1) lyric edits keep timings
  {const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
   await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
   await p.addInitScript(()=>{localStorage.setItem('brat_text',JSON.stringify('un deux trois\nquatre cinq'));localStorage.setItem('brat_times','[1,2,3,4,5]')});
   await p.goto('file://'+file);await p.waitForTimeout(500);
   const T=async v=>{await p.fill('#txt',v);return p.evaluate(()=>localStorage.getItem('brat_times'))};
   console.log('insert  ',await T('un deux NEW trois\nquatre cinq'));
   console.log('fix typo',await T('un deux NEW troys\nquatre cinq'));
   console.log('delete  ',await T('un deux troys\nquatre cinq'));
   console.log('new line',await T('un deux\ntroys quatre cinq'));
   console.log(errs.join('\n')||'no errors');}
  // 2) phone: tabs, next buttons, swipe
  {const ctx=await b.newContext(devices['iPhone 13']);const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
   await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
   await p.goto('file://'+file);await p.waitForTimeout(2600);
   for(const i of [1,2,3,4,0,2]){await p.locator('#mtabs button').nth(i).tap();await p.waitForTimeout(500)}
   await p.locator('.mnext').first().tap().catch(()=>{});
   const on=await p.evaluate(()=>[...document.querySelectorAll('.wrap>.card')].map(c=>c.classList.contains('tab-on')?1:0).join(''));
   console.log('phone active card',on);
   await p.locator('#mtabs button').nth(2).tap();await p.waitForTimeout(500);
   await p.screenshot({path:file.replace('.html','_phone_rythme.png')});
   console.log(errs.join('\n')||'phone: no errors');}
  await b.close();
})();
