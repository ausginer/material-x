# reviewer-2: the review's mutation R2 against #574 property 2's rows, in
# Chromium. Run from the repository's root: python3 -I <this file>
import pathlib, re, subprocess, os
root = pathlib.Path.cwd()
GROUP = root / 'packages/material-x/src/button-group/connected-button-group.ts'
OLD = '      updateTabStop();\n    });\n'
NEW = '    });\n'
FILES = ['tests/button-group', 'tests/slotted-content.browser.test.ts', 'tests/parent-child.browser.test.ts']

def run(label):
    r = subprocess.run(['timeout', '900', 'aube', 'exec', 'just', 'test', *FILES],
                       cwd=root / 'packages/material-x', capture_output=True, text=True,
                       env={**os.environ, 'MX_TEST_ENGINES': 'chromium'})
    out = r.stdout + r.stderr
    summ = [l.strip() for l in out.splitlines() if re.match(r'^\s*Tests\s+\d', l)]
    fails = sorted(set(re.sub(r' [0-9]+ms$', '', l.strip()) for l in out.splitlines() if re.match(r'^\s+×\s', l)))
    print(f'## {label}\nchromium material-x: exit {r.returncode}; {summ[-1] if summ else "no summary"}', flush=True)
    for f in fails:
        print(f'    {f}', flush=True)
    print(flush=True)

src = GROUP.read_text()
assert src.count(OLD) == 1
run('unmutated')
GROUP.write_text(src.replace(OLD, NEW))
try:
    run("R2: the group's update doesn't choose the tab stop again")
finally:
    GROUP.write_text(src)
