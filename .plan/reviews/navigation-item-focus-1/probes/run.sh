#!/usr/bin/env bash
# #626's feature proof runs, from the repository's root after `aube install` and
# `just _package-builds`: run.sh <engine> <label> [mutation]
#   m1: navigation-item.ts registers no control (the useFocusForwarding call removed).
#   m2: navigation-item.ts doesn't compose FocusForwarding (the call stays).
#   m3: navigation-item.ts registers its .indicator, not its anchor.
# Runs the item's file, the trait's file and the traits baseline, then restores.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; label=${2:?label}; mutation=${3:-}
root=$(pwd)
pkg="${root:?}/packages/material-x"
src="${pkg:?}/src/navigation/navigation-item.ts"
restore() { git -C "${root:?}" checkout -q -- "${src:?}"; }
trap restore EXIT
replace() { python3 -I -c 'import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) == 1, (p, a)
open(p, "w").write(s.replace(a, b))' "$@"; }
case "$mutation" in
  "") ;;
  m1) replace "${src:?}" '    useFocusForwarding(this, anchor);
' '' ;;
  m2) replace "${src:?}" '[typeof Linkable, typeof Selectable, typeof FocusForwarding]' '[typeof Linkable, typeof Selectable]' ;;
  m3) replace "${src:?}" 'useFocusForwarding(this, anchor);' 'useFocusForwarding(this, indicator);' ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
out=$( (cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose \
  tests/navigation/navigation-item.browser.test.ts tests/core/traits/focus-forwarding.browser.test.ts \
  tests/traits-baseline.browser.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine, $label${mutation:+ ($mutation)}"
grep -E '^ +Tests |^ +× |^(AssertionError|TypeError|Error)' <<<"$out" | sed -E 's/ [0-9]+ms$//' | sort -u || true
