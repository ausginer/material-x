#!/usr/bin/env bash
# #614's second recheck (#611 r2), from the repository's root after `aube install`
# and `just _package-builds`: recheck2.sh <engine> <label> [mutation] [probes]
#   main:     useChildren.ts as at afa7232ef.         r1:       useChildren.ts as at 33341b195.
#   upgrade:  the read's customElements.upgrade() loop put back.
#   silent:   the parent doesn't listen for the announcement.
#   noappend: the connected group gives an announced member no end.
#   noqueue:  a join by announcement queues no read.
#   noorder:  a target that precedes the last child joins alone too, appended at the end.
#   nocopy:   a join by announcement appends to the array that update and callers were given.
#   probes:   "probes" adds the linear and nested probes; "mechanism" adds the mechanism probe;
#             "wide" adds tests/button, button-group, list, select and navigation.
#             "sortable" adds tests/list/sortable-list.browser.test.ts.
# Runs the first-frame and both parent-child files, then restores.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; label=${2:?label}; mutation=${3:-}; withprobes=${4:-}
root=$(pwd)
pkg="${root:?}/packages/material-x"
file="${pkg:?}/src/core/utils/useChildren.ts"
group="${pkg:?}/src/button-group/connected-button-group.ts"
dir="${root:?}/.plan/reviews/group-corner-first-frame-1/probes"
probes=()
[ "$withprobes" = probes ] && probes=(reviewer-linear-probe.browser.test.ts reviewer-nested-probe.browser.test.ts)
[ "$withprobes" = mechanism ] && probes=(reviewer-mechanism-probe.browser.test.ts)
wide=()
[ "$withprobes" = wide ] && wide=(tests/button tests/button-group tests/list tests/select tests/navigation)
[ "$withprobes" = sortable ] && wide=(tests/list/sortable-list.browser.test.ts)
restore() { git -C "${root:?}" checkout -q -- "${file:?}" "${group:?}"; for p in "${probes[@]}"; do rm -f "${pkg:?}/tests/${p:?}"; done; }
trap restore EXIT
for p in "${probes[@]}"; do cp "${dir:?}/$p" "${pkg:?}/tests/$p"; done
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
  noappend) replace "${group:?}" '      (member) => {
        if (!member.hidden) {' '      (member) => {
        if (member.hidden === null) {' ;;
  noqueue) replace "${file:?}" '      if (!queued) {
        queued = true;' '      if (queued) {
        queued = true;' ;;
  noorder) replace "${file:?}" '        last &&
        last.compareDocumentPosition(child) !== Node.DOCUMENT_POSITION_FOLLOWING' '        last &&
        !last.isConnected' ;;
  nocopy) replace "${file:?}" '      if (shared) {
        children = [...children];' '      if (shared && !shared) {
        children = [...children];' ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
start=$(date +%s)
out=$( (cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose \
  tests/button-group/button-group-first-frame.browser.test.ts tests/parent-child.browser.test.ts \
  tests/parent-child-sequences.browser.test.ts "${probes[@]/#/tests/}" "${wide[@]}" 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine, $label${mutation:+ ($mutation)}: $(($(date +%s) - start)) s, loadavg $(cut -d' ' -f1 /proc/loadavg)"
grep -E '^ +Test Files |^ +Tests |^ +× |^(AssertionError|Error)' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ +× \|[^|]*\| /  × /' | sort | uniq -c | sed -E 's/^ +1 /   /' || true
awk '/^PROBE /{print "  " $0; f=1; next} f && /^mx-/{print "  " $0; next} f{f=0}' <<<"$out"
