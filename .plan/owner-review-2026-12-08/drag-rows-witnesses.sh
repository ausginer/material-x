#!/bin/bash
# The drag feature proof's surviving mutations (reviewer-1 to reviewer-3),
# from the review's probes/mutations.py (copied as drag-mutations.py), run on
# the files that hold the new rows, in slot e, in the engines MX_TEST_ENGINES
# names. Each mutation is applied to a clean src, and src is restored after.
# Usage: drag-rows-witnesses.sh <out-file>
set -uo pipefail
OUT="${1:?}"
HERE="$(cd "$(dirname "$0")" && pwd)"
cd /workspaces/worktrees/e/packages/drag
FILES='tests/callbacks.browser.test.ts tests/input.browser.test.ts'
: > "${OUT:?}"
for name in none walk-teardown-fifo teardown-throw-stops cancelLanding-first \
  teardown-receiver late-use-receiver-controller late-use-receiver-operation \
  unbound-endPending; do
  git checkout -q -- src
  if ! python3 "${HERE:?}/drag-mutations.py" "$name" >> "$OUT" 2>&1; then
    echo "## $name: NOT APPLIED" >> "$OUT"
    continue
  fi
  echo "## $name (engine ${MX_TEST_ENGINES:-chromium})" >> "$OUT"
  git diff --stat -- src | tail -1 >> "$OUT"
  # shellcheck disable=SC2086
  aube exec just test-engines --project 'browser*' $FILES 2>&1 | grep -E '^\s+(×|✗)|Test Files|Tests |Error:' | sed 's/ [0-9]*ms$//' | sort | uniq -c >> "$OUT"
  echo >> "$OUT"
done
git checkout -q -- src
echo "## done" >> "$OUT"
