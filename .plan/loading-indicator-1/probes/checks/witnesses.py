# The witnesses of unit 1's rows: each mutation edits one source file, runs one
# test file in Chromium and reverts the file with git checkout.
# Run from packages/material-x: python3 <this file> [names].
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
}

for name in sys.argv[1:] or list(W):
    path, mutate, test = W[name]
    source = open(path).read()
    open(path, 'w').write(mutate(source))
    run = subprocess.run(['aube', 'exec', 'just', 'test', test], capture_output=True, text=True)
    subprocess.run(['git', 'checkout', '--', path], check=True)
    out = run.stdout + run.stderr
    failed = sorted({line.split(' > ', 1)[1].strip() for line in out.splitlines() if line.startswith(' FAIL ') and ' > ' in line})
    totals = [line.strip() for line in out.splitlines() if line.strip().startswith('Tests ')]
    print(f'== {name}: mutated {path}; ran {test} (chromium): {totals}')
    for row in failed:
        print('   failed:', row)
    sys.stdout.flush()
