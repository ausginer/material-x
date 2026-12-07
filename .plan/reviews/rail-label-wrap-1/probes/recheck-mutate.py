# The recheck of #590's reviewer-1 at 456d0fc10: P2a and P2b of the feature
# proof, each run on the rail's spec file in Chromium, Firefox and WebKit, one
# engine at a time. Run from a clean tree at 456d0fc10:
# `python3 .plan/reviews/rail-label-wrap-1/probes/recheck-mutate.py .`
import os, re, subprocess, sys
from pathlib import Path

os.chdir(Path(sys.argv[1]) / 'packages/material-x')
SHEET = 'src/navigation/styles/item/main.styles.css'
FILES = ['tests/navigation/navigation-rail.spec.browser.test.ts']
M = [
    ('none: unmutated', []),
    ('P2a: no hyphens on the label', [(SHEET, "  overflow-wrap: anywhere;\n  hyphens: auto;\n", "  overflow-wrap: anywhere;\n")]),
    ('P2b: overflow-wrap: normal on the label', [(SHEET, "  overflow-wrap: anywhere;\n  hyphens: auto;\n", "  overflow-wrap: normal;\n  hyphens: auto;\n")]),
]
original = Path(SHEET).read_text()
for name, edits in M:
    for engine in ('chromium', 'firefox', 'webkit'):
        if name.startswith('none') and engine != 'chromium':
            continue
        try:
            text = original
            for _, old, new in edits:
                assert text.count(old) == 1, name
                text = text.replace(old, new)
            Path(SHEET).write_text(text)
            r = subprocess.run(['timeout', '900', 'aube', 'exec', 'vitest', 'run', '-c', 'vitest.config.ts', *FILES],
                               capture_output=True, text=True, env={**os.environ, 'MX_TEST_ENGINES': engine})
            out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
            failed = sorted(set(re.findall(r'FAIL\s+\|[^|]+\|\s+\S+ > (.*)$', out, re.M)))
            summary = re.findall(r'^\s*Tests\s+\d.*', out, re.M)
            print(f'{name} [{engine}] -> {summary[-1].strip() if summary else "no summary"}', flush=True)
            for t in failed:
                print('   ×', t, flush=True)
        finally:
            Path(SHEET).write_text(original)
