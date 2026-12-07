#!/usr/bin/env bash
# #618's feature proof runs, from the repository's root after `aube install` and
# `just _package-builds`: run.sh <engine> <label> [m1]
#   m1: src/fab/styles/utils.ts as at 614c22266 (the four rows back).
# Runs fab.spec.browser.test.ts, link-fab.spec.browser.test.ts and the reviewer's probe, then restores.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; label=${2:?label}; mutation=${3:-}
root=$(pwd)
pkg="${root:?}/packages/material-x"
utils="${pkg:?}/src/fab/styles/utils.ts"
probe="${pkg:?}/tests/fab/reviewer-fab-label-probe.browser.test.ts"
restore() { git -C "${root:?}" checkout -q -- "${utils:?}"; rm -f "${probe:?}"; }
trap restore EXIT
cp "${root:?}/.plan/reviews/fab-label-line-height-1/probes/reviewer-fab-label-probe.browser.test.ts" "${probe:?}"
if [ "$mutation" = m1 ]; then git -C "${root:?}" show 614c22266:packages/material-x/src/fab/styles/utils.ts > "${utils:?}"; fi
start=$(date +%s)
out=$(cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --reporter=verbose \
  tests/fab/fab.spec.browser.test.ts tests/fab/link-fab.spec.browser.test.ts tests/fab/reviewer-fab-label-probe.browser.test.ts 2>&1 \
  | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine, $label${mutation:+ ($mutation)}: $(($(date +%s) - start)) s"
grep -E '^ +Test Files |^ +Tests |^ +× ' <<<"$out" | sed -E 's/ [0-9]+ms$//' || true
awk '/^PROBE$/{f=1;next} f && /^mx-/{print "  " $0; next} f{f=0}' <<<"$out"
