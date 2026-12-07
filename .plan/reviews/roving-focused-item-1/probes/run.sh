#!/usr/bin/env bash
# #616's feature proof runs, from the repository's root after `aube install` and
# `just _package-builds`: run.sh <engine> <label> [m1]
#   m1: packages/core/src/controllers/useRovingTabindex.ts as at e2d372ee9, with core rebuilt.
#   m2: the repair's `focused` getter returns no item, with core rebuilt.
# Runs #554's rows of button-group.browser.test.ts and the reviewer's probe, then
# restores the source and rebuilds core.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; label=${2:?label}; mutation=${3:-}
root=$(pwd)
pkg="${root:?}/packages/material-x"
roving="${root:?}/packages/core/src/controllers/useRovingTabindex.ts"
probe="${pkg:?}/tests/button-group/reviewer-roving-probe.browser.test.ts"
build() { (cd "${root:?}/packages/core" && aube exec just build >/dev/null 2>&1); }
restore() { git -C "${root:?}" checkout -q -- "${roving:?}"; rm -f "${probe:?}"; [ -n "$mutation" ] && build || true; }
trap restore EXIT
cp "${root:?}/.plan/reviews/roving-focused-item-1/probes/reviewer-roving-probe.browser.test.ts" "${probe:?}"
if [ "$mutation" = m1 ]; then
  git -C "${root:?}" show e2d372ee9:packages/core/src/controllers/useRovingTabindex.ts > "${roving:?}"
  build
elif [ "$mutation" = m2 ]; then
  python3 -I - "${roving:?}" <<'PY2'
import sys
p = sys.argv[1]; s = open(p).read()
old = "    return this.#items.find((item) => item.matches(':focus-within'));"
assert s.count(old) == 1
open(p, 'w').write(s.replace(old, "    return this.#items.find(() => false);"))
PY2
  build
fi
start=$(date +%s)
out=$(cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --reporter=verbose \
  tests/button-group/reviewer-roving-probe.browser.test.ts tests/button-group/button-group.browser.test.ts -t '#554|reviewer probe' 2>&1 \
  | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine, $label${mutation:+ ($mutation)}: $(($(date +%s) - start)) s"
grep -E '^ +Tests |^ +[✓×] .*(#554|reviewer)|PROBE|Error' <<<"$out" | sed -E 's/ [0-9]+ms$//' | grep -v 'reviewer probe' || true
grep -E 'PROBE' <<<"$out" >/dev/null || grep -E 'Error' <<<"$out" | head -5
