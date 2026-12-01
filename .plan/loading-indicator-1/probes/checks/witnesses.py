# The witnesses of unit 1's rows: each mutation edits one source file, runs one
# test file in one engine and writes the file's text back.
# Run from packages/material-x: python3 <this file> <engine> [names].
import os
import re
import subprocess
import sys

CSS = 'src/loading-indicator/styles/default/main.styles.css'
GEN = 'src/loading-indicator/styles/default/main.css.ts'
GEO = 'src/loading-indicator/styles/default/geometry.ts'
EL = 'src/loading-indicator/loading-indicator.ts'
T = 'tests/loading-indicator/loading-indicator.browser.test.ts'
A11Y = 'tests/loading-indicator/loading-indicator-a11y.browser.test.ts'
SPEC = 'tests/loading-indicator/loading-indicator.spec.browser.test.ts'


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
    'LI-T1 a tick of 650 ms': (CSS, sub('--_tick: calc(var(--_rotation-duration) / 7);', '--_tick: 650ms;'), T),
    'LI-T2 a rotation that eases': (CSS, sub('rotation var(--_rotation-duration) linear infinite,', 'rotation var(--_rotation-duration) ease infinite,'), T),
    'LI-T3 a linear turn': (CSS, sub('turn calc(4 * var(--_tick)) var(--_morph-easing) infinite,', 'turn calc(4 * var(--_tick)) linear infinite,'), T),
    'LI-T3 an ease turn': (CSS, sub('turn calc(4 * var(--_tick)) var(--_morph-easing) infinite,', 'turn calc(4 * var(--_tick)) ease infinite,'), T),
    'LI-T4 no contained state': (EL, sub("toggleState(innards, 'contained', Bool.from(newValue))", 'undefined'), T),
    'LI-T5 no reduced-motion rule': (CSS, drop_block('@media (prefers-reduced-motion: reduce)'), T),
    'LI-T7 no pulse': (CSS, sub(',\n    pulse var(--_tick) var(--_pulse-easing) infinite;', ';'), T),
    'LI-T7 a linear pulse': (CSS, sub('pulse var(--_tick) var(--_pulse-easing) infinite;', 'pulse var(--_tick) linear infinite;'), T),
    'a11y no internals role': (EL, sub("{ role: 'progressbar' }", '{}'), A11Y),
    'spec no scale factor': (GEO, sub('const unit = 100 * fit * activeScale;', 'const unit = 100 * activeScale;'), SPEC),
    'LI-T6 a focusable host': (EL, sub('const innards = internals(this);', 'const innards = internals(this);\n    queueMicrotask(() => {\n      this.tabIndex = 0;\n    });'), T),
    'spec no forced-colors rule': (CSS, drop_block('@media (forced-colors: active)'), SPEC),
    'spec a contained shape rule over the forced-colors rule': (CSS, sub('/* Only the rotation', ':host(:state(contained))::before {\n  background-color: var(--_contained-active-indicator-color);\n}\n\n/* Only the rotation'), SPEC),
    'spec no contained shape color': (CSS, sub('  --_active-indicator-color: var(--_contained-active-indicator-color);\n', ''), SPEC),
    'spec no shape color override': (CSS, sub('--md-loading-indicator-color,\n    var(--_active-indicator-color)', '--x-unused,\n    var(--_active-indicator-color)'), SPEC),
    'spec no container color override': (CSS, sub('--md-loading-indicator-container-color,\n    var(--_contained-container-color)', '--x-unused,\n    var(--_contained-container-color)'), SPEC),
}

engine = sys.argv[1]
env = dict(os.environ)
if engine != 'chromium':
    env['MX_TEST_ENGINES'] = engine

for name in sys.argv[2:] or list(W):
    path, mutate, test = W[name]
    source = open(path).read()
    try:
        open(path, 'w').write(mutate(source))
        run = subprocess.run(['aube', 'exec', 'just', 'test', test], capture_output=True, text=True, env=env)
    finally:
        open(path, 'w').write(source)
    out = re.sub(r'\x1b\[[0-9;]*m', '', run.stdout + run.stderr)
    failed = sorted({line.split(' > ', 1)[1].strip() for line in out.splitlines() if line.startswith(' FAIL ') and ' > ' in line})
    totals = [line.strip() for line in out.splitlines() if line.strip().startswith('Tests ')]
    print(f'== {name}: mutated {path}; ran {test} ({engine}): {totals}')
    for row in failed:
        print('   failed:', row)
    sys.stdout.flush()
