#!/usr/bin/env bash
# Feature proof of #557's second repairs at 1e371e9e7: each mutation removes one
# declaration (sed by line number at 1e371e9e7), or puts a sheet back as at an
# earlier commit, runs the forced-colors row file in one engine, and is restored
# with `git checkout HEAD`. WebKit has no forced-colors emulation, and the file skips
# its rows there. Run from the root of a clean worktree at 1e371e9e7.
# Output: ../checks/repairs-2-1e371e9e7.txt §2 and §3.
set -uo pipefail
root="$(git rev-parse --show-toplevel)"
mx="${root:?}/packages/material-x"
engines="${ENGINES:-chromium firefox}"
only="${ONLY:-}"
file=tests/forced-colors/forced-colors.spec.browser.test.ts
D="src/core/styles/field/disabled.styles.css"
F="src/core/styles/field/field.styles.css"
B="src/button/styles/default/main.styles.css"
L="src/list/styles/item/interactive-box.styles.css"
N="src/navigation/styles/item/main.styles.css"
O="src/select/styles/option/main.styles.css"

# From HEAD, not the index: putting a sheet back from a commit stages it.
restore() { git -C "${root:?}" checkout HEAD -- packages/material-x/src; }
trap restore EXIT

# The sheets whose forced-colors rules the unit changes and that exist at
# 9a0357551: the report's fifteen, and the disabled field sheet.
BASE_SHEETS="src/button/styles/default/disabled.styles.css src/button/styles/default/main.styles.css src/card/styles/default/main.styles.css src/checkbox/styles/default/main.styles.css src/core/styles/field/disabled.styles.css src/core/styles/field/field.styles.css src/core/styles/field/outlined.styles.css src/fab/styles/default/main.styles.css src/list/styles/item/interactive-box.styles.css src/list/styles/sortable/main.styles.css src/loading-indicator/styles/default/main.styles.css src/menu/styles/default/main.styles.css src/menu/styles/item/main.styles.css src/navigation/styles/item/main.styles.css src/select/styles/default/main.styles.css src/select/styles/option/main.styles.css"

# name|file|sed expression, or name|@<commit>|<path under packages/material-x>
# to put that path back as at <commit>.
MUTATIONS=(
  "none|$D|"
  "F1 disabled field: content opacity 1|$D|50d"
  "F2 disabled field: content GrayText|$D|51d"
  "F3 disabled field: edge GrayText|$D|39d"
  "F5 disabled outlined field: edge GrayText|src/core/styles/field/outlined.styles.css|141s/solid GrayText/solid/"
  "F4 disabled field: the block back in the field sheet, as at 58d1a647b|@58d1a647b|src/core/styles/field"
  "M8 list item: image auto|$L|123d"
  "Mb checked button: image auto|$B|169d"
  "Mn navigation item: image auto|$N|293d"
  "Mo option: image auto|$O|172d"
  "S0 the unit's sixteen sheets as at 9a0357551|@9a0357551|$BASE_SHEETS"
)

for engine in $engines; do
  for entry in "${MUTATIONS[@]}"; do
    IFS='|' read -r name target expr <<<"$entry"
    if [ -n "$only" ] && [[ "$name" != *"$only"* ]]; then continue; fi
    echo "== ${engine}: ${name}"
    if [[ "$target" == @* ]]; then
      paths=()
      for p in ${expr:?}; do paths+=("packages/material-x/$p"); done
      git -C "${root:?}" checkout "${target#@}" -- "${paths[@]}"
      git -C "${root:?}" diff --stat HEAD -- packages/material-x/src | tail -1
    elif [ -n "$expr" ]; then
      if [[ "$expr" == *d ]]; then
        echo "  removes: $(sed -n "${expr%d}p" "${mx:?}/${target:?}" | sed 's/^ *//')"
      else
        echo "  applies: $expr"
      fi
      sed -i "$expr" "${mx:?}/${target:?}"
    fi
    (cd "${mx:?}" && COLUMNS=300 MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts "$file" 2>&1) \
      | sed -E 's/\x1b\[[0-9;]*m//g' | grep -E '^ *(×|FAIL)|Tests  ' | sed -E 's/ [0-9]+ms$//; s/.*forced colors > //' | sort -u
    restore
  done
done
