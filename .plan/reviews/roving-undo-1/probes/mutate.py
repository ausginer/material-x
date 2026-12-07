# Feature proof of #597: mutations of core's useRovingTabindex and useDisableableLinkable, each in Chromium, Firefox
# and WebKit. core's two test files run on core's sources; material-x's two files read core's build, which is rebuilt
# (`aube exec just build` in packages/core) after each edit. Run from the repository's root: python3 -I <this file>
import os, re, subprocess, pathlib
root = pathlib.Path.cwd()
CORE = root / 'packages/core'
MX = root / 'packages/material-x'
ROV = CORE / 'src/controllers/useRovingTabindex.ts'
LNK = CORE / 'src/traits/linkable.ts'
UNDO = """    if (former.size > 0) {
      const kept = new Set(value);

      for (const [element, attribute] of former) {
        if (!kept.has(element)) {
          setAttribute(element, 'tabindex', attribute);
          former.delete(element);
        }
      }
    }
"""
RECORD = """        if (!former.has(item)) {
          former.set(item, item.getAttribute('tabindex'));
        }
"""
MUTS = {
  'unmutated': [],
  'U1: no undo (the read gives nothing back)': [(ROV, UNDO, '')],
  'U2: the write records the attribute at every write, not before the first': [(ROV, RECORD, "        former.set(item, item.getAttribute('tabindex'));\n")],
  'U3: the undo removes the attribute, whatever the item had': [(ROV, "setAttribute(element, 'tabindex', attribute);", "setAttribute(element, 'tabindex', null);")],
  "L1: a re-enabled anchor gets the host's tabindex, as at 42699a18c": [(LNK, "setAttribute(target, 'tabindex', tabIndex);", "setAttribute(target, 'tabindex', host.getAttribute('tabindex'));")],
  'L2: a re-enabled anchor gets no tabindex': [(LNK, "setAttribute(target, 'tabindex', tabIndex);", "setAttribute(target, 'tabindex', null);")],
}
RUNS = [(CORE, ['tests/controllers/useRovingTabindex.browser.test.ts', 'tests/traits/linkable.browser.test.ts']),
        (MX, ['tests/search/search-view.browser.test.ts', 'tests/button/link-icon-button.browser.test.ts'])]
orig = {p: p.read_text() for p in (ROV, LNK)}
def build():
    r = subprocess.run(['aube', 'exec', 'just', 'build'], cwd=CORE, capture_output=True, text=True)
    assert r.returncode == 0, r.stdout[-2000:] + r.stderr[-2000:]
try:
    for name, edits in MUTS.items():
        for p in orig: p.write_text(orig[p])
        for p, a, b in edits:
            s = p.read_text(); assert s.count(a) == 1, name; p.write_text(s.replace(a, b))
        build()
        print(f'## {name}', flush=True)
        for engine in ['chromium', 'firefox', 'webkit']:
            for cwd, files in RUNS:
                r = subprocess.run(['timeout', '900', 'aube', 'exec', 'just', 'test', *files], cwd=cwd, capture_output=True,
                                   text=True, env={**os.environ, 'MX_TEST_ENGINES': engine})
                out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
                summ = [l.strip() for l in out.splitlines() if re.match(r'^\s*Tests\s+\d', l)]
                print(f'{engine} {cwd.name}: exit {r.returncode}; {summ[-1] if summ else "no summary"}', flush=True)
                for l in sorted(set(re.sub(r' \d+ms$', '', l.strip()) for l in out.splitlines() if re.match(r'^\s+×\s', l))):
                    print(f'    {l}', flush=True)
        print(flush=True)
finally:
    for p in orig: p.write_text(orig[p])
    build()
