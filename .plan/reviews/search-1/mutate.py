# Feature proof of #542 at 46120208f: applies each mutation to packages/material-x/src, runs the four search row files
# in one engine, writes the file back from its saved text, and prints the failing rows. One engine at a time.
# Run from this directory: python3 mutate.py <engine> [name ...]. 'none' runs the files unmutated.
import os, re, subprocess, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../packages/material-x')
FILES = [
    'tests/search/search-bar.spec.browser.test.ts',
    'tests/search/search-bar.browser.test.ts',
    'tests/search/search-view.spec.browser.test.ts',
    'tests/search/search-view.browser.test.ts',
]
BAR_TPL = 'src/search/search-bar.tpl.html'
BAR_TS = 'src/search/search-bar.ts'
BAR_CSS = 'src/search/styles/bar/main.styles.css'
BAR_TOKENS = 'src/search/styles/bar/tokens.ts'
VIEW_TPL = 'src/search/search-view.tpl.html'
VIEW_TS = 'src/search/search-view.ts'
VIEW_CSS = 'src/search/styles/view/main.styles.css'
CLAMP = """  inline-size: clamp(
    var(--_docked-container-min-width),
    anchor-size(width) + 2 *
      (var(--_bar-contained-leading-margin) - var(--_contained-leading-margin)),
    var(--_docked-container-max-width)
  );"""
M = [
    ('none', None, []),
    # The plan's seven witnesses.
    ('W1-field-type-search', VIEW_TPL, [('type="text"', 'type="search"')]),
    ('W2-no-autofocus', VIEW_TPL, [('      autofocus\n', '')]),
    ('W3-no-closedby-docked', VIEW_TS, [("value === 'docked' ? 'any' : 'closerequest'", "'closerequest'")]),
    ('W4-no-host-close', VIEW_TS, [("this.dispatchEvent(new Event('close'));", '')]),
    ('W5-trail-outside-button', BAR_TPL, [('  <slot class="trail" name="trail"></slot>\n</button>',
                                           '</button>\n<slot class="trail" name="trail"></slot>')]),
    ('W6-docked-width-not-clamped', VIEW_CSS, [(CLAMP, """  inline-size: calc(
    anchor-size(width) + 2 *
      (var(--_bar-contained-leading-margin) - var(--_contained-leading-margin))
  );""")]),
    ('W7-full-screen-bar-margins-24px', VIEW_CSS, [("""  margin-inline: var(--_contained-leading-margin)
    var(--_contained-trailing-margin);""", """  margin-inline: var(--_bar-contained-leading-margin)
    var(--_bar-contained-leading-margin);""")]),
    # This review's: the bar.
    ('B1-no-haspopup', BAR_TPL, [(' aria-haspopup="dialog"', '')]),
    ('B2-bar-no-aria-transfer', BAR_TS, [('    useARIA(this, target);\n', '')]),
    ('B3-bar-no-focus-forwarding', BAR_TS, [('    useFocusForwarding(this, target);\n', '')]),
    ('B4-bar-no-ripple', BAR_TS, [('    useRipple(this, target, target);\n', '')]),
    ('B5-bar-no-max-width', BAR_CSS, [('  max-inline-size: 720px;\n', '')]),
    ('B6-bar-no-focus-indicator', BAR_CSS, [('.host:focus-visible {', '.host:focus-visible:not(*) {')]),
    ('B7-bar-no-ellipsis', BAR_CSS, [('  text-overflow: ellipsis;\n', '')]),
    ('B8-hovered-while-pressed', BAR_TOKENS, [("    pseudoClass('not', ':active'),\n", '')]),
    # This review's: the view.
    ('V1-show-not-modal', VIEW_TS, [('this.#dialog.showModal();', 'this.#dialog.show();')]),
    ('V2-no-anchor-center', VIEW_CSS, [('  justify-self: anchor-center;\n', '')]),
    ('V3-no-anchor-top', VIEW_CSS, [('  inset-block-start: anchor(top);\n', '')]),
    ('V4-no-searchbox-role', VIEW_TPL, [('      role="searchbox"\n', '')]),
    ('V5-dialog-not-named-by-placeholder', VIEW_TS, [("        setOwnARIA(dialog, 'aria-label', value);\n", '')]),
    ('V6-dialog-no-host-label', VIEW_TS, [("""    useARIA(this, dialog, (name, value) =>
      name === 'aria-label' || name === 'aria-labelledby' ? value : null,
    );
""", '')]),
    ('V7-view-no-focus-forwarding', VIEW_TS, [('    useFocusForwarding(this, field);\n', '')]),
    ('V8-results-overflow-visible', VIEW_CSS, [('  min-block-size: 0;\n  overflow: auto;\n}', '  min-block-size: 0;\n  overflow: visible;\n}')]),
    ('V9-docked-no-max-height', VIEW_CSS, [('  max-block-size: calc(100dvh * 2 / 3);\n', '')]),
    ('V10-docked-no-min-height', VIEW_CSS, [('  min-block-size: var(--_docked-container-min-height);\n', '')]),
    ('V11-docked-no-scrim', VIEW_CSS, [(":host([layout='docked']) .host::backdrop {", ":host([layout='docked']) .host:not(*)::backdrop {")]),
    ('V12-header-is-a-dialog-form', VIEW_TPL, [('  <div class="header">', '  <form method="dialog" class="header">'),
                                               ('  </div>', '  </form>')]),
    ('V13-value-not-read', VIEW_TS, [('    return this.#field.value;', "    return '';")]),
    ('V14-placeholder-not-on-field', VIEW_TS, [("        field.placeholder = value ?? '';\n", '')]),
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
                           capture_output=True, text=True, timeout=1800)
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
