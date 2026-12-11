# #702 feature proof: mutations repeated in the three engines, one engine at a
# time. Each edits one file in slot d, runs the FAB spec, and restores it.
# Usage: python3 mutations.py <engine>[,<engine>...] [<key>...]
import subprocess, re, os, sys
MX = '/workspaces/worktrees/d/packages/material-x'
os.chdir(MX)
D = 'src/fab/styles/default/main.styles.css'; X = 'src/fab/styles/extended/main.styles.css'
SPEC = 'tests/fab/fab.spec.browser.test.ts'
M = [
 ('hovered-level-unread', "the hovered level read from the resting level", D,
  '  --_level: var(--md-fab-hover-level, var(--_elevation-hovered));', '  --_level: var(--md-fab-hover-level, var(--_elevation-default));'),
 ('inline-padding-fixed', "the inline padding read from a 56px width", D,
  '          var(--md-fab-container-width, var(--_container-width)) -', '          56px -'),
 ('icon-label-space-unread', "the icon-to-label space fixed at 8px", X,
  '    gap: var(--md-fab-icon-label-space, var(--_icon-label-space));', '    gap: 8px;'),
 ('label-font-size-unread', "the label's font size unread", X,
  '    font-size: var(--_label-text-font-size);\n', ''),
 ('material-padding-large', "the large extended FAB's inline padding at Material's leading and trailing space, 28px", X,
  ':host(:state(open)) {', ':host(:state(extended):state(large)) .host {\n  padding-inline: 28px;\n}\n\n:host(:state(open)) {'),
]
engines = sys.argv[1].split(','); keys = sys.argv[2:]
for key, name, f, a, b in M:
    if keys and key not in keys: continue
    for engine in engines:
        s = open(f).read(); assert s.count(a) == 1, (key, a)
        try:
            open(f, 'w').write(s.replace(a, b))
            out = subprocess.run(['aube','exec','vitest','run','-c','vitest.config.ts','--project','spec' if engine=='chromium' else f'spec/{engine}', SPEC],
                stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, env=dict(os.environ, MX_TEST_ENGINES=engine)).stdout
            out = re.sub(r'\x1b\[[0-9;]*m', '', out)
            fails = sorted(set(re.findall(r'FAIL .*?> (.*)', out)))
            tot = re.findall(r'Tests .*', out)
            print(f'## {key}: {name} [{engine}] {tot[-1] if tot else "? " + out[-600:]}', flush=True)
            for x in fails: print('  -', x, flush=True)
        finally:
            open(f, 'w').write(s)
