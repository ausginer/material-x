# Recheck of #646 (#183 r1) after the remediation of reviewer-1 to reviewer-5.
# Run from the repository's root after `aube install` and the packages' builds:
#   python3 -I <this file> browser <engine,...> <state,...>   the sweep and the select's rows
#   python3 -I <this file> select <runs>                       the select's rows in WebKit, unmutated
#   python3 -I <this file> node <state,...>                    the plugin's motion rows
# A state that changes the plugin rebuilds it; the plugin is restored and rebuilt at the end.
import os, re, subprocess, pathlib, sys
root = pathlib.Path.cwd()
MX = root / 'packages/material-x'
PLUGIN = root / 'packages/vite-custom-element-assets'
TRANSFORM = PLUGIN / 'src/css/transform.ts'
MOTION = PLUGIN / 'src/css/motion.ts'
BROWSER = ['tests/reduced-motion.browser.test.ts', 'tests/select/select-motion.browser.test.ts']
def at(rev, p):
    return subprocess.run(['git', 'show', f'{rev}:{p.relative_to(root)}'], cwd=root, capture_output=True, text=True, check=True).stdout
MUTS = {
  'unmutated': [],
  # RD-148 property 2's mechanism removed: transform composes no motion visitor.
  'NOVISITOR': [(TRANSFORM, 'createMotionVisitor(fileName, options?.motionMultiplier),\n', None)],
  # reviewer-4 and reviewer-5 unrepaired: motion.ts as at the feature proof's head.
  'OLDVISITOR': [(MOTION, None, at('931f3e172', MOTION))],
}
orig = {p: p.read_text() for p in (TRANSFORM, MOTION)}
def build():
    r = subprocess.run(['aube', 'exec', 'just', 'build'], cwd=PLUGIN, capture_output=True, text=True)
    assert r.returncode == 0, r.stdout[-2000:] + r.stderr[-2000:]
def put(name):
    for p in orig: p.write_text(orig[p])
    for p, a, b in MUTS[name]:
        if a is None: p.write_text(b)
        else:
            s = p.read_text(); assert s.count(a) == 1, a
            p.write_text(s.replace(a, '' if b is None else b) if b is None else s.replace(a, b))
    build()
def run(cwd, args, engine=None):
    env = {**os.environ, **({'MX_TEST_ENGINES': engine} if engine else {})}
    r = subprocess.run(['timeout', '1800', 'aube', 'exec', 'vitest', 'run', '--reporter=verbose', *args], cwd=cwd,
                       capture_output=True, text=True, env=env)
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    summ = [re.sub(r'\s+', ' ', l.strip()) for l in out.splitlines() if re.match(r'^\s*(Test Files|Tests)\s+\d', l)]
    fails = sorted(set(re.sub(r' \d+ms$', '', re.sub(r'^\s+×\s\|[^|]*\|\s\S+? > ', '', l)) for l in out.splitlines() if re.match(r'^\s+×\s', l)))
    return r.returncode, summ, fails, out
changed = False
try:
    mode = sys.argv[1]
    if mode == 'browser':
        engines, states = sys.argv[2].split(','), sys.argv[3].split(',')
        for name in states:
            put(name); changed = changed or bool(MUTS[name])
            print(f'## {name}: {" ".join(BROWSER)}', flush=True)
            for engine in engines:
                code, summ, fails, out = run(MX, ['--project', 'browser*', *BROWSER], engine)
                print(f'  {engine}: exit {code}; {"; ".join(summ[-2:]) if summ else "no summary"}', flush=True)
                for f in fails: print(f'    × {f}', flush=True)
                if not summ: print('    ' + '\n    '.join(out.strip().splitlines()[-15:]), flush=True)
            print(flush=True)
    elif mode == 'select':
        put('unmutated'); n = int(sys.argv[2]); passed = 0
        print(f'## the select rows in WebKit, {n} runs', flush=True)
        for i in range(1, n + 1):
            code, summ, fails, out = run(MX, ['--project', 'browser*', BROWSER[1]], 'webkit')
            if code == 0: passed += 1
            else: print(f'  run {i}: exit {code}; {"; ".join(summ[-2:])}', *[f'\n    × {f}' for f in fails], flush=True)
        print(f'  passed {passed} of {n}', flush=True)
    else:
        for name in sys.argv[2].split(','):
            put(name); changed = changed or bool(MUTS[name])
            code, summ, fails, out = run(PLUGIN, ['tests/motion.node.test.ts'])
            print(f'## {name}: vite-custom-element-assets tests/motion.node.test.ts\n  node: exit {code}; {"; ".join(summ[-2:])}', flush=True)
            for f in fails: print(f'    × {f}', flush=True)
            print(flush=True)
finally:
    for p in orig: p.write_text(orig[p])
    if changed: build()
