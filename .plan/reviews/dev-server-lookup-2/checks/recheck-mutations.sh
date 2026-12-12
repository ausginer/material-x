#!/usr/bin/env bash
# The recheck's mutations of #718's remediation, each applied to
# packages/macros/src/vite.ts and run against tests/plugin.node.test.ts.
# Run from a clean tree after `aube exec just build` in packages/macros:
#   bash .plan/reviews/dev-server-lookup-2/checks/recheck-mutations.sh [name...]
set -uo pipefail
cd "$(git rev-parse --show-toplevel)/packages/macros"
F=src/vite.ts

mutate() {
  case "$1" in
    # Property 6 with the path test back in place of the optimizer's check (#579's skip).
    path-skip) sed -i "s|      optimizerOf(context)?.isOptimizedDepFile(file)|      file.includes('/node_modules/.vite/')|" $F ;;
    # Property 6's mechanism removed: the expansion skips no module as the optimizer's.
    no-skip) sed -i "s|      optimizerOf(context)?.isOptimizedDepFile(file)|      false|" $F ;;
    # Property 1's mechanism removed: the copy's file is the target.
    no-optimizer) sed -i 's/if (optimizer?.isOptimizedDepFile(file)) {/if (false) {/' $F ;;
    # The entry read only from the record of entries that a resolution discovered (reviewer-2).
    discovered-only) sed -i 's/optimizer\.metadata\.depInfoList\.find(/Object.values(optimizer.metadata.discovered).find(/' $F ;;
    # The entry read only from the record of finished optimizations.
    optimized-only) sed -i 's/optimizer\.metadata\.depInfoList\.find(/Object.values(optimizer.metadata.optimized).find(/' $F ;;
    *) echo "unknown mutation $1"; return 1 ;;
  esac
}

ALL=(path-skip no-skip no-optimizer discovered-only optimized-only)

for name in "${@:-${ALL[@]}}"; do
  echo "=== $name"
  mutate "$name" || exit 1
  git diff --stat -- src
  aube exec just test --reporter=verbose tests/plugin.node.test.ts 2>&1 \
    | sed 's/\x1b\[[0-9;]*m//g' \
    | grep -E '^ +× |Test Files|Tests  ' \
    | sed -E -e 's/ [0-9]+ms$//' -e 's/tests\/plugin\.node\.test\.ts > //'
  git checkout -- src
done
