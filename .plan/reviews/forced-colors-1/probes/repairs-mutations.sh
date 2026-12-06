#!/usr/bin/env bash
# Feature proof of #557's repairs at 3a9a61497: each mutation removes one
# declaration (sed by line number at 3a9a61497), runs the forced-colors row file
# in one engine, and is restored with `git checkout`. WebKit has no forced-colors
# emulation, and the file skips its rows there. Run from the root of a clean
# worktree at 3a9a61497. Output: ../checks/repairs-mutations.txt.
set -uo pipefail
root="$(git rev-parse --show-toplevel)"
mx="${root:?}/packages/material-x"
engines="${ENGINES:-chromium firefox}"
only="${ONLY:-}"
file=tests/forced-colors/forced-colors.spec.browser.test.ts
B="src/button/styles/default"
L="src/list/styles/item/interactive-box.styles.css"
N="src/navigation/styles/item/main.styles.css"
O="src/select/styles/option/main.styles.css"
C="src/checkbox/styles/default/main.styles.css"

restore() { git -C "${root:?}" checkout -- packages/material-x/src; }
trap restore EXIT

# name|file|sed expression
MUTATIONS=(
  "none|$B/main.styles.css|"
  "D1 checked button: assigned HighlightText|$B/main.styles.css|165d"
  "D2 disabled checked button: assigned Canvas|$B/disabled.styles.css|53d"
  "D3 list item: avatar background Canvas|$L|118d"
  "D4 list item: avatar color CanvasText|$L|119d"
  "M8 list item: image auto|$L|123d"
  "Mb checked button: image auto|$B/main.styles.css|169d"
  "Mn navigation item: image auto|$N|293d"
  "Mo option: image auto|$O|172d"
  "M12 list item: slot none|$L|114d"
  "Mh checked button: .host none|$B/main.styles.css|142d"
  "Mi navigation item: icon and label none|$N|290d"
  "Ms option: slot none|$O|168d"
  "P1 list item: slot none on every item|$L|112s/:host(:state(selected)) {/:host {/"
  "P1o option: slot none on every option|$O|166s/:host(:state(selected)) {/:host {/"
  "M9 option: label HighlightText|$O|139d"
  "M10 option: disabled selected GrayText fill|$O|155d"
  "M11 checkbox: mark none|$C|155d"
)

for engine in $engines; do
  for entry in "${MUTATIONS[@]}"; do
    IFS='|' read -r name target expr <<<"$entry"
    if [ -n "$only" ] && [[ "$name" != *"$only"* ]]; then continue; fi
    echo "== ${engine}: ${name}"
    if [ -n "$expr" ]; then
      sed -i "$expr" "${mx:?}/$target"
      git -C "${root:?}" diff -U0 -- packages/material-x/src | grep -E '^[-+][^-+]' | sed 's/^/   /'
    fi
    (cd "${mx:?}" && MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts "$file" 2>&1) \
      | sed -E 's/\x1b\[[0-9;]*m//g' | grep -E '^ *(FAIL|×)|Test Files|Tests  ' | sed -E 's/ [0-9]+ms$//' | sort -u
    restore
  done
done
