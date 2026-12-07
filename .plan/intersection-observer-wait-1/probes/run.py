# #602's witnesses: core's useIntersectionObserver rows, with the probe that
# delays every report by 100 ms, unmutated and under the two mutations of the
# hook, and the rows as at 42699a18c with the probe. Run from the repository's
# root: python3 -I <this file> [engines...]
import os, pathlib, re, subprocess, sys
root = pathlib.Path.cwd()
core = root / 'packages/core'
ROWS = core / 'tests/controllers/useIntersectionObserver.browser.test.ts'
HOOK = core / 'src/controllers/useIntersectionObserver.ts'
PROBE = root / '.plan/intersection-observer-wait-1/probes/delay-intersection-reports.ts'
COPY = core / 'tests/controllers/zz-delay-intersection-reports.ts'
IMPORT = "import './zz-delay-intersection-reports.ts';\n"
MUTATIONS = {
  'm1: observation starts when the hook is called': (
    '  const observer = new IntersectionObserver(callback, options);\n',
    '  const observer = new IntersectionObserver(callback, options);\n  observer.observe(target);\n'),
  "m2: disconnected() doesn't disconnect the observer": (
    '      observer.disconnect();\n', ''),
}
engines = sys.argv[1:] or ['chromium', 'firefox', 'webkit']
rows, hook = ROWS.read_text(), HOOK.read_text()

def run(engine, label):
    r = subprocess.run(['aube', 'exec', 'just', 'test', 'tests/controllers/useIntersectionObserver.browser.test.ts', '--reporter=verbose'],
                       cwd=core, capture_output=True, text=True, env={**os.environ, 'MX_TEST_ENGINES': engine})
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    summ = [l.strip() for l in out.splitlines() if re.match(r'^\s*Tests\s+\d', l)]
    fails = sorted(set(re.sub(r' [0-9]+ms$', '', l.strip()) for l in out.splitlines() if re.match(r'^\s+×\s', l)))
    print(f'{engine}, {label}: exit {r.returncode}; {summ[-1] if summ else "no summary"}', flush=True)
    for f in fails:
        print(f'    {f.split(" > ")[-1]}', flush=True)

COPY.write_text(PROBE.read_text())
try:
    for engine in engines:
        ROWS.write_text(rows)
        run(engine, 'without the probe')
        ROWS.write_text(IMPORT + rows)
        run(engine, 'with the probe')
        for label, (old, new) in MUTATIONS.items():
            assert hook.count(old) == 1
            HOOK.write_text(hook.replace(old, new))
            try:
                run(engine, f'with the probe, {label}')
            finally:
                HOOK.write_text(hook)
        old_rows = subprocess.run(['git', 'show', '42699a18c:packages/core/tests/controllers/useIntersectionObserver.browser.test.ts'],
                                  cwd=root, capture_output=True, text=True, check=True).stdout
        ROWS.write_text(IMPORT + old_rows)
        run(engine, 'with the probe, the rows as at 42699a18c')
        print(flush=True)
finally:
    ROWS.write_text(rows)
    HOOK.write_text(hook)
    COPY.unlink()
