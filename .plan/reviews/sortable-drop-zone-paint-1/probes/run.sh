#!/usr/bin/env bash
# #623's feature proof runs, from the repository's root after `aube install` and
# `just _package-builds`: run.sh <engine> <label> [rows] [mutation] [repeats]
#   rows:     head (the branch's sortable-list.browser.test.ts) or base (the file at 614c22266).
#   mutation: hidden: the drop zone has no fill (main.styles.css).
#             late:   useSortable.ts hides the drop zone 50 ms after `reorder`, while the commit is pending.
#   repeats:  each drop-zone row runs this many times (a `repeats` option added for the run).
# Runs the file's "mx-sortable-list drop zone" rows, then restores.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; label=${2:?label}; rows=${3:-head}; mutation=${4:-}; repeats=${5:-1}
root=$(pwd)
pkg="${root:?}/packages/material-x"
test="${pkg:?}/tests/list/sortable-list.browser.test.ts"
css="${pkg:?}/src/list/styles/sortable/main.styles.css"
src="${pkg:?}/src/list/useSortable.ts"
restore() { git -C "${root:?}" checkout -q -- "${test:?}" "${css:?}" "${src:?}"; }
trap restore EXIT
replace() { python3 -I -c 'import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) >= 1, (p, a)
open(p, "w").write(s.replace(a, b))' "$@"; }
[ "$rows" = base ] && git -C "${root:?}" show 614c22266:packages/material-x/tests/list/sortable-list.browser.test.ts > "${test:?}"
if [ "$repeats" != 1 ]; then
  replace "${test:?}" "describe('mx-sortable-list drop zone', () => {" "describe('mx-sortable-list drop zone', { repeats: $repeats }, () => {"
fi
case "$mutation" in
  "") ;;
  hidden) replace "${css:?}" '  background-color: var(--_drop-zone-color);' '  background-color: transparent;' ;;
  late) replace "${src:?}" '      return next.wait(signal);' '      setTimeout(() => toggleState(internals(host), COMMAND_STATE, true), 50);
      return next.wait(signal);' ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
start=$(date +%s)
out=$( (cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose \
  tests/list/sortable-list.browser.test.ts -t 'mx-sortable-list drop zone' 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine, $label: rows $rows${mutation:+, $mutation}${repeats:+, repeats $repeats}: $(($(date +%s) - start)) s, loadavg $(cut -d' ' -f1 /proc/loadavg)"
grep -E '^ +Tests |^ +× |AssertionError' <<<"$out" | sed -E 's/ [0-9]+ms( \(repeat x[0-9]+\))?$//; s/^ +× \|[^|]*\| [^>]*> [^>]*> /  × /' | sort | uniq -c | sed -E 's/^ +1 /   /' || true
