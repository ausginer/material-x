# #605's reviewer-1: core's useIntersectionObserver rows with the probe that
# delays every report by 100 ms, repeated, unmutated and under m1 and m2 of
# run.py, so that a mutation that passes at random shows. Run from the
# repository's root: python3 -I <this file> <engine> <rounds>
import os, pathlib, re, subprocess, sys
root = pathlib.Path.cwd()
core = root / 'packages/core'
ROWS = core / 'tests/controllers/useIntersectionObserver.browser.test.ts'
HOOK = core / 'src/controllers/useIntersectionObserver.ts'
PROBE = root / '.plan/intersection-observer-wait-1/probes/delay-intersection-reports.ts'
COPY = core / 'tests/controllers/zz-delay-intersection-reports.ts'
IMPORT = "import './zz-delay-intersection-reports.ts';\n"
MUTATIONS = {
  'unmutated': None,
  'm1: observation starts when the hook is called': (
    '  const observer = new IntersectionObserver(callback, options);\n',
    '  const observer = new IntersectionObserver(callback, options);\n  observer.observe(target);\n'),
  "m2: disconnected() doesn't disconnect the observer": (
    '      observer.disconnect();\n', ''),
}
engine, rounds = sys.argv[1], int(sys.argv[2])
rows, hook = ROWS.read_text(), HOOK.read_text()

def run():
    r = subprocess.run(['aube', 'exec', 'just', 'test', 'tests/controllers/useIntersectionObserver.browser.test.ts'],
                       cwd=core, capture_output=True, text=True, env={**os.environ, 'MX_TEST_ENGINES': engine})
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    fails = sorted(set(re.sub(r' [0-9]+ms$', '', l.strip()).split(' > ')[-1] for l in out.splitlines() if re.match(r'^\s+×\s', l)))
    return fails or (['no run'] if r.returncode and not fails else [])

COPY.write_text(PROBE.read_text())
ROWS.write_text(IMPORT + rows)
try:
    for label, edit in MUTATIONS.items():
        HOOK.write_text(hook.replace(*edit) if edit else hook)
        outcomes = {}
        for _ in range(rounds):
            key = ' | '.join(run()) or 'all 6 pass'
            outcomes[key] = outcomes.get(key, 0) + 1
        print(f'{engine}, {label}, {rounds} runs:', flush=True)
        for key, n in sorted(outcomes.items()):
            print(f'    {n}: {key}', flush=True)
finally:
    ROWS.write_text(rows)
    HOOK.write_text(hook)
    COPY.unlink()
