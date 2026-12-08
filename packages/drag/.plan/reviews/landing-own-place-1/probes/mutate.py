# Feature proof of #642 (#276 r1): mutations of operation.ts, each run in the engines and on the files given.
# Run from the repository's root after `aube install`:
#   python3 -I <this file> <engine,...> <state,...> [file ...]
# The files are relative to packages/drag; none means drag's whole suite. Each state builds the package, because
# the consumer project runs the built output. operation.ts is restored and the package built again at the end.
import os, re, subprocess, pathlib, sys
root = pathlib.Path.cwd()
DRAG = root / 'packages/drag'
OP = DRAG / 'src/sortable/operation.ts'
def at(rev):
    return subprocess.run(['git', 'show', f'{rev}:packages/drag/src/sortable/operation.ts'], cwd=root,
                          capture_output=True, text=True, check=True).stdout
TARGET = ("      recovery === RECOVERY_DESTINATION || this.#home.index < 0\n"
          "        ? { index: 0, before: null, after: item }\n"
          "        : this.#home,\n    );\n\n    return placeholder.getBoundingClientRect();")
MUTS = {
  'unmutated': [],
  # Property 1's mechanism removed: operation.ts as at the base, de4f4ed88.
  'BASE': None,
  # Property 2, an item in the collection: every landing goes to the item's own place, home gap or not.
  'OWNALL': [(TARGET, "      { index: 0, before: null, after: item },\n    );\n\n    return placeholder.getBoundingClientRect();")],
  # Property 2, an accepted drop: it lands at the home gap, unless the item has none.
  'DEST': [(TARGET, TARGET.replace('recovery === RECOVERY_DESTINATION || ', ''))],
  # Property 2, drag:DRD-75 property 1: an item that left its list isn't skipped when it stays connected.
  'NOLIST': [("if (!item.isConnected || item.parentNode !== placeholder.parentNode) {", "if (!item.isConnected) {")],
}
engines, states, files = sys.argv[1].split(','), sys.argv[2].split(','), sys.argv[3:]
orig = OP.read_text()
def build():
    r = subprocess.run(['aube', 'exec', 'just', 'build'], cwd=DRAG, capture_output=True, text=True)
    assert r.returncode == 0, r.stdout[-2000:] + r.stderr[-2000:]
def test(engine):
    r = subprocess.run(['timeout', '1800', 'aube', 'exec', 'vitest', 'run', '-c', 'vitest.config.ts', *files], cwd=DRAG,
                       capture_output=True, text=True, env={**os.environ, 'MX_TEST_ENGINES': engine})
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    summ = [re.sub(r'\s+', ' ', l.strip()) for l in out.splitlines() if re.match(r'^\s*(Test Files|Tests)\s+\d', l)]
    print(f'  {engine}: exit {r.returncode}; {"; ".join(summ[-2:]) if summ else "no summary"}', flush=True)
    for l in sorted(set(re.sub(r' \d+ms$', '', l.strip()) for l in out.splitlines() if re.match(r'^\s+×\s', l))):
        print(f'    {l}', flush=True)
    if not summ:
        print('    ' + '\n    '.join(out.strip().splitlines()[-15:]), flush=True)
try:
    for name in states:
        if name == 'BASE':
            OP.write_text(at('de4f4ed88'))
        else:
            s = orig
            for a, b in MUTS[name]:
                assert s.count(a) == 1, (name, a); s = s.replace(a, b)
            OP.write_text(s)
        build()
        print(f'## {name}: {" ".join(files) if files else "the whole suite"}', flush=True)
        for engine in engines:
            test(engine)
        print(flush=True)
finally:
    OP.write_text(orig)
    build()
