"""Mutations of packages/drag/src for the feature proof of #653's drag part.

Usage: python3 mutations.py <name>   applies one mutation to the clean tree.
       python3 mutations.py --list   lists the names.
Run from packages/drag. The caller restores with `git checkout -- src`.
"""
import sys

G = 'src/kernel/gesture.ts'
S = 'src/kernel/session.ts'
B = 'src/sortable/behavior.ts'
ST = 'src/sortable.ts'
T = 'src/free-drag/drop-targets.ts'

WALK = 'for (let i = this.#disposers.length - 1; i >= 0; i -= 1) {'
FIFO = 'for (let i = 0; i < this.#disposers.length; i += 1) {'


def unbind(path, overload):
    return [(path, overload + '\n  @bind\n', '')]


M = {
    'none': [],
    'walk-teardown-fifo': [(G, WALK, FIFO)],
    'walk-release-fifo': [(S, WALK, FIFO)],
    'use-skip-controller': [(G, '    } else {\n      // Every registration is its own entry',
                             '    } else if (!this.#disposers.includes(dispose)) {\n      // Every registration is its own entry')],
    'use-skip-operation': [(S, '        } else {\n          this.#disposers.push(dispose);',
                            '        } else if (!this.#disposers.includes(dispose)) {\n          this.#disposers.push(dispose);')],
    'teardown-receiver': [(G, '      const dispose = this.#disposers[i]!;\n\n      try {\n        dispose();',
                           '      try {\n        this.#disposers[i]!();')],
    'release-receiver': [(S, '      const dispose = this.#disposers[i]!;\n\n      try {\n        dispose(outcome);',
                          '      try {\n        this.#disposers[i]!(outcome);')],
    'late-use-receiver-controller': [(G, '      try {\n        dispose();\n      } catch (error) {\n        this.raise(error);\n      }\n    } else {',
                                      '      try {\n        dispose.call(this as never);\n      } catch (error) {\n        this.raise(error);\n      }\n    } else {')],
    'late-use-receiver-operation': [(S, 'dispose(this.#releasedWith);', 'dispose.call(this as never, this.#releasedWith);')],
    'enter-receiver': [(G, '          step(argument);', '          step.call(this as never, argument);')],
    'list-step-receiver': [(G, 'this.#steps.pop()!(this.#session ? this.#session.stepTarget() : null);',
                            'this.#steps.pop()!.call(this as never, this.#session ? this.#session.stepTarget() : null);')],
    'step-no-coalesce': [(G, '      if (!this.#steps.includes(step)) {\n        this.#steps.unshift(step);\n      }',
                          '      this.#steps.unshift(step);')],
    'step-lifo': [(G, 'this.#steps.unshift(step);', 'this.#steps.push(step);')],
    'unbound-raise': unbind(G, '  raise(this: void, error: unknown): void;'),
    'unbound-press': unbind(G, '  #press(this: void, event: PointerEvent): void;'),
    'unbound-command': unbind(G, '  #command(this: void, event: KeyboardEvent): void;'),
    'unbound-move': unbind(S, '  #move(this: void, event: PointerEvent): void;'),
    'unbound-up': unbind(S, '  #up(this: void, event: PointerEvent): void;'),
    'unbound-endPending': unbind(S, '  #endPending(this: void): void;'),
    'unbound-sortable-invalidate': unbind(B, '  invalidate(this: void, operation: SortableOperation | null): void;'),
    'unbound-resolve': unbind(T, '  #resolve(this: void): void;'),
    'unbound-release': unbind(T, '  #release(this: void): void;'),
    'axis-wrapper-per-event': [(B, '      drag.requestStep(invalidate);', '      drag.requestStep(() => this.axis.invalidate());')],
    'axis-retire-detached': [(B, 'drag.use(() => this.axis.retire());', 'drag.use(this.axis.retire);')],
    'axis-invalidate-detached': [(B, '      drag.requestStep(invalidate);', '      drag.requestStep(this.axis.invalidate);')],
    'sink-retire-detached': [(ST, 'kernel.use(() => displacement.retire());', 'kernel.use(displacement.retire);')],
    'controller-invalidate-per-call': [(ST, 'kernel.requestStep(behavior.invalidate)', 'kernel.requestStep((operation) => behavior.invalidate(operation))')],
    'cancelLanding-first': [
        (ST, '  if (displacement) {\n', '  kernel.use(() => lifter.cancelLanding());\n\n  if (displacement) {\n'),
        (ST, '  // Registered last, so a running landing is cancelled first at destruction.\n  kernel.use(() => lifter.cancelLanding());\n', ''),
    ],
    'teardown-throw-stops': [(G, '        this.raise(error);\n      }\n    }\n\n    this.#disposers.length = 0;',
                              '        this.raise(error);\n        break;\n      }\n    }\n\n    this.#disposers.length = 0;')],
    'release-throw-stops': [(S, '        this.#gesture.raise(error);\n      }\n    }\n\n    this.#disposers.length = 0;',
                             '        this.#gesture.raise(error);\n        break;\n      }\n    }\n\n    this.#disposers.length = 0;')],
}

if sys.argv[1] == '--list':
    print('\n'.join(M))
    sys.exit(0)

for path, old, new in M[sys.argv[1]]:
    s = open(path).read()
    assert s.count(old) == 1, (sys.argv[1], path, old, s.count(old))
    open(path, 'w').write(s.replace(old, new))
