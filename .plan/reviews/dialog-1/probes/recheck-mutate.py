# #664's recheck at 5a9ceaa18: each mutation is applied to the source, the rows
# it names run in each engine given, one engine at a time, and the source is
# restored. Run after a build: python3 .plan/reviews/dialog-1/probes/recheck-mutate.py
import subprocess, re, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../packages/material-x')
os.chdir(ROOT)
D = 'src/dialog/dialog.ts'; C = 'src/dialog/styles/main.styles.css'
B = 'tests/dialog/dialog.browser.test.ts'; SP = 'tests/dialog/dialog.spec.browser.test.ts'
MO = 'tests/dialog/dialog-motion.browser.test.ts'
ALL = ('chromium', 'firefox', 'webkit')
M = [
 ('the early return on an open dialog removed', D,
  "    if (dialog.open) {\n      return;\n    }\n\n", "", 'browser*', B, 'D11', ALL),
 ('the read at opening removed, alone', D,
  "    toggleState(internals(this), 'scrolled', this.#content.scrollTop > 0);\n", "", 'spec*', SP, 'D8', ALL),
 ("the dialog's opening fade on the exit easing", C,
  ".host[open] {\n  display: flex;\n  opacity: 1;\n  transition: opacity var(--_enter-duration) var(--_enter-easing);",
  ".host[open] {\n  display: flex;\n  opacity: 1;\n  transition: opacity var(--_enter-duration) var(--_exit-easing);", 'browser*', MO, 'D18', ALL),
 ("the backdrop's opening fade removed", C,
  ".host[open]::backdrop {\n  opacity: 1;\n  transition: opacity var(--_enter-duration) var(--_enter-easing);\n}",
  ".host[open]::backdrop {\n  opacity: 1;\n}", 'browser*', MO, 'D18', ALL),
 ("overlay removed from the exit's transitions", C,
  "    display var(--_exit-duration) allow-discrete,\n    overlay var(--_exit-duration) allow-discrete;",
  "    display var(--_exit-duration) allow-discrete;", 'browser*', MO, 'D18', ALL),
 ("the basic dialog's padding 1px wider", C,
  "  padding: var(--_container-padding);", "  padding: calc(var(--_container-padding) + 1px);", 'spec*', SP, 'D2', ALL),
]
for name, f, a, b, project, test, pat, engines in M:
    s = open(f).read()
    assert s.count(a) == 1, (name, a)
    open(f, 'w').write(s.replace(a, b))
    try:
        for engine in engines:
            env = dict(os.environ, MX_TEST_ENGINES=engine)
            out = subprocess.run(['aube', 'exec', 'vitest', 'run', '--project', project, test, '-t', pat],
                                 stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, env=env).stdout
            out = re.sub(r'\x1b\[[0-9;]*m', '', out)
            fails = sorted(set(re.findall(r'FAIL .*?> (.*)', out)))
            tot = re.findall(r'Tests .*', out)
            print(f'## {name} [{engine}] {tot[-1] if tot else "?"}', flush=True)
            for x in fails: print('  -', x, flush=True)
    finally:
        open(f, 'w').write(s)
