# Recheck of #612: the mutations that remove what the remediation added, each in Chromium, Firefox and WebKit, over the
# site's two per-engine row files (their global setup rebuilds material-x, the site and the fixture). In Chromium, the
# build rows of tests/snapshot.node.test.ts run too, because PL-2's and PL-7's build rows are there. F4 also runs core's
# useShadowDOM.browser.test.ts, and core is rebuilt after its edit.
# Run from the repository's root: python3 -I <this file> <state> [state ...]
import os, re, subprocess, pathlib, sys
root = pathlib.Path.cwd()
SITE = root / 'packages/site'
CORE = root / 'packages/core'
PAGE = SITE / 'src/snapshot/page.ts'
SNAP = SITE / 'src/snapshot/snapshot.ts'
SDOM = CORE / 'src/controllers/useShadowDOM.ts'
MUTS = {
  'unmutated': [],
  # Second ruling, item 1: each root's styles after its nodes, as before the fourth amendment.
  'S1': [(PAGE, "    root.prepend(...styles);", "    root.append(...styles);")],
  # Second ruling, item 2: no rule on undefined elements in the head (the <style> with the @property rules stays).
  'S2': [(SNAP, "export const UNDEFINED_RULE = ':not(:defined){transition:none}';", "export const UNDEFINED_RULE = '';")],
  # First ruling: no shadowrootdelegatesfocus, read again with PL-4's new focus row.
  'D1': [(PAGE, "root.delegatesFocus ? ' shadowrootdelegatesfocus' : ''", "''")],
  # useShadowDOM's focus restore counts the root's leading <style>s again.
  'F4': [(SDOM, "        : [...root.children].filter(({ localName }) => localName !== 'style')", "        : [...root.children]")],
}
FILES = ['tests/rows/snapshot.node.test.ts', 'tests/rows/snapshot-fixture.node.test.ts']
BUILD = ['tests/snapshot.node.test.ts']
orig = {p: p.read_text() for p in (PAGE, SNAP, SDOM)}
def build_core():
    r = subprocess.run(['aube', 'exec', 'just', 'build'], cwd=CORE, capture_output=True, text=True)
    assert r.returncode == 0, r.stdout[-2000:] + r.stderr[-2000:]
def test(cwd, files, engine):
    r = subprocess.run(['timeout', '2400', 'aube', 'exec', 'just', 'test', *files], cwd=cwd, capture_output=True, text=True,
                       env={**os.environ, 'MX_TEST_ENGINES': engine})
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    summ = [re.sub(r'\s+', ' ', l.strip()) for l in out.splitlines() if re.match(r'^\s*Tests\s+\d', l)]
    print(f'{engine} {cwd.name} {" ".join(f.split("/")[-1] for f in files)}: exit {r.returncode}; {summ[-1] if summ else "no summary"}', flush=True)
    for l in sorted(set(re.sub(r' \d+ms$', '', l.strip()) for l in out.splitlines() if re.match(r'^\s+×\s', l))):
        print(f'    {l}', flush=True)
    if not summ:
        print('    ' + '\n    '.join(out.strip().splitlines()[-15:]), flush=True)
core_touched = False
try:
    for name in sys.argv[1:]:
        for p in orig: p.write_text(orig[p])
        for p, a, b in MUTS[name]:
            s = p.read_text(); assert s.count(a) == 1, (name, a); p.write_text(s.replace(a, b))
        if any(p == SDOM for p, _, _ in MUTS[name]) or core_touched:
            build_core(); core_touched = any(p == SDOM for p, _, _ in MUTS[name])
        print(f'## {name}', flush=True)
        for engine in ['chromium', 'firefox', 'webkit']:
            test(SITE, FILES + (BUILD if engine == 'chromium' else []), engine)
            if any(p == SDOM for p, _, _ in MUTS[name]):
                test(CORE, ['tests/controllers/useShadowDOM.browser.test.ts'], engine)
        print(flush=True)
finally:
    for p in orig: p.write_text(orig[p])
    if core_touched: build_core()
