import json,os,re,glob,collections
import os as _o; S=_o.path.dirname(_o.path.abspath(__file__))+'/'
REPO='/home/claude/ref/angle-gallery/'
# pins
pins=[l.split() for f in ('c1.txt','c2.txt','c3.txt','c4.txt','c5.txt') for l in open(S+'pin/'+f) if l.strip()]
seen=set();pp=[]
for c,i,h in pins:
    if i in seen: continue
    seen.add(i);pp.append([c,i,h])
# yt (titles may contain '|')
YD=dict(x.split(' ') for x in open(S+'yt_dates.txt').read().strip().split(';'))
yt=[]
for l in open(S+'pin/yt.txt',encoding='utf-8'):
    l=l.rstrip('\n')
    if not l.strip(): continue
    p=l.split('|'); yt.append([p[0],'|'.join(p[1:-3]),p[-3],p[-2],p[-1],YD.get(p[0],'')])
# frames
yf={}
for v in sorted(os.listdir(REPO+'img/yf')):
    yf[v]={f:'img/yf/%s/%s'%(v,f) for f in sorted(os.listdir(REPO+'img/yf/'+v)) if f.endswith('.jpg')}
# instagram
def cl(x): return x.encode('utf-16','surrogatepass').decode('utf-16','ignore') if isinstance(x,str) else x
meta=json.load(open(S+'ig/meta.json'))
if os.path.exists(S+'ig/meta_new.json'): meta.update(json.load(open(S+'ig/meta_new.json')))
UG=dict(json.load(open(S+'acc_list.json')))
GO=['추천','광고','뮤직비디오','시네마틱·촬영·VFX','감독·촬영감독','제작사·스튜디오','내 저장함','기존 수집']
isz=json.load(open(S+'ig/img_sizes.json'))
L1=set(os.listdir(REPO+'igp'))
# 미디어 저장소 여러 개 (각 Pages 사이트 1GB 한도). clone 경로가 없으면 건너뜀.
MEDIA=[('/home/claude/ref-media/m/','https://syken999-maker.github.io/REF-media/m/'),('/home/claude/ref-shots3/m/','https://syken999-maker.github.io/REF-shots3/m/'),('/home/claude/ref-shots2/m/','https://syken999-maker.github.io/REF-shots2/m/')]+[('/home/claude/ref-media%d/m/'%k,'https://syken999-maker.github.io/REF-media%d/m/'%k) for k in range(2,10)]
MIDX={}
for d,u in MEDIA:
    if os.path.isdir(d):
        for f in os.listdir(d): MIDX.setdefault(f,u)
def loc(n): return ('igp/'+n) if n in L1 else (MIDX[n]+n) if n in MIDX else None
arts=collections.OrderedDict()
skipped=0
for code,x in meta.items():
    u,fn,n,ts,lk,cap,sl=x;fn=cl(fn);cap=cl(cap)
    slides=[]
    for i,s in enumerate(sl):
        k,iw,ih,vw,vh,d=s
        if k=='v':
            mp=loc(f'{code}_{i}.mp4');pj=loc(f'{code}_{i}_p.jpg')
            if not mp:
                if pj: slides.append({'k':'v','w':iw,'h':ih,'p':pj})
                continue
            o={'k':'v','f':mp,'w':vw,'h':vh,'d':d}
            if pj: o['p']=pj
            slides.append(o)
        else:
            jn=f'{code}_{i}.jpg';jp=loc(jn)
            if not jp: continue
            w,h=isz.get(jn,[iw,ih])
            slides.append({'k':'i','f':jp,'w':w,'h':h})
    if not slides: skipped+=1;continue
    a=arts.setdefault(u,{'u':u,'fn':fn or '','posts':[]})
    a['posts'].append({'c':code,'ts':ts,'lk':lk,'n':n,'cap':cap,'s':slides})
al=list(arts.values())
for a in al: a['posts'].sort(key=lambda p:-(p['lk'] or 0))
for a in al: a['g']=UG.get(a['u'],'기존 수집')
al.sort(key=lambda a:(GO.index(a['g']),-len(a['posts']),-sum(p['lk'] or 0 for p in a['posts'])))
wh=json.load(open(S+'wh/items.json'))
OD=json.load(open(S+'ord/order.json'))
SVC={k:[c.split(':')[0] for c in v] for k,v in OD['sv'].items() if k!='ALL'}
DEL=sorted({l.strip() for f in glob.glob(REPO+'del/*.txt') for l in open(f,encoding='utf-8') if l.strip()})
# REF 샷
FD={}
import re as _re
for x in json.load(open('/home/claude/ref/feed.json')):
    m=_re.search(r'(?:v=|youtu\.be/|shorts/|embed/)([A-Za-z0-9_-]{11})',x.get('url',''))
    if m: FD.setdefault(m.group(1),x)
SHB=['https://syken999-maker.github.io/REF-shots/s/','https://syken999-maker.github.io/REF-shots2/s/','https://syken999-maker.github.io/REF-shots3/s/']
SL=json.load(open(S+'shots_loc.json')) if os.path.exists(S+'shots_loc.json') else {}
SH=[]
for f in sorted(glob.glob(S+'shots_meta/*.json')):
    m=json.load(open(f));v=m['vid']
    if v not in SL or not m.get('keep'): continue
    fx=FD.get(v,{})
    SH.append([v,cl(fx.get('title',v)),fx.get('category','기타'),fx.get('published',''),[[k[0],SL[v]] for k in m['keep']]])
NX={'shb':SHB,'sh':SH,'del':DEL,'pin':pp,'yt':yt,'yf':yf,'ig':{'artists':al},'wh':wh,'sv':OD['order'],'svc':SVC}
t=open(S+'gal/tpl4.html',encoding='utf-8').read()
assert t.count('/*DATAJS*/')==1
t=t.replace('/*DATAJS*/','window.NX='+json.dumps(NX,ensure_ascii=False,separators=(',',':'))+';\nmain();')
open(REPO+'index.html','w',encoding='utf-8').write(t)
print('shots',sum(len(x[4]) for x in SH));print('artists',len(al),'posts',sum(len(a['posts']) for a in al),'skipped',skipped,'html',len(t))
