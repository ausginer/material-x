#!/usr/bin/env bash
# run.sh <engine> <label> [m1]: runs reviewer-collect-probe at the head or with core's #states removed (core rebuilt), then restores.
set -euo pipefail
engine=${1:?}; label=${2:?}; mutation=${3:-}
root=$(pwd); pkg="${root:?}/packages/material-x"; core="${root:?}/packages/core/src/element.ts"
probe="${pkg:?}/tests/reviewer-collect-probe.browser.test.ts"
restore() { rm -f "${probe:?}"; git -C "${root:?}" checkout -q -- "${core:?}"; [ "$mutation" = m1 ] && (cd "${root:?}" && aube exec nx run core:build --skipNxCache >/dev/null 2>&1) || true; }
trap restore EXIT
cp "${root:?}/.plan/reviews/held-custom-states-1/probes/reviewer-collect-probe.browser.test.ts" "${probe:?}"
if [ "$mutation" = m1 ]; then
  python3 -I -c 'import sys
p=sys.argv[1]; s=open(p).read(); a="  readonly #states = this.#internals.states;\n"; assert s.count(a)==1; open(p,"w").write(s.replace(a,""))' "${core:?}"
  (cd "${root:?}" && aube exec nx run core:build --skipNxCache >/dev/null 2>&1)
  ! grep -q '#states' "${root:?}/packages/core/element.js"
fi
echo "== $engine, $label${mutation:+ ($mutation)}"
(cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose tests/reviewer-collect-probe.browser.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g' | grep -E "PROBE|Tests " | sed -E 's/^.*(PROBE)/\1/'
