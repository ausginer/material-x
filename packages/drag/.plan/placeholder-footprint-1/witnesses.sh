#!/usr/bin/env bash
# #289's witnesses for `drag:DRD-74`, from the repository's root after
# `aube install`, with the repair committed: witnesses.sh <engine> [before|default-only]
#   before:       sortable/behavior.ts and sortable/placement.ts as at 5a751bd06
#                 (main), with no margins on the placeholder.
#   default-only: the margins written only on the default placeholder.
# Runs drag's placeholder-footprint, y-geometry and equivalence-check files in
# the source project, then restores both files from HEAD. It refuses to run over
# uncommitted changes to either, which the restore would discard.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; mutation=${2:-}
root=$(pwd)
behavior="${root:?}/packages/drag/src/sortable/behavior.ts"
placement="${root:?}/packages/drag/src/sortable/placement.ts"
if ! git -C "${root:?}" diff --quiet HEAD -- "${behavior:?}" "${placement:?}"; then
  echo "behavior.ts or placement.ts has uncommitted changes; commit them first"; exit 2
fi
restore() { git -C "${root:?}" checkout -q HEAD -- "${behavior:?}" "${placement:?}"; }
trap restore EXIT
replace() { python3 -I -c 'import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) == 1, (p, a)
open(p, "w").write(s.replace(a, b))' "$@"; }
case "$mutation" in
  "") ;;
  before)
    git -C "${root:?}" show 5a751bd06:packages/drag/src/sortable/behavior.ts > "${behavior:?}"
    git -C "${root:?}" show 5a751bd06:packages/drag/src/sortable/placement.ts > "${placement:?}" ;;
  default-only) replace "${placement:?}" '  placeholder.style.margin = margin;' '  if (!factory) placeholder.style.margin = margin;' ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
project=browser
if [ "$engine" != chromium ]; then project="browser/$engine"; fi
out=$( (cd "${root:?}/packages/drag" && MX_TEST_ENGINES=$engine aube exec vitest run --project "$project" --reporter=verbose \
  tests/placeholder-footprint.browser.test.ts tests/y-geometry.browser.test.ts tests/equivalence-check.browser.test.ts 2>&1) \
  | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine${mutation:+ ($mutation)}"
grep -E '^ +Test Files |^ +Tests |^ +× ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ +× \|[^|]*\| /  × /; s/^ +× /  × /' || true
