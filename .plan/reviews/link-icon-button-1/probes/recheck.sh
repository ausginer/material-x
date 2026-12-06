#!/usr/bin/env bash
# Recheck of #546 at ee529b57a: M1, M3, M4 and M5 of the feature proof, and
# LF-4's witness, each in Chromium, Firefox and WebKit, one engine at a time;
# then the feature proof's position probe in each engine.
set -uo pipefail
S=/tmp/claude-1000/s/471866301405/scratchpad/f
root=/workspaces/worktrees/f
mx="$root/packages/material-x"
LIBS="tests/button/link-icon-button.spec.browser.test.ts"
FABS="tests/fab/link-fab.spec.browser.test.ts"
declare -A FILES=(
  [none]="$LIBS $FABS tests/press-target.browser.test.ts tests/core/press-target.spec.browser.test.ts tests/navigation/navigation-rail.spec.browser.test.ts"
  [M1]="$LIBS" [M3]="$FABS" [M4]="$LIBS $FABS"
  [M5]="$LIBS tests/press-target.browser.test.ts tests/core/press-target.spec.browser.test.ts"
  [LF4]="tests/navigation/navigation-rail.spec.browser.test.ts"
)
restore() { git -C "$root" checkout -q -- packages; }
trap restore EXIT
for engine in chromium firefox webkit; do
  for m in none M1 M3 M4 M5 LF4; do
    restore
    case $m in
      none) ;;
      LF4) perl -0pi -e "s/::slotted\(\[slot='fab'\]\) \{/::slotted(mx-fab) {/" "$mx/src/navigation/styles/rail/main.styles.css" ;;
      *) node $S/mut/mutate.mjs $m >/dev/null || { echo "$engine $m APPLY FAILED"; continue; } ;;
    esac
    echo "== $engine $m: $(git -C "$root" diff --shortstat -- packages)"
    (cd "$mx" && MX_TEST_ENGINES=$engine aube exec vitest run -c vitest.config.ts ${FILES[$m]} 2>&1) \
      | sed 's/\x1b\[[0-9;]*m//g' | grep -E '^ *FAIL|Tests  ' | sed -E 's/^ *FAIL +\|[^|]+\| /   FAIL /' | sort -u | grep -v "FAIL.*link-icon-button.spec\|FAIL.*link-fab.spec\|FAIL.*press-target" 
  done
done
restore
cp "$root/.plan/reviews/link-icon-button-1/probes/fab-width-by-position.spec.browser.test.ts.txt" "$mx/tests/fab/fab-width-by-position.spec.browser.test.ts"
for engine in chromium firefox webkit; do
  echo "== probe $engine"
  (cd "$mx" && MX_TEST_ENGINES=$engine aube exec vitest run -c vitest.config.ts tests/fab/fab-width-by-position.spec.browser.test.ts 2>&1) | sed 's/\x1b\[[0-9;]*m//g' | grep -E '^(BUTTON|LINK),'
done
rm -f "$mx/tests/fab/fab-width-by-position.spec.browser.test.ts"
git -C "$root" status --short
