#!/bin/bash
# Mutation witnesses for Part A items 4, 5 and 6 and DRD-77 property 2, in Chromium.
# Each mutation is applied to a clean tree, the rows that show it run, and the tree is restored.
# Run from the repository root: bash .plan/owner-review-2026-12-08/witnesses.sh
set -uo pipefail
cd "$(git rev-parse --show-toplevel)/packages/drag"
FILES="tests/callbacks.browser.test.ts tests/release.browser.test.ts tests/landing.browser.test.ts tests/destruction.browser.test.ts tests/verdict.browser.test.ts"

run() {
  echo "## $1"
  aube exec just test $FILES 2>&1 | grep -E '^\s+×|Test Files|Tests ' | sed 's/ [0-9]*ms$//'
  git checkout -q -- src
  echo
}

echo "## clean"
aube exec just test $FILES 2>&1 | grep -E 'Test Files|Tests '
echo

# Item 4: the walks run first in first out.
python3 - <<'PY'
for p in ['src/kernel/gesture.ts', 'src/kernel/session.ts']:
    s = open(p).read()
    o = 'for (let i = this.#disposers.length - 1; i >= 0; i -= 1) {'
    assert o in s
    open(p, 'w').write(s.replace(o, 'for (let i = 0; i < this.#disposers.length; i += 1) {'))
PY
run 'item 4: both walks first in first out'

# Item 5: use skips a disposer that is already waiting.
python3 - <<'PY'
p = 'src/kernel/gesture.ts'
s = open(p).read()
o = '    } else {\n      // Every registration is its own entry'
assert o in s
open(p, 'w').write(s.replace(o, '    } else if (!this.#disposers.includes(dispose)) {\n      // Every registration is its own entry'))
p = 'src/kernel/session.ts'
s = open(p).read()
o = '        } else {\n          this.#disposers.push(dispose);'
assert o in s
open(p, 'w').write(s.replace(o, '        } else if (!this.#disposers.includes(dispose)) {\n          this.#disposers.push(dispose);'))
PY
run 'item 5: use skips a waiting disposer'

# Item 6: raise isn't bound.
python3 - <<'PY'
p = 'src/kernel/gesture.ts'
s = open(p).read()
o = '  raise(this: void, error: unknown): void;\n  @bind\n'
assert o in s
open(p, 'w').write(s.replace(o, ''))
PY
run 'item 6: raise without @bind'

# DRD-77 property 2: a disposer is called on the list.
python3 - <<'PY'
for p, arg in [('src/kernel/gesture.ts', ''), ('src/kernel/session.ts', 'outcome')]:
    s = open(p).read()
    o = f'      const dispose = this.#disposers[i]!;\n\n      try {{\n        dispose({arg});'
    assert s.count(o) == 1, (p, o)
    open(p, 'w').write(s.replace(o, f'      try {{\n        this.#disposers[i]!({arg});'))
PY
run 'DRD-77 property 2: each disposer called on the array'
