#!/usr/bin/env bash
# Witnesses of the feature proof's remediation (reviewer-1, reviewer-2), from
# the worktree's root on a clean tree:
#   remediation-witnesses.sh no-visitor   the sweep in Chromium without the visitor
#   remediation-witnesses.sh select N     the select's rows in WebKit, N runs
#   remediation-witnesses.sh sweep ENGINE the sweep and the select's rows, unmutated
set -uo pipefail
root=$(git rev-parse --show-toplevel)
plugin="${root:?}/packages/vite-custom-element-assets"
mx="${root:?}/packages/material-x"
filter() { sed -E 's/\x1b\[[0-9;]*m//g' | grep -E '^ +(Test Files|Tests) |^ +× ' | sed -E 's/ [0-9]+ms$//'; }
run() { (cd "${mx:?}" && MX_TEST_ENGINES=$1 aube exec vitest run --project 'browser*' "${@:2}" 2>&1); }
echo "== $* at $(git -C "${root:?}" rev-parse --short HEAD)"
case "${1:?}" in
  no-visitor)
    trap 'git -C "${root:?}" checkout -q HEAD -- packages/vite-custom-element-assets/src; (cd "${plugin:?}" && aube exec just build >/dev/null 2>&1)' EXIT
    sed -i '/createMotionVisitor(fileName, options?.motionMultiplier),/d' "${plugin:?}/src/css/transform.ts"
    git -C "${root:?}" diff --stat HEAD -- packages/vite-custom-element-assets/src
    (cd "${plugin:?}" && aube exec just build >/dev/null 2>&1)
    run chromium tests/reduced-motion.browser.test.ts | filter | grep -iE 'checkbox|Tests ' ;;
  select)
    pass=0
    for i in $(seq "${2:?}"); do
      out=$(run webkit tests/select/select-motion.browser.test.ts | filter)
      if grep -q '3 passed' <<< "$out"; then pass=$((pass + 1)); else echo "run $i:"; echo "$out"; fi
    done
    echo "passed $pass of $2" ;;
  sweep)
    run "${2:?}" tests/reduced-motion.browser.test.ts tests/select/select-motion.browser.test.ts | filter ;;
esac
