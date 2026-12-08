#!/usr/bin/env bash
# #634's recheck runs, from the repository's root after `aube install` and
# `just _package-builds`: recheck.sh <engine> <runs> [m1] [g0]
#   m1: core's ControlledElement holds no states set (the #states field removed); core rebuilt.
#   g0: the requestGC command returns without asking Playwright for a collection.
# Each run: the witness file alone, then beside button-disabled-press.browser. Restores
# (and rebuilds core after m1) on exit.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; runs=${2:?runs}; shift 2
m1=; g0=
for m in "$@"; do case "$m" in m1) m1=1 ;; g0) g0=1 ;; *) echo "unknown mutation $m"; exit 2 ;; esac; done
root=$(pwd)
pkg="${root:?}/packages/material-x"
core="${root:?}/packages/core/src/element.ts"
mem="${pkg:?}/tests/support/memory-commands.node.ts"
build() { (cd "${root:?}" && aube exec nx run core:build --skipNxCache >/dev/null 2>&1); }
restore() { git -C "${root:?}" checkout -q -- "${core:?}" "${mem:?}"; if [ -n "$m1" ]; then build; fi; }
trap restore EXIT
replace() { python3 -I -c 'import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) == 1, (p, a)
open(p, "w").write(s.replace(a, b))' "$@"; }
if [ -n "$m1" ]; then
  replace "${core:?}" '  readonly #states = this.#internals.states;
' ''
  replace "${core:?}" '  // eslint-disable-next-line @typescript-eslint/no-unused-private-class-members -- held, never read
' ''
  build
  if grep -q '#states' "${root:?}/packages/core/element.js"; then echo "core still holds #states"; exit 3; fi
fi
if [ -n "$g0" ]; then replace "${mem:?}" '    await page.requestGC();' '    void page;'; fi
file=tests/custom-states-collected.browser.test.ts
run() {
  (cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose "$@" 2>&1) \
    | sed -E 's/\x1b\[[0-9;]*m//g' \
    | grep -E '^ +[✓×↓] .*#627|^ +Tests |^(AssertionError|Error)' \
    | sed -E 's/ [0-9]+ms$//; s/^ +([✓×↓]) \|[^|]*\| [^>]*> [^>]*> /  \1 /' || true
}
echo "== $engine${m1:+, m1}${g0:+, g0}, $runs runs"
for i in $(seq "$runs"); do
  echo "-- run $i: the file alone"; run "$file"
  echo "-- run $i: beside button-disabled-press"; run "$file" tests/button/button-disabled-press.browser.test.ts
done
