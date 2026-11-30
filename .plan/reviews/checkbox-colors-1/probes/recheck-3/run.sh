#!/usr/bin/env bash
# run.sh <worktree> <engine> <label> [vitest args...]: runs the spec file in one engine and prints FAIL/summary lines.
set -uo pipefail
wt=${1:?}; engine=${2:?}; label=${3:?}; shift 3
echo "== $label ($engine)"
cd "${wt:?}/packages/material-x"
MX_TEST_ENGINES=$engine aube exec just test tests/checkbox/checkbox.spec.browser.test.ts "$@" 2>&1 \
  | sed 's/\x1b\[[0-9;]*m//g' | grep -E '^ +(×|✗) |FAIL |^ +Tests |AssertionError|Error: ' | sed 's/^ */  /' | sort -u
