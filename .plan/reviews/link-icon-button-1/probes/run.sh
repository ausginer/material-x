#!/usr/bin/env bash
# Runs each mutation's files in each engine, one engine at a time, then restores the tree.
set -uo pipefail
S=$SCRATCH
cd /workspaces/worktrees/f || exit 1
T=packages/material-x/tests
LIBS="$T/button/link-icon-button.spec.browser.test.ts"
FABS="$T/fab/link-fab.spec.browser.test.ts"
DIS="packages/core/tests/traits/linkable.browser.test.ts $T/button/link-icon-button.browser.test.ts $T/button/button.browser.test.ts $T/button-group/button-group-disabled.browser.test.ts $T/list/list-roles.browser.test.ts $T/aria-own-value.browser.test.ts"
declare -A FILES=(
  [M1]="$LIBS" [M2]="$LIBS" [M3]="$FABS" [M4]="$LIBS $FABS"
  [M5]="$LIBS $T/press-target.browser.test.ts $T/core/press-target.spec.browser.test.ts"
  [M6]="$T/fab/link-fab.browser.test.ts" [M7]="$T/button/link-icon-button.browser.test.ts"
  [M8]="$T/button/link-icon-button.browser.test.ts $T/core/traits/focus-forwarding.browser.test.ts"
  [M9]="$DIS" [M10]="$DIS" [M11]="$DIS" [M13]="$DIS" [M14]="$DIS"
  [M12]="$T/button/link-icon-button.browser.test.ts $T/button/button.browser.test.ts $T/list/list-roles.browser.test.ts"
)
for engine in ${ENGINES:-chromium firefox webkit}; do
  for m in ${MUTS:-M1 M2 M3 M4 M5 M6 M7 M8 M9 M10 M11 M12 M13 M14}; do
    if [[ $m == M12 && $engine != chromium ]]; then continue; fi
    git checkout -q -- packages
    node $S/mut/mutate.mjs $m >/dev/null || { echo "$engine $m APPLY FAILED"; continue; }
    out=$S/mut/$engine-$m.log
    MX_TEST_ENGINES=$engine aube exec just test ${FILES[$m]} --tags-filter '!measurement' > "$out" 2>&1
    summary=$(sed 's/\x1b\[[0-9;]*m//g' "$out" | grep -E '^ +Tests ' | tail -1)
    echo "== $engine $m: $summary"
    sed 's/\x1b\[[0-9;]*m//g' "$out" | grep -E '^ FAIL ' | sed -E 's/^ FAIL +\|[^|]+\| //' | sort -u | sed 's/^/   /'
  done
done
git checkout -q -- packages
git status --short
