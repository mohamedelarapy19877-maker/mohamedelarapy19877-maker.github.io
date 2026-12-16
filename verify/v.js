(()=>{'use strict';
const EP='https://gftztqlzbfnrjmypbkbn.supabase.co/functions/v1/qalam-seal';
const EPC='https://gftztqlzbfnrjmypbkbn.supabase.co/functions/v1/qalam-copy';
const PUB={kty:'EC',crv:'P-256',x:'LJ69wpZetV2fjD5YgHJaTpwemJxFBeoL3dYg9_c1Dy0',y:'zFMCG9v9Ts1t7kN0hiyjsasQrAXwhYdfJMa3mzRjlto',ext:true};
const $=q=>document.querySelector(q);const res=$('#res');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AN=s=>String(s??'').replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const RL={pres:'رئيس الدائرة',right:'العضو اليمين',left:'العضو اليسار',m4:'العضو الرابع',m5:'العضو الخامس',solo:'القاضي'};
const enc8=s=>new TextEncoder().encode(s);
const hex=b=>Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('');
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',enc8(s)));
const ub64=s=>{s=String(s).replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
const canon=r=>['QZ1',r.serial,r.ver,String(r.final_at||'').slice(0,10),r.text_h,r.mant_h,r.judge||'',r.court||''].join('|');
let PK=null;const pk=async()=>PK||(PK=await crypto.subtle.importKey('jwk',PUB,{name:'ECDSA',namedCurve:'P-256'},false,['verify']));
async function sigOk(r){try{return await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},await pk(),ub64(r.sig),enc8(canon(r)))}catch(e){return false}}
function parse(bytes){let s;try{s=new TextDecoder('utf-8',{fatal:false}).decode(bytes)}catch(e){return null}const a=s.split('\n');
 if(a[0]==='QZ2'&&a.length>=10)return {serial:a[1],ver:+a[2],final_at:a[3],text_h:a[4],judge:a[5],court:a[6],sig:a[7],mant:a.slice(9).join('\n')};
 if(a[0]!=='QZ1'||a.length<9)return null;return {serial:a[1],ver:+a[2],final_at:a[3],text_h:a[4],judge:a[5],court:a[6],sig:a[7],mant:a.slice(8).join('\n')}}
async function call(body){const c=new AbortController();const t=setTimeout(()=>c.abort(),20000);try{const r=await fetch(EP,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:c.signal});return await r.json()}catch(e){return {ok:false,code:'net'}}finally{clearTimeout(t)}}
async function copies(r,serial){try{if(!(r&&r.ok&&r.found))return;const c=new AbortController();const tm=setTimeout(()=>c.abort(),8000);const x=await (await fetch(EPC,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'count',serial}),signal:c.signal})).json();clearTimeout(tm);if(x&&x.ok&&x.found)r.seal.copies=x.copies}catch(e){}}
const box=(cls,h,body)=>`<div class="card ${cls}"><h2>${h}</h2>${body}</div>`;
function card(p,r,fromQr){const on=r&&r.ok;const s=on&&r.found?r.seal:null;const lt=on&&r.latest;
 let cls='',h='✓ حكم أصلي — الختم سليم',note='التوقيع الرقمي سليم: هذا الكود صادر فعلاً من تطبيق «قلم القاضي»، والمنطوق المعروض هو الذي خُتم بنصه. قارنه بالورقة التي بيدك؛ فإن وُجد أي اختلاف فالورقة مُغيَّرة.';
 if(!fromQr){h='✓ الحكم مسجَّل ومعتمد';note='هذا الرقم المسلسل مسجَّل لحكم معتمد. لرؤية المنطوق الأصلي ومقارنته بالورقة، صوِّر الكود.'}
 if(on&&!r.found){cls='bad';h='✗ الرقم المسلسل غير مسجَّل';note='لا يوجد حكم مختوم بهذا الرقم. الورقة غير أصلية، أو الرقم مكتوب خطأ.'}
 else if(lt||(s&&s.status==='superseded')){cls='warn';h='⚠ هذا الحكم عُدِّل بعد طباعته';note=`هذه نسخة أصلية لكنها <b>ليست آخر نسخة</b>. آخر نسخة: <b dir="ltr">${esc((lt&&lt.serial)||(s&&s.next)||'')}</b>${lt&&lt.by_role?`، والتعديل بمعرفة ${RL[lt.by_role]||''}`:''}. اطلب النسخة الأحدث.`}
 else if(s&&s.status&&s.status!=='final'){cls='warn';h='⚠ الحكم لم يكتمل اعتماده بعد';note='هذا الرقم مسجَّل، لكن الدائرة لم تُتمّ اعتماده بعد.'}
 else if(fromQr&&!r)note+=' <br><small>(الجهاز غير متصل بالإنترنت، فتم التحقق من التوقيع فقط. اتصل بالإنترنت للتأكد أيضاً من أنها آخر نسخة.)</small>';
 else if(fromQr&&r&&!r.ok)note+=' <br><small>(تعذّر الاتصال بالسجل الآن، فتم التحقق من التوقيع فقط.)</small>';
 if(s&&s.text_h&&p.text_h&&s.text_h!==p.text_h){cls='bad';h='✗ بيانات الكود لا تطابق السجل';note='الرقم مسجَّل لنص آخر. الورقة غير أصلية.'}
 const court=p.court||(s&&s.court)||'',judge=p.judge||(s&&s.judge)||'',dt=String(p.final_at||(s&&s.final_at)||'').slice(0,10);
 return box(cls,h,`<p>${note}</p>${fromQr&&p.mant?`<div><b>المنطوق الأصلي (من الكود):</b><div class="mt">${esc(p.mant)}</div></div>`:''}
 <dl>${court?`<dt>المحكمة والدائرة</dt><dd>${esc(court)}</dd>`:''}${judge?`<dt>صادر من</dt><dd>${esc(judge)}</dd>`:''}${dt?`<dt>تاريخ الاعتماد</dt><dd>${AN(dt)}</dd>`:''}<dt>الرقم المسلسل</dt><dd dir="ltr" style="text-align:end">${esc(p.serial||(s&&s.serial)||'')}</dd>${(p.ver||(s&&s.ver))?`<dt>النسخة</dt><dd>${AN(p.ver||s.ver)}</dd>`:''}${s&&s.copies?`<dt>عدد النسخ المطبوعة</dt><dd>${AN(s.copies)}</dd>`:''}${s&&s.need&&s.need.length?`<dt>اعتماد الدائرة</dt><dd>${[s.by_role,...s.need].map(x=>(RL[x]||x)+((s.ap||{})[x]?' ✓':' ⏳')).join('، ')}</dd>`:''}</dl>`)}
