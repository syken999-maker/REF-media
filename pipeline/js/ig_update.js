// NEWX REF SITE — Instagram 증분 업데이트 헬퍼 (instagram.com 탭에서 실행, 로그인 필요)
// 사용: 이 파일 내용을 javascript_tool로 한 번 실행하면 window.IGU 가 생긴다.
//   await IGU.known()                       // 사이트에 이미 있는 게시물 코드 로드 (github.io는 CORS 허용)
//   await IGU.scan()                        // 현재 열린 프로필/저장함 페이지를 스크롤하며 새 코드 수집 (40초 단위로 반복 호출)
//   IGU.start(codes)                        // 백그라운드 다운로드 시작 (2 lane, 900ms 간격, 차단 시 20분 쿨다운)
//   IGU.status()                            // 진행 상황
//   IGU.exportMeta('azd_meta_<tag>.zip')    // 수집 메타데이터를 zip으로 다운로드
// 미디어는 azd_NNN.zip(12MB 단위)로 Downloads에 떨어진다 (Claude 데스크톱 앱 브라우저는 숨김 .Q6L2SF6YDW.* 이름일 수 있음).
// 메타 레코드: [username, full_name, slide_total, taken_at, like_count, caption<=400, [[k,iw,ih,vw,vh,dur],...]]
(()=>{
const crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
const zip=files=>{const enc=new TextEncoder(),parts=[],cd=[];let off=0;for(const f of files){const nm=enc.encode(f.name),c=crc(f.data);const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,c,true);h.setUint32(18,f.data.length,true);h.setUint32(22,f.data.length,true);h.setUint16(26,nm.length,true);parts.push(new Uint8Array(h.buffer),nm,f.data);const d=new DataView(new ArrayBuffer(46));d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x0800,true);d.setUint32(16,c,true);d.setUint32(20,f.data.length,true);d.setUint32(24,f.data.length,true);d.setUint16(28,nm.length,true);d.setUint32(42,off,true);cd.push(new Uint8Array(d.buffer),nm);off+=30+nm.length+f.data.length}let s=0;for(const x of cd)s+=x.length;const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,s,true);e.setUint32(16,off,true);return new Blob([...parts,...cd,new Uint8Array(e.buffer)],{type:'application/zip'})};
const dl=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},60000)};
const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const id=c=>{let b=0n;for(const ch of c)b=b*64n+BigInt(A.indexOf(ch));return b.toString()};
const H={'x-ig-app-id':'936619743392459','x-requested-with':'XMLHttpRequest'};
const pickImg=iv=>{const c=((iv&&iv.candidates)||[]).slice().sort((a,b)=>a.width-b.width);return c.find(x=>x.width>=500)||c[c.length-1]};
const pickVid=vv=>{const c=(vv||[]).slice().sort((a,b)=>a.width-b.width);return c.find(x=>x.width>=320)||c[c.length-1]};
const get=async u=>{const ac=new AbortController();const to=setTimeout(()=>ac.abort(),25000);const r=await fetch(u,{signal:ac.signal});clearTimeout(to);if(!r.ok)throw new Error('http'+r.status);return new Uint8Array(await r.arrayBuffer())};
const LS=(k,v)=>{if(v===undefined){try{return JSON.parse(localStorage[k]||'null')}catch(e){return null}}localStorage[k]=JSON.stringify(v)};
const S=window.IGU_S=window.IGU_S||{known:new Set(),found:{},M:LS('igu_meta')||{},ER:{},n:0,total:0,run:false,state:'idle',files:[],bytes:0,seq:+(localStorage.igu_seq||0)};
const save=()=>LS('igu_meta',S.M);
const flush=()=>{if(!S.files.length)return;S.seq++;localStorage.igu_seq=S.seq;dl(zip(S.files),'azd_u'+String(S.seq).padStart(4,'0')+'.zip');S.files=[];S.bytes=0;save()};
async function one(c){const r=await fetch('/api/v1/media/'+id(c)+'/info/',{headers:H,credentials:'include'});const tx=await r.text();if(tx[0]==='<')return 'blk';
 const m=JSON.parse(tx).items[0];const cap=(m.caption&&m.caption.text)||'';const sl=(m.carousel_media&&m.carousel_media.length?m.carousel_media:[m]).slice(0,3);
 const rec=[m.user.username,m.user.full_name||'',(m.carousel_media||[1]).length,m.taken_at,m.like_count,cap.slice(0,400),[]];const files=[];let vids=0;
 for(let i=0;i<sl.length;i++){const s=sl[i];const ic=pickImg(s.image_versions2);const isv=s.media_type===2&&s.video_versions&&s.video_versions.length;
  if(isv&&vids<1&&(s.video_duration||0)<=120){const v=pickVid(s.video_versions);try{files.push({name:c+'_'+i+'.mp4',data:await get(v.url)});vids++;if(ic)files.push({name:c+'_'+i+'_p.jpg',data:await get(ic.url)});rec[6].push(['v',ic?ic.width:v.width,ic?ic.height:v.height,v.width,v.height,Math.round(s.video_duration||0)]);continue}catch(e){}}
  if(!ic)continue;files.push({name:c+'_'+i+(isv?'_p':'')+'.jpg',data:await get(ic.url)});rec[6].push([isv?'v':'i',ic.width,ic.height,0,0,isv?Math.round(s.video_duration||0):0])}
 if(!files.length)throw new Error('nofiles');S.M[c]=rec;for(const f of files){S.files.push(f);S.bytes+=f.data.length}if(S.bytes>=12e6)flush();return 'ok'}
