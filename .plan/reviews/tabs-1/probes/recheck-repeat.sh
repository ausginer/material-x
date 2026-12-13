#!/usr/bin/env bash
# Runs the reviewer-1 rows of tabs-reduced-motion N times in one engine, unmutated.
R=/workspaces/worktrees/e/packages/material-x
P=/tmp/claude-1000/s/973608947384/scratchpad/tabs
e=${1:?}; n=${2:?}
OUT="${P:?}/repeat-$e.txt"; : > "$OUT"
for i in $(seq 1 "$n"); do
  res=$(cd "$R" && MX_TEST_ENGINES=$e timeout 600 aube exec just test tests/tabs/tabs-reduced-motion.browser.test.ts -t "in place when" 2>&1 | grep -E "^\s+Tests |^ FAIL |AssertionError" | sed 's/\x1b\[[0-9;]*m//g')
  echo "== $e run $i"; echo "$res"
done >> "$OUT"
