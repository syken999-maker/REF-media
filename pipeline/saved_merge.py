# 저장함 신규분 병합: proc4.py 실행 뒤 meta6_azd_saved_* 를 읽어 meta_new / order / acc_list / pending 갱신
import json, glob, os
W = os.path.dirname(os.path.abspath(__file__)) + '/'
def cl(s): return s.encode('utf-16', 'surrogatepass').decode('utf-16', 'replace') if isinstance(s, str) else s
mn = json.load(open(W + 'ig/meta_new.json'))
o = json.load(open(W + 'ord/order.json'))
acc = json.load(open(W + 'acc_list.json')); have = {u for u, g in acc}
pend = json.load(open(W + 'pending.json')) if os.path.exists(W + 'pending.json') else None
tot = 0; newacc = []
for f in sorted(glob.glob(W + 'meta6_azd_saved_*')):
    d = json.load(open(f))
    for c, r in d['meta'].items():
        r[1] = cl(r[1]); r[5] = cl(r[5]); mn[c] = r; tot += 1
        if r[0] not in have: acc.append([r[0], '내 저장함']); have.add(r[0]); newacc.append(r[0])
        if pend: pend['codes'].pop(c, None)
    new = [c for c in d['saved_new'] if c in d['meta'] and c not in o['order']]
    o['order'] = new + o['order']
    os.remove(f)
json.dump(mn, open(W + 'ig/meta_new.json', 'w'), ensure_ascii=False)
json.dump(o, open(W + 'ord/order.json', 'w'))
json.dump(acc, open(W + 'acc_list.json', 'w'), ensure_ascii=False)
if pend: json.dump(pend, open(W + 'pending.json', 'w'))
print('merged', tot, 'order', len(o['order']), 'newacc', newacc)
