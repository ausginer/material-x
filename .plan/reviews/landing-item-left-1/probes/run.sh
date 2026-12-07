#!/usr/bin/env bash
# #620's feature proof runs, from the repository's root after `aube install` and
# `just _package-builds`: run.sh <engine> <label> [m1|m2|m3]
#   m1: packages/drag/src/sortable/operation.ts as at 614c22266 (the repair out).
#   m2: the report-nothing mutant: the placeholder-lost throw returns undefined.
#   m3: the parent check dropped: only a disconnected item skips.
# Runs drag's landing and frameworks files, material-x's sortable-list file, and the reviewer's probe; then restores.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; label=${2:?label}; mutation=${3:-}
root=$(pwd)
op="${root:?}/packages/drag/src/sortable/operation.ts"
probe="${root:?}/packages/drag/tests/reviewer-landing-probe.browser.test.ts"
restore() { git -C "${root:?}" checkout -q -- "${op:?}"; rm -f "${probe:?}"; }
trap restore EXIT
cp "${root:?}/.plan/reviews/landing-item-left-1/probes/reviewer-landing-probe.browser.test.ts" "${probe:?}"
replace() { python3 -I -c 'import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) == 1, (p, a)
open(p, "w").write(s.replace(a, b))' "$@"; }
case "$mutation" in
  "") ;;
  m1) git -C "${root:?}" show 614c22266:packages/drag/src/sortable/operation.ts > "${op:?}" ;;
  m2) replace "${op:?}" "      throw new Error('sortable/landing-placeholder-lost');" '      return undefined;' ;;
  m3) replace "${op:?}" '    if (!item.isConnected || (list && item.parentNode !== list)) {' '    if (!item.isConnected) {' ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
start=$(date +%s)
d=$( (cd "${root:?}/packages/drag" && MX_TEST_ENGINES=$engine aube exec vitest run --reporter=verbose \
  tests/landing.browser.test.ts tests/frameworks.browser.test.ts tests/reviewer-landing-probe.browser.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
m=$( (cd "${root:?}/packages/material-x" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose \
  tests/list/sortable-list.browser.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine, $label${mutation:+ ($mutation)}: $(($(date +%s) - start)) s"
for out in "$d" "$m"; do
  grep -E '^ +Test Files |^ +Tests |^ +× ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ +× \|[^|]*\| /  × /' || true
done
grep -oE 'PROBE .*' <<<"$d" | sort -u | sed 's/^/  /'
