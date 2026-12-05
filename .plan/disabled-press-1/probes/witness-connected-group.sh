#!/usr/bin/env bash
# #167 r3 property 2: the rows of a disabled mx-connected-button-group of three
# mx-buttons, pressed at the first and at the middle member, on a group with no
# --md-button-group-inner-corner-size and on one with a consumer's 12px, in
# each engine. Modes: unmutated; `both`, the pressed guard removed in its two
# places; `renderer`, the pressed path of the group's token renderer alone;
# `sheet`, the connected sheet's `::slotted(:active)` rule alone. Run from the
# root of a clean worktree; each mutation is restored with `git checkout`.
# Output: ../checks/witness-connected-group.txt.
set -uo pipefail
root="$(git rev-parse --show-toplevel)"
mx="${root:?}/packages/material-x"
engines="${ENGINES:-chromium firefox webkit}"
file=tests/button/button-disabled-press.browser.test.ts

restore() { git -C "${root:?}" checkout -- packages/material-x/src; }
trap restore EXIT

unguard_renderer() { perl -0pi -e 's/selector\(pressedState, notDisabled\)/pressedState/' "${mx:?}/src/button-group/styles/utils.ts"; }
unguard_sheet() { perl -0pi -e 's/::slotted\(:active:where\(:not\(:state\(disabled\)\)\)\)/::slotted(:active)/' "${mx:?}/src/button-group/styles/connected/main.styles.css"; }

for engine in $engines; do
  for mode in unmutated both renderer sheet; do
    echo "== ${engine}: ${mode}"
    case "$mode" in
      both) unguard_renderer; unguard_sheet ;;
      renderer) unguard_renderer ;;
      sheet) unguard_sheet ;;
    esac
    git -C "${root:?}" diff --stat -- packages/material-x/src | tail -1
    (cd "${mx:?}" && MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts "$file" -t 'of three' 2>&1) \
      | grep -E '^ *(FAIL|×)|Test Files|Tests  ' | sed -E 's/ [0-9]+ms$//' | sort -u
    restore
  done
done
