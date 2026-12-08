#!/usr/bin/env bash
# #614's recheck runs, from the repository's root after `aube install` and
# `just _package-builds`: recheck.sh <engine> <label> [main|upgrade|silent|bubble]
#   main:    useChildren.ts as at afa7232ef (main, before #614).
#   upgrade: the read's customElements.upgrade() loop put back, as at d987e1a58 (without the scale probe).
#   silent:  the parent doesn't listen for the announcement.
#   bubble:  the parent listens in the bubble phase, not in capture.
# Runs the first-frame and parent-child files, the feature proof's probe and the scale probe, then restores.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; label=${2:?label}; mutation=${3:-}
root=$(pwd)
pkg="${root:?}/packages/material-x"
file="${pkg:?}/src/core/utils/useChildren.ts"
probes=(reviewer-upgrade-probe.browser.test.ts reviewer-scale-probe.browser.test.ts)
# With the upgrade loop back, each of the scale probe's reads walks every child, and it runs for minutes.
[ "$mutation" = upgrade ] && probes=(reviewer-upgrade-probe.browser.test.ts)
restore() { git -C "${root:?}" checkout -q -- "${file:?}"; for p in "${probes[@]}"; do rm -f "${pkg:?}/tests/$p"; done; }
trap restore EXIT
for p in "${probes[@]}"; do cp "${root:?}/.plan/reviews/group-corner-first-frame-1/probes/$p" "${pkg:?}/tests/$p"; done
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
  silent) replace "${file:?}" '  slot.addEventListener(CHILD_CONNECTED, read, { capture: true });' '  void CHILD_CONNECTED;' ;;
  bubble) replace "${file:?}" '  slot.addEventListener(CHILD_CONNECTED, read, { capture: true });' '  slot.addEventListener(CHILD_CONNECTED, read);' ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
start=$(date +%s)
out=$( (cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose \
  tests/button-group/button-group-first-frame.browser.test.ts tests/parent-child.browser.test.ts \
  tests/parent-child-sequences.browser.test.ts "${probes[@]/#/tests/}" 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine, $label${mutation:+ ($mutation)}: $(($(date +%s) - start)) s"
grep -E '^ +Test Files |^ +Tests |^ +× ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ +× \|[^|]*\| /  × /' || true
grep -E '^PROBE (order|innerHTML)' <<<"$out" | sed 's/^/  /'
awk '/^PROBE$/{f=1;next} f && /^mx-/{print "  " $0; next} f{f=0}' <<<"$out"