async function check(bytes){const p=parse(bytes);if(!p){res.innerHTML=box('bad','✗ هذا ليس خاتم «قلم القاضي»','<p>هذا الكود غير صادر من التطبيق. فإن كُتب بجواره أنه خاتم قلم القاضي، فالورقة غير أصلية.</p>');return}
 p.mant_h=await sha(p.mant);if(!(await sigOk(p))){res.innerHTML=box('bad','✗ الختم مزوَّر',`<p>الكود يحمل الرقم <b dir="ltr">${esc(p.serial)}</b> لكن التوقيع الرقمي غير سليم، أي أن بيانات الكود أو المنطوق غُيِّرت. <b>الورقة غير أصلية.</b></p>`);return}
 res.innerHTML=card(p,null,true);const r=navigator.onLine?await call({action:'verify',serial:p.serial}):null;await copies(r,p.serial);res.innerHTML=card(p,r,true);res.scrollIntoView({behavior:'smooth',block:'start'})}
async function bySerial(){const v=($('#ser-in').value||'').trim().toUpperCase().replace(/\s/g,'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
 if(!/^QZ\d{2}-\d{6}-\d(\/\d{1,2})?$/.test(v)){res.innerHTML=box('bad','الرقم المسلسل مكتوب بصيغة غير صحيحة','<p>صيغته تكون هكذا: <b dir="ltr">QZ26-000123-7</b></p>');return}
 res.innerHTML='<p>⏳ جارٍ البحث…</p>';const r=await call({action:'verify',serial:v});
 if(!r||!r.ok){res.innerHTML=box('warn','تعذّر التحقق الآن',`<p>${r&&r.code==='many'?'محاولات كثيرة من هذا الاتصال. حاول بعد قليل.':'لا يوجد اتصال بالإنترنت، أو السجل غير متاح الآن. حاول مرة أخرى.'}</p>`);return}
 if(!r.found){res.innerHTML=card({serial:v},r,false);return}
 await copies(r,v);
 res.innerHTML=card({serial:r.seal.serial,ver:r.seal.ver,final_at:r.seal.final_at,judge:r.seal.judge,court:r.seal.court,text_h:r.seal.text_h},r,false)}
let stream=null,raf=0;const cam=$('#cam'),vid=cam.querySelector('video');
function stopCam(){cancelAnimationFrame(raf);if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}cam.classList.remove('on')}
async function startCam(){res.innerHTML='';$('#ser').classList.remove('on');
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false})}catch(e){res.innerHTML=box('warn','الكاميرا غير متاحة','<p>اسمح للصفحة باستخدام الكاميرا، أو استخدم «ارفع صورة الكود» أو «اكتب الرقم المسلسل».</p>');return}
 vid.srcObject=stream;cam.classList.add('on');await vid.play().catch(()=>{});
 const c=document.createElement('canvas');const g=c.getContext('2d',{willReadFrequently:true});let last=0;
 const loop=t=>{raf=requestAnimationFrame(loop);if(t-last<160||!vid.videoWidth)return;last=t;const w=Math.min(960,vid.videoWidth),h=Math.round(vid.videoHeight*w/vid.videoWidth);c.width=w;c.height=h;g.drawImage(vid,0,0,w,h);
  const d=g.getImageData(0,0,w,h);const q=window.jsQR(d.data,w,h,{inversionAttempts:'attemptBoth'});if(q&&q.binaryData&&q.binaryData.length){stopCam();check(new Uint8Array(q.binaryData))}};raf=requestAnimationFrame(loop)}
