// 프로필 SPA 순회로 신규 게시물+미디어 URL 수집 (localStorage.azd_src / azd_dl / azd_x / azd_t). README '빠른 스캔' 참고

// ===== scan =====
(()=>{if(window.AZ)return 'already';
if(!window.__muted){window.__muted=1;const pl=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){this.muted=true;this.volume=0;return pl.call(this)};const mu=()=>document.querySelectorAll('video,audio').forEach(v=>{v.muted=true;v.volume=0});new MutationObserver(mu).observe(document,{childList:true,subtree:true});setInterval(mu,150)}
const AZ=window.AZ={run:false,log:[],n:0,posts:0,st:'init',blk:0,cur:''};const sl=ms=>new Promise(r=>setTimeout(r,ms));
let db;const od=()=>new Promise((r,x)=>{const q=indexedDB.open('azd_u27',1);q.onsuccess=()=>r(db=q.result);q.onerror=()=>x(q.error)});
AZ.get=(s,k)=>new Promise((r,x)=>{const q=db.transaction(s).objectStore(s).get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>x(q.error)});
AZ.put=(s,kv)=>new Promise((r,x)=>{const t=db.transaction(s,'readwrite');for(const [k,v] of kv)t.objectStore(s).put(v,k);t.oncomplete=()=>r();t.onerror=()=>x(t.error)});
AZ.all=(s)=>new Promise((r,x)=>{const o=[];const q=db.transaction(s).objectStore(s).openCursor();q.onsuccess=()=>{const c=q.result;if(c){o.push([c.key,c.value]);c.continue()}else r(o)};q.onerror=()=>x(q.error)});
AZ.keys=(s)=>new Promise((r,x)=>{const q=db.transaction(s).objectStore(s).getAllKeys();q.onsuccess=()=>r(q.result);q.onerror=()=>x(q.error)});
let resp=[];const o=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){const U=String(u);this.addEventListener('load',()=>{try{if(!/graphql/.test(U))return;if(this.status===429||(this.responseText||'')[0]==='<'){AZ.blk++;return}const t=this.responseText;if(t.includes('user_timeline_graphql_connection')){const v=JSON.parse(t).data.xdt_api__v1__feed__user_timeline_graphql_connection;if(v)resp.push(v)}}catch(e){}});return o.apply(this,arguments)};
const pi=iv=>{const c=((iv&&iv.candidates)||[]).slice().sort((a,b)=>a.width-b.width);const x=c.find(x=>x.width>=500)||c[c.length-1];return x&&[x.url,x.width,x.height]};
const pv=vv=>{const c=(vv||[]).slice().sort((a,b)=>a.width-b.width);const x=c.find(x=>x.width>=320)||c[c.length-1];return x&&[x.url,x.width,x.height]};
const du=s=>{if(s.video_duration)return s.video_duration;const m=/mediaPresentationDuration="PT(?:(\d+)H)?(?:(\d+)M)?([\d.]+)S/.exec(s.video_dash_manifest||'');return m?(+m[1]||0)*3600+(+m[2]||0)*60+ +m[3]:0};
AZ.rec=n=>({c:n.code,ts:n.taken_at,lk:n.like_count,ow:n.user&&n.user.username,fn:(n.user&&n.user.full_name)||'',cap:((n.caption&&n.caption.text)||'').slice(0,400),n:(n.carousel_media||[1]).length,pd:!!n.is_paid_partnership,s:(n.carousel_media&&n.carousel_media.length?n.carousel_media:[n]).slice(0,3).map(s=>({v:pv(s.video_versions),i:pi(s.image_versions2),d:du(s)}))});
AZ.init=async()=>{await od();const j=await AZ.get('kv','in');AZ.in=j;const pm={};const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';const tsof=c=>{let b=0n;for(const h of c.slice(0,11))b=b*64n+BigInt(A.indexOf(h));return Number((b>>23n)+1314220021721n)/1000};AZ.tsof=tsof;
 for(const c in j.p){const u=j.p[c];(pm[u]=pm[u]||[]).push(c)}AZ.pm=pm;AZ.done=(await AZ.get('kv','done'))||{};AZ.q=[...new Set(j.t)].sort((a,b)=>((j.l[a]||0)<1.7964e9)-((j.l[b]||0)<1.7964e9)||(j.l[a]||0)-(j.l[b]||0)||((pm[b]||[]).length-(pm[a]||[]).length)).filter(u=>!AZ.done[u]);
 const cur=await AZ.get('kv','cur');if(cur&&!AZ.done[cur]){const k='try_'+cur;const n=((await AZ.get('kv',k))||0)+1;await AZ.put('kv',[[k,n]]);if(n>=2||(location.pathname==='/'+cur+'/'&&/페이지를 사용할 수 없습니다|사용할 수 없는/.test(document.body.innerText))){AZ.done[cur]={s:'gone',t:Date.now()};await AZ.put('kv',[['done',AZ.done]]);AZ.q=AZ.q.filter(u=>u!==cur)}}
 AZ.st='ready';return AZ.q.length};
AZ.go=async(max=1e9)=>{AZ.run=true;AZ.st='run';while(AZ.q.length&&AZ.run&&AZ.n<max){const u=AZ.q[0];AZ.cur=u;await AZ.put('kv',[['cur',u]]);const last=AZ.in.l[u]||0;const pc=new Set(AZ.pm[u]||[]);let low=last;for(const c of pc)low=Math.min(low,AZ.tsof(c)-60);
 resp=[];const b0=AZ.blk;history.pushState({},'','/'+u+'/');dispatchEvent(new PopStateEvent('popstate',{state:{}}));
 const got=new Map();let pages=0,end='',t0=Date.now();
 while(AZ.run){if(resp.length){const v=resp.shift();const ns=(v.edges||[]).map(e=>e.node);if(pages===0&&ns.length&&!ns.some(n=>(n.user&&n.user.username===u)||(n.coauthor_producers||[]).some(x=>x.username===u)||(n.owner&&n.owner.username===u)))continue;pages++;t0=Date.now();for(const n of ns)got.set(n.code,n);const ln=ns[ns.length-1];if(!ns.length||!v.page_info.has_next_page){end='end';break}if(ln.taken_at<low){end='ok';break}if(pages>=2){end='cap';break}await sl(600+Math.random()*500)}
  if(AZ.blk>b0+1){end='blk';break}
  if(pages){const k=((Date.now()-t0)/1200|0)%3;window.scrollTo(0,Math.max(0,document.documentElement.scrollHeight-(k===2?2600:0)-(Math.random()*200|0)))}
  if(Date.now()-t0>(pages?12000:10000)){end=pages?'stall':(/(private|비공개)/.test(document.body.innerText)?'private':'none');break}
  await sl(250)}
 if(!AZ.run)break;if(end==='blk'){AZ.st='blk '+new Date().toISOString();AZ.run=false;break}
 const ps=[];for(const n of got.values())if(n.taken_at>last||pc.has(n.code)){const r=AZ.rec(n);r.u=u;ps.push([r.c,r])}
 if(ps.length)await AZ.put('post',ps);AZ.posts+=ps.length;AZ.done[u]={s:end,p:pages,n:ps.length,t:Date.now()};await AZ.put('kv',[['done',AZ.done]]);AZ.q.shift();AZ.n++;
 AZ.nf=end==='none'?(AZ.nf||0)+1:0;if(AZ.nf>=6){AZ.st='6none';AZ.run=false;break}
 await sl(700+Math.random()*900)}
 if(AZ.st==='run')AZ.st=AZ.q.length?'stopped':'finished'};
AZ.stat=()=>{const c={};for(const u in AZ.done)c[AZ.done[u].s]=(c[AZ.done[u].s]||0)+1;return JSON.stringify({st:AZ.st,cur:AZ.cur,left:AZ.q.length,n:AZ.n,posts:AZ.posts,blk:AZ.blk,c,vis:document.visibilityState,path:location.pathname})};
return 'ok'})()

