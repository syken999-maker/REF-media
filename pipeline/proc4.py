MD=__import__('os').environ.get('MEDIA_DIR','/home/claude/ref-shots3/m/');__import__('os').makedirs(MD,exist_ok=True)
import glob,os,subprocess,json,sys,zipfile,shutil
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import os as _o; W=_o.path.dirname(_o.path.abspath(__file__))+'/';isz=json.load(open(W+'ig/img_sizes.json'))
def enc(f):
    b=os.path.basename(f);o=MD+b
    if os.path.exists(o):return
    subprocess.run(['ffmpeg','-v','error','-nostdin','-y','-i',f,'-t','10','-vf',"scale='min(360,iw)':-2",'-c:v','libx264','-preset','veryfast','-crf','35','-pix_fmt','yuv420p','-c:a','aac','-b:a','40k','-movflags','+faststart',o])
zs=sorted(glob.glob('/mnt/user-data/uploads/Downloads/azd_*.zip'))
for z in zs:
    shutil.rmtree(W+'raw6',ignore_errors=True);os.makedirs(W+'raw6')
    try: zipfile.ZipFile(z).extractall(W+'raw6')
    except Exception as e: print('bad',z,e);continue
    for f in glob.glob(W+'raw6/*.json'): shutil.move(f,W+'meta6_'+os.path.basename(z)+'_'+os.path.basename(f))
    mp=glob.glob(W+'raw6/*.mp4')
    with ThreadPoolExecutor(4) as ex: list(ex.map(enc,mp))
    for f in glob.glob(W+'raw6/*.jpg'):
        b=os.path.basename(f);im=Image.open(f).convert('RGB')
        if im.width>540: im=im.resize((540,round(im.height*540/im.width)),Image.LANCZOS)
        im.save(MD+b,quality=66,optimize=True);isz[b]=[im.width,im.height]
    os.remove(z)
json.dump(isz,open(W+'ig/img_sizes.json','w'))
print('done',len(zs),len(os.listdir(MD)))
