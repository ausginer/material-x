#!/usr/bin/env bash
# #615's recheck runs, from the repository's root after `aube install` and
# `just _package-builds`: recheck.sh <engine> <label> [main|r0|m4|m5|m6]
#   main: navigation-rail.ts as at e2d372ee9 (no repair).
#   r0:   navigation-rail.ts as at 615aa2df2 (#610 r0's repair).
#   m4:   no pause before the seek.
#   m5:   no scrollbar subtracted.
#   m6:   the seek isn't undone (currentTime stays at the end).
# Runs the feature proof's probe, the recheck probe and the rail's browser file, then restores.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; label=${2:?label}; mutation=${3:-}
root=$(pwd)
pkg="${root:?}/packages/material-x"
rail="${pkg:?}/src/navigation/navigation-rail.ts"
dir="${pkg:?}/tests/navigation"
probes=(reviewer-rail-probe.browser.test.ts reviewer-recheck-probe.browser.test.ts)
restore() { git -C "${root:?}" checkout -q -- "${rail:?}"; for p in "${probes[@]}"; do rm -f "${dir:?}/$p"; done; }
trap restore EXIT
for p in "${probes[@]}"; do cp "${root:?}/.plan/reviews/rail-label-wrap-2/probes/$p" "${dir:?}/$p"; done
replace() { python3 -I -c 'import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) == 1, (p, a)
open(p, "w").write(s.replace(a, b))' "$@"; }
case "$mutation" in
  "") ;;
  main) git -C "${root:?}" show e2d372ee9:packages/material-x/src/navigation/navigation-rail.ts > "${rail:?}" ;;
  r0) git -C "${root:?}" show 615aa2df2:packages/material-x/src/navigation/navigation-rail.ts > "${rail:?}" ;;
  m4) replace "${rail:?}" '        transition.pause();' '' ;;
  m5) replace "${rail:?}" ' - this.offsetWidth + this.clientWidth}px`;' '}px`;' ;;
  m6) replace "${rail:?}" '        transition.currentTime = currentTime;' '' ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
start=$(date +%s)
out=$(cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose \
  tests/navigation/reviewer-rail-probe.browser.test.ts tests/navigation/reviewer-recheck-probe.browser.test.ts \
  tests/navigation/navigation-rail.browser.test.ts 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine, $label${mutation:+ ($mutation)}: $(($(date +%s) - start)) s"
grep -E '^ +Tests |^ +× ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ +× \|[^|]*\| tests\/navigation\/[^ ]+ > /  × /' || true
grep -oE 'PROBE .*' <<<"$out" | sed 's/^/  /'
