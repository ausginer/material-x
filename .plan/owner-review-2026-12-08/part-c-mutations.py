"""Part C remediation mutations: python3 part-c-mutations.py <name>, from packages/drag.

Each one is a string replacement in `src`, applied to a clean tree, of the one
match, or of every match where a fourth element says `all`. `none` changes
nothing.
"""
import sys

S = 'src/kernel/session.ts'
G = 'src/kernel/gesture.ts'
P = 'src/kernel/disposable-stack-polyfill.ts'

MUTATIONS = {
    'none': [],
    # DRD-79 property 2: the write follows the abort.
    'outcome-after-abort': [(S, 'this.#drag.outcome = outcome;\n    this.#presentation.abort();',
                             'this.#presentation.abort();\n    this.#drag.outcome = outcome;')],
    # The polyfill's order and emptying.
    'polyfill-fifo': [(P, 'this.#callbacks.pop()', 'this.#callbacks.shift()', 'all')],
    'polyfill-dispose-nothing': [(P, '      onDispose();\n', '')],
    # The owners' defer: the wrapper is deferred, not run at once.
    'session-defer-runs-now': [(S, 'this.#disposers.defer(run);', 'run();')],
    'gesture-defer-runs-now': [(G, 'this.#disposers.defer(run);', 'run();')],
    # The owners' wrap: the raw disposer is deferred.
    'session-unwrapped': [(S, 'this.#disposers.defer(run);', 'this.#disposers.defer(dispose);')],
    'gesture-unwrapped': [(G, 'this.#disposers.defer(run);', 'this.#disposers.defer(dispose);')],
    # The owners' dispose().
    'release-no-dispose': [(S, '    this.#disposers.dispose();\n', '')],
    'teardown-no-dispose': [(G, '    this.#disposers.dispose();\n', '')],
    # The owners' closed condition: a late use is deferred onto the disposed stack.
    'session-late-defers': [(S, '        if (this.#presentation.signal.aborted) {\n          run();',
                             '        if (false) {\n          run();')],
    'gesture-late-defers': [(G, '    if (this.#destroyed && !this.#resolveDestroyed) {\n      run();',
                             '    if (false) {\n      run();')],
}

name = sys.argv[1]
for path, old, new, *every in MUTATIONS[name]:
    text = open(path).read()
    if text.count(old) == 0 or (text.count(old) > 1 and not every):
        sys.exit(f'{name}: {path} has {text.count(old)} matches')
    open(path, 'w').write(text.replace(old, new))
