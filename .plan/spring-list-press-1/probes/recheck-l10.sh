#!/usr/bin/env bash
# #721 recheck-1: L-10 with the corner longhands, unmutated and under W2, each engine in turn.
set -u
W=/workspaces/worktrees/c
PKG="${W:?}/packages/material-x"
OUT="${1:?}"
MUTATE="${W:?}/.plan/spring-list-press-1/probes/mutate.py"
FILE=tests/list/list-item-press.spec.browser.test.ts
cd "${PKG:?}" || exit 1
: > "${OUT:?}"
run() {
  local engine="$1" name="$2"
  echo "== ${engine} | ${name} | $(git -C "${W:?}" diff --stat -- packages/material-x/src | tail -1)" >> "${OUT:?}"
  MX_TEST_ENGINES="${engine}" timeout 500 aube exec just test "${FILE:?}" 2>&1 \
    | sed 's/\x1b\[[0-9;]*m//g' \
    | grep -E "FAIL .*>|Tests  " | sed 's/.*| tests\/list\/list-item-press.spec.browser.test.ts:[0-9]* > //' | sort -u >> "${OUT:?}"
  git -C "${W:?}" checkout -q -- packages/material-x/src
}
for engine in chromium firefox webkit; do
  run "${engine}" L10-unmutated
  python3 "${MUTATE:?}" W2-border-radius-kept >/dev/null && run "${engine}" L10-W2
done
git -C "${W:?}" status --short >> "${OUT:?}"
echo done >> "${OUT:?}"
