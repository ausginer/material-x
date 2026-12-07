# The feature proof's mutations of #590 at 15c1b3a36, each run in Chromium,
# Firefox and WebKit, one engine at a time: the rail's spec file and the
# review's label probe (probes/label-hyphenation.spec.browser.test.ts.txt,
# copied into tests/navigation/ as zz-review-probe.spec.browser.test.ts).
# The probe is copied in without its soft expectation, and removed after.
# Run from a clean tree: `python3 .plan/reviews/rail-label-wrap-1/probes/mutate.py`.
import os, re, subprocess
from pathlib import Path

os.chdir(Path(__file__).resolve().parents[4] / 'packages/material-x')
SHEET = 'src/navigation/styles/item/main.styles.css'
TOKENS = 'src/navigation/styles/rail/tokens.ts'
FILES = ['tests/navigation/navigation-rail.spec.browser.test.ts',
         'tests/navigation/zz-review-probe.spec.browser.test.ts']
M = [
    ('P1: the vertical set\'s leading and trailing spaces as the item\'s inline padding', [
        (SHEET, "    padding-block: var(--_container-between-space);\n  }",
                "    padding-block: var(--_container-between-space);\n    padding-inline: var(--_leading-space, 0) var(--_trailing-space, 0);\n  }"),
        (TOKENS, "    tokenName.startsWith('full-width.') ||\n    tokenName === 'leading-space' ||\n    tokenName === 'trailing-space'\n",
                 "    tokenName.startsWith('full-width.')\n"),
    ]),
    ('P2: no hyphens on the label', [(SHEET, "  overflow-wrap: anywhere;\n  hyphens: auto;\n", "  overflow-wrap: anywhere;\n")]),
    ('P2: overflow-wrap: normal on the label', [(SHEET, "  overflow-wrap: anywhere;\n  hyphens: auto;\n", "  overflow-wrap: normal;\n  hyphens: auto;\n")]),
]
originals = {f: Path(f).read_text() for f in (SHEET, TOKENS)}
# The probe without its soft expectation, so that only the row's fails.
probe = (Path(__file__).parent / 'label-hyphenation.spec.browser.test.ts.txt').read_text()
assert probe.count('    expect.soft(') == 1
Path(FILES[1]).write_text(probe.replace('    expect.soft(', '    if (false) expect.soft('))
for name, edits in M:
    for engine in ('chromium', 'firefox', 'webkit'):
        try:
            texts = dict(originals)
            for f, old, new in edits:
                assert texts[f].count(old) == 1, (name, f)
                texts[f] = texts[f].replace(old, new)
            for f, t in texts.items():
                Path(f).write_text(t)
            r = subprocess.run(['timeout', '900', 'aube', 'exec', 'vitest', 'run', '-c', 'vitest.config.ts', *FILES],
                               capture_output=True, text=True, env={**os.environ, 'MX_TEST_ENGINES': engine})
            out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
            failed = sorted(set(re.findall(r'FAIL\s+\|[^|]+\|\s+\S+ > (.*)$', out, re.M)))
            summary = re.findall(r'^\s*Tests\s+\d.*', out, re.M)
            print(f'{name} [{engine}] -> {summary[-1].strip() if summary else "no summary"}', flush=True)
            for t in failed:
                print('   ×', t, flush=True)
        finally:
            for f, t in originals.items():
                Path(f).write_text(t)
Path(FILES[1]).unlink()
