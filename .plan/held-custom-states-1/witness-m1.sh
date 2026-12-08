#!/usr/bin/env bash
# #627's witness under m1, from the repository's root after `aube install`:
# witness-m1.sh <engine> <runs> [m1]
#   m1: core's `#states` field removed, and core rebuilt.
# Runs, <runs> times each: each row of the witness alone, the witness file,
# and the file beside `button/button-disabled-press.browser.test.ts`. Then it
# restores element.ts from HEAD and rebuilds core. It refuses to run over an
# uncommitted element.ts, which the restore would discard.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; runs=${2:?runs}; mutation=${3:-}
root=$(pwd)
el="${root:?}/packages/core/src/element.ts"
if ! git -C "${root:?}" diff --quiet HEAD -- "${el:?}"; then
  echo "element.ts has uncommitted changes; commit them first"; exit 2
fi
build() { (cd "${root:?}/packages/core" && aube exec just build >/dev/null 2>&1); }
restore() { git -C "${root:?}" checkout -q HEAD -- "${el:?}"; build; }
trap restore EXIT
case "$mutation" in
  "") ;;
  m1) python3 -I -c 'import sys
p = sys.argv[1]
s = open(p).read()
a = "  readonly #states = this.#internals.states;\n"
assert s.count(a) == 1
open(p, "w").write(s.replace(a, ""))' "${el:?}" ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
build
file=tests/custom-states-collected.browser.test.ts
run() {
  (cd "${root:?}/packages/material-x" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose "$@" 2>&1) \
    | sed -E 's/\x1b\[[0-9;]*m//g' \
    | grep -E '^ +[✓×↓] .*#627|^ +Tests ' \
    | sed -E 's/ [0-9]+ms$//; s/^ +([✓×↓]) \|[^|]*\| [^>]*> [^>]*> /  \1 /' || true
}
echo "== $engine${mutation:+ ($mutation)}, $runs runs each"
for i in $(seq "$runs"); do
  echo "-- run $i: the text-field row alone"; run "$file" -t 'populated'
  echo "-- run $i: the ripple row alone"; run "$file" -t 'ripple'
  echo "-- run $i: the file"; run "$file"
  echo "-- run $i: beside button-disabled-press"; run "$file" tests/button/button-disabled-press.browser.test.ts
done
