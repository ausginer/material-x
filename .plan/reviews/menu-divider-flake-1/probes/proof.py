# #591's feature proof at 93bf92b14: the probe with the head's and d7c9010ae's
# finishEntry, #429's mutation, and 20 consecutive whole-file WebKit runs.
# Each run is one engine at a time. Run from a clean tree:
# `python3 .plan/reviews/menu-divider-flake-1/probes/proof.py .`
import os, re, subprocess, sys
from pathlib import Path

root = Path(sys.argv[1]).resolve()
os.chdir(root / 'packages/material-x')
TEST = 'tests/menu/menu.browser.test.ts'
SHEET = 'src/menu/styles/default/main.styles.css'
PROBE = (root / '.plan/menu-divider-flake-1/probes/finish-entry-timing.browser.test.ts.txt').read_text()
NEW = Path(TEST).read_text()
SHEET0 = Path(SHEET).read_text()
OLD_HELPER = subprocess.run(['git', 'show', f'd7c9010ae:packages/material-x/{TEST}'], capture_output=True, text=True, check=True).stdout
def helper(text):
    m = re.search(r'(/\*\*[^/]*?\*/\nfunction finishEntry\(menu: Menu\): void \{\n.*?\n\}\n)', text, re.S)
    assert m, 'finishEntry'
    return m.group(1)
assert NEW.count(helper(NEW)) == 1
OLD = NEW.replace(helper(NEW), helper(OLD_HELPER))
assert OLD != NEW

def run(label, engine, test_text, sheet_text=SHEET0, t=None):
    try:
        Path(TEST).write_text(test_text)
        Path(SHEET).write_text(sheet_text)
        cmd = ['timeout', '900', 'aube', 'exec', 'vitest', 'run', '-c', 'vitest.config.ts', TEST]
        if t: cmd += ['-t', t]
        r = subprocess.run(cmd, capture_output=True, text=True, env={**os.environ, 'MX_TEST_ENGINES': engine})
        out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
        summary = re.findall(r'^\s*Tests\s+\d.*', out, re.M)
        print(f'{label} [{engine}] -> {summary[-1].strip() if summary else "no summary"}', flush=True)
        for name in sorted(set(re.findall(r'FAIL\s+\|[^|]+\|\s+\S+ > (.*)$', out, re.M))):
            print('   ×', name, flush=True)
        for line in re.findall(r'^\s*(?:AssertionError: )?expected \[.*$', out, re.M):
            print('     ', line.strip()[:200], flush=True)
    finally:
        Path(TEST).write_text(NEW)
        Path(SHEET).write_text(SHEET0)

which = sys.argv[2] if len(sys.argv) > 2 else 'all'
ENGINES = ('chromium', 'firefox', 'webkit')
if which in ('all', 'unmutated'):
    run('unmutated, whole file', 'chromium', NEW)
if which in ('all', 'probe'):
    for e in ENGINES:
        run("probe, head's finishEntry", e, NEW + '\n' + PROBE, t='probe 585')
        run("probe, d7c9010ae's finishEntry", e, OLD + '\n' + PROBE, t='probe 585')
if which in ('all', '429'):
    assert SHEET0.count('::slotted(*) {\n  flex-shrink: 0;\n}') == 1
    s = SHEET0.replace('::slotted(*) {\n  flex-shrink: 0;\n}', '::slotted(*) {\n  flex-shrink: 1;\n}')
    for e in ENGINES:
        run('#429: ::slotted(*) { flex-shrink: 1 }, whole file', e, NEW, s)
if which in ('all', 'runs'):
    for i in range(1, 21):
        run(f'run {i}, whole file', 'webkit', NEW)
