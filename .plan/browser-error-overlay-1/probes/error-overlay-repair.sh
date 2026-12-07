#!/usr/bin/env bash
# #598's witness on the repair: from a checkout's root, after `aube install`
# and the builds of the two Vite plugins, the macros, core and tproc. It runs
# material-x's tests/core/elements and tests/switch from the root, in the
# engine given, without the error and then with a syntax error appended to
# packages/material-x/src/checkbox/checkbox.ts, and restores the file.
#
#   .plan/browser-error-overlay-1/probes/error-overlay-repair.sh chromium
set -euo pipefail
engine=${1:?chromium, firefox or webkit}
src=packages/material-x/src/checkbox/checkbox.ts
dir=$(mktemp -d)

restore() {
  git checkout -q -- "${src:?}"
  rm -rf "${dir:?}"
}
trap restore EXIT

run() {
  local label=$1 log="${dir:?}/$1.log" start code
  start=$(date +%s)
  set +e
  MX_TEST_ENGINES=$engine timeout 600 aube exec vitest run --reporter=verbose \
    packages/material-x/tests/core/elements packages/material-x/tests/switch >"$log" 2>&1
  code=$?
  set -e
  echo "$engine, $label: exit $code after $(($(date +%s) - start)) s"
  grep -E 'Test Files|Tests ' "$log" | sed 's/^ */  /' || true
  grep -E '^ +(FAIL|×) ' "$log" | sed -E 's/ [0-9]+ms$//; s/^ */  /' | sort -u || true
  echo "  overlay lines: $(grep -c 'vite-error-overlay' "$log" || true)"
}

run 'without the error'
printf '\nexport const broken = ;\n' >>"$src"
run 'with the error'
