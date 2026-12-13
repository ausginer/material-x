#!/usr/bin/env bash
# The reviewer's mutations of #718's lookup, each applied to
# packages/macros/src/vite.ts and run against tests/plugin.node.test.ts.
# Run from a clean tree after `aube exec just build` in packages/macros:
#   bash .plan/reviews/dev-server-lookup-2/checks/feature-proof-mutations.sh [name...]
set -uo pipefail
cd "$(git rev-parse --show-toplevel)/packages/macros"
F=src/vite.ts

mutate() {
  case "$1" in
    # Property 1's mechanism removed: the copy's file is the target.
    no-optimizer) sed -i 's/if (optimizer?.isOptimizedDepFile(file)) {/if (false) {/' $F ;;
    # The entry read only from the record of entries that a resolution discovered.
    discovered-only) sed -i 's/optimizer\.metadata\.depInfoList\.find(/Object.values(optimizer.metadata.discovered).find(/' $F ;;
    # The entry read only from the record of finished optimizations.
    optimized-only) sed -i 's/optimizer\.metadata\.depInfoList\.find(/Object.values(optimizer.metadata.optimized).find(/' $F ;;
    # The implementer's M1: a copy recognized by its path.
    by-path) sed -i "s/if (optimizer?.isOptimizedDepFile(file)) {/if (optimizer \&\& file.includes('\/node_modules\/.vite\/')) {/" $F ;;
    # The implementer's M2: a copy with no named source gives no macro.
    no-source-no-macro) sed -i "s/^            throw new MacroError(\n              'macro-unresolved',\n              \`'\${specifier}' resolves to an optimized copy/&/" $F
      perl -0pi -e "s/if \(!target\) \{\n            throw new MacroError\(\n              'macro-unresolved',\n              \`'\\$\{specifier\}' resolves to an optimized copy whose source the optimizer doesn't name\`,\n            \);\n          \}/if (!target) {\n            return undefined;\n          }/" $F ;;
    *) echo "unknown mutation $1"; return 1 ;;
  esac
}

ALL=(no-optimizer discovered-only optimized-only by-path no-source-no-macro)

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
