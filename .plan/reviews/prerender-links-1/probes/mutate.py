# Feature proof of #612: the mutations that remove a mechanism of RD-143 whose engines differ (declarative roots, the
# accessibility tree and Tab, :state() and its marker, focus and delegation), each in Chromium, Firefox and WebKit,
# over the site's two per-engine row files, tests/rows/snapshot.node.test.ts and tests/rows/snapshot-fixture.node.test.ts
# (their global setup rebuilds material-x, the site and the fixture). F3 also runs core's useShadowDOM.browser.test.ts,
# and core is rebuilt after its edit. Run from the repository's root: python3 -I <this file> [state ...]
import os, re, subprocess, pathlib, sys
root = pathlib.Path.cwd()
SITE = root / 'packages/site'
CORE = root / 'packages/core'
SNAP = SITE / 'src/snapshot/snapshot.ts'
PAGE = SITE / 'src/snapshot/page.ts'
SDOM = CORE / 'src/controllers/useShadowDOM.ts'
MUTS = {
  'unmutated': [],
  'R0: no declarative root is written (PL-1, PL-2, PL-3)': [(SNAP, "    if (template) {\n      insertions.push", "    if (template && false) {\n      insertions.push")],
  'M1: no marker on the light-DOM hosts (the implementer\'s, PL-3)': [(SNAP, "    if (states) {\n      const end", "    if (states && false) {\n      const end")],
  'M2: :state() kept as written in the serialized styles (PL-3)': [(PAGE, "text.replaceAll(/:state\\(([^)]+)\\)/gu, `[${marker}~=\"$1\"]`)", "text")],
  'D1: no shadowrootdelegatesfocus (PL-2, PL-4)': [(PAGE, "root.delegatesFocus ? ' shadowrootdelegatesfocus' : ''", "''")],
  "F3: useShadowDOM's focus restore removed (PL-4)": [(SDOM, "const focused = host.shadowRoot && placeOf(host.shadowRoot);", "const focused = undefined as number[] | undefined;")],
}
only = sys.argv[1:]
FILES = ['tests/rows/snapshot.node.test.ts', 'tests/rows/snapshot-fixture.node.test.ts']
orig = {p: p.read_text() for p in (SNAP, PAGE, SDOM)}
def build_core():
    r = subprocess.run(['aube', 'exec', 'just', 'build'], cwd=CORE, capture_output=True, text=True)
    assert r.returncode == 0, r.stdout[-2000:] + r.stderr[-2000:]
def test(cwd, files, engine):
    r = subprocess.run(['timeout', '2400', 'aube', 'exec', 'just', 'test', *files], cwd=cwd, capture_output=True, text=True,
                       env={**os.environ, 'MX_TEST_ENGINES': engine})
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    summ = [re.sub(r'\s+', ' ', l.strip()) for l in out.splitlines() if re.match(r'^\s*Tests\s+\d', l)]
    print(f'{engine} {cwd.name}: exit {r.returncode}; {summ[-1] if summ else "no summary"}', flush=True)
    for l in sorted(set(re.sub(r' \d+ms$', '', l.strip()) for l in out.splitlines() if re.match(r'^\s+×\s', l))):
        print(f'    {l}', flush=True)
    if not summ:
        print('    ' + '\n    '.join(out.strip().splitlines()[-15:]), flush=True)
try:
    for name, edits in MUTS.items():
        if only and name.split(':')[0] not in only:
            continue
        for p in orig: p.write_text(orig[p])
        for p, a, b in edits:
            s = p.read_text(); assert s.count(a) == 1, name; p.write_text(s.replace(a, b))
        if any(p == SDOM for p, _, _ in edits): build_core()
        print(f'## {name}', flush=True)
        for engine in ['chromium', 'firefox', 'webkit']:
            test(SITE, FILES, engine)
            if any(p == SDOM for p, _, _ in edits):
                test(CORE, ['tests/controllers/useShadowDOM.browser.test.ts'], engine)
        print(flush=True)
finally:
    changed = any(orig[p] != p.read_text() for p in orig)
    for p in orig: p.write_text(orig[p])
    if only == [] or 'F3' in only: build_core()
