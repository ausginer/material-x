#!/usr/bin/env bash
# RD-128 property 3: each engine's computed styles, with the head's nested sheets
# and then with each sheet as it was before nesting (9d3247b0f for seven,
# d21c4b549 for the interactive card). The second run compares with the first.
set -uo pipefail
S=/tmp/claude-1000/s/429571160207/scratchpad/p560
R=/workspaces/worktrees/f
mx="$R/packages/material-x"
SHEETS="button/styles/split checkbox/styles/default navigation/styles/item navigation/styles/rail progress-indicator/styles/circular progress-indicator/styles/linear radio/styles/default"
restore() { git -C "$R" checkout -q HEAD -- packages/material-x/src; rm -rf "${mx:?}/tests/zz-css-out" "${mx:?}/tests/zz-css-probe.browser.test.ts"; }
trap restore EXIT
for engine in chromium firefox webkit; do
  restore
  cp "$S/zz-css-probe.browser.test.ts" "$mx/tests/"
  run() { (cd "$mx" && MX_TEST_ENGINES=$engine aube exec vitest run -c vitest.config.ts tests/zz-css-probe.browser.test.ts 2>&1) | sed 's/\x1b\[[0-9;]*m//g' | grep -E 'Tests  |Snapshots|mismatched|AssertionError' | sort -u; }
  echo "== $engine, nested (head)"; run
  for s in $SHEETS; do git -C "$R" checkout -q 9d3247b0f -- "packages/material-x/src/$s/main.styles.css"; done
  git -C "$R" checkout -q d21c4b549 -- packages/material-x/src/card/styles/interactive/main.styles.css
  echo "   sheets swapped: $(git -C "$R" diff --cached --shortstat HEAD -- packages/material-x/src)"
  git -C "$R" reset -q -- packages/material-x/src
  echo "== $engine, before nesting, compared with the head"; run
  ls "$mx/tests/zz-css-out"; f=$(ls "$mx"/tests/zz-css-out/*.json); echo "   keys: $(node -e "console.log(Object.keys(require('$f')).length)")"
done
