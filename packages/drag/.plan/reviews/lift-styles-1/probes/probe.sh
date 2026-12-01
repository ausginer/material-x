#!/usr/bin/env bash
# Usage: probe.sh <engine> <variant: head|base|split-plain|no-repeat>
set -uo pipefail
ENGINE="${1:?}"; V="${2:?}"
W=/workspaces/worktrees/h
D="${W:?}/packages/drag"
S=/tmp/claude-1000/-workspaces-worktrees-b/e84d3284-2c0e-4f26-9cab-602b5a3ac504/scratchpad
cp "${S:?}/h/promotion-events.browser.test.ts" "${D:?}/tests/review-probe.browser.test.ts"
restore() { git -C "$W" checkout -- packages/drag/src/lift.ts; rm -f "${D:?}/tests/review-probe.browser.test.ts"; }
trap restore EXIT
case "$V" in
  head) ;;
  base) git -C "$W" show a20aa1ed3:packages/drag/src/lift.ts > "${D:?}/src/lift.ts";;
  split-plain) sed -i 's#^const LIST_SEPARATOR = .*#const LIST_SEPARATOR = /,\\s*/u;#' "${D:?}/src/lift.ts";;
  no-repeat) sed -i 's/list\[i % list.length\]/list[i]/' "${D:?}/src/lift.ts";;
esac
echo "== $ENGINE $V"
(cd "$D" && MX_TEST_ENGINES=$ENGINE timeout 600 aube exec vitest run -c vitest.config.ts --project 'browser*' tests/review-probe.browser.test.ts --silent=false 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -aE "PROBE|Tests  |FAIL")
