#!/usr/bin/env bash
# probe.sh <engine> <label> [m7]: runs reviewer-layout-probe at the head, or with the static item's .primary as display: contents, then restores.
set -euo pipefail
engine=${1:?}; label=${2:?}; mutation=${3:-}
root=$(pwd); pkg="${root:?}/packages/material-x"; css="${pkg:?}/src/list/styles/item/static-box.styles.css"
probe="${pkg:?}/tests/list/reviewer-layout-probe.browser.test.ts"
restore() { rm -f "${probe:?}"; git -C "${root:?}" checkout -q -- "${css:?}"; }
trap restore EXIT
cp "${root:?}/.plan/reviews/list-item-slot-control-1/probes/reviewer-layout-probe.browser.test.ts" "${probe:?}"
if [ "$mutation" = m7 ]; then
  python3 -I -c 'import sys
p=sys.argv[1]; s=open(p).read(); a=".primary {\n  display: flex;"; assert s.count(a)==1; open(p,"w").write(s.replace(a,".primary {\n  display: contents;"))' "${css:?}"
fi
echo "== $engine, $label${mutation:+ ($mutation)}"
(cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose tests/list/reviewer-layout-probe.browser.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g' | grep -E "PROBE|Tests " | sed -E 's/^.*(PROBE)/\1/'
