# #664's feature proof: each mutation is applied to the source, the rows it
# names run in each engine given, one engine at a time, and the source is
# restored. Derived from .plan/dialog-1/checks/witnesses/mutate.py, whose
# Chromium readings the review doesn't repeat.
# Run after a build: python3 .plan/reviews/dialog-1/probes/mutate.py
import subprocess, re, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../packages/material-x')
os.chdir(ROOT)
D = 'src/dialog/dialog.ts'; C = 'src/dialog/styles/main.styles.css'; T = 'src/dialog/dialog.tpl.html'
B = 'tests/dialog/dialog.browser.test.ts'; SP = 'tests/dialog/dialog.spec.browser.test.ts'
FW = ('firefox', 'webkit'); ALL = ('chromium', 'firefox', 'webkit')
CLOSEDBY = object()
M = [
 ('returnValue reset removed', D, "    dialog.returnValue = '';\n    dialog.showModal();", "    dialog.showModal();", 'browser*', B, 'D11|D20', ('webkit',)),
 ('template closedby any', T, 'closedby="closerequest"', 'closedby="any"', 'browser*', B, 'D5', FW),
 ('host closedby not given', D, CLOSEDBY, None, 'browser*', B, 'D20', FW),
 ('cancel not forwarded', D, "            event.preventDefault();\n", "", 'browser*', B, 'D13|D20', FW),
 ('overscroll-behavior removed', C, "  overscroll-behavior: contain;\n", "", 'browser*', B, 'D4', ('webkit',)),
 ('show() for showModal()', D, "    dialog.showModal();", "    dialog.show();", 'browser*', B, 'D11', FW),
 ('on-scroll state removed', D, "          toggleState(internals(this), 'scrolled', content.scrollTop > 0);", "          void content;", 'spec*', SP, 'D8', FW),
 ('close slot drawn in basic', C, ".close,\n.icon {\n  display: none;\n}", ".close {\n  display: flex;\n}\n\n.icon {\n  display: none;\n}", 'browser*', B, 'D10', FW),
 ('slotted heading rule removed', C, ".headline::slotted(:is(h1, h2, h3, h4, h5, h6)) {\n  margin: 0;\n  font: inherit;\n}", "", 'spec*', SP, 'D2', FW),
 ('no aria-labelledby to the headline', D, "this.hasAttribute('aria-label') ? null : 'headline',", "null,", 'browser*', B, 'D16', ALL),
 ('no alertdialog role', D, "        setAttribute(dialog, 'role', value === null ? null : 'alertdialog');\n", "", 'browser*', B, 'D16', ALL),
 ('focuses() always true', D, "  return element.matches(':focus');", "  return true;", 'browser*', B, 'D12', ALL),
]
for name, f, a, b, project, test, pat, engines in M:
    s = open(f).read()
    if a is CLOSEDBY:
        m = re.search(r"      closedby: transfer\(.*?\),\n", s, re.S)
        assert m, name; new = s[:m.start()] + s[m.end():]
    else:
        assert s.count(a) == 1, (name, a); new = s.replace(a, b)
    open(f, 'w').write(new)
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
