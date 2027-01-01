# 아이맥 인코딩: azd_r0101_*.zip -> out/azd_out_NN.tar (360px/10s 영상, 540w 이미지, azd_nx_NN.json). enc27.py 와 같고 pending 필터 없음.
import sys,os,json,zipfile,subprocess,tarfile,io,tempfile,shutil,glob,time
T0=time.time();BUD=float(os.environ.get('BUDGET','160'))  # 한 번 호출에 쓸 초(아이맥 device_bash 180초 제한 때문에 여러 번 나눠 실행, 이어서 진행)
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
src=sys.argv[1];out=src+'/out';os.makedirs(out,exist_ok=True)
r=json.loads(zipfile.ZipFile(src+'/azd_r0101_00.zip').read('run27.json'))
posts={p['c']:p for p in r['posts'] if p.get('dl') and not p.get('ex') and not p.get('pd')}
sv=[p['c'] for p in r['posts'] if p.get('sv')]
for z in sorted(glob.glob(src+'/azd_r0101_*.zip')):
    nn=os.path.basename(z)[10:12];ot=out+'/azd_out_'+nn+'.tar'
    if os.path.exists(ot): continue
    tmp=src+'/w_src_'+nn;enc=src+'/w_enc_'+nn
    if not os.path.exists(tmp+'/.ok'):
        os.makedirs(tmp,exist_ok=True);zipfile.ZipFile(z).extractall(tmp);open(tmp+'/.ok','w').close()
    os.makedirs(enc,exist_ok=True)
    fs=[f for f in os.listdir(tmp) if f.endswith(('.mp4','.jpg')) and f[:11] in posts]
    def go(f):
        i,o=tmp+'/'+f,enc+'/'+f
        if os.path.exists(o) or time.time()-T0>BUD: return
        try:
            if f.endswith('.mp4'):
                subprocess.run(['ffmpeg','-v','quiet','-nostdin','-y','-i',i,'-t','10','-vf',"scale='min(360,iw)':-2",'-c:v','libx264','-preset','veryfast','-crf','35','-pix_fmt','yuv420p','-c:a','aac','-b:a','40k','-movflags','+faststart',o+'.part.mp4'],timeout=120);os.rename(o+'.part.mp4',o)
            else:
                im=Image.open(i).convert('RGB')
                if im.width>540: im=im.resize((540,round(im.height*540/im.width)),Image.LANCZOS)
                im.save(o+'.part.jpg',quality=66,optimize=True);os.rename(o+'.part.jpg',o)
        except Exception as e: print('ERR',f,e,flush=True)
    with ThreadPoolExecutor(4) as ex: list(ex.map(go,fs))
    if time.time()-T0>BUD: print('BUDGET',nn,len(os.listdir(enc)),len(fs),flush=True);sys.exit(0)
    for x in os.listdir(enc):
        if '.part.' in x: os.remove(enc+'/'+x)
    have=set(os.listdir(enc));mine={}
    for c,p in posts.items():
        if any(h.startswith(c+'_') for h in have):
            mine[c]=[p['u'],p.get('fn',''),p.get('n',1),p['ts'],p.get('lk',0),p.get('cap',''),p['m']]
    with tarfile.open(ot+'.part','w') as t:
        for h in sorted(have): t.add(enc+'/'+h,arcname=h)
        b=json.dumps({'meta':mine,'sv':sv,'saved':r.get('saved') or [],'skip':{}}).encode()
        ti=tarfile.TarInfo('azd_nx_'+nn+'.json');ti.size=len(b);t.addfile(ti,io.BytesIO(b))
    os.rename(ot+'.part',ot);shutil.rmtree(tmp,ignore_errors=True);shutil.rmtree(enc,ignore_errors=True);print(nn,len(mine),len(have),flush=True)
print('ALL DONE',flush=True)
