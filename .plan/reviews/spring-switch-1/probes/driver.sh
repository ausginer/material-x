#!/usr/bin/env bash
# #727 review: the report's witnesses but W12a and W12b, and one of mine, one engine at a time.
set -uo pipefail
W=/workspaces/worktrees/d
P="${W:?}/.plan/spring-switch-1/probes"
OUT=/tmp/claude-1000/s/766876824118/scratchpad/727
NAMES="$(python3 "${P:?}/mutate.py" list | tr ' ' '\n' | grep -v '^W12')"
for e in chromium firefox webkit; do
  for m in $NAMES; do
    ENGINE=$e bash "${P:?}/run-witnesses.sh" "$m" 2>&1 | sed "s/^### /### $e /"
  done
  echo "### $e R1-no-disabled-report"
  sed -i 's/^    reports?.disabled?.(disabled);$/    void 0;/' "${W:?}/packages/material-x/src/core/elements/CheckableCore.ts"
  git -C "$W" diff --stat | tail -1
  (cd "${W:?}/packages/material-x" && MX_TEST_ENGINES=$e timeout 500 aube exec just test tests/switch tests/reduced-motion.browser.test.ts 2>&1 | grep -E "FAIL .*>|Tests |Test Files|Error: " | sed 's/.*| tests\///' | sort | uniq)
  git -C "$W" checkout -q -- packages/material-x/src
  git -C "$W" status --short packages/material-x/src
done > "${OUT:?}/mutations.txt"
