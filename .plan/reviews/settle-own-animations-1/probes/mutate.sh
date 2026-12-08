#!/usr/bin/env bash
# Reviewer's runs for #645 in slot c: mutate.sh <engine> <none|L>
set -euo pipefail
engine=${1:?}; mutation=${2:?}
mx=/workspaces/worktrees/c/packages/material-x
f="${mx:?}/tests/browser.ts"
git -C "${mx:?}" diff --quiet HEAD -- tests/browser.ts || { echo dirty; exit 2; }
trap 'git -C "${mx:?}" checkout -q HEAD -- tests/browser.ts' EXIT
if [ "$mutation" = L ]; then
  perl -0pi -e 's/const running = \[element, \.\.\.shadowRootsUnder\(element\)\]/const running = [...shadowRootsUnder(element)]/' "$f"
  git -C "${mx:?}" diff --stat HEAD -- tests/browser.ts
fi
echo "== $engine ($mutation)"
(cd "${mx:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' \
  tests/settle-animations.browser.test.ts tests/button/split-button.browser.test.ts 2>&1) \
  | sed -E 's/\x1b\[[0-9;]*m//g' | grep -E '^ +(Test Files|Tests) |^ +× |AssertionError' | sed -E 's/ [0-9]+ms$//' || true
