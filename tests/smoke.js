const {chromium,devices}=require('playwright');
(async()=>{
  const file=process.argv[2];
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  for(const [name,opt] of [['desktop',{viewport:{width:1280,height:900}}],['phone',devices['iPhone 13']]]){
    const ctx=await b.newContext(opt);const p=await ctx.newPage();
    const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
    await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
    await p.goto('file://'+file);await p.waitForTimeout(3500);
    const st=await p.evaluate(()=>document.getElementById('status').textContent);
    console.log(name,'status:',st);console.log(errs.join('\n')||'no errors');
    await p.screenshot({path:file.replace('.html','_'+name+'.png')});
    await ctx.close();
  }
  await b.close();
})();
