#!/usr/bin/env bash
# RD-130's mutations of core, seen through material-x: core is rebuilt after
# each mutation, because material-x imports core's built files. One engine at
# a time; core is rebuilt again from the clean tree at the end.
set -uo pipefail
R=/workspaces/worktrees/f
mx="$R/packages/material-x"; core="$R/packages/core"
restore() { git -C "$R" checkout -q -- packages; }
rebuild() { (cd "$core" && aube exec just build >/dev/null 2>&1) || echo "   CORE BUILD FAILED"; }
trap 'restore; rebuild' EXIT
declare -A MX=(
  [B3]="tests/switch tests/select tests/slider"
  [B2]="tests/text-field tests/slider tests/select tests/switch"
)
for engine in ${ENGINES:-chromium firefox webkit}; do
  for m in B3 B2; do
    restore
    case $m in
      B3) perl -pi -e 's/controller\.formDisabled\?\.\(disabled\)/controller.formDisabled?.(false)/' "$core/src/element.ts" ;;
      B2) perl -pi -e 's/controller\.formReset\?\.\(\)/undefined/' "$core/src/element.ts" ;;
    esac
    rebuild
    echo "== $engine $m: $(git -C "$R" diff --shortstat -- packages); built: $(grep -c 'formDisabled?.(false)\|formReset?.()' "$core/element.js")"
    (cd "$mx" && MX_TEST_ENGINES=$engine aube exec vitest run -c vitest.config.ts ${MX[$m]} 2>&1) \
      | sed 's/\x1b\[[0-9;]*m//g' | grep -E '^ +× |Tests  ' | sed -E 's/ [0-9]+ms$//' | sort | uniq -c | sed 's/^ *1 //'
  done
done