window.IGU={
 async known(url){const h=await (await fetch(url||'https://syken999-maker.github.io/REF/angle-gallery/?v='+Date.now())).text();const i=h.indexOf('window.NX=')+10,j=h.indexOf(';\nmain();',i);const NX=JSON.parse(h.slice(i,j));S.known=new Set();NX.ig.artists.forEach(a=>a.posts.forEach(p=>S.known.add(p.c)));(NX.sv||[]).forEach(c=>S.known.add(c));S.sv=NX.sv||[];return S.known.size},
 async scan(ms=38000,stopAfterKnown=24){const t0=Date.now();let kn=0;const grab=()=>document.querySelectorAll('a[href*="/p/"],a[href*="/reel/"]').forEach(a=>{const m=a.getAttribute('href').match(/\/(p|reel)\/([\w-]+)/);if(!m)return;const c=m[2];if(S.known.has(c)){kn++;return}if(!(c in S.found))S.found[c]=location.pathname});
  let last=-1,same=0;while(Date.now()-t0<ms&&same<20&&kn<stopAfterKnown){grab();const n=Object.keys(S.found).length;if(n===last)same++;else{same=0;last=n}window.scrollBy(0,500);await new Promise(r=>setTimeout(r,380))}grab();return {page:location.pathname,newTotal:Object.keys(S.found).length,knownSeen:kn}},
 savedOrder(){// 저장함 페이지에서: 화면 순서대로 코드 목록 (새로 저장된 것들이 앞)
  return [...document.querySelectorAll('a[href*="/p/"],a[href*="/reel/"]')].map(a=>(a.getAttribute('href').match(/\/(p|reel)\/([\w-]+)/)||[])[2]).filter(Boolean)},
 start(codes){codes=(codes||Object.keys(S.found)).filter(c=>!S.M[c]);S.total=codes.length;S.n=0;S.run=true;S.state='run';let idx=0;
  (async()=>{while(idx<codes.length&&S.run){let blk=false;const lane=async()=>{while(!blk&&idx<codes.length&&S.run){const c=codes[idx++];try{if(await one(c)==='blk'){blk=true;idx--;break}}catch(e){S.ER[c]=String(e.message||e).slice(0,40)}S.n++;if(S.n%20===0)save();await new Promise(r=>setTimeout(r,900))}};
   await Promise.all([lane(),lane()]);flush();if(blk){S.state='cooldown '+new Date().toISOString();await new Promise(r=>setTimeout(r,20*60000));S.state='run'}}
   flush();save();S.run=false;S.state='end '+S.n+'/'+codes.length})();return 'started '+codes.length},
 status(){return {state:S.state,n:S.n,total:S.total,meta:Object.keys(S.M).length,err:Object.keys(S.ER).length,found:Object.keys(S.found).length,seq:S.seq}},
 exportMeta(name){dl(zip([{name:'meta.json',data:new TextEncoder().encode(JSON.stringify({meta:S.M,found:S.found,err:S.ER,saved_order:S.savedOrderFull||null}))}]),name||'azd_meta.zip');return Object.keys(S.M).length},
 reset(){S.M={};S.found={};S.ER={};save();return 'ok'}
};
return 'IGU ready';
})()
