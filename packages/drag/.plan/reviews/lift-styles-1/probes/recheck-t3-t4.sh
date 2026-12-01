#!/usr/bin/env bash
# Usage: t34.sh <engine> <none|split-plain|no-repeat>: drag's lift.browser.test.ts under one mutation of lift.ts
set -uo pipefail
E="${1:?}"; V="${2:?}"; W=/workspaces/worktrees/h; D="${W:?}/packages/drag"
restore() { git -C "$W" checkout -- packages/drag/src/lift.ts; }
trap restore EXIT
case "$V" in
  none) ;;
  split-plain) sed -i 's#^const LIST_SEPARATOR = .*#const LIST_SEPARATOR = /,\\s*/u;#' "${D:?}/src/lift.ts";;
  no-repeat) sed -i 's/list\[i % list.length\]/list[i]/' "${D:?}/src/lift.ts";;
esac
echo "== $E $V $(git -C "$W" diff --stat | tail -1)"
(cd "$D" && MX_TEST_ENGINES=$E timeout 600 aube exec vitest run -c vitest.config.ts --project 'browser*' --project 'consumer*' tests/lift.browser.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -aE "Test Files|Tests  | FAIL |^(Assertion|Type)Error" | sort -u)
