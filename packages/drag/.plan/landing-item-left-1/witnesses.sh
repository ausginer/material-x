#!/usr/bin/env bash
# #200's witnesses for `drag:DRD-75`, from the repository's root after
# `aube install`, with operation.ts committed: witnesses.sh <engine> [m614|m276|parent]
#   m614:   packages/drag/src/sortable/operation.ts as at 614c22266.
#   m276:   operation.ts as at f276a8d57, which reported a lost placeholder.
#   parent: the parent check dropped, so only a disconnected item is skipped.
# Runs drag's landing and frameworks files and material-x's sortable-list file,
# then restores operation.ts from HEAD. It refuses to run over an uncommitted
# operation.ts, which the restore would discard.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; mutation=${2:-}
root=$(pwd)
op="${root:?}/packages/drag/src/sortable/operation.ts"
if ! git -C "${root:?}" diff --quiet HEAD -- "${op:?}"; then
  echo "operation.ts has uncommitted changes; commit them first"; exit 2
fi
restore() { git -C "${root:?}" checkout -q HEAD -- "${op:?}"; }
trap restore EXIT
replace() { python3 -I -c 'import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) == 1, (p, a)
open(p, "w").write(s.replace(a, b))' "$@"; }
case "$mutation" in
  "") ;;
  m614) git -C "${root:?}" show 614c22266:packages/drag/src/sortable/operation.ts > "${op:?}" ;;
  m276) git -C "${root:?}" show f276a8d57:packages/drag/src/sortable/operation.ts > "${op:?}" ;;
  parent) replace "${op:?}" '    if (!item.isConnected || item.parentNode !== placeholder.parentNode) {' '    if (!item.isConnected) {' ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
d=$( (cd "${root:?}/packages/drag" && MX_TEST_ENGINES=$engine aube exec vitest run --reporter=verbose \
  tests/landing.browser.test.ts tests/frameworks.browser.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
m=$( (cd "${root:?}/packages/material-x" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose \
  tests/list/sortable-list.browser.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine${mutation:+ ($mutation)}"
for out in "$d" "$m"; do
  grep -E '^ +Test Files |^ +Tests |^ +× ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ +× \|[^|]*\| /  × /' || true
done
