# blender -b --python calis.py -- <çıktı klasörü> <liste.json> [id id ...]
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kurucu, importlib, glob
A = {}
for p in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ucaklar*.py'))): A.update(importlib.import_module(os.path.basename(p)[:-3]).A)
a = sys.argv[sys.argv.index('--')+1:]; T = json.load(open(a[1], encoding='utf-8')); R = {}
pay = [x for x in a[2:] if '/' in x]; ids = [x for x in a[2:] if '/' not in x] or sorted(A)
if pay: i, n = map(int, pay[0].split('/')); ids = ids[i::n]
for id in ids:
    t = time.time(); L, m, fn = A[id]; u = kurucu.Ucak(id, L, **m); u.span = T[id]['span']; u.pylon = T[id].get('pyl') or 0
    try:
        fn(u); M = u.yaz(a[0]); print('TAMAM', id, M['tri'], round((M['mx'][0]-M['mn'][0]), 1), '/', T[id]['span'], round(M['mx'][2]-M['mn'][2], 1), '/', T[id]['len'], 'pyl', len(u.pyl), u.pylon, round(time.time()-t, 1))
    except Exception as e:
        import traceback; print('HATA', id, traceback.format_exc()[-500:])
