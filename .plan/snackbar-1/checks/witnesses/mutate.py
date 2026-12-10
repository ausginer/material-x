# The snackbar plan's witnesses (#669): each mutation is applied to the source, the rows it names run in
# Chromium, and the source is restored. Run from anywhere: python3 .plan/snackbar-1/checks/witnesses/mutate.py
import subprocess, re, os
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../packages/material-x')
os.chdir(ROOT)
E='src/snackbar/snackbar.ts'; C='src/snackbar/styles/main.styles.css'; T='src/snackbar/snackbar.tpl.html'
SPEC='tests/snackbar/snackbar.spec.browser.test.ts'; B='tests/snackbar/snackbar.browser.test.ts'
MOTION='tests/snackbar/snackbar-motion.browser.test.ts'
M=[
 ('the container\'s --md-sys-color-primary removed', [(C, "  --md-sys-color-primary: var(--_action-label-text-color);\n", "")], 'spec', SPEC, 'S3'),
 ('the container\'s --md-sys-color-on-surface-variant removed', [(C, "  --md-sys-color-on-surface-variant: var(--_icon-color);\n", "")], 'spec', SPEC, 'S4'),
 ('the container\'s --md-sys-color-secondary removed', [(C, "  --md-sys-color-secondary: var(--_action-label-text-color);\n", "")], 'spec', SPEC, 'S5'),
 ('the text\'s block padding removed', [(C, """  padding-block: calc(
    (
        var(--_with-single-line-container-height) -
          var(--_supporting-text-line-height)
      ) /
      2
  );
""", "")], 'spec', SPEC, 'S2'),
 ('the long action\'s rule removed', [(C, """  flex: 1 1
    calc(
      50% - 2 * var(--_supporting-text-padding-inline) -
        var(--_action-trailing-space)
    );""", "  flex: 1 1 auto;")], 'spec', SPEC, 'S6'),
 ('the host a block, not a fixed box of no size', [(C, """  position: fixed;
  inline-size: 0;
  block-size: 0;""", "  display: block;")], 'browser', B, 'S8'),
 ('popover="auto" in place of manual', [(T, 'popover="manual"', 'popover="auto"')], 'browser', B, 'S9'),
 ('the snackbar\'s Escape removed', [(E, """          if (event.key === 'Escape') {
            event.preventDefault();
            this.close();
          }""", "          void event;")], 'browser', B, 'S10'),
 ('its preventDefault() removed', [(E, """          if (event.key === 'Escape') {
            event.preventDefault();""", """          if (event.key === 'Escape') {""")], 'browser', B, 'S10'),
 ('the role status moved from the internals to the popover', [(E, "useCore(this, [template], { role: 'status' }, [styles])", "useCore(this, [template], {}, [styles])"), (T, 'popover="manual"', 'popover="manual" role="status"')], 'browser', B, 'S11'),
 ('a click listener on the action slot that closes the snackbar', [(E, "    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));\n", "    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));\n    root.querySelector('.action')!.addEventListener('click', () => this.close());\n")], 'browser', B, 'S13'),
 ('overlay removed from the exit\'s transitions', [(C, ",\n    overlay var(--_exit-duration) allow-discrete;", ";")], 'browser', MOTION, 'exit'),
 ('the 60ch limit removed', [(C, "  max-inline-size: var(--_supporting-text-max-width);\n", "")], 'spec', SPEC, 'S16'),
 ('layout="stretch" drawn as the default layout', [(C, C_STRETCH := None, None)], 'spec', SPEC, 'S17'),
 ('the timer\'s restart at show() removed', [(E, "    this.#popover.showPopover();\n    clearTimeout(this.#timer);\n", "    this.#popover.showPopover();\n")], 'browser', B, 'S18'),
 ('the rule measuring the action alone with a close button: the text\'s flex basis less the close button\'s box and spaces', [(C, "/* Material's compact snackbar", ":host(:state(has-close)) .text {\n  flex-basis: calc(50% - 2 * var(--_supporting-text-padding-inline) - var(--_action-trailing-space) - 48px);\n}\n\n/* Material's compact snackbar")], 'spec', SPEC, 'S6'),
 ('show() ending the earlier timer only on an open snackbar', [(E, "    this.#popover.showPopover();\n    clearTimeout(this.#timer);\n", "    const wasOpen = this.open;\n    this.#popover.showPopover();\n    if (wasOpen) {\n      clearTimeout(this.#timer);\n    }\n")], 'browser', B, 'S18'),
 ('the restoring step removed', [(E, "      returnTo.focus();\n", "      void returnTo;\n")], 'browser', B, 'S19'),
]
for name, edits, project, test, pat in M:
    saved={}
    try:
        for f, a, b in edits:
            s=saved.setdefault(f, open(f).read()) if f not in saved else open(f).read()
            if a is None:
                m=re.search(r"/\* Material's compact snackbar.*?\n}\n", s, re.S)
                assert m, name; new=s[:m.start()]+s[m.end():]
            else:
                assert s.count(a)==1,(name,a); new=s.replace(a,b)
            open(f,'w').write(new)
        out=subprocess.run(['aube','exec','vitest','run','--project',project,test,'-t',pat],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,env=dict(os.environ, MX_TEST_ENGINES='chromium')).stdout
        out=re.sub(r'\x1b\[[0-9;]*m','',out)
        fails=sorted(set(re.findall(r'FAIL .*?> (.*)', out)))
        tot=re.findall(r'Tests .*', out)
        print(f'## {name} [chromium] {tot[-1] if tot else "?"}', flush=True); [print('  -',x, flush=True) for x in fails]
    finally:
        for f, s in saved.items():
            open(f,'w').write(s)
