#!/usr/bin/env bash
# #167 r2 property 2: the rows of a disabled mx-connected-button-group of three
# mx-buttons, pressed at the first and at the middle member, in each engine,
# unmutated and with the connected group's `::slotted(:active)` guard removed
# (its sheet's rule and the pressed path of the group's token renderer). Run
# from the root of a clean worktree; the mutation is restored with
# `git checkout`. Output: ../checks/witness-connected-group.txt.
set -uo pipefail
root="$(git rev-parse --show-toplevel)"
mx="${root:?}/packages/material-x"
engines="${ENGINES:-chromium firefox webkit}"
file=tests/button/button-disabled-press.browser.test.ts

restore() { git -C "${root:?}" checkout -- packages/material-x/src; }
trap restore EXIT

unguard() {
  perl -0pi -e 's/selector\(pressedState, notDisabled\)/pressedState/' "${mx:?}/src/button-group/styles/utils.ts"
  perl -0pi -e 's/::slotted\(:active:where\(:not\(:state\(disabled\)\)\)\)/::slotted(:active)/' "${mx:?}/src/button-group/styles/connected/main.styles.css"
}

for engine in $engines; do
  for mode in unmutated unguarded; do
    echo "== ${engine}: ${mode}"
    if [ "$mode" = unguarded ]; then
      unguard
      git -C "${root:?}" diff --stat -- packages/material-x/src | tail -1
    fi
    (cd "${mx:?}" && MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts "$file" -t 'of three' 2>&1) \
      | grep -E '^ *(FAIL|×)|Test Files|Tests  ' | sed -E 's/ [0-9]+ms$//' | sort -u
    restore
  done
done
