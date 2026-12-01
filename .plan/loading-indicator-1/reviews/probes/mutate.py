# Feature-proof mutations for #392 at c3acb3081. Run from packages/material-x:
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
    # The implementer's witnesses, as witnesses.py has them.
    'T1-tick-650': (CSS, sub('--_tick: calc(var(--_rotation-duration) / 7);', '--_tick: 650ms;'), [T]),
    'T2-rotation-ease': (CSS, sub('rotation var(--_rotation-duration) linear infinite,', 'rotation var(--_rotation-duration) ease infinite,'), [T]),
    'T3-turn-linear': (CSS, sub('turn calc(4 * var(--_tick)) var(--_morph-easing) infinite,', 'turn calc(4 * var(--_tick)) linear infinite,'), [T]),
    'T3-turn-ease': (CSS, sub('turn calc(4 * var(--_tick)) var(--_morph-easing) infinite,', 'turn calc(4 * var(--_tick)) ease infinite,'), [T]),
    'T4-no-state': (EL, sub("toggleState(innards, 'contained', Bool.from(newValue))", 'undefined'), [T]),
    'T5-no-reduced-motion-rule': (CSS, drop_block('@media (prefers-reduced-motion: reduce)'), [T]),
    'T7-no-pulse': (CSS, sub(',\n    pulse var(--_tick) var(--_pulse-easing) infinite;', ';'), [T]),
    'T7-linear-pulse': (CSS, sub('pulse var(--_tick) var(--_pulse-easing) infinite;', 'pulse var(--_tick) linear infinite;'), [T]),
    'a11y-no-internals-role': (EL, sub("{ role: 'progressbar' }", '{}'), [A11Y]),
    'spec-no-scale-factor': (GEO, sub('const unit = 100 * fit * activeScale;', 'const unit = 100 * activeScale;'), [SPEC]),
    # The reviewer's.
    'T6-host-focusable': (EL, sub('const innards = internals(this);', 'const innards = internals(this);\n    queueMicrotask(() => {\n      this.tabIndex = 0;\n    });'), [T]),
    'morph-linear': (CSS, sub('morph calc(7 * var(--_tick)) var(--_morph-easing) infinite,', 'morph calc(7 * var(--_tick)) linear infinite,'), ALL),
    'reduced-motion-keeps-pulse': (CSS, sub('animation: rotation var(--_rotation-duration) linear infinite;\n', 'animation:\n      rotation var(--_rotation-duration) linear infinite,\n      pulse var(--_tick) var(--_pulse-easing) infinite;\n'), [T]),
    'reduced-motion-keeps-morph': (CSS, sub('animation: rotation var(--_rotation-duration) linear infinite;\n', 'animation:\n      rotation var(--_rotation-duration) linear infinite,\n      morph calc(7 * var(--_tick)) var(--_morph-easing) infinite;\n'), [T]),
    'no-forced-colors-rule': (CSS, drop_block('@media (forced-colors: active)'), ALL),
    'no-container-color-override': (CSS, sub('--md-loading-indicator-container-color,\n    var(--_contained-container-color)', '--x-unused,\n    var(--_contained-container-color)'), ALL),
    'no-contained-shape-override': (CSS, sub('--md-loading-indicator-color,\n    var(--_contained-active-indicator-color)', '--x-unused,\n    var(--_contained-active-indicator-color)'), ALL),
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
