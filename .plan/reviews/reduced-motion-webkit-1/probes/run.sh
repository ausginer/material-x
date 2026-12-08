#!/usr/bin/env bash
# #617's feature proof runs, from the repository's root after `aube install` and
# `just _package-builds`: run.sh <engine> <label> [m1]
#   m1: useCore.ts without the reduced-motion listener (the repair removed).
# Runs the unit's five test files and the reviewer's probe, then restores.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; label=${2:?label}; mutation=${3:-}
root=$(pwd)
pkg="${root:?}/packages/material-x"
core="${pkg:?}/src/core/utils/useCore.ts"
probe="${pkg:?}/tests/reviewer-stale-duration-probe.browser.test.ts"
restore() { git -C "${root:?}" checkout -q -- "${core:?}"; rm -f "${probe:?}"; }
trap restore EXIT
cp "${root:?}/.plan/reviews/reduced-motion-webkit-1/probes/reviewer-stale-duration-probe.browser.test.ts" "${probe:?}"
if [ "$mutation" = m1 ]; then
  python3 -I - "${core:?}" <<'PY'
import sys
p = sys.argv[1]; s = open(p).read()
old = "    hostSheet.insertRule(':host{}');\n    hostSheet.deleteRule(0);\n"
assert s.count(old) == 1
open(p, 'w').write(s.replace(old, ''))
PY
fi
start=$(date +%s)
out=$(cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --reporter=verbose \
  tests/loading-indicator/loading-indicator.browser.test.ts \
  tests/progress-indicator/linear-progress-indicator.browser.test.ts \
  tests/progress-indicator/circular-progress-indicator.browser.test.ts \
  tests/select/select-motion.browser.test.ts tests/switch/switch-motion.browser.test.ts \
  tests/reviewer-stale-duration-probe.browser.test.ts 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine, $label${mutation:+ ($mutation)}: $(($(date +%s) - start)) s"
grep -E '^ +Test Files |^ +Tests |^ +× |PROBE' <<<"$out" | sed -E 's/ [0-9]+ms$//' || true
grep -E '^ +[✓×↓] .*#401' <<<"$out" | sed -E 's/ [0-9]+ms$//' || true
