// قلم القاضي — يشتغل من غير نت، ويجيب آخر نسخة لما يكون فيه نت
const V='qalam-fc5f461503';const FILES=['./','index.html','manifest.json','icon.svg','icon-192.png','icon-256.png','icon-512.png','bg/gate.webp','bg/home.webp','bg/bench.webp','bg/write.webp','bg/cases.webp','bg/acad.webp','bg/naqd.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('qalam-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.includes('/bg/')){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));return}
 const q=e.request;const net=fetch(q,{cache:'no-store'}).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(q,c))}return r});
 const old=caches.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?caches.match('index.html'):null)).catch(()=>null);
 /* لو النت بطيء: بعد ثانيتين ونص بنفتح النسخة المحفوظة على الجهاز، والجديدة بتنزل في الخلفية للمرة الجاية */
 e.respondWith(new Promise(res=>{let done=0;const fin=r=>{if(!done&&r){done=1;res(r)}};net.then(fin,()=>old.then(r=>{if(r)fin(r);else if(!done){done=1;res(Response.error())}}));setTimeout(()=>old.then(fin),2500)}));
 e.waitUntil(net.then(()=>{},()=>{}))});
