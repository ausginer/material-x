#!/usr/bin/env bash
# Usage: mx-run.sh <mutation> <engine>. Applies one mutation in slot g's material-x, runs the files named, restores.
set -uo pipefail
G=/workspaces/worktrees/g
S="${S:?set S to a scratch directory}"
MX="${G:?}/packages/material-x"
m="${1:?}"; e="${2:?}"
F="$MX/src/menu/menu-item.ts"
case "$m" in
  reexport)
    printf "\nexport { menuItemLabels } from './utils.ts';\n" >> "$F"
    tests="tests/package-entries.node.test.ts tests/parent-child.node.test.ts" ;;
  empty-reader)
    sed -i 's|menuItemLabels.set(this, () => readLabel(slot));|menuItemLabels.set(this, () => "");|' "$F"
    tests="tests/menu/menu.browser.test.ts" ;;
  cached-label)
    sed -i 's|menuItemLabels.set(this, () => readLabel(slot));|const text = readLabel(slot); menuItemLabels.set(this, () => text);|' "$F"
    tests="tests/menu/menu.browser.test.ts" ;;
  *) echo "unknown $m"; exit 2 ;;
esac
( cd "$MX" && git diff --stat -- src )
( cd "$MX" && MX_TEST_ENGINES="$e" aube exec just test $tests ) 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > "${S:?}/mx-$m-$e.log"
rc=${PIPESTATUS[0]}
( cd "$MX" && git checkout -q -- src/menu/menu-item.ts )
echo "== $e $m (exit $rc)"
grep -E "^\s+×|Tests  " "${S:?}/mx-$m-$e.log"
( cd "$G" && git status --short )
