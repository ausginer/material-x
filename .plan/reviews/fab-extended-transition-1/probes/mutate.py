# Feature proof of #604: mutations of the extended FAB's sheet, each in Chromium, Firefox and WebKit, over
# tests/fab/fab-extended-transition.browser.test.ts. Run from the repository's root: python3 -I <this file>
import os, re, subprocess, pathlib
root = pathlib.Path.cwd()
SHEET = root / 'packages/material-x/src/fab/styles/extended/main.styles.css'
FILE = 'tests/fab/fab-extended-transition.browser.test.ts'
HOST_FIXED = ('    gap: 0;\n    transition: var(--md-fab-unfold-duration, var(--_unfold-duration))\n'
              '      var(--md-fab-unfold-easing, var(--_unfold-easing));\n    transition-property: grid-template-columns, gap;\n')
MUTS = {
  'unmutated': None,
  'F0: the order as at 42699a18c (the shorthand after transition-property)': (HOST_FIXED,
     '    gap: 0;\n    transition-property: grid-template-columns, gap;\n'
     '    transition: var(--md-fab-unfold-duration, var(--_unfold-duration))\n      var(--md-fab-unfold-easing, var(--_unfold-easing));\n'),
  "F1: the anchor's transition-property without gap": (HOST_FIXED, HOST_FIXED.replace('grid-template-columns, gap;', 'grid-template-columns;')),
  "F2: the anchor's transition shorthand removed": (HOST_FIXED, '    gap: 0;\n    transition-property: grid-template-columns, gap;\n'),
  "F3: the anchor's transition-property is opacity, as the label's": (HOST_FIXED, HOST_FIXED.replace('grid-template-columns, gap;', 'opacity;')),
}
src = SHEET.read_text()
try:
    for name, edit in MUTS.items():
        if edit:
            assert src.count(edit[0]) == 1, name
            SHEET.write_text(src.replace(edit[0], edit[1]))
        else:
            SHEET.write_text(src)
        print(f'## {name}', flush=True)
        for engine in ['chromium', 'firefox', 'webkit']:
            r = subprocess.run(['timeout', '600', 'aube', 'exec', 'just', 'test', FILE], cwd=root / 'packages/material-x',
                               capture_output=True, text=True, env={**os.environ, 'MX_TEST_ENGINES': engine})
            out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
            summ = [l.strip() for l in out.splitlines() if re.match(r'^\s*Tests\s+\d', l)]
            print(f'{engine}: exit {r.returncode}; {summ[-1] if summ else "no summary"}', flush=True)
            for l in sorted(set(re.sub(r' \d+ms$', '', l.strip()) for l in out.splitlines() if re.match(r'^\s+×\s', l))):
                print(f'    {l}', flush=True)
            for m in sorted(set(re.findall(r'(AssertionError: .*)', out)))[:6]:
                print(f'    {m}', flush=True)
        print(flush=True)
finally:
    SHEET.write_text(src)
