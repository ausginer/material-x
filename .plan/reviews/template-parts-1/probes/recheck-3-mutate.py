import re, subprocess, sys, pathlib
# Run from the repository's root: python3 -I <this file>
root = pathlib.Path.cwd()
mx = root / 'packages/material-x'
FILES = ['packages/material-x/tests/checkbox', 'packages/material-x/tests/radio',
         'packages/material-x/tests/switch', 'packages/material-x/tests/core/elements',
         'packages/material-x/tests/core/parts', 'packages/material-x/tests/core/shadow-tree-lint']
MUTS = [
  ('k1: checkbox.ts without @withParts($ripple)', 'src/checkbox/checkbox.ts', '@withParts($ripple)\n', ''),
  ('k2: checkbox.ts without its useRipple call', 'src/checkbox/checkbox.ts', "    useRipple(this, root.querySelector<HTMLElement>('.ripple')!);\n", ''),
  ('k3: radio.ts without @withParts($ripple)', 'src/radio/radio.ts', '@withParts($ripple)\n', ''),
  ('k4: radio.ts without its useRipple call', 'src/radio/radio.ts', "    useRipple(this, root.querySelector<HTMLElement>('.ripple')!);\n", ''),
  ('k5: checkbox.tpl.html with main\'s literal ripple in place of the marker', 'src/checkbox/checkbox.tpl.html', '<!--#ripple-->', '<div class="ripple"></div>'),
  ('k6: radio.tpl.html with main\'s literal ripple in place of the marker', 'src/radio/radio.tpl.html', '<!--#ripple-->', '<div class="ripple"></div>'),
]
for name, rel, old, new in MUTS:
    p = mx / rel
    src = p.read_text()
    assert src.count(old) == 1, name
    p.write_text(src.replace(old, new))
    try:
        r = subprocess.run(['timeout', '900', 'aube', 'exec', 'vitest', 'run', *FILES], cwd=root, capture_output=True, text=True)
        out = r.stdout + r.stderr
        fails = sorted(set(re.findall(r'FAIL\s+(?:\|[^|]+\|\s+)?(\S+\.test\.ts)(?: > ([^\n]+))?', out)))
        lines = [l.strip() for l in out.splitlines() if re.match(r'^\s*(Test Files|Tests|Type Errors)\s', l)]
        print(f'## {name}\nexit {r.returncode}')
        for l in lines: print('  ' + l)
        for f, t in fails: print(f'  FAIL {f} > {t}')
        if r.returncode and not fails:
            print('\n'.join('  ' + l for l in out.splitlines()[-40:]))
        print(flush=True)
    finally:
        p.write_text(src)
