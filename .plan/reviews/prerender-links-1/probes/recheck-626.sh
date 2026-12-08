#!/usr/bin/env bash
# #612's recheck after #626, from the repository's root after `aube install --frozen-lockfile`
# and `just _package-builds`: recheck-626.sh <engine> [n626]
#   n626: packages/material-x/src/navigation/navigation-item.ts as before #626 (f5c1d6de6^),
#         so the navigation item forwards no focus() (#622).
# Runs the site's tests/rows/snapshot.node.test.ts in <engine>; the rows' global setup
# rebuilds material-x, the site and the fixture. Restores the file on exit.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; mutation=${2:-}
root=$(pwd)
file="${root:?}/packages/material-x/src/navigation/navigation-item.ts"
restore() { git -C "${root:?}" checkout -q -- "${file:?}"; }
trap restore EXIT
case "$mutation" in
  "") ;;
  n626) git -C "${root:?}" show 'f5c1d6de6^:packages/material-x/src/navigation/navigation-item.ts' > "${file:?}" ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
start=$(date +%s)
out=$( (cd "${root:?}/packages/site" && MX_TEST_ENGINES=$engine timeout 2400 aube exec just test --reporter=verbose tests/rows/snapshot.node.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine${mutation:+ ($mutation)}: $(($(date +%s) - start)) s"
grep -E '^ +Test Files |^ +Tests ' <<<"$out" || true
grep -E "^ +[✓×↓] .*PL-4: the upgrade > should keep the focus" <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ +([✓×↓]) \|[^|]*\| [^>]*> /  \1 /' || true
grep -E '^ +× ' <<<"$out" | grep -v 'PL-4: the upgrade > should keep the focus' | sed -E 's/ [0-9]+ms$//; s/^ +× \|[^|]*\| /  × /' || true
grep -E '^(AssertionError|Error)' <<<"$out" | sort | uniq -c || true
