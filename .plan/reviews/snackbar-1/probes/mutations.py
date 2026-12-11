# #673's feature proof: each mutation of mx-snackbar's source is applied in slot e, the rows that should
# catch it run in each engine named on the command line, one engine at a time, and the source is restored.
# Usage: python3 snack-mut.py <engine>[,<engine>...] [<mutation-key>...]
import subprocess, re, os, sys
ROOT='/workspaces/worktrees/e/packages/material-x'
os.chdir(ROOT)
E='src/snackbar/snackbar.ts'; C='src/snackbar/styles/main.styles.css'; T='src/snackbar/snackbar.tpl.html'
SPEC='tests/snackbar/snackbar.spec.browser.test.ts'; B='tests/snackbar/snackbar.browser.test.ts'
MOTION='tests/snackbar/snackbar-motion.browser.test.ts'
STRETCH=re.compile(r"/\* Material's compact snackbar.*?\n}\n", re.S)
M=[
 ('primary', "the container's --md-sys-color-primary removed", [(C, "  --md-sys-color-primary: var(--_action-label-text-color);\n", "")], 'spec', SPEC, 'S3'),
 ('osv', "the container's --md-sys-color-on-surface-variant removed", [(C, "  --md-sys-color-on-surface-variant: var(--_icon-color);\n", "")], 'spec', SPEC, 'S4'),
 ('secondary', "the container's --md-sys-color-secondary removed", [(C, "  --md-sys-color-secondary: var(--_action-label-text-color);\n", "")], 'spec', SPEC, 'S5'),
 ('padding', "the text's block padding removed", [(C, "  padding-block: calc(\n    (\n        var(--_with-single-line-container-height) -\n          var(--_supporting-text-line-height)\n      ) /\n      2\n  );\n", "")], 'spec', SPEC, 'S2'),
 ('long', "the long action's rule removed", [(C, "  flex: 1 1\n    calc(\n      50% - 2 * var(--_supporting-text-padding-inline) -\n        var(--_action-trailing-space)\n    );", "  flex: 1 1 auto;")], 'spec', SPEC, 'S6'),
 ('forced', "the forced-colors edge removed", [(C, "    outline: 1px solid CanvasText;\n", "")], 'spec', SPEC, 'S7|orced'),
 ('block', "the host a block, not a fixed box of no size", [(C, "  position: fixed;\n  inline-size: 0;\n  block-size: 0;", "  display: block;")], 'browser', B, 'S8'),
 ('auto', 'popover="auto" in place of manual', [(T, 'popover="manual"', 'popover="auto"')], 'browser', B, 'S9'),
 ('autofocus', "show() focuses the action", [(E, "    this.#popover.showPopover();\n", "    this.#popover.showPopover();\n    this.querySelector<HTMLElement>('[slot=action]')?.focus();\n")], 'browser', B, 'S9'),
 ('escape', "the snackbar's Escape removed", [(E, "          if (event.key === 'Escape') {\n            event.preventDefault();\n            this.close();\n          }", "          void event;")], 'browser', B, 'S10'),
 ('prevent', "its preventDefault() removed", [(E, "          if (event.key === 'Escape') {\n            event.preventDefault();", "          if (event.key === 'Escape') {")], 'browser', B, 'S10'),
 ('guard', "close() on a closed snackbar fires close", [(E, "    if (!popover.matches(':popover-open')) {\n      return;\n    }\n", "")], 'browser', B, 'S1[08]'),
 ('role', "the role status moved from the internals to the popover", [(E, "useCore(this, [template], { role: 'status' }, [styles])", "useCore(this, [template], {}, [styles])"), (T, 'popover="manual"', 'popover="manual" role="status"')], 'browser', B, 'S11'),
 ('order', "the close slot before the action slot", [(T, '    <slot class="action" name="action"></slot>\n    <slot class="close" name="close"></slot>', '    <slot class="close" name="close"></slot>\n    <slot class="action" name="action"></slot>')], 'browser', B, 'S12'),
 ('click', "a click listener on the action slot that closes the snackbar", [(E, "    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));\n", "    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));\n    root.querySelector('.action')!.addEventListener('click', () => this.close());\n")], 'browser', B, 'S13'),
 ('starting', "the entry's @starting-style removed", [(C, "@starting-style {\n  .host:popover-open {\n    opacity: 0;\n  }\n}\n", "")], 'browser', MOTION, 'S15'),
 ('overlay', "overlay removed from the exit's transitions", [(C, ",\n    overlay var(--_exit-duration) allow-discrete;", ";")], 'browser', MOTION, 'S15'),
 ('60ch', "the 60ch limit removed", [(C, "  max-inline-size: var(--_supporting-text-max-width);\n", "")], 'spec', SPEC, 'S16'),
 ('endauto', "the container's end margin 0, not auto", [(C, "  margin-inline-end: auto;\n", "  margin-inline-end: 0;\n")], 'spec', SPEC, 'S16'),
 ('stretch', 'layout="stretch" drawn as the default layout', [(C, None, None)], 'spec', SPEC, 'S17'),
 ('alone', "the close button outside the actions' box, so the rule measures the action alone", [(T, '    <slot class="close" name="close"></slot>\n  </div>', '  </div>\n  <slot class="close" name="close"></slot>')], 'spec', SPEC, 'S6'),
 ('openonly', "show() ends the earlier timer only on an open snackbar", [(E, "    this.#popover.showPopover();\n    clearTimeout(this.#timer);\n", "    if (this.open) clearTimeout(this.#timer);\n    this.#popover.showPopover();\n")], 'browser', B, 'S18'),
 ('restart', "the timer's restart at show() removed", [(E, "    this.#popover.showPopover();\n    clearTimeout(this.#timer);\n", "    this.#popover.showPopover();\n")], 'browser', B, 'S18'),
 ('restore', "the restoring step removed", [(E, "      returnTo.focus();\n", "      void returnTo;\n")], 'browser', B, 'S19'),
 ('inside', "focus moving inside replaces the kept element", [(E, "          if (!(from instanceof Node && this.contains(from))) {", "          if (from !== undefined) {")], 'browser', B, 'S19'),
 ('replace', "show() closes the snackbar shown before", [(E, "  show(): void {\n", "  show(): void {\n    const g = globalThis as unknown as { shown?: Snackbar };\n    if (g.shown && g.shown !== this) g.shown.close();\n    g.shown = this;\n")], 'browser', B, 'S20'),
]
engines=sys.argv[1].split(','); keys=sys.argv[2:]
for key, name, edits, project, test, pat in M:
  if keys and key not in keys: continue
  for engine in engines:
    saved={}
    try:
        for f, a, b in edits:
            s=open(f).read(); saved.setdefault(f, s)
            if a is None:
                m=STRETCH.search(s); assert m, name; new=s[:m.start()]+s[m.end():]
            else:
                assert s.count(a)==1,(name,a); new=s.replace(a,b)
            open(f,'w').write(new)
        out=subprocess.run(['aube','exec','vitest','run','-c','vitest.config.ts','--project',project if engine=='chromium' else f'{project}/{engine}',test,'-t',pat],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,env=dict(os.environ, MX_TEST_ENGINES=engine)).stdout
        out=re.sub(r'\x1b\[[0-9;]*m','',out)
        fails=sorted(set(re.findall(r'FAIL .*?> (.*)', out)))
        tot=re.findall(r'Tests .*', out)
        print(f'## {key}: {name} [{engine}] {tot[-1] if tot else "? " + out[-600:]}', flush=True); [print('  -',x, flush=True) for x in fails]
    finally:
        for f, s in saved.items(): open(f,'w').write(s)
