#!/usr/bin/env bash
# #610's mutation runs, from the repository's root after `aube install` and
# `just _package-builds`: material-x's
# tests/navigation/navigation-rail.browser.test.ts in the engine given, under
# each mutation of src/navigation/navigation-rail.ts, one at a time, restoring
# the source after each.
#   mutations.sh <engine> m1 m2 m3
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; shift
root=$(pwd)
pkg="${root:?}/packages/material-x"
rail="${pkg:?}/src/navigation/navigation-rail.ts"
restore() { git -C "${root:?}" checkout -q -- "${rail:?}"; }
trap restore EXIT
mutate() {
  python3 -I - "$rail" "$1" <<'PY'
import sys
rail, variant = sys.argv[1:3]
edits = {
  # m1: nothing lays the items out when `expanded` changes.
  'm1': ('    useAttributes(this, { expanded: layOutAtEndWidth });\n', ''),
  # m2: the items take the transition's end without the maximum.
  'm2': ('`min(${end}, var(--_container-width-maximum))`', 'end'),
  # m3: the items keep the transition's end once it has ended.
  'm3': ("    this.addEventListener('transitionend', onTransitionEnd);\n    this.addEventListener('transitioncancel', onTransitionEnd);\n", '    void onTransitionEnd;\n'),
}
old, new = edits[variant]
s = open(rail).read()
assert s.count(old) == 1, variant
open(rail, 'w').write(s.replace(old, new))
PY
}
for variant in "$@"; do
  mutate "$variant"
  out=$(cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run tests/navigation/navigation-rail.browser.test.ts 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g') || true
  echo "== $engine, $variant"
  grep -E '^ +Tests ' <<<"$out" | sed 's/^ */  /'
  grep -E '^ +× ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ *× /  × /' | sort -u || true
  restore
done
