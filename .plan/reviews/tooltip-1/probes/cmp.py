import sys,os
sys.path.insert(0, os.path.dirname(__file__))
from png import load
a_dir, b_dir = sys.argv[1], sys.argv[2]
for f in sorted(os.listdir(b_dir)):
    ref = os.path.join(a_dir, f.replace('-chromium-linux', '-reference-chromium-linux'))
    wa,ha,ra = load(ref); wb,hb,rb = load(os.path.join(b_dir,f))
    diff = sum(1 for y in range(min(ha,hb)) for x in range(min(wa,wb)) if ra[y][x]!=rb[y][x]) if (wa,ha)==(wb,hb) else 'size'
    print(f, (wa,ha), (wb,hb), 'differing pixels:', diff)
