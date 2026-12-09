# The dialog plan's witnesses (#659): each mutation is applied to the source, the rows it names run in the engine
# given, and the source is restored. Run from anywhere: python3 .plan/dialog-1/checks/witnesses/mutate.py
import subprocess, re, sys, os
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../packages/material-x')
os.chdir(ROOT)
D='src/dialog/dialog.ts'; C='src/dialog/styles/main.styles.css'; T='src/dialog/dialog.tpl.html'
M=[
 ('initial-focus step removed', D, """    if (!(marked && focuses(marked)) && !elements.some(focuses)) {
      dialog.focus();
    }""", "    void marked;", 'browser', 'tests/dialog/dialog.browser.test.ts', 'D12', 'chromium'),
 ('initial-focus step removed', D, """    if (!(marked && focuses(marked)) && !elements.some(focuses)) {
      dialog.focus();
    }""", "    void marked;", 'browser*', 'tests/dialog/dialog.browser.test.ts', 'D12', 'firefox'),
 ('initial-focus step removed', D, """    if (!(marked && focuses(marked)) && !elements.some(focuses)) {
      dialog.focus();
    }""", "    void marked;", 'browser*', 'tests/dialog/dialog.browser.test.ts', 'D12', 'webkit'),
 ('returnValue reset removed', D, "    dialog.returnValue = '';\n    dialog.showModal();", "    dialog.showModal();", 'browser*', 'tests/dialog/dialog.browser.test.ts', 'D11|D20', 'firefox'),
 ('template closedby any', T, 'closedby="closerequest"', 'closedby="any"', 'browser', 'tests/dialog/dialog.browser.test.ts', 'D5', 'chromium'),
 ('host closedby not given', D, None, None, 'browser', 'tests/dialog/dialog.browser.test.ts', 'D20', 'chromium'),
 ('cancel not forwarded', D, "            event.preventDefault();\n", "", 'browser', 'tests/dialog/dialog.browser.test.ts', 'D13|D20', 'chromium'),
 ('overscroll-behavior removed', C, "  overscroll-behavior: contain;\n", "", 'browser', 'tests/dialog/dialog.browser.test.ts', 'D4', 'chromium'),
 ('show() for showModal()', D, "    dialog.showModal();", "    dialog.show();", 'browser', 'tests/dialog/dialog.browser.test.ts', 'D11', 'chromium'),
 ('on-scroll state removed', D, "          toggleState(internals(this), 'scrolled', content.scrollTop > 0);", "          void content;", 'spec', 'tests/dialog/dialog.spec.browser.test.ts', 'D8', 'chromium'),
 ('close slot drawn in basic', C, ".close,\n.icon {\n  display: none;\n}", ".close {\n  display: flex;\n}\n\n.icon {\n  display: none;\n}", 'browser', 'tests/dialog/dialog.browser.test.ts', 'D10', 'chromium'),
 ('slotted heading rule removed', C, """.headline::slotted(:is(h1, h2, h3, h4, h5, h6)) {
  margin: 0;
  font: inherit;
}""", "", 'spec', 'tests/dialog/dialog.spec.browser.test.ts', 'D2', 'chromium'),
 ('overscroll-behavior removed, mechanism row', C, "  overscroll-behavior: contain;\n", "", 'browser*', 'tests/dialog/dialog.browser.test.ts', 'contain the content', 'firefox'),
 ('overlay removed from exit', C, ",\n    overlay var(--_exit-duration) allow-discrete;", ";", 'browser', 'tests/dialog/dialog-motion.browser.test.ts', 'exit', 'chromium'),
]
for name, f, a, b, project, test, pat, engine in M:
    s=open(f).read()
    if a is None:
        m=re.search(r"      closedby: transfer\(.*?\),\n", s, re.S)
        assert m, name; new=s[:m.start()]+s[m.end():]
    else:
        assert s.count(a)==1,(name,a); new=s.replace(a,b)
    open(f,'w').write(new)
    try:
        env=dict(os.environ, MX_TEST_ENGINES=engine)
        out=subprocess.run(['aube','exec','vitest','run','--project',project,test,'-t',pat],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,env=env).stdout
        out=re.sub(r'\x1b\[[0-9;]*m','',out)
        fails=sorted(set(re.findall(r'FAIL .*?> (.*)', out)))
        tot=re.findall(r'Tests .*', out)
        print(f'## {name} [{engine}] {tot[-1] if tot else "?"}'); [print('  -',x) for x in fails]
    finally:
        open(f,'w').write(s)
