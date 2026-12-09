#!/bin/bash
# Mutation witnesses for Part A item 1's new rows, in Chromium.
# Each form replaces spring.ts on a clean tree, the Spring file runs, and the tree is restored.
# Run from the repository root, with spring.ts committed: bash .plan/owner-review-2026-12-08/spring-witnesses.sh
set -uo pipefail
cd "$(git rev-parse --show-toplevel)/packages/core"
FILE=tests/utils/spring.browser.test.ts
SOURCE=src/utils/spring.ts

run() {
  echo "## $1"
  aube exec just test $FILE 2>&1 | grep -E '^\s+×|Test Files|Tests ' | sed 's/ [0-9]*ms$//'
  git checkout -q -- $SOURCE
  echo
}

echo "## clean"
aube exec just test $FILE 2>&1 | grep -E 'Test Files|Tests '
echo

# 6d1c62edd's form: one Animation made at construction, and a recreate on removal.
git show 6d1c62edd:packages/core/src/utils/spring.ts > $SOURCE
run "6d1c62edd's form"

# The current form, with persist() on each new animation.
python3 - <<'PY'
p = 'src/utils/spring.ts'
s = open(p).read()
o = '    this.#animation.play();\n'
assert s.count(o) == 1
open(p, 'w').write(s.replace(o, o + '    this.#animation.persist();\n'))
PY
run 'with persist()'

# The current form, without the cancel of the replaced animation.
python3 - <<'PY'
p = 'src/utils/spring.ts'
s = open(p).read()
o = '    this.#animation?.cancel();\n'
assert s.count(o) == 1
open(p, 'w').write(s.replace(o, ''))
PY
run 'without the cancel'
