# azd_out_*.tar(아이맥에서 미리 인코딩한 미디어 + azd_nx_*.json) 을 REF-shots3/m 과 메타에 병합. usage: nx_merge.py file.tar ...
import sys,os,json,tarfile,io
from PIL import Image
W=os.path.dirname(os.path.abspath(__file__))+'/';MD=os.environ.get('MEDIA_DIR','/home/claude/ref-media2/m/')
L=lambda p:json.load(open(W+p));cl=lambda s:s.encode('utf-16','surrogatepass').decode('utf-16','ignore') if isinstance(s,str) else s
D=lambda o,p,**k:json.dump(o,open(W+p,'w'),**k)
isz=L('ig/img_sizes.json');mn=L('ig/meta_new.json');o=L('ord/order.json');acc=L('acc_list.json');pend=L('pending.json');G=dict(acc)
nf=np=0;newacc=[];pre=(set(mn)|set(L('ig/meta.json')))-set(pend['codes'])  # 이미 사이트에 있는 게시물은 건너뜀(미디어 중복 저장 방지)
for a in sys.argv[1:]:
    t=tarfile.open(a);js=[]
    for m in t:
        n=os.path.basename(m.name)
        if not m.isfile() or n!=m.name: continue
        b=t.extractfile(m).read()
        if n.endswith('.json'): js.append(json.loads(b));continue
        if not n.endswith(('.jpg','.mp4')): continue
        if n[:11] in pre: continue
        if n.endswith('.jpg'): isz[n]=list(Image.open(io.BytesIO(b)).size)
        open(MD+n,'wb').write(b);nf+=1
    for d in js:
        sv=set(d['sv'])
        for c,r in d['meta'].items():
            if c in pre: continue
            r[1]=cl(r[1]);r[5]=cl(r[5]);mn[c]=r;np+=1
            tgt=pend['codes'].pop(c,None)
            if r[0] not in G:
                g='내 저장함' if c in sv else G.get(tgt,'기존 수집');acc.append([r[0],g]);G[r[0]]=g;newacc.append(r[0])
        for c in d.get('skip',{}): pend['codes'].pop(c,None)
        new=[c for c in d['saved'] if c in sv and c not in o['order']];o['order']=new+o['order']
D(isz,'ig/img_sizes.json');D(mn,'ig/meta_new.json',ensure_ascii=False);D(o,'ord/order.json');D(acc,'acc_list.json',ensure_ascii=False);D(pend,'pending.json',ensure_ascii=False)
print('files',nf,'posts',np,'pending',len(pend['codes']),'order',len(o['order']),o['order'][:10],'newacc',len(newacc),newacc[:15])
