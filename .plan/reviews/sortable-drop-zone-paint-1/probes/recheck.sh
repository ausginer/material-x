#!/usr/bin/env bash
# #623's recheck runs, from the repository's root: recheck.sh <engine> <label> [mutation] [slow]
#   mutation: as in run.sh (hidden or late), or none.
#   slow:     the first frame after `reorder` lasts 150 ms: a callback registered before
#             commitLater's busy-waits, so the row reads a frame longer than PENDING.
# run.sh restores the test file on exit.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; label=${2:?label}; mutation=${3:-}; slow=${4:-}
here=$(cd "$(dirname "$0")" && pwd)
test="$(pwd)/packages/material-x/tests/list/sortable-list.browser.test.ts"
if [ "$slow" = slow ]; then
  python3 -I -c 'import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) == 1, (p, a)
open(p, "w").write(s.replace(a, b))' "${test:?}" \
    "      const { item, next } = event as ReorderEvent;
      const start = performance.now();" \
    "      const { item, next } = event as ReorderEvent;
      requestAnimationFrame(() => {
        const busy = performance.now();
        while (performance.now() - busy < 150);
      });
      const start = performance.now();"
fi
"${here:?}/run.sh" "$engine" "$label${slow:+, slow first frame}" head "$mutation"
