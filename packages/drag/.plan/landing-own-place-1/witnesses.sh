#!/usr/bin/env bash
# #276's witnesses for `drag:DRF-56` property 1, from the repository's root after
# `aube install`, with operation.ts committed: witnesses.sh <engine> [main]
#   main: packages/drag/src/sortable/operation.ts as at de4f4ed88, the base.
# Builds the package (the consumer project runs the built output), runs the
# #276 rows of drag's landing file, then restores operation.ts from HEAD and
# builds again. It refuses to run over an uncommitted operation.ts, which the
# restore would discard.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; mutation=${2:-}
root=$(pwd)
drag="${root:?}/packages/drag"
op="${drag:?}/src/sortable/operation.ts"
if ! git -C "${root:?}" diff --quiet HEAD -- "${op:?}"; then
  echo "operation.ts has uncommitted changes; commit them first"; exit 2
fi
build() { (cd "${drag:?}" && aube exec just build >/dev/null 2>&1); }
restore() { git -C "${root:?}" checkout -q HEAD -- "${op:?}"; build; }
trap restore EXIT
case "$mutation" in
  "") ;;
  main) git -C "${root:?}" show de4f4ed88:packages/drag/src/sortable/operation.ts > "${op:?}" ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
build
out=$( (cd "${drag:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --reporter=verbose -t '#276' \
  tests/landing.browser.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine${mutation:+ ($mutation)}"
grep -E '^ +Test Files |^ +Tests |^ +[✓×] ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ +([✓×]) \|([^|]*)\| [^>]*> [^>]*> /  \1 \2: /' || true
grep -E '^AssertionError' <<<"$out" | sort | uniq -c || true
