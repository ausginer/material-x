#!/usr/bin/env bash
set -uo pipefail
V="${1:?}"; W=/workspaces/worktrees/h; D="${W:?}/packages/drag"; M="${W:?}/packages/material-x"
restore() { git -C "$W" checkout -- packages/drag/src/lift.ts; (cd "$D" && aube exec just build >/dev/null 2>&1); }
trap restore EXIT
case "$V" in
  split-plain) sed -i 's#^const LIST_SEPARATOR = .*#const LIST_SEPARATOR = /,\\s*/u;#' "${D:?}/src/lift.ts";;
  no-repeat) sed -i 's/list\[i % list.length\]/list[i]/' "${D:?}/src/lift.ts";;
esac
echo "== chromium full $V"; git -C "$W" diff --stat | tail -1
(cd "$D" && aube exec just build >/dev/null 2>&1)
summ() { sed 's/\x1b\[[0-9;]*m//g' | grep -aE "Test Files|Tests  | FAIL " | sort -u; }
echo "-- drag all"; (cd "$D" && timeout 900 aube exec vitest run -c vitest.config.ts 2>&1 | summ)
echo "-- mx tests/list"; (cd "$M" && timeout 900 aube exec vitest run -c vitest.config.ts tests/list/ 2>&1 | summ)
