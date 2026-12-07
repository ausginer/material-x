#!/usr/bin/env bash
# #611 r1's witnesses, from the repository's root after `aube install` and a
# build of @ydinjs/core, with useChildren.ts committed:
#   witnesses.sh <engine> [main|upgrade|silent]
#   main:    packages/material-x/src/core/utils/useChildren.ts as at afa7232ef.
#   upgrade: the read's `customElements.upgrade()` loop, as at d987e1a58, put back.
#   silent:  the parent doesn't listen for the announcement.
# Runs the first-frame rows and the parent-child rows, then restores
# useChildren.ts from HEAD. It refuses to run over an uncommitted
# useChildren.ts, which the restore would discard.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; mutation=${2:-}
root=$(pwd)
file="${root:?}/packages/material-x/src/core/utils/useChildren.ts"
if ! git -C "${root:?}" diff --quiet HEAD -- "${file:?}"; then
  echo "useChildren.ts has uncommitted changes; commit them first"; exit 2
fi
restore() { git -C "${root:?}" checkout -q HEAD -- "${file:?}"; }
trap restore EXIT
replace() { python3 -I -c 'import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) == 1, (p, a)
open(p, "w").write(s.replace(a, b))' "$@"; }
case "$mutation" in
  "") ;;
  main) git -C "${root:?}" show afa7232ef:packages/material-x/src/core/utils/useChildren.ts > "${file:?}" ;;
  upgrade) replace "${file:?}" '    const assigned = slot.assignedElements();
' '    const assigned = slot.assignedElements();

    for (const element of assigned) {
      if (!element.matches(":defined")) {
        customElements.upgrade(element);
      }
    }
' ;;
  silent) replace "${file:?}" '  slot.addEventListener(CHILD_CONNECTED, read, { capture: true });
' '  void CHILD_CONNECTED;
' ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
out=$( (cd "${root:?}/packages/material-x" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose \
  tests/button-group/button-group-first-frame.browser.test.ts tests/parent-child.browser.test.ts \
  tests/parent-child-sequences.browser.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine${mutation:+ ($mutation)}"
grep -E '^ +Test Files |^ +Tests |^ +× ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ +× \|[^|]*\| /  × /' || true
