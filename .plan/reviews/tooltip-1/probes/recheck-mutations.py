# #704 recheck at ba54b168d (from the feature proof's script, with three keys added): the mutations whose mechanism engines implement
# differently, repeated one engine at a time. Each edits one source file in
# slot d, runs the files of its rows, and restores the file. The edits of the
# implementer's runner (.plan/tooltip-1/checks/witnesses/mutate.py) are reused
# where it has them.
# Usage: python3 mutations.py <engine>[,<engine>...] [<key>...]
import os
import re
import subprocess
import sys

MX = '/workspaces/worktrees/d/packages/material-x'
os.chdir(MX)
U = 'src/tooltip/useTooltipBehavior.ts'
SHARED = 'src/tooltip/styles/main.styles.css'
PLAIN = 'src/tooltip/styles/plain/main.styles.css'
RICH = 'src/tooltip/styles/rich/main.styles.css'
BROWSER = ['tests/tooltip/tooltip.browser.test.ts',
           'tests/tooltip/rich-tooltip.browser.test.ts']
SPEC = ['tests/tooltip/tooltip.spec.browser.test.ts',
        'tests/tooltip/rich-tooltip.spec.browser.test.ts']
MOTION = ['tests/tooltip/tooltip-motion.browser.test.ts']

# key: (rows, file, [(old, new)], test files)
M = {
    'unmutated': ('all', None, [], BROWSER + SPEC + MOTION),
    'display-contents': ('T5, Tab past a package anchor', SHARED,
        [('display: inline-grid;', 'display: contents;')], BROWSER),
    'inline-flex': ('T5', SHARED,
        [('display: inline-grid;', 'display: inline-flex;')], BROWSER),
    'no-position-anchor': ('T6, T7', SHARED,
        [('  position-anchor: --mx-tooltip;\n', '')], SPEC),
    'no-plain-fallback': ('T6 top edge', PLAIN,
        [('  position-try-fallbacks: flip-block;\n', '')], SPEC),
    'no-rich-fallbacks': ('T7 fallbacks', RICH,
        [('  position-try-fallbacks:\n    flip-inline,\n    flip-block,\n    flip-block flip-inline;\n', '')], SPEC),
    'anchor-pointer-only': ('T8 gap', U, [
        ("pointerover: ({ pointerType }) => {\n      if (pointerType === 'touch' || hovering || !isTransient()) {",
         "pointerover: ({ pointerType, target }) => {\n      if (pointerType === 'touch' || hovering || !isTransient() || !isInAnchor(target)) {"),
        ('if (hovering && !host.contains(relatedTarget as Node | null)) {',
         'if (hovering && !isInAnchor(relatedTarget)) {')], BROWSER),
    'no-focus-visible': ('T9 click', U,
        [("(nativeElements.get(anchor!) ?? anchor!).matches(':focus-visible')", 'true')], BROWSER),
    'focus-visible-on-anchor': ('T9 icon-button Tab', U,
        [("(nativeElements.get(anchor!) ?? anchor!).matches(':focus-visible')",
          "anchor!.matches(':focus-visible')")], BROWSER),
    'no-touchend-cancel': ('T10', U,
        [('        held = false;\n        event.preventDefault();', '        held = false;')], BROWSER),
    'auto-transient': ('T11 menu', U,
        [("} else if (popover.popover === 'auto') {\n      popover.popover = 'hint';",
          "} else {\n      popover.popover = 'auto';")], BROWSER),
    'source-host': ('T14 Shift+Tab', U,
        [('popover.showPopover();', 'popover.showPopover({ source: host });')], BROWSER),
    'no-focus-return': ('T14 Escape', U, [('anchor?.focus();', '')], BROWSER),
    'focus-return-always': ('T14 click', U,
        [(".some((element) => element.matches(':focus-within')),", '.some(() => true),')], BROWSER),
    'no-scale-transition': ('T17', SHARED,
        [('    scale var(--_spatial-duration) var(--_spatial-easing),\n', '')], MOTION),
    'no-button-registration': ('T22', 'src/button/ButtonCore.ts',
        [('  nativeElements.set(host, target);\n', '')], BROWSER),
    'focus-return-requested-only': ('T14 hover (sixth amendment)', U, [
        ("  const close = () => {\n    if (isOpen()) {",
         "  let isRequested = false;\n  host.addEventListener('keydown', ({ key }) => {\n    if (key === 'Escape') {\n      isRequested = true;\n    }\n  });\n\n  const close = () => {\n    isRequested = true;\n    if (isOpen()) {"),
        ("        if (\n          newState === 'closed' &&",
         "        const requested = isRequested;\n        isRequested = false;\n        if (\n          requested &&\n          newState === 'closed' &&")], BROWSER),
    'no-close-event': ('T10 release, T11, T13', U,
        [("host.dispatchEvent(new Event('close'));", '')], BROWSER),
    'double-close-event': ('T10 release, T11, T13', U,
        [("host.dispatchEvent(new Event('close'));", "host.dispatchEvent(new Event('close'));\n          host.dispatchEvent(new Event('close'));")], BROWSER),
}

engines = sys.argv[1].split(',')
keys = sys.argv[2:]
for key, (rows, f, edits, files) in M.items():
    if keys and key not in keys:
        continue
    for engine in engines:
        s = open(f).read() if f else None
        try:
            if f:
                cur = s
                for old, new in edits:
                    assert cur.count(old) == 1, (key, old)
                    cur = cur.replace(old, new)
                open(f, 'w').write(cur)
            projects = []
            for kind in sorted({'spec' if '.spec.' in x else 'browser' for x in files}):
                projects += ['--project', kind if engine == 'chromium' else f'{kind}/{engine}']
            out = subprocess.run(
                ['timeout', '900', 'aube', 'exec', 'vitest', 'run', '-c', 'vitest.config.ts', *projects, *files],
                stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
                env=dict(os.environ, MX_TEST_ENGINES=engine),
            ).stdout
            out = re.sub(r'\x1b\[[0-9;]*m', '', out)
            fails = sorted(set(re.findall(r'FAIL .*?(tests/tooltip/\S+) > (.*)', out)))
            tot = re.findall(r'Tests .*', out)
            print(f'## {key} ({rows}) [{engine}] {tot[-1] if tot else "? " + out[-800:]}', flush=True)
            for file, title in fails:
                print(f'  - {file.split("/")[-1]} > {title}', flush=True)
        finally:
            if f:
                open(f, 'w').write(s)
