#!/usr/bin/env bash
# #614's feature proof runs, from the repository's root after `aube install` and
# `just _package-builds`: run.sh <engine> <label> [m1]
#   label names the run; m1 reverts useChildren.ts to e2d372ee9's (the repair removed).
# Runs the witness file and the reviewer's probe in the engine given, then restores.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; label=${2:?label}; mutation=${3:-}
root=$(pwd)
pkg="${root:?}/packages/material-x"
children="${pkg:?}/src/core/utils/useChildren.ts"
probe="${pkg:?}/tests/reviewer-upgrade-probe.browser.test.ts"
restore() { git -C "${root:?}" checkout -q -- "${children:?}"; rm -f "${probe:?}"; }
trap restore EXIT
cp "${root:?}/.plan/reviews/group-corner-first-frame-1/probes/reviewer-upgrade-probe.browser.test.ts" "${probe:?}"
if [ "$mutation" = m1 ]; then git -C "${root:?}" show e2d372ee9:packages/material-x/src/core/utils/useChildren.ts > "${children:?}"; fi
start=$(date +%s)
out=$(cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --reporter=verbose \
  tests/button-group/button-group-first-frame.browser.test.ts tests/reviewer-upgrade-probe.browser.test.ts 2>&1 \
  | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine, $label${mutation:+ ($mutation)}: $(($(date +%s) - start)) s"
grep -E '^ +Tests |^ +[✓×] |PROBE|^\+ +"' <<<"$out" | sed -E 's/ [0-9]+ms$//' | grep -v '^ *✓ .*reviewer probe' || true
