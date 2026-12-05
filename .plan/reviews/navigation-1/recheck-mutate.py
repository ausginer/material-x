# Feature-proof mutation runner for #515. Applies one mutation, runs the named
# test file(s) in one engine, records the failing rows, restores with git.
import subprocess, sys, os, re, json
PKG = '/workspaces/worktrees/b/packages/material-x'
OUT = '/tmp/claude-1000/s/513317890229/scratchpad/mut'  # scratch, outside the repository
os.makedirs(OUT, exist_ok=True)
SPEC = 'tests/navigation/navigation-bar.spec.browser.test.ts'
BAR = 'tests/navigation/navigation-bar.browser.test.ts'
ITEM = 'tests/navigation/navigation-item.browser.test.ts'
CSS = 'src/navigation/styles/item/main.styles.css'
RM = 'tests/navigation/navigation-item-reduced-motion.browser.test.ts'
M = {
 'bar-values-removed': ('src/navigation/styles/bar/main.css.ts',
   'const tokens = [navigationBarTokens, verticalItemTokens, horizontalItemTokens]',
   "const tokens = ''; void [navigationBarTokens, verticalItemTokens, horizontalItemTokens]", [SPEC], None),
 'layout-state-ignored': ('src/navigation/navigation-item.ts',
   "const isHorizontal = layout === 'horizontal';",
   "const isHorizontal = false && layout === 'horizontal';", [SPEC, BAR], None),
 'state-layer-on-item-box': ('src/navigation/navigation-item.ts',
   'useRipple(this, indicator, indicator);', 'useRipple(this, anchor, anchor);', [SPEC], None),
 'aria-current-not-written': ('src/navigation/navigation-item.ts',
   "setOwnARIA(anchor, 'aria-current', newValue ? 'page' : null);", '', [ITEM], None),
 'animation-both-axes': (CSS, '    scale: 0 1;', '    scale: 0;', [ITEM], None),
 'no-transition': (CSS, 'transition: scale var(--_indicator-duration) var(--_indicator-easing);', 'transition: none;', [ITEM], None),
 'standard-fast-spatial': ('src/navigation/styles/item/tokens.ts', 'expressive.fast-spatial', 'standard.fast-spatial', [ITEM], None),
 'internals-role-removed': ('src/navigation/NavigationCore.ts', "{ role: 'navigation' },", '{},', [BAR], None),
 'badge-offset-not-mirrored': (CSS, 'inset-inline-start:', 'left:', [SPEC], None),
 'label-nowrap': (CSS, '  overflow-wrap: anywhere;', '  overflow-wrap: anywhere;\n  white-space: nowrap;', [SPEC], None),
 # The reviewer's own: the reduced-motion rule removed; row run alone, since in
 # WebKit it fails unmutated after the file's other motion rows.
 'reduced-motion-rule-removed': (CSS,
   '@media (prefers-reduced-motion: reduce) {\n  :host(:state(selected)) .indicator::before {\n    transition: none;\n  }\n}', '', [RM], None),
 'reduced-motion-rule-removed-in-file': (CSS,
   '@media (prefers-reduced-motion: reduce) {\n  :host(:state(selected)) .indicator::before {\n    transition: none;\n  }\n}', '', [ITEM], None),
 'active-rules-removed': (CSS,
   ':host(:active) {\n  --_ripple-color: var(--_item-inactive-pressed-state-layer-color);\n  --_ripple-opacity: var(--_item-pressed-state-layer-opacity);\n}', '', [SPEC], 'state layer'),
 'focus-layer-rule-removed': (CSS,
   ':host .host:focus-visible .indicator > .ripple::before {\n  background-color: var(--_focus-layer-color);\n  opacity: var(--_item-focused-state-layer-opacity);\n}', '', [SPEC], 'state layer'),
 # The recheck's own: the icon-label space one 1/64px unit wider (P3's
 # rounding), and the hovered state layer at the focused opacity (P5's
 # finished transitions).
 'icon-label-space-plus-unit': (CSS,
   '    var(--_active-indicator-icon-label-space) auto\n',
   '    calc(var(--_active-indicator-icon-label-space) + 1px / 64) auto\n', [SPEC], 'place the icon and the label'),
 'hovered-opacity-focused': (CSS,
   '  --_ripple-opacity: var(--_item-hovered-state-layer-opacity);',
   '  --_ripple-opacity: var(--_item-focused-state-layer-opacity);', [SPEC], 'state layer'),
}
def run(name, engine):
    path, old, new, files, filt = M[name] if name in M else (None, None, None, [SPEC, BAR, ITEM], None)
    if path:
        f = os.path.join(PKG, path); src = open(f).read()
        n = src.count(old)
        if n < 1: sys.exit(f'{name}: pattern not found')
        open(f, 'w').write(src.replace(old, new))
    try:
        cmd = ['aube', 'exec', 'just', 'test', *files, '--reporter=verbose']
        if filt: cmd += ['-t', filt]
        env = dict(os.environ, MX_TEST_ENGINES=engine)
        p = subprocess.run(cmd, cwd=PKG, env=env, capture_output=True, text=True, timeout=900)
        out = p.stdout + p.stderr
    finally:
        if path: subprocess.run(['git', 'checkout', '--', path], cwd=PKG, check=True)
    diff = subprocess.run(['git', 'status', '--porcelain', 'src'], cwd=PKG, capture_output=True, text=True).stdout
    assert diff == '', diff
    open(f'{OUT}/{name}.{engine}.txt', 'w').write(f'# {name} in {engine}: {path}\n# - {old!r}\n# + {new!r}\n# files {files} filter {filt}\n' + out)
    fails = sorted(set(re.sub(r' \d+ms$', '', l.split('| ', 1)[1].strip()) for l in out.splitlines() if l.lstrip().startswith('×')))
    tot = [l.strip() for l in out.splitlines() if re.match(r'\s+Tests\s', l)]
    print(f'## {name} [{engine}] {tot}')
    for x in fails: print('   x', x)
    sys.stdout.flush()
names = sys.argv[2:] or list(M)
for name in names:
    run(name, sys.argv[1])
