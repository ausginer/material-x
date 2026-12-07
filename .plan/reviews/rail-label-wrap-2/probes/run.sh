#!/usr/bin/env bash
# #615's feature proof runs, from the repository's root after `aube install` and
# `just _package-builds`: run.sh <engine> <label> [m1|m3]
#   m1: navigation-rail.ts as at e2d372ee9 (the repair removed).
#   m3: the repair without its transitionend and transitioncancel listeners.
# Runs the reviewer's probe and the rail's browser file, then restores.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; label=${2:?label}; mutation=${3:-}
root=$(pwd)
pkg="${root:?}/packages/material-x"
rail="${pkg:?}/src/navigation/navigation-rail.ts"
probe="${pkg:?}/tests/navigation/reviewer-rail-probe.browser.test.ts"
restore() { git -C "${root:?}" checkout -q -- "${rail:?}"; rm -f "${probe:?}"; }
trap restore EXIT
cp "${root:?}/.plan/reviews/rail-label-wrap-2/probes/reviewer-rail-probe.browser.test.ts" "${probe:?}"
case "$mutation" in
  m1) git -C "${root:?}" show e2d372ee9:packages/material-x/src/navigation/navigation-rail.ts > "${rail:?}" ;;
  m3) python3 -I - "$rail" <<'PY'
import sys
p = sys.argv[1]; s = open(p).read()
for old in ("    this.addEventListener('transitionend', onTransitionEnd);\n", "    this.addEventListener('transitioncancel', onTransitionEnd);\n"):
    assert s.count(old) == 1; s = s.replace(old, '')
s = s.replace('    const onTransitionEnd', '    // eslint-disable-next-line\n    const onTransitionEnd')
open(p, 'w').write(s)
PY
  ;;
esac
start=$(date +%s)
out=$(cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --reporter=verbose \
  tests/navigation/reviewer-rail-probe.browser.test.ts tests/navigation/navigation-rail.browser.test.ts 2>&1 \
  | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine, $label${mutation:+ ($mutation)}: $(($(date +%s) - start)) s"
grep -E '^ +Tests |^ +× |PROBE' <<<"$out" | sed -E 's/ [0-9]+ms$//' || true