// ===== dl =====
(()=>{if(window.DL)return;const DL=window.DL={run:true,ok:0,by:0,er:{},ex:0,st:'',q:0};const sl=ms=>new Promise(r=>setTimeout(r,ms));
const EX=/구매|할인|가격|쿠폰|특가|공구|세일/;
const g=async(u,r)=>{const ac=new AbortController();const to=setTimeout(()=>ac.abort(),40000);try{const x=await fetch(u,{signal:ac.signal,headers:r?{Range:'bytes=0-'+r}:{}});if(!x.ok)throw new Error('h'+x.status);const b=await x.blob();DL.by+=b.size;return b}finally{clearTimeout(to)}};
const one=async r=>{const fs=[],m=[];let vids=0;for(let i=0;i<r.s.length;i++){const s=r.s[i];if(s.v&&vids<1&&s.d<=120){try{fs.push([r.c+'_'+i+'.mp4',await g(s.v[0],3999999)]);vids++;if(s.i)fs.push([r.c+'_'+i+'_p.jpg',await g(s.i[0])]);const I=s.i||s.v;m.push(['v',I[1],I[2],s.v[1],s.v[2],Math.round(s.d||0)]);continue}catch(e){DL.er[String(e.message).slice(0,40)]=(DL.er[String(e.message).slice(0,40)]||0)+1}}
 if(!s.i)continue;fs.push([r.c+'_'+i+(s.v?'_p':'')+'.jpg',await g(s.i[0])]);m.push([s.v?'v':'i',s.i[1],s.i[2],0,0,s.v?Math.round(s.d||0):0])}
 if(!fs.length)throw new Error('nofiles');await AZ.put('file',fs);r.m=m;r.dl=1;r.nf=fs.map(f=>f[0]);await AZ.put('post',[[r.c,r]])};
DL.loop=async()=>{while(DL.run){const all=(await AZ.all('post')).map(x=>x[1]).filter(r=>!r.dl&&!r.ex&&(r.fail||0)<2);for(const r of all)if(!r.sv&&EX.test(r.cap)){r.ex=1;DL.ex++;await AZ.put('post',[[r.c,r]])}
 const q=all.filter(r=>!r.ex);const pr=r=>r.sv?0:(AZ.in.p[r.c]?1:2);const rk={};q.sort((a,b)=>b.ts-a.ts);for(const r of q){const k=pr(r)+r.u;r._k=rk[k]=(rk[k]||0)+1}q.sort((a,b)=>pr(a)-pr(b)||a._k-b._k);for(const r of q)delete r._k;DL.q=q.length;const tot=(await AZ.get('kv','dlc'))||0;if(tot>=(+(localStorage.azd_max||4300))){DL.st='max';break}
 const b=q.slice(0,60);if(!b.length){DL.st='idle';if(AZ.st==='finished')break;await sl(5000);continue}
 let i=0,k=0;await Promise.all([0,1,2,3].map(async()=>{while(i<b.length&&DL.run){const r=b[i++];try{await one(r);DL.ok++;k++}catch(e){r.fail=(r.fail||0)+1;DL.er[String(e.message||e).slice(0,40)]=(DL.er[String(e.message||e).slice(0,40)]||0)+1;await AZ.put('post',[[r.c,r]])}}}));
 await AZ.put('kv',[['dlc',tot+k]])}DL.end=1};
DL.start=()=>DL.loop().catch(e=>{DL.st='die '+e});})()

