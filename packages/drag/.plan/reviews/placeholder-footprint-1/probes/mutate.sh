#!/usr/bin/env bash
# Feature-proof mutations for #289 at d0734da8d: mutate.sh <engine> [mutation]
#   none:         the placeholder's margin isn't written
#   default-only: written only on the default placeholder
#   late-read:    the margins are read after the lift writes the visual's inline geometry
#   item:         the item's margins, not the visual's
# Run from inside the repository. Runs drag's three affected files, then restores the two source files from HEAD.
set -euo pipefail
engine=${1:?engine}; mutation=${2:-}
root=$(git rev-parse --show-toplevel)
behavior="${root:?}/packages/drag/src/sortable/behavior.ts"
placement="${root:?}/packages/drag/src/sortable/placement.ts"
git -C "${root:?}" diff --quiet HEAD -- "${behavior:?}" "${placement:?}" || { echo dirty; exit 2; }
restore() { git -C "${root:?}" checkout -q HEAD -- "${behavior:?}" "${placement:?}"; }
trap restore EXIT
replace() { python3 -I -c 'import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) == 1, (p, a)
open(p, "w").write(s.replace(a, b))' "$@"; }
case "$mutation" in
  "") ;;
  none) replace "${placement:?}" '  placeholder.style.margin = margin;' '' ;;
  default-only) replace "${placement:?}" '  placeholder.style.margin = margin;' '  if (!factory) placeholder.style.margin = margin;' ;;
  late-read)
    replace "${behavior:?}" '    const { margin } = this.#window.getComputedStyle(state.visual);' '    const computed = this.#window.getComputedStyle(state.visual);'
    replace "${behavior:?}" '      margin,
    );' '      computed.margin,
    );' ;;
  item) replace "${behavior:?}" 'getComputedStyle(state.visual);' 'getComputedStyle(drag.item);' ;;
  *) echo "unknown $mutation"; exit 2 ;;
esac
git -C "${root:?}" diff --stat -- "${behavior:?}" "${placement:?}" | tail -1
project=browser
if [ "$engine" != chromium ]; then project="browser/$engine"; fi
out=$( (cd "${root:?}/packages/drag" && MX_TEST_ENGINES=$engine aube exec vitest run --project "$project" --reporter=verbose \
  tests/placeholder-footprint.browser.test.ts tests/y-geometry.browser.test.ts tests/equivalence-check.browser.test.ts 2>&1) \
  | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine${mutation:+ ($mutation)}"
grep -E '^ +Test Files |^ +Tests |^ +× ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ +× \|[^|]*\| /  × /; s/^ +× /  × /' || true
