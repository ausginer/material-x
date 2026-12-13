#!/usr/bin/env bash
# #704 feature proof: T10's real-touch rows in Chromium, run N times alone, then
# N times while M busy Node loops hold M cores. Prints each run's result.
# Usage: t10-repeat.sh N M
set -uo pipefail
cd /workspaces/worktrees/d/packages/material-x
N=${1:?}; M=${2:?}
FILE=tests/tooltip/rich-tooltip.browser.test.ts
run() {
  aube exec vitest run -c vitest.config.ts --project browser "$FILE" -t 'with real touch input' 2>&1 \
    | sed 's/\x1b\[[0-9;]*m//g' | grep -E 'Tests |^ *× ' | tr '\n' ' '
  echo
}
echo "# alone"
for i in $(seq "$N"); do echo -n "$i: "; run; done
echo "# with $M busy loops"
pids=()
for _ in $(seq "$M"); do node -e 'for(;;){}' & pids+=($!); done
for i in $(seq "$N"); do echo -n "$i: "; run; done
kill "${pids[@]}"
