import sys
sys.path.insert(0, '/workspaces/worktrees/e/.plan/reviews/tabs-1/probes')
from png import load
a = load(sys.argv[1]); b = load(sys.argv[2])
assert a[:2] == b[:2], (a[:2], b[:2])
w, h = a[:2]
d = [(x, y) for y in range(h) for x in range(w) if a[2][y][x] != b[2][y][x]]
print('size', w, h, 'changed', len(d))
if d:
    xs = [p[0] for p in d]; ys = [p[1] for p in d]
    print('bbox x', min(xs), max(xs), 'y', min(ys), max(ys))
    for y in sorted(set(ys)):
        row = [x for x, yy in d if yy == y]
        print(' row', y, 'x', min(row), '-', max(row), 'n', len(row))
cx = int(sys.argv[3]) if len(sys.argv) > 3 else None
if cx is not None:
    for y in range(40, h):
        print(y, 'old %02x%02x%02x' % a[2][y][cx], 'new %02x%02x%02x' % b[2][y][cx])
