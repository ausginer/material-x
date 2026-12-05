# Recheck of #525's feature proof at 11e4f90e3: applies each mutation to packages/material-x/src, runs the affected
# navigation files in one engine, restores the file from its saved text, and prints the failing rows. One engine at a time.
# Run from this directory: python3 mutate-recheck.py <engine> [name ...]. 'none' runs the files unmutated.
import os, re, subprocess, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../packages/material-x')
FILES = [
    'tests/navigation/navigation-rail.spec.browser.test.ts',
    'tests/navigation/navigation-rail.browser.test.ts',
    'tests/navigation/navigation-rail-reduced-motion.browser.test.ts',
    'tests/navigation/navigation-item.browser.test.ts',
    'tests/navigation/navigation-bar.spec.browser.test.ts',
]
RAIL_CSS = 'src/navigation/styles/rail/main.styles.css'
ITEM_CSS = 'src/navigation/styles/item/main.styles.css'
BADGE_PROPS = ("  --_badge-area: badge;\n  --_badge-slot-position: relative;\n  --_badge-align: center;\n"
               "  --_badge-position: static;\n  --_badge-space: var(--_active-indicator-icon-label-space);\n")
M = [
    ('none', None, []),
    # Removes each repaired mechanism.
    ('R1-maximum-expanded-only', RAIL_CSS, [
        ("  max-inline-size: var(--_container-width-maximum);\n  padding-block-start", "  padding-block-start"),
        ("  inline-size: var(--_container-width-minimum);\n}",
         "  inline-size: var(--_container-width-minimum);\n  max-inline-size: var(--_container-width-maximum);\n}"),
    ]),
    ('R2-maximum-removed', RAIL_CSS, [("  max-inline-size: var(--_container-width-maximum);\n", "")]),
    ('R3-transition-removed', RAIL_CSS, [("  transition: inline-size var(--_width-duration) var(--_width-easing);\n}", "}")]),
    ('R4-reduced-motion-rule-removed', RAIL_CSS, [("@media (prefers-reduced-motion: reduce) {\n  :host {\n    transition: none;\n  }\n}", "")]),
    ('R5-overflow-y-hidden', RAIL_CSS, [("  overflow-y: auto;\n", "  overflow-y: hidden;\n")]),
    ('R6-expanded-badge-on-icon', RAIL_CSS, [(BADGE_PROPS, "")]),
    ('R7-expanded-badge-on-bar', ITEM_CSS, [
        ("  padding-inline: var(--_padding-inline);\n}", "  padding-inline: var(--_padding-inline);\n" + BADGE_PROPS + "}"),
    ]),
    ('R8-indicator-ends-at-label', ITEM_CSS, [("  grid-area: 1 / 1 / -1 / 7;\n", "  grid-area: 1 / 1 / -1 / 6;\n")]),
    ('R9-badge-space-removed', RAIL_CSS, [("  --_badge-space: var(--_active-indicator-icon-label-space);\n", "")]),
    ('R10-badge-align-removed', RAIL_CSS, [("  --_badge-align: center;\n", "")]),
    ('R11-badge-stays-absolute', RAIL_CSS, [("  --_badge-position: static;\n", "")]),
    ('R12-badge-slot-stays-absolute', RAIL_CSS, [("  --_badge-slot-position: relative;\n", "")]),
    ('R13-badge-slot-block', ITEM_CSS, [("  display: flex;\n  grid-area: var(--_badge-area, icon);", "  display: block;\n  grid-area: var(--_badge-area, icon);")]),
]
engine, only = sys.argv[1], sys.argv[2:]
for name, f, pairs in M:
    if only and name not in only:
        continue
    p = os.path.join(ROOT, f) if f else None
    orig = open(p).read() if p else None
    if p:
        mutated = orig
        for a, b in pairs:
            assert mutated.count(a) == 1, (name, a)
            mutated = mutated.replace(a, b)
        open(p, 'w').write(mutated)
    try:
        r = subprocess.run(['aube', 'exec', 'just', 'test', *FILES], cwd=ROOT,
                           env={**os.environ, 'MX_TEST_ENGINES': engine, 'NO_COLOR': '1', 'FORCE_COLOR': '0'},
                           capture_output=True, text=True, timeout=1200)
    finally:
        if p:
            open(p, 'w').write(orig)
    out = re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
    fails = sorted(set(re.findall(r'FAIL\s+\|[^|]+\|\s+(.+)', out)))
    summary = [l.strip() for l in out.splitlines() if re.match(r'\s+(Tests|Test Files)\s', l)]
    print(f'## {engine} {name}: ' + ' / '.join(summary))
    for line in fails:
        print('   ' + line)
    sys.stdout.flush()
