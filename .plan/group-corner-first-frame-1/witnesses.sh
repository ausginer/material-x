#!/usr/bin/env bash
# #611 r2's witnesses, from the repository's root after `aube install` and a
# build of @ydinjs/core, with the mutated files committed:
#   witnesses.sh <engine> [main|r1|upgrade|silent|noappend]
#   main:     packages/material-x/src/core/utils/useChildren.ts as at afa7232ef.
#   r1:       useChildren.ts as at 33341b195, where each announcement reads the slot.
#   upgrade:  a `customElements.upgrade()` loop over the assigned elements,
#             as at d987e1a58, put back in the read.
#   silent:   the parent doesn't listen for the announcement.
#   noappend: the connected group gives a member that joins by announcement
#             no end; its ends move only at the read that the join queues.
# Runs the first-frame rows and the parent-child rows, then restores the
# mutated files from HEAD. It refuses to run over uncommitted changes to them,
# which the restore would discard.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; mutation=${2:-}
root=$(pwd)
src="${root:?}/packages/material-x/src"
file="${src:?}/core/utils/useChildren.ts"
group="${src:?}/button-group/connected-button-group.ts"
if ! git -C "${root:?}" diff --quiet HEAD -- "${file:?}" "${group:?}"; then
  echo "useChildren.ts or connected-button-group.ts has uncommitted changes; commit them first"; exit 2
fi
restore() { git -C "${root:?}" checkout -q HEAD -- "${file:?}" "${group:?}"; }
trap restore EXIT
replace() { python3 -I -c 'import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) == 1, (p, a)
open(p, "w").write(s.replace(a, b))' "$@"; }
case "$mutation" in
  "") ;;
  main) git -C "${root:?}" show afa7232ef:packages/material-x/src/core/utils/useChildren.ts > "${file:?}" ;;
  r1) git -C "${root:?}" show 33341b195:packages/material-x/src/core/utils/useChildren.ts > "${file:?}" ;;
  upgrade) replace "${file:?}" '    // Only an element of class `C` registers in `receivers`.
' '    for (const element of slot.assignedElements()) {
      if (!element.matches(":defined")) {
        customElements.upgrade(element);
      }
    }

    // Only an element of class `C` registers in `receivers`.
' ;;
  silent) replace "${file:?}" '    CHILD_CONNECTED,
    (event) => {' '    `${CHILD_CONNECTED}-silent`,
    (event) => {' ;;
  noappend) replace "${group:?}" '        if (!member.hidden) {
          last = moveEnd(' '        if (!member.hidden && member.isConnected === false) {
          last = moveEnd(' ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
out=$( (cd "${root:?}/packages/material-x" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose \
  tests/button-group/button-group-first-frame.browser.test.ts tests/parent-child.browser.test.ts \
  tests/parent-child-sequences.browser.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine${mutation:+ ($mutation)}"
grep -E '^ +Test Files |^ +Tests |^ +× ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ +× \|[^|]*\| /  × /' || true
