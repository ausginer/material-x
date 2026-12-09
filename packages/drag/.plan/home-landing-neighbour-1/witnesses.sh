#!/usr/bin/env bash
# #632's witnesses for `drag:DRD-75` property 2, from the repository's root after
# `aube install`, with operation.ts committed:
#   witnesses.sh <engine> [main|base|either]
#   main:   packages/drag/src/sortable/operation.ts as at ac309bf46.
#   base:   operation.ts as at 1a39fad2c, the `main` that the branch merged
#           last, without the `try`.
#   either: the head's operation.ts, and a home landing is also skipped when
#           its gap's other neighbor has left the placeholder's list.
# Runs the #632 rows of drag's landing and displacement files, then restores
# operation.ts from HEAD. It refuses to run over an uncommitted operation.ts,
# which the restore would discard.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; mutation=${2:-}
root=$(pwd)
op="${root:?}/packages/drag/src/sortable/operation.ts"
if ! git -C "${root:?}" diff --quiet HEAD -- "${op:?}"; then
  echo "operation.ts has uncommitted changes; commit them first"; exit 2
fi
restore() { git -C "${root:?}" checkout -q HEAD -- "${op:?}"; }
trap restore EXIT
case "$mutation" in
  "") ;;
  main) git -C "${root:?}" show ac309bf46:packages/drag/src/sortable/operation.ts > "${op:?}" ;;
  base) git -C "${root:?}" show 1a39fad2c:packages/drag/src/sortable/operation.ts > "${op:?}" ;;
  either)
    perl -0pi -e 's/(\n    \/\/ An accepted item, and one that left the collection)/\n    const { before, after } = this.#home;\n    if (\n      recovery !== RECOVERY_DESTINATION &&\n      [before, after].some(\n        (neighbor) => neighbor && neighbor.parentNode !== placeholder.parentNode,\n      )\n    ) {\n      return undefined;\n    }\n$1/ or die' "${op:?}" ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
git -C "${root:?}" diff --stat HEAD -- "${op:?}"
out=$( (cd "${root:?}/packages/drag" && MX_TEST_ENGINES=$engine aube exec vitest run --reporter=verbose -t '#632' \
  tests/landing.browser.test.ts tests/displacement.browser.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine${mutation:+ ($mutation)}"
grep -E '^ +Test Files |^ +Tests |^ +[✓×] ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ +([✓×]) \|[^|]*\| [^>]*> [^>]*> /  \1 /' || true