// ===== exp =====
(()=>{const T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();const crc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
let db;const X=window.X={};X.open=()=>new Promise((r,x)=>{const q=indexedDB.open('azd_u27',1);q.onsuccess=()=>r(db=q.result);q.onerror=()=>x(q.error)});
X.get=(s,k)=>new Promise((r,x)=>{const q=db.transaction(s).objectStore(s).get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>x(q.error)});
X.put=(s,k,v)=>new Promise((r,x)=>{const t=db.transaction(s,'readwrite');t.objectStore(s).put(v,k);t.oncomplete=()=>r();t.onerror=()=>x(t.error)});
X.all=s=>new Promise((r,x)=>{const o=[];const q=db.transaction(s).objectStore(s).openCursor();q.onsuccess=()=>{const c=q.result;if(c){o.push([c.key,c.value]);c.continue()}else r(o)};q.onerror=()=>x(q.error)});
X.plan=async()=>{const a=await X.all('file');const p=[];let c=[],b=0;for(const [k,v] of a){if(b+v.size>380e6){p.push(c);c=[];b=0}c.push(k);b+=v.size}if(c.length)p.push(c);await X.put('kv','plan',p);return [p.length,a.length,a.reduce((s,x)=>s+x[1].size,0)/1e6|0]};
X.exp=async i=>{const p=(await X.get('kv','plan'))[i];const enc=new TextEncoder(),parts=[],cd=[];let off=0,n=0;const add=(name,blob,c)=>{const nm=enc.encode(name),L=blob.size;const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,c,true);h.setUint32(18,L,true);h.setUint32(22,L,true);h.setUint16(26,nm.length,true);parts.push(h.buffer,nm,blob);const d=new DataView(new ArrayBuffer(46));d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x0800,true);d.setUint32(16,c,true);d.setUint32(20,L,true);d.setUint32(24,L,true);d.setUint16(28,nm.length,true);d.setUint32(42,off,true);cd.push(d.buffer,nm);off+=30+nm.length+L;n++};
if(i===0){const j={posts:(await X.all('post')).map(x=>x[1]).map(r=>({c:r.c,u:r.u,ow:r.ow,fn:r.fn,n:r.n,ts:r.ts,lk:r.lk,cap:r.cap,m:r.m,dl:r.dl,ex:r.ex,sv:r.sv,pd:r.pd})),done:await X.get('kv','done'),saved:await X.get('kv','saved')};const b=new Blob([JSON.stringify(j)]);add('run27.json',b,crc(new Uint8Array(await b.arrayBuffer())))}
for(const k of p){const b=await X.get('file',k);add(k,b,crc(new Uint8Array(await b.arrayBuffer())))}
let s=0;for(const x of cd)s+=x.byteLength;const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,n,true);e.setUint16(10,n,true);e.setUint32(12,s,true);e.setUint32(16,off,true);const z=new Blob([...parts,...cd,e.buffer]);const a=document.createElement('a');a.href=URL.createObjectURL(z);a.download='azd_r27_'+String(i).padStart(2,'0')+'.zip';document.documentElement.appendChild(a);a.click();return [i,n,z.size/1e6|0]}})()

// ===== tick =====
(async()=>{if(!window.AZ){(0,eval)(localStorage.azd_src);(0,eval)(localStorage.azd_dl);await AZ.init();AZ.go();DL.start()}await new Promise(r=>setTimeout(r,33000));return AZ.stat()+JSON.stringify([DL.ok,DL.by/1e6|0,DL.q,DL.st,DL.ex,DL.er])})()
