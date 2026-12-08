# Recheck of #621 (#214 r2) after the ruling on reviewer-1: mutations, each run in the engines given.
# Run from the repository's root after `aube install` and a build of core:
#   python3 -I <this file> file <engine,...> <state,...>   the witness file, once per engine
#   python3 -I <this file> project <runs> <state,...>      material-x's browser project in WebKit, the states alternated
# The sources are restored after each state.
import os, re, subprocess, pathlib, sys
root = pathlib.Path.cwd()
MX = root / 'packages/material-x'
MXS = MX / 'src'
WITNESS = MX / 'tests/form-state-restore.browser.test.ts'
SRCS = [MXS / p for p in ('text-field/TextFieldCore.ts', 'slider/slider.ts', 'core/elements/CheckableCore.ts',
                          'button/SwitchCore.ts', 'select/select.ts')]
FILES = (*SRCS, WITNESS)
def at(rev, path):
    return subprocess.run(['git', 'show', f'{rev}:{path.relative_to(root)}'], cwd=root, capture_output=True, text=True, check=True).stdout
MUTS = {
  'unmutated': [],
  # Properties 1 and 3, the whole repair: the five changed sources as at e2d372ee9, as in the feature proof.
  'SRC': [(p, at('e2d372ee9', p)) for p in SRCS],
  # The ruling's repair removed: the witness file as at 8cef36057, whose rows navigate the frame
  # from its initial about:blank straight to the form page.
  'REVERT': [(WITNESS, at('8cef36057', WITNESS))],
}
orig = {p: p.read_text() for p in FILES}
def run(engine, args):
    r = subprocess.run(['timeout', '1800', 'aube', 'exec', 'vitest', 'run', '--project', 'browser*', *args], cwd=MX,
                       capture_output=True, text=True, env={**os.environ, 'MX_TEST_ENGINES': engine})
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    summ = [re.sub(r'\s+', ' ', l.strip()) for l in out.splitlines() if re.match(r'^\s*(Test Files|Tests|Duration)\s+\d', l)]
    print(f'  {engine}: exit {r.returncode}; {"; ".join(summ[-3:]) if summ else "no summary"}', flush=True)
    for l in sorted(set(re.sub(r' \d+ms$', '', l.strip()) for l in out.splitlines() if re.match(r'^\s+×\s', l))):
        print(f'    {l}', flush=True)
    for l in out.splitlines():
        if re.match(r'^\s+❯ (whenAt|navigateAndBack) ', l):
            print(f'    {l.strip()}', flush=True)
    if not summ:
        print('    ' + '\n    '.join(out.strip().splitlines()[-15:]), flush=True)
def put(name):
    for p in FILES: p.write_text(orig[p])
    for p, b in MUTS[name]: p.write_text(b)
try:
    mode = sys.argv[1]
    if mode == 'file':
        engines, states = sys.argv[2].split(','), sys.argv[3].split(',')
        for name in states:
            put(name)
            print(f'## {name}: tests/form-state-restore.browser.test.ts', flush=True)
            for engine in engines:
                run(engine, ['--reporter=verbose', 'tests/form-state-restore.browser.test.ts'])
            print(flush=True)
    else:
        runs, states = int(sys.argv[2]), sys.argv[3].split(',')
        for i in range(1, runs + 1):
            for name in states:
                put(name)
                print(f'## run {i}, {name}: the whole browser project', flush=True)
                run('webkit', [])
finally:
    for p in FILES: p.write_text(orig[p])
