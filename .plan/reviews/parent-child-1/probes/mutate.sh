#!/usr/bin/env bash
# The reviewer's mutation runs of #572: each mutation in one engine, then the
# sources restored. Usage, from the repository root:
#   .plan/reviews/parent-child-1/probes/mutate.sh <engine> [mutation...]
set -uo pipefail
ENGINE=${1:?engine}; shift
ROOT=$(git rev-parse --show-toplevel)
PKG="${ROOT:?}/packages/material-x"
HERE="${ROOT:?}/.plan/reviews/parent-child-1/probes"

files() {
  case $1 in
    T1-no-wait) echo tests/parent-child.browser.test.ts tests/button-group/button-group-late-switch.browser.test.ts tests/select/select-option-order.browser.test.ts tests/list/sortable-list-item-order.browser.test.ts tests/navigation/navigation-item-order.browser.test.ts ;;
    T2-no-leave) echo tests/parent-child.browser.test.ts tests/button-group/button-group-leave.browser.test.ts ;;
    T3-*|T4-*|T5-*|T6-*|T7-*) echo tests/parent-child.browser.test.ts ;;
    M-ends) echo tests/button-group/button-group.browser.test.ts tests/button-group/button-group-late-switch.browser.test.ts tests/slotted-content.browser.test.ts ;;
    M-pressed) echo tests/button-group/button-group.browser.test.ts ;;
    M-layout) echo tests/navigation/navigation-bar.browser.test.ts tests/navigation/navigation-item.browser.test.ts tests/navigation/navigation-rail.browser.test.ts ;;
    M-split-focus) echo tests/button/split-button.spec.browser.test.ts ;;
    M-group-focus) echo tests/button-group/button-group-focus.spec.browser.test.ts ;;
    R1-*|R2-*) echo tests/parent-child.browser.test.ts ;;
  esac
}

ALL=(T1-no-wait T2-no-leave T3-any-element T4-data-first T4-inline-style T5-subtree T6-focus-any T7-no-text M-ends M-pressed M-layout M-split-focus M-group-focus)
[ $# -gt 0 ] && ALL=("$@")

cd "${PKG:?}" || exit 1
for m in "${ALL[@]}"; do
  python3 "${HERE:?}/mutations.py" "${PKG:?}" "$m" || { git checkout -q -- src; continue; }
  # shellcheck disable=SC2046
  out=$(MX_TEST_ENGINES="$ENGINE" timeout 900 aube exec -- vitest run -c vitest.config.ts $(files "$m") 2>&1)
  git checkout -q -- src
  echo "== $ENGINE $m: $(sed 's/\x1b\[[0-9;]*m//g' <<<"$out" | grep -E '^ +Tests ' | sed 's/^ *//')"
  sed 's/\x1b\[[0-9;]*m//g' <<<"$out" | grep -E '^ FAIL ' | sed 's/^ FAIL  *|[^|]*| //' | sort -u
done
git status --short -- src
