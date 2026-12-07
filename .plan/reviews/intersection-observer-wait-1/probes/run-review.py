# The feature proof's runs of #605 beyond the implementer's run.py, from the
# repository's root: python3 -I <this file> <engine> [checks...]
# checks: plain (m1, m2 without the delay), base (m1, m2 with the delay on the
# rows as at 42699a18c), order (observer-order probe), bound (1500 ms delay),
# repeat=N (m1 and m2 with the delay, N runs each, the rows at the head).
import os, pathlib, re, subprocess, sys
root = pathlib.Path.cwd()
core = root / 'packages/core'
ROWS = core / 'tests/controllers/useIntersectionObserver.browser.test.ts'
HOOK = core / 'src/controllers/useIntersectionObserver.ts'
DELAY = root / '.plan/intersection-observer-wait-1/probes/delay-intersection-reports.ts'
COPY = core / 'tests/controllers/zz-delay-intersection-reports.ts'
ORDER = root / '.plan/reviews/intersection-observer-wait-1/probes/observer-order.browser.test.ts.txt'
ORDER_COPY = core / 'tests/controllers/zz-observer-order.browser.test.ts'
IMPORT = "import './zz-delay-intersection-reports.ts';\n"
MUTATIONS = {
  'm1: observation starts when the hook is called': (
    '  const observer = new IntersectionObserver(callback, options);\n',
    '  const observer = new IntersectionObserver(callback, options);\n  observer.observe(target);\n'),
  "m2: disconnected() doesn't disconnect the observer": (
    '      observer.disconnect();\n', ''),
}
engine, checks = sys.argv[1], sys.argv[2:]
rows, hook = ROWS.read_text(), HOOK.read_text()
base_rows = subprocess.run(['git', 'show', '42699a18c:packages/core/tests/controllers/useIntersectionObserver.browser.test.ts'],
                           cwd=root, capture_output=True, text=True, check=True).stdout

def run(label, file='tests/controllers/useIntersectionObserver.browser.test.ts', show=()):
    r = subprocess.run(['aube', 'exec', 'just', 'test', file, '--reporter=verbose'],
                       cwd=core, capture_output=True, text=True, env={**os.environ, 'MX_TEST_ENGINES': engine})
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    summ = [l.strip() for l in out.splitlines() if re.match(r'^\s*Tests\s+\d', l)]
    print(f'{engine}, {label}: exit {r.returncode}; {summ[-1] if summ else "no summary"}', flush=True)
    for l in out.splitlines():
        if re.match(r'^\s+(×|✓)\s', l) and ('×' in l or show):
            print('    ' + re.sub(r'^\s+', '', l).split(' > ', 1)[-1], flush=True)
        elif any(s in l for s in show):
            print('    ' + l.strip(), flush=True)

def mutated(label, text):
    for name, (old, new) in MUTATIONS.items():
        assert hook.count(old) == 1
        HOOK.write_text(hook.replace(old, new))
        try:
            run(f'{label}, {name}')
        finally:
            HOOK.write_text(hook)

COPY.write_text(DELAY.read_text())
try:
    if 'plain' in checks:
        ROWS.write_text(rows)
        mutated('without the delay', rows)
    if 'base' in checks:
        ROWS.write_text(IMPORT + base_rows)
        mutated('with the delay, the rows as at 42699a18c', base_rows)
    if 'order' in checks:
        ROWS.write_text(rows)
        ORDER_COPY.write_text(ORDER.read_text())
        try:
            run('observer order, no delay', 'tests/controllers/zz-observer-order.browser.test.ts', show=('first reports:', 'change reports:'))
        finally:
            ORDER_COPY.unlink()
    if 'bound' in checks:
        COPY.write_text(DELAY.read_text().replace('}, 100);', '}, 1500);'))
        ROWS.write_text(IMPORT + rows)
        run('with a 1500 ms delay')
    for c in checks:
        if c.startswith('repeat='):
            n = int(c.split('=')[1])
            ROWS.write_text(IMPORT + rows)
            for name, (old, new) in MUTATIONS.items():
                HOOK.write_text(hook.replace(old, new))
                caught = 0
                try:
                    for i in range(n):
                        r = subprocess.run(['aube', 'exec', 'just', 'test', 'tests/controllers/useIntersectionObserver.browser.test.ts'],
                                           cwd=core, capture_output=True, text=True, env={**os.environ, 'MX_TEST_ENGINES': engine})
                        caught += r.returncode != 0
                finally:
                    HOOK.write_text(hook)
                print(f'{engine}, with the delay, {name}: caught in {caught} of {n} runs', flush=True)
    print(flush=True)
finally:
    ROWS.write_text(rows)
    HOOK.write_text(hook)
    COPY.unlink()