async function fromImage(f){res.innerHTML='<p>⏳ جارٍ قراءة الصورة…</p>';let bm;try{bm=await createImageBitmap(f)}catch(e){res.innerHTML=box('warn','تعذّرت قراءة الصورة','<p>اختر صورة أخرى.</p>');return}
 for(const mx of [1600,1100,2200,800]){const k=Math.min(1,mx/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);const g=c.getContext('2d');g.drawImage(bm,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height);const q=window.jsQR(d.data,c.width,c.height,{inversionAttempts:'attemptBoth'});if(q&&q.binaryData&&q.binaryData.length){check(new Uint8Array(q.binaryData));return}}
 res.innerHTML=box('warn','لم يُعثر على كود في الصورة','<p>صوِّر الكود وحده من قريب وفي إضاءة جيدة، أو اكتب الرقم المسلسل.</p>')}
$('#b-cam').onclick=startCam;$('#b-stop').onclick=stopCam;
$('#b-img').onclick=()=>{stopCam();$('#file').click()};$('#file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)fromImage(f)};
$('#b-ser').onclick=()=>{stopCam();res.innerHTML='';$('#ser').classList.add('on');$('#ser-in').focus()};
$('#ser-go').onclick=bySerial;$('#ser-in').addEventListener('keydown',e=>{if(e.key==='Enter')bySerial()});
window.__vf={check,parse,canon};
})();
