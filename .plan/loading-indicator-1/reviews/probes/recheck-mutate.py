# Recheck mutations for #392 at da1c5f75f. Run from packages/material-x:
#   python3 mutate.py <engine> [names...]
# Each mutation edits one source file, runs the named test files in one engine,
# and restores the file with git checkout, in a finally.
import os
import subprocess
import sys

CSS = 'src/loading-indicator/styles/default/main.styles.css'
GEO = 'src/loading-indicator/styles/default/geometry.ts'
EL = 'src/loading-indicator/loading-indicator.ts'
T = 'tests/loading-indicator/loading-indicator.browser.test.ts'
A11Y = 'tests/loading-indicator/loading-indicator-a11y.browser.test.ts'
SPEC = 'tests/loading-indicator/loading-indicator.spec.browser.test.ts'
ALL = [T, A11Y, SPEC]


def sub(old, new):
    def apply(text):
        assert text.count(old) == 1, old
        return text.replace(old, new)
    return apply


def drop_block(start):
    def apply(text):
        i = text.index(start)
        depth = 0
        for j in range(text.index('{', i), len(text)):
            depth += {'{': 1, '}': -1}.get(text[j], 0)
            if depth == 0:
                return text[:i] + text[j + 1:]
        raise AssertionError(start)
    return apply


W = {
    # The recheck's, for what 621c2e6f9 and 60c2c3c88 changed.
    'defect-back': (CSS, sub(':host(:state(contained)) {\n', ':host(:state(contained))::before {\n  background-color: var(\n    --md-loading-indicator-color,\n    var(--_contained-active-indicator-color)\n  );\n}\n\n:host(:state(contained)) {\n'), [SPEC]),
    'no-contained-color-var': (CSS, sub('  --_active-indicator-color: var(--_contained-active-indicator-color);\n', ''), [SPEC]),
    'no-forced-colors-rule': (CSS, drop_block('@media (forced-colors: active)'), [SPEC]),
    'no-container-color-override': (CSS, sub('--md-loading-indicator-container-color,\n    var(--_contained-container-color)', '--x-unused,\n    var(--_contained-container-color)'), [SPEC]),
    'no-shape-color-override': (CSS, sub('--md-loading-indicator-color,\n    var(--_active-indicator-color)', '--x-unused,\n    var(--_active-indicator-color)'), [SPEC]),
    'spec-no-scale-factor': (GEO, sub('const unit = 100 * fit * activeScale;', 'const unit = 100 * activeScale;'), [SPEC]),
    'T5-no-reduced-motion-rule': (CSS, drop_block('@media (prefers-reduced-motion: reduce)'), [T]),
}

engine = sys.argv[1]
env = dict(os.environ)
if engine != 'chromium':
    env['MX_TEST_ENGINES'] = engine

for name in sys.argv[2:] or list(W):
    path, mutate, tests = W[name]
    source = open(path).read()
    try:
        open(path, 'w').write(mutate(source))
        run = subprocess.run(['aube', 'exec', 'just', 'test', *tests], capture_output=True, text=True, env=env)
    finally:
        subprocess.run(['git', 'checkout', '--', path], check=True)
    out = run.stdout + run.stderr
    import re
    out = re.sub(r'\x1b\[[0-9;]*m', '', out)
    failed = sorted({line.split(' > ', 1)[1].strip() for line in out.splitlines() if line.startswith(' FAIL ') and ' > ' in line})
    errors = [line.strip() for line in out.splitlines() if line.startswith(' FAIL ') and ' > ' not in line]
    totals = [line.strip() for line in out.splitlines() if line.strip().startswith('Tests ')]
    print(f'== [{engine}] {name}: mutated {path}; ran {", ".join(t.split("/")[-1] for t in tests)}: {totals}', flush=True)
    for row in errors:
        print('   file error:', row, flush=True)
    for row in failed:
        print('   failed:', row, flush=True)
