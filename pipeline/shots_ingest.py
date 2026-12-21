# 사용: python3 shots_ingest.py <azd_shots_NNN.zip>...
# zip 의 shots/<vid>/*.jpg 를 REF-shots 저장소(용량 따라 1→2→3)로, meta 를 pipeline/shots_meta 로.
import json, os, sys, zipfile, shutil, tempfile
P = os.path.dirname(os.path.abspath(__file__)) + '/'
REPOS = ['/home/claude/ref-shots', '/home/claude/ref-shots2']  # REF-shots3 는 인스타 미디어(m/) 넘침용
LIM = 900e6
loc = json.load(open(P + 'shots_loc.json')) if os.path.exists(P + 'shots_loc.json') else {}
os.makedirs(P + 'shots_meta', exist_ok=True)
def du(d):
    t = 0
    for r, _, fs in os.walk(d + '/s'):
        for f in fs: t += os.path.getsize(os.path.join(r, f))
    return t
def pick():
    for i, r in enumerate(REPOS):
        if os.path.isdir(r) and du(r) < LIM: return i
    raise SystemExit('no repo space / clone missing')
added = 0; vids = 0; bad = []
for z in sys.argv[1:]:
    tmp = tempfile.mkdtemp()
    zipfile.ZipFile(z).extractall(tmp)
    for mf in sorted(os.listdir(tmp + '/meta')) if os.path.isdir(tmp + '/meta') else []:
        m = json.load(open(tmp + '/meta/' + mf)); v = m['vid']
        if m.get('shots', 9) <= 1 and m.get('n', 0) >= 300: bad.append(v); continue
        src = tmp + '/shots/' + v
        if not m.get('keep') or not os.path.isdir(src): continue
        ri = loc.get(v, pick())
        dst = REPOS[ri] + '/s/' + v; os.makedirs(dst, exist_ok=True)
        for f in os.listdir(src): shutil.copy(src + '/' + f, dst + '/' + f); added += 1
        have = {f[:-4] for f in os.listdir(dst)}
        m['keep'] = [k for k in m['keep'] if k[0] in have]
        json.dump(m, open(P + 'shots_meta/' + v + '.json', 'w'))
        loc[v] = ri; vids += 1
    shutil.rmtree(tmp)
json.dump(loc, open(P + 'shots_loc.json', 'w'))
print('added', added, 'videos', vids, 'bad(requeue)', json.dumps(bad))
