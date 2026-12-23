const {chromium}=require('playwright');
(async()=>{const f=process.argv[2];const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900}});const p=await ctx.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 // a fake Claude account: the db lives in sessionStorage so it survives reloads, like the real account
 await p.addInitScript(()=>{const K='fakedb';const load=()=>JSON.parse(sessionStorage.getItem(K)||'{}'),put=o=>sessionStorage.setItem(K,JSON.stringify(o));
   const doc=path=>({get:async()=>{const v=load()[path];return{exists:!!v,data:()=>v}},set:async d=>{const o=load();o[path]=d;put(o)}});
   const db={collection:c=>({doc:k=>doc(c+'/'+k)})};
   window.claude={use:async n=>n==='db'?db:n==='user'?{id:async()=>'u1'}:null}});
 await p.goto('file://'+f);
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('brat_text',JSON.stringify('ton son\nton rythme'));localStorage.setItem('brat_times','[0.96,1.5,2.2,2.9]');localStorage.setItem('brat_invT','[1.5]')});
 await p.reload();await p.waitForTimeout(4000);
 console.log('dans le compte :',await p.evaluate(()=>{const o=JSON.parse(sessionStorage.getItem('fakedb')||'{}')['data/users/u1/project'];return o?JSON.parse(o.p).times.join(' ')+' | inversions '+JSON.parse(o.p).invT:'rien'}));
 await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('brat_')).forEach(k=>localStorage.removeItem(k)));
 await p.reload();await p.waitForTimeout(4000);
 console.log('après effacement du téléphone :',await p.evaluate(()=>localStorage.getItem('brat_times')),'| texte :',JSON.stringify(await p.evaluate(()=>document.getElementById('txt').value)));
 console.log('message :',await p.evaluate(()=>document.getElementById('status').textContent));
 console.log(errs.join('\n')||'no errors');await b.close()})();
