#!/usr/bin/env bash
# Runs each mutation alone over the unit's two row files, one engine at a time, and restores press.ts.
set -uo pipefail
S=/tmp/claude-1000/s/766876824118/scratchpad/726
W=/workspaces/worktrees/d
cd "${W:?}/packages/material-x"
FILES="tests/button/press.browser.test.ts tests/list/list-item-press.browser.test.ts"
for e in ${ENGINES:-chromium firefox webkit}; do
  for m in $(python3 "${S:?}/mutate.py" list); do
    echo "### $e $m"
    if python3 "${S:?}/mutate.py" "$m"; then
      MX_TEST_ENGINES=$e timeout 400 aube exec just test $FILES 2>&1 | grep -E "FAIL .*>|Tests |Test Files" | sed -E 's/.*\| tests\//tests\//' | sort | uniq
    fi
    git -C "$W" checkout -q -- packages/material-x/src
    git -C "$W" status --short packages/material-x/src
  done
done
