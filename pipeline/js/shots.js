// REF 샷 캡처 컨트롤러 — youtube.com/robots.txt 탭에서 실행. watch 페이지를 같은 출처 iframe으로 열어
// 16배속 스캔 → 컷 분리 → 품질 점수 → 좋은 컷을 720w JPEG로 IndexedDB에 저장.
// 내보내기는 새 탭(robots.txt)에서 SHX.export() → Downloads/azd_shots_NNN.zip
(()=>{
const S=ms=>new Promise(r=>setTimeout(r,ms));
const DB=()=>new Promise((res,rej)=>{const o=indexedDB.open('azd_sh2',1);o.onupgradeneeded=()=>{const d=o.result;d.createObjectStore('f');d.createObjectStore('m')};o.onsuccess=()=>res(o.result);o.onerror=()=>rej(o.error)});
const put=async(st,k,v)=>{const d=await DB();await new Promise((r,j)=>{const t=d.transaction(st,'readwrite');t.objectStore(st).put(v,k);t.oncomplete=r;t.onerror=()=>j(t.error)});d.close()};
const LS=(k,v)=>v===undefined?JSON.parse(localStorage.getItem(k)||'null'):localStorage.setItem(k,JSON.stringify(v));
const W=window.SH={running:false,log:[],cur:null};
function feat(x,w,h){const d=x.getImageData(0,0,w,h).data;const n=w*h;const L=new Float32Array(n);const hist=new Float32Array(64);let sm=0,sq=0,rg=0,rg2=0,yb=0,yb2=0;
 for(let i=0,p=0;i<n;i++,p+=4){const r=d[p],g=d[p+1],b=d[p+2];const l=.299*r+.587*g+.114*b;L[i]=l;sm+=l;sq+=l*l;hist[(r>>6)*16+(g>>6)*4+(b>>6)]++;const a=r-g,c=.5*(r+g)-b;rg+=a;rg2+=a*a;yb+=c;yb2+=c*c}
 const m=sm/n,sd=Math.sqrt(Math.max(0,sq/n-m*m));const ra=rg/n,ya=yb/n;const col=Math.sqrt(Math.max(0,rg2/n-ra*ra)+Math.max(0,yb2/n-ya*ya))+.3*Math.sqrt(ra*ra+ya*ya);
 let lap=0,c=0;for(let y=1;y<h-1;y++)for(let x2=1;x2<w-1;x2++){const i=y*w+x2;lap+=Math.abs(4*L[i]-L[i-1]-L[i+1]-L[i-w]-L[i+w]);c++}
 for(let i=0;i<64;i++)hist[i]/=n;return{m,sd,col,sh:lap/c,hist}}
const hd=(a,b)=>{let s=0;for(let i=0;i<64;i++)s+=Math.abs(a[i]-b[i]);return s};
async function one(vid){
 {const o=document.getElementById('yf');const nf=document.createElement('iframe');nf.id='yf';nf.allow='autoplay';nf.style.cssText='width:1280px;height:820px;border:0';o?o.replaceWith(nf):document.body.appendChild(nf)}
 const f=document.getElementById('yf');f.src='https://www.youtube.com/watch?v='+vid;clearInterval(W.mi);W.mi=setInterval(()=>{try{const w=f.contentWindow,dd=f.contentDocument;if(w&&w.HTMLMediaElement&&!w.__mz){const P=w.HTMLMediaElement.prototype,op=P.play;P.play=function(){this.muted=true;this.volume=0;return op.apply(this,arguments)};w.__mz=1}dd.querySelectorAll('video,audio').forEach(e=>{e.muted=true;e.volume=0});const mp=dd.getElementById('movie_player');if(mp&&mp.isMuted&&!mp.isMuted())mp.mute()}catch(e){}},20);await S(2500);
 let v,d,p;for(let i=0;i<50;i++){try{d=f.contentDocument;v=d.querySelector('video.html5-main-video');p=d.getElementById('movie_player')}catch(e){}if(v&&v.readyState>=2&&isFinite(v.duration)&&v.duration>0&&!(p&&p.classList.contains('ad-showing')))break;
  if(p&&p.classList.contains('ad-showing')){if(v)v.muted=true;d.querySelector('.ytp-skip-ad-button,.ytp-ad-skip-button-modern,.ytp-ad-skip-button')?.click()}
  if(d&&d.querySelector('.ytp-error,.yt-playability-error-supported-renderers:not([hidden])')&&i>6)return{vid,err:'unavailable'};await S(600)}
 if(!v||!isFinite(v.duration))return{vid,err:'noload'};
 for(let i=0;i<120&&p&&p.classList.contains('ad-showing');i++){v.muted=true;d.querySelector('.ytp-skip-ad-button,.ytp-ad-skip-button-modern,.ytp-ad-skip-button')?.click();await S(500)}
 v.muted=true;if(v.mediaKeys)return{vid,err:'drm'};const dur=v.duration;if(dur>2700)return{vid,err:'long',dur};
 const c=document.createElement('canvas');c.width=64;c.height=36;const x=c.getContext('2d',{willReadFrequently:true});
 v.pause();v.currentTime=0;await new Promise(r=>{v.addEventListener('seeked',r,{once:true});setTimeout(r,4000)});
 const sam=[];let last=-1,stop=false;const cb=(now,md)=>{if(stop)return;if(md.mediaTime-last>=.2){last=md.mediaTime;try{x.drawImage(v,0,0,64,36);const F=feat(x,64,36);F.t=md.mediaTime;sam.push(F)}catch(e){}}v.requestVideoFrameCallback(cb)};
 v.requestVideoFrameCallback(cb);v.playbackRate=16;try{await v.play()}catch(e){}
 const t0=Date.now();let lt=-1,still=0;while(!v.ended&&v.currentTime<dur-.3&&Date.now()-t0<dur/16*1000*3+20000){await S(1000);if(p&&p.classList.contains('ad-showing')){v.muted=true;d.querySelector('.ytp-skip-ad-button,.ytp-ad-skip-button-modern')?.click()}if(Math.abs(v.currentTime-lt)<.01){if(++still>8){try{await v.play()}catch(e){}}if(still>20)break}else still=0;lt=v.currentTime;if(v.playbackRate!==16)v.playbackRate=16}
 stop=true;W.dbg={vid,n:sam.length,ct:Math.round(v.currentTime),dur:Math.round(dur),end:v.ended,same:v===d.querySelector('video.html5-main-video'),secs:Math.round((Date.now()-t0)/1000)};v.pause();v.playbackRate=1;
 if(sam.length<Math.min(40,dur/3)){W.fb=(W.fb||0)+1;sam.length=0;const st=Math.max(.5,dur/320);for(let t=.2;t<dur-.3;t+=st){v.currentTime=t;await new Promise(r=>{v.addEventListener('seeked',r,{once:true});setTimeout(r,3000)});try{x.drawImage(v,0,0,64,36);const F=feat(x,64,36);F.t=t;sam.push(F)}catch(e){}}}
 if(sam.length<8)return{vid,err:'nosamples',n:sam.length,dur};
 // 컷 분리
 const shots=[];let cur=[sam[0]];for(let i=1;i<sam.length;i++){if(hd(sam[i].hist,sam[i-1].hist)>.55||sam[i].t-sam[i-1].t>3){shots.push(cur);cur=[]}cur.push(sam[i])}shots.push(cur);
 if(shots.length<=1&&dur>30)return{vid,err:v.mediaKeys?'drm':'hidden',dur};
 const cand=[];for(const s of shots){const len=s[s.length-1].t-s[0].t;if(s.length<2&&len<.4)continue;const ns=len>5?Math.ceil(len/4.5):1;for(let g=0;g<ns;g++){const k=s[Math.min(s.length-1,Math.floor((g+.5)*s.length/ns))];
  if(k.m<22||k.m>238||k.sd<16||k.sh<4)continue;if(k.t<1.5||k.t>dur-2)continue;cand.push({...k,len:len/ns})}}
 if(!cand.length)return{vid,err:'nocand',n:sam.length,shots:shots.length,dur};
 const z=key=>{const a=cand.map(o=>o[key]);const mu=a.reduce((s,q)=>s+q,0)/a.length;const sd=Math.sqrt(a.reduce((s,q)=>s+(q-mu)**2,0)/a.length)||1;cand.forEach(o=>o['z'+key]=(o[key]-mu)/sd)};
 ['sd','sh','col'].forEach(z);cand.forEach(o=>{const ex=1-Math.abs(o.m-118)/118;o.sc=.38*o.zsd+.32*o.zsh+.22*o.zcol+.4*ex+Math.min(.3,o.len/10)});
 cand.sort((a,b)=>b.sc-a.sc);const want=Math.max(6,Math.min(30,Math.round(cand.length*.35)));const pick=[];
 for(const o of cand){if(pick.length>=want)break;if(pick.some(q=>hd(q.hist,o.hist)<.22))continue;pick.push(o)}
 pick.sort((a,b)=>a.t-b.t);
 try{p.setPlaybackQualityRange('hd1080','hd1080')}catch(e){}
 const out=[];const C=document.createElement('canvas');let n=0;
 await S(1200);let bad=0;
 for(const o of pick){if(bad>=3)break;v=d.querySelector('video.html5-main-video')||v;if(v.readyState===0){try{p.seekTo(o.t,true);p.pauseVideo()}catch(e){}for(let w=0;w<20&&v.readyState<2;w++)await S(300)}else{v.currentTime=o.t;await new Promise(r=>{v.addEventListener('seeked',r,{once:true});setTimeout(r,6000)})}
  if(v.readyState<2){bad++;continue}
  await new Promise(r=>{let ok=false;v.requestVideoFrameCallback(()=>{ok=true;r()});setTimeout(()=>{if(!ok)r()},700)});
  if(v.videoWidth<1000){for(let w=0;w<6&&v.videoWidth<1000;w++){await S(500)}v.currentTime=o.t+.001;await new Promise(r=>{v.addEventListener('seeked',r,{once:true});setTimeout(r,5000)});await S(150)}
  const vw=v.videoWidth,vh=v.videoHeight;if(!vw)continue;const ow=Math.min(720,vw),oh=Math.round(ow*vh/vw);C.width=ow;C.height=oh;const cx=C.getContext('2d');cx.drawImage(v,0,0,ow,oh);
  const b=await new Promise(r=>C.toBlob(r,'image/jpeg',.8));if(!b)continue;n++;const name=String(n).padStart(2,'0')+'_'+Math.round(o.t);
  await put('f',vid+'/'+name+'.jpg',b);out.push([name,Math.round(o.t*10)/10,+o.sc.toFixed(2),vw,vh])}
 const meta={vid,dur:Math.round(dur),n:sam.length,shots:shots.length,cand:cand.length,keep:out};await put('m',vid,meta);return meta}
W.start=async()=>{if(W.running)return'already';W.running=true;const TK=String(Math.random());localStorage.setItem('sh2_owner',TK);let f=document.getElementById('yf');if(!f){document.body.innerHTML='';document.body.style.cssText='margin:0;background:#000';f=document.createElement('iframe');f.id='yf';f.allow='autoplay';f.style.cssText='width:1280px;height:820px;border:0';document.body.appendChild(f)}
 const q=LS('sh2_q')||[];while(W.running&&localStorage.getItem('sh2_owner')===TK){const i=LS('sh2_i')||0;if(i>=q.length){W.running=false;W.log.push('ALL DONE');break}const vid=q[i];W.cur=vid;let r;
  try{r=await Promise.race([one(vid),S(300000).then(()=>({vid,err:'timeout'}))])}catch(e){r={vid,err:String(e).slice(0,80)}}
  W.hv=W.hv||{};if((r.err==='hidden'||r.err==='nosamples')&&(W.hv[vid]=(W.hv[vid]||0)+1)<=4){W.hid=(W.hid||0)+1;W.log.push(vid+' wait-visible');f.src='about:blank';await S(60000);continue}
  if(r.err){const e=LS('sh2_err')||{};e[vid]=r.err;LS('sh2_err',e)}const st=LS('sh2_st')||{ok:0,shots:0,err:0};if(r.err)st.err++;else{st.ok++;st.shots+=r.keep.length}LS('sh2_st',st);
  W.log.push(vid+' '+(r.err||r.keep.length));if(W.log.length>30)W.log.shift();LS('sh2_i',i+1);f.src='about:blank';await S(400)}clearInterval(W.mi);return'stopped'};
W.stop=()=>{W.running=false;return'stopping'};
W.status=()=>({dbg:W.dbg,fb:W.fb||0,hid:W.hid||0,i:LS('sh2_i'),of:(LS('sh2_q')||[]).length,st:LS('sh2_st'),cur:W.cur,run:W.running,log:W.log.slice(-6).join(' | ')});
})();'SH ok'
