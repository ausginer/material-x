#!/usr/bin/env bash
# #560's merges of main: mutations, each run in one engine at a time.
# Usage: mutate.sh <engine> [mutation...]
set -uo pipefail
R=/workspaces/worktrees/b
mx="${R:?}/packages/material-x"
engine=${1:?}; shift
restore() { git -C "$R" checkout -q HEAD -- packages/material-x/src; }
trap restore EXIT
LIB="tests/button/link-icon-button.browser.test.ts tests/button/link-icon-button.spec.browser.test.ts tests/press-target.browser.test.ts tests/core/traits/focus-forwarding.browser.test.ts tests/button/button-disabled-press.browser.test.ts tests/aria-own-value.browser.test.ts"
FAB="tests/fab tests/press-target.browser.test.ts tests/core/traits/focus-forwarding.browser.test.ts"
SEARCH="tests/search"
apply() {
  case $1 in
    M1) f=src/button/link-icon-button.ts; perl -0pi -e "s/      mainIconStyles,\n    \]\);/      mainIconStyles,\n    ], { delegatesFocus: false });/" "$mx/$f"; files=$LIB;;
    M2) f=src/button/link-icon-button.ts; perl -0pi -e "s/\.ripple'\)!,\n      setDisabled,\n/.ripple')!,\n/" "$mx/$f"; files=$LIB;;
    M3) f=src/search/search-bar.ts; perl -0pi -e "s/useHasSlottedPolyfill\(this, root\.querySelectorAll\('slot'\)\)/useHasSlottedPolyfill(this, [])/" "$mx/$f"; files=$SEARCH;;
    M4) f=src/search/search-view.ts; perl -0pi -e "s/useHasSlottedPolyfill\(this, root\.querySelectorAll\('slot'\)\)/useHasSlottedPolyfill(this, [])/" "$mx/$f"; files=$SEARCH;;
    M5a) f=src/fab/link-fab.ts; perl -0pi -e "s/root\.querySelector<HTMLElement>\('\.ripple'\)!/document.createElement('div')/" "$mx/$f"; files=$FAB;;
    M5b) f=src/button/link-icon-button.ts; perl -0pi -e "s/root\.querySelector<HTMLElement>\('\.ripple'\)!/document.createElement('div')/" "$mx/$f"; files=$LIB;;
    M5c) f=src/search/search-bar.ts; perl -0pi -e "s/root\.querySelector<HTMLElement>\('\.ripple'\)!/document.createElement('div')/" "$mx/$f"; files=$SEARCH;;
    M5d) f=src/fab/fab.ts; perl -0pi -e "s/root\.querySelector<HTMLElement>\('\.ripple'\)!/document.createElement('div')/" "$mx/$f"; files="$FAB tests/core/animations/ripple.browser.test.ts";;
    M5e) f=src/button/button.ts; perl -0pi -e "s/root\.querySelector<HTMLElement>\('\.ripple'\)!/document.createElement('div')/" "$mx/$f"; files="tests/button tests/core/animations/ripple.browser.test.ts tests/press-target.browser.test.ts";;
    M5f) f=src/button/link-button.ts; perl -0pi -e "s/root\.querySelector<HTMLElement>\('\.ripple'\)!/document.createElement('div')/" "$mx/$f"; files="tests/button tests/core/animations/ripple.browser.test.ts tests/press-target.browser.test.ts tests/aria-own-value.browser.test.ts";;
  esac
  if git -C "$R" diff --quiet -- packages/material-x/src; then echo "!! $1 did not apply"; return 1; fi
  git -C "$R" diff -U0 -- packages/material-x/src | grep -E '^[-+][^-+]' | sed 's/^/   /'
}
for m in "$@"; do
  restore
  echo "== $m, $engine"
  apply "$m" || continue
  (cd "$mx" && MX_TEST_ENGINES=$engine aube exec just test $files 2>&1) | sed 's/\x1b\[[0-9;]*m//g' | grep -E '^ *(×|✗|FAIL)|Test Files  |Tests  ' | sed -E 's/ [0-9]+ms$//' | sort -u
done
