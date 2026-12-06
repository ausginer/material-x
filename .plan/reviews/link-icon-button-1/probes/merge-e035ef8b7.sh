#!/usr/bin/env bash
# #546's merge of main at e035ef8b7 (42927d45e) and the traits baseline that
# 61e195217 regenerates, read at e21b71821. Run from the root of a clean
# worktree at the reviewed head, one engine at a time. The affected files run
# unmutated in Chromium; the snapshot mutation runs in the three engines and is
# restored from HEAD. Output: ../checks/merge-e035ef8b7.txt.
set -uo pipefail
root="$(git rev-parse --show-toplevel)"
mx="${root:?}/packages/material-x"
snapshot="tests/__snapshots__/traits-baseline.json"
FILES="tests/traits-baseline.browser.test.ts tests/axe.browser.test.ts tests/press-target.browser.test.ts tests/button/link-icon-button.browser.test.ts tests/button/link-icon-button.spec.browser.test.ts tests/fab/link-fab.browser.test.ts tests/fab/link-fab.spec.browser.test.ts"

restore() { git -C "${root:?}" checkout HEAD -- "packages/material-x/${snapshot:?}"; }
trap restore EXIT

run() { # engine, label, files...
  local engine="$1" label="$2"; shift 2
  echo "## ${label} (${engine})"
  (cd "${mx:?}" && MX_TEST_ENGINES="$engine" aube exec just test "$@" 2>&1) \
    | sed 's/\x1b\[[0-9;]*m//g' \
    | grep -E '^ (FAIL|✓|×)|Test Files|      Tests |AssertionError|^\s+[-+] +"SearchViewLike"' | head -20
  echo
}

echo "# head: $(git -C "${root:?}" rev-parse --short HEAD)"
run chromium "unmutated: the affected files" $FILES

# The snapshot without the "SearchViewLike" key that 61e195217 adds to the
# first link form's entry: the traits row must fail in each engine.
for engine in chromium firefox webkit; do
  line=$(grep -n '"SearchViewLike": false' "${mx:?}/${snapshot:?}" | awk -F: '$1 > 2540 && $1 < 2560 {print $1}')
  sed -i "${line:?}d" "${mx:?}/${snapshot:?}"
  run "$engine" "M1: snapshot line ${line} removed" tests/traits-baseline.browser.test.ts
  restore
done
