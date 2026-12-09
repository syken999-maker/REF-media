// 새 탭의 youtube.com/robots.txt에서 실행: IndexedDB azd_sh 의 캡처를 zip(무압축)으로 내려받고 지움.
(async()=>{
const DB=()=>new Promise((res,rej)=>{const o=indexedDB.open('azd_sh2',1);o.onupgradeneeded=()=>{const d=o.result;d.createObjectStore('f');d.createObjectStore('m')};o.onsuccess=()=>res(o.result);o.onerror=()=>rej(o.error)});
const T=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0}
const crc=u=>{let c=~0;for(let i=0;i<u.length;i++)c=T[(c^u[i])&255]^(c>>>8);return(~c)>>>0};
const d=await DB();const all=async st=>new Promise(r=>{const t=d.transaction(st);const s=t.objectStore(st);const ks=[],vs=[];s.openCursor().onsuccess=e=>{const c=e.target.result;if(c){ks.push(c.key);vs.push(c.value);c.continue()}else r([ks,vs])}});
const LIM=window.__LIM||380e6;const [mk,mv]=await all('m');const [fk,fv]=await all('f');
const parts=[],cen=[];let off=0,tot=0;const enc=new TextEncoder();const usedF=[],usedM=[];
const add=async(name,u8)=>{const nb=enc.encode(name);const c=crc(u8);const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint32(14,c,true);h.setUint32(18,u8.length,true);h.setUint32(22,u8.length,true);h.setUint16(26,nb.length,true);parts.push(h.buffer,nb,u8);
 const ce=new DataView(new ArrayBuffer(46));ce.setUint32(0,0x02014b50,true);ce.setUint16(4,20,true);ce.setUint16(6,20,true);ce.setUint16(8,0x800,true);ce.setUint32(16,c,true);ce.setUint32(20,u8.length,true);ce.setUint32(24,u8.length,true);ce.setUint16(28,nb.length,true);ce.setUint32(42,off,true);cen.push(ce.buffer,nb);off+=30+nb.length+u8.length};
const doneV=new Set(mk);
for(let i=0;i<fk.length&&tot<LIM;i++){const vid=fk[i].split('/')[0];if(!doneV.has(vid))continue;const u=new Uint8Array(await fv[i].arrayBuffer());await add('shots/'+fk[i],u);tot+=u.length;usedF.push(fk[i]);if(!usedM.includes(vid))usedM.push(vid)}
// 메타: 이번 zip에 파일이 들어간 영상 + 캡처 0장인 영상
for(let i=0;i<mk.length;i++){if(usedM.includes(mk[i])||!(mv[i].keep||[]).length){await add('meta/'+mk[i]+'.json',enc.encode(JSON.stringify(mv[i])));if(!usedM.includes(mk[i]))usedM.push(mk[i])}}
// 아직 zip에 다 안 들어간 영상의 메타는 남겨둠(다음 zip)
const leftV=new Set(fk.filter(k=>!usedF.includes(k)).map(k=>k.split('/')[0]));const delM=usedM.filter(v=>!leftV.has(v));
const cs=cen.reduce((s,b)=>s+b.byteLength,0);const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);const N=cen.length/2;e.setUint16(8,N,true);e.setUint16(10,N,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
const blob=new Blob([...parts,...cen,e.buffer],{type:'application/zip'});const nm='azd_shots_'+(window.__NM||Date.now())+'.zip';
const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nm;document.body.appendChild(a);a.click();
window.__del=async()=>{await new Promise(r=>{const t=d.transaction(['f','m'],'readwrite');usedF.forEach(k=>t.objectStore('f').delete(k));delM.forEach(k=>t.objectStore('m').delete(k));t.oncomplete=r});return'deleted '+usedF.length+' files '+delM.length+' metas'};
window.__xr=nm+' files '+usedF.length+' metas '+usedM.length+' bytes '+blob.size+' leftFiles '+(fk.length-usedF.length);
})();
