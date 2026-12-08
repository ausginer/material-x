#!/usr/bin/env bash
# #634's feature proof runs, from the repository's root after `aube install` and
# `just _package-builds`: run.sh <engine> <label> [mutation]
#   m1: core's ControlledElement holds no states set (the #states field removed); core rebuilt.
#   m2: the ripple's isHostDisabled reads only the attribute, not the disabled state.
# Runs the witness file and button-disabled-press.browser, then restores (and rebuilds core after m1).
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; label=${2:?label}; mutation=${3:-}
root=$(pwd)
pkg="${root:?}/packages/material-x"
core="${root:?}/packages/core/src/element.ts"
ripple="${pkg:?}/src/core/animations/ripple/ripple.ts"
restore() {
  git -C "${root:?}" checkout -q -- "${core:?}" "${ripple:?}"
  if [ "$mutation" = m1 ]; then (cd "${root:?}" && aube exec nx run core:build --skipNxCache >/dev/null 2>&1); fi
}
trap restore EXIT
replace() { python3 -I -c 'import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) == 1, (p, a)
open(p, "w").write(s.replace(a, b))' "$@"; }
case "$mutation" in
  "") ;;
  m1) replace "${core:?}" '  readonly #states = this.#internals.states;
' ''
      replace "${core:?}" '  // eslint-disable-next-line @typescript-eslint/no-unused-private-class-members -- held, never read
' ''
      (cd "${root:?}" && aube exec nx run core:build --skipNxCache >/dev/null 2>&1)
      grep -q '#states' "${root:?}/packages/core/element.js" && { echo "core still holds #states"; exit 3; } ;;
  m2) replace "${ripple:?}" "host.hasAttribute('disabled') || internals(host).states.has('disabled')" "host.hasAttribute('disabled')" ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
start=$(date +%s)
out=$( (cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose \
  tests/custom-states-collected.browser.test.ts tests/button/button-disabled-press.browser.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine, $label${mutation:+ ($mutation)}: $(($(date +%s) - start)) s"
grep -E '^ +Tests |^ +× |^(AssertionError|TypeError|Error)' <<<"$out" | sed -E 's/ [0-9]+ms$//' | sort | uniq -c | sed -E 's/^ +1 /   /' || true
grep -E '✓ .*custom-states-collected' <<<"$out" | sed -E 's/^ +✓ \|[^|]*\| //' || true
