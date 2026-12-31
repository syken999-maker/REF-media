# 아이맥에서 실행: azd_r27_*.zip -> out/azd_out_NN.tar (360px/10s 영상, 540w 이미지, azd_nx_NN.json)
import sys,os,json,zipfile,subprocess,tarfile,io,tempfile,shutil,glob
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
src,out,pf=sys.argv[1],sys.argv[2],sys.argv[3];os.makedirs(out,exist_ok=True)
pend=set(json.load(open(pf)))
posts={}
z0=zipfile.ZipFile(src+'/azd_r27_00.zip');r=json.loads(z0.read('run27.json'))
for p in r['posts']: posts[p['c']]=p
for z in sorted(glob.glob(src+'/azd_r27_*.zip')):
    nn=os.path.basename(z)[8:10];ot=out+'/azd_out_'+nn+'.tar'
    if os.path.exists(ot): continue
    tmp=tempfile.mkdtemp();zipfile.ZipFile(z).extractall(tmp);enc=tempfile.mkdtemp()
    fs=[f for f in os.listdir(tmp) if f.endswith(('.mp4','.jpg'))]
    def go(f):
        c=f.split('_')[0] if not f.startswith('_') else f
        i,o=tmp+'/'+f,enc+'/'+f
        if f.endswith('.mp4'):
            subprocess.run(['ffmpeg','-v','error','-nostdin','-y','-i',i,'-t','10','-vf',"scale='min(360,iw)':-2",'-c:v','libx264','-preset','veryfast','-crf','35','-pix_fmt','yuv420p','-c:a','aac','-b:a','40k','-movflags','+faststart',o])
        else:
            im=Image.open(i).convert('RGB')
            if im.width>540: im=im.resize((540,round(im.height*540/im.width)),Image.LANCZOS)
            im.save(o,quality=66,optimize=True)
    with ThreadPoolExecutor(6) as ex: list(ex.map(go,fs))
    codes={f.rsplit('_',1)[0] if f.count('_')==1 else None for f in fs}
    have=set(os.listdir(enc));meta={}
    for c,p in posts.items():
        if c not in pend: continue
        if any(h.startswith(c+'_') for h in have) and not p.get('pd'):
            meta[c]=[p['u'],p.get('fn',''),p.get('n',1),p['ts'],p.get('lk',0),p.get('cap',''),p['m']]
    # 이 zip 에 실제 파일이 있는 게시물만
    mine={c:m for c,m in meta.items() if any(h.startswith(c+'_') for h in have)}
    with tarfile.open(ot+'.part','w') as t:
        for h in sorted(have):
            if h.split('_')[0] in mine or any(h.startswith(c+'_') for c in mine): t.add(enc+'/'+h,arcname=h)
        b=json.dumps({'meta':mine,'sv':[],'saved':[],'skip':{}},ensure_ascii=False).encode()
        ti=tarfile.TarInfo('azd_nx_'+nn+'.json');ti.size=len(b);t.addfile(ti,io.BytesIO(b))
    os.rename(ot+'.part',ot);shutil.rmtree(tmp);shutil.rmtree(enc);print(nn,len(mine),flush=True)
print('ALL DONE',flush=True)
