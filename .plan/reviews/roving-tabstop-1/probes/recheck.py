# The recheck of #595 at 4254a2f0f: the affected files unmutated in Chromium,
# and R2 on the button group's browser file in Chromium, Firefox and WebKit,
# one engine at a time. Run from a clean tree:
# `python3 .plan/reviews/roving-tabstop-1/probes/recheck.py .`
import os, re, subprocess, sys
from pathlib import Path

root = Path(sys.argv[1]).resolve()
GROUP = root / 'packages/material-x/src/button-group/connected-button-group.ts'
OLD = '      updateTabStop();\n    });\n'
SRC = GROUP.read_text()
assert SRC.count(OLD) == 1

def run(label, pkg, engine, files):
    r = subprocess.run(['timeout', '900', 'aube', 'exec', 'vitest', 'run', '-c', 'vitest.config.ts', *files],
                       cwd=root / 'packages' / pkg, capture_output=True, text=True,
                       env={**os.environ, 'MX_TEST_ENGINES': engine})
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    summary = re.findall(r'^\s*Tests\s+\d.*', out, re.M)
    print(f'{label} [{pkg}, {engine}] -> {summary[-1].strip() if summary else "no summary"}', flush=True)
    for name in sorted(set(re.findall(r'FAIL\s+\|[^|]+\|\s+\S+ > (.*)$', out, re.M))):
        print('   ×', name, flush=True)
    for line in re.findall(r'^\s*(?:AssertionError: )?expected \[.*$', out, re.M):
        print('     ', line.strip()[:220], flush=True)

which = sys.argv[2] if len(sys.argv) > 2 else 'all'
MX = ['tests/button-group', 'tests/slotted-content.browser.test.ts', 'tests/parent-child.browser.test.ts',
      'tests/parent-child-sequences.browser.test.ts', 'tests/button']
if which in ('all', 'unmutated'):
    run('unmutated', 'core', 'chromium', ['tests/controllers/useRovingTabindex.browser.test.ts'])
    run('unmutated', 'material-x', 'chromium', MX)
if which in ('all', 'r2'):
    for engine in ('chromium', 'firefox', 'webkit'):
        try:
            GROUP.write_text(SRC.replace(OLD, '    });\n'))
            run("R2: the group's update doesn't choose the tab stop again", 'material-x', engine,
                ['tests/button-group/button-group.browser.test.ts'])
        finally:
            GROUP.write_text(SRC)
