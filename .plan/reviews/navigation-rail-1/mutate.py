# Feature proof of #525 at 7dfd4fb90: applies each mutation to packages/material-x/src, runs the affected navigation files
# in one engine, restores the file with `git checkout`, and prints the failing rows. One engine at a time.
# Run from this directory: python3 mutate.py <engine> [name ...]. 'none' runs the files unmutated.
# The R15 probe (r15-probe.browser.test.ts) is copied into tests/navigation as zz-r15-probe.browser.test.ts beforehand.
import os, re, subprocess, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../packages/material-x')
FILES = [
    'tests/navigation/navigation-rail.spec.browser.test.ts',
    'tests/navigation/navigation-rail.browser.test.ts',
    'tests/navigation/navigation-rail-reduced-motion.browser.test.ts',
    'tests/navigation/navigation-item.browser.test.ts',
    'tests/navigation/zz-r15-probe.browser.test.ts',
]
RAIL_CSS = 'src/navigation/styles/rail/main.styles.css'
M = [
    ('none', None, None, None),
    # The plan's eight witnesses.
    ('W1-rail-values-removed', 'src/navigation/styles/rail/main.css.ts',
     ".map((pack) => pack.value.render())\n  .join('\\n\\n');", ".map((pack) => pack.value.render())\n  .join('\\n\\n')\n  .slice(0, 0);"),
    ('W2-context-delivers-attribute', 'src/navigation/NavigationCore.ts',
     "callback(horizontal);", "callback(this.getAttribute('layout') === 'horizontal');"),
    ('W3-expanded-box-ends-with-indicator', RAIL_CSS,
     ":host([expanded]) slot:not([name]) {\n  row-gap: 0;\n}", ":host([expanded]) slot:not([name]) {\n  row-gap: 0;\n  align-items: start;\n}"),
    ('W4-inset-16px', RAIL_CSS,
     "  --_inset: calc(\n    (var(--_container-width) - var(--_item-vertical-active-indicator-width)) / 2\n  );", "  --_inset: 16px;"),
    ('W5-transition-removed', RAIL_CSS,
     "  transition: inline-size var(--_width-duration) var(--_width-easing);\n}", "}"),
    ('W6-pair-fast-spatial', 'src/navigation/styles/rail/tokens.ts',
     "  'width.duration': motionEffects['expressive.default-spatial.duration'],\n  'width.easing': motionEffects['expressive.default-spatial'],",
     "  'width.duration': motionEffects['expressive.fast-spatial.duration'],\n  'width.easing': motionEffects['expressive.fast-spatial'],"),
    ('W7-role-not-given', 'src/navigation/NavigationCore.ts', "{ role: 'navigation' },", "{},"),
    ('W8-fab-level-not-set', RAIL_CSS, "::slotted(mx-fab) {\n  --md-fab-level: var(--_fab-level);\n}", ""),
    # This review's.
    ('M9-fab-slot-before-menu', 'src/navigation/navigation-rail.tpl.html',
     '<slot class="menu" name="menu"></slot>\n<slot class="fab" name="fab"></slot>', '<slot class="fab" name="fab"></slot>\n<slot class="menu" name="menu"></slot>'),
    ('M10-reduced-motion-rule-removed', RAIL_CSS,
     "@media (prefers-reduced-motion: reduce) {\n  :host {\n    transition: none;\n  }\n}", ""),
    ('M11-label-nowrap', 'src/navigation/styles/item/main.styles.css',
     "  overflow-wrap: anywhere;\n}", "  overflow-wrap: anywhere;\n  white-space: nowrap;\n}"),
    ('M12-badge-offset-physical', 'src/navigation/styles/item/main.styles.css',
     "    inset-inline-start: calc(100% - var(--_badge-offset-inline));", "    left: calc(100% - var(--_badge-offset-inline));"),
    # Equivalent: beside overflow-x: hidden, visible computes to auto.
    ('M13-rail-overflow-visible', RAIL_CSS, "  overflow-y: auto;\n", "  overflow-y: visible;\n"),
    ('M13b-rail-overflow-hidden', RAIL_CSS, "  overflow-y: auto;\n", "  overflow-y: hidden;\n"),
    ('M14-expanded-weight-label-medium', 'src/navigation/styles/rail/tokens.ts',
     "        'md.sys.typescale.emphasized.label-large.weight',", "        'md.sys.typescale.emphasized.label-medium.weight',"),
    ('M15-no-container-keeps-layout', 'src/navigation/navigation-item.ts',
     "      setLayout(false);\n      return undefined;", "      return undefined;"),
    ('M16-max-inline-size-removed', RAIL_CSS, "  max-inline-size: var(--_container-width-maximum);\n", ""),
]
engine, only = sys.argv[1], sys.argv[2:]
for name, f, a, b in M:
    if only and name not in only:
        continue
    p = os.path.join(ROOT, f) if f else None
    if p:
        orig = open(p).read()
        assert orig.count(a) == 1, (name, a)
        open(p, 'w').write(orig.replace(a, b))
    try:
        r = subprocess.run(['aube', 'exec', 'just', 'test', *FILES], cwd=ROOT,
                           env={**os.environ, 'MX_TEST_ENGINES': engine, 'NO_COLOR': '1', 'FORCE_COLOR': '0'},
                           capture_output=True, text=True, timeout=1200)
    finally:
        if p:
            subprocess.run(['git', 'checkout', '--', f], cwd=ROOT, check=True)
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    fails = sorted(set(re.findall(r'FAIL\s+\|[^|]+\|\s+(.+)', out)))
    summary = [l.strip() for l in out.splitlines() if re.match(r'\s+(Tests|Test Files)\s', l)]
    print(f'## {engine} {name}: ' + ' / '.join(summary))
    for line in fails:
        print('   ' + line)
    sys.stdout.flush()
