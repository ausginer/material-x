#!/usr/bin/env bash
# Usage: mutate.sh <engine> <mutation> ; runs in /workspaces/worktrees/h
set -uo pipefail
ENGINE="${1:?}"; MUT="${2:?}"
ROOT=/workspaces/worktrees/h/packages
LIFT="${ROOT:?}/drag/src/lift.ts"
SORT_CSS="${ROOT:?}/material-x/src/list/styles/sortable/main.styles.css"
restore() { git -C /workspaces/worktrees/h checkout -- packages/drag/src/lift.ts packages/material-x/src/list/styles/sortable/main.styles.css; }
trap restore EXIT
drag_rebuild=0
case "$MUT" in
  none) ;;
  all-copied) sed -i 's/if (promotedValues\[i\] !== values\[i\]) {/if (true || promotedValues[i] !== values[i]) {/' "$LIFT"; drag_rebuild=1;;
  no-copy) sed -i 's/if (promotedValues\[i\] !== values\[i\]) {/if (false \&\& promotedValues[i] !== values[i]) {/' "$LIFT"; drag_rebuild=1;;
  transition-none) sed -i "s/visual.style.transition = transition;/visual.style.transition = 'none';/" "$LIFT"; drag_rebuild=1;;
  whole-list) sed -i "s/visual.style.transition = transition;/void transition;/" "$LIFT"; drag_rebuild=1;;
  split-plain) sed -i 's#^const LIST_SEPARATOR = .*#const LIST_SEPARATOR = /,\\s*/u;#' "$LIFT"; drag_rebuild=1;;
  no-repeat) sed -i 's/list\[i % list.length\]/list[i]/' "$LIFT"; drag_rebuild=1;;
  list-rule) cat >> "$SORT_CSS" <<'CSS'

:host(:not(:state(command))) ::slotted(mx-list-item:state(drag)) {
  background-color: var(
    --md-list-item-container-color,
    var(--_container-color)
  ) !important;
  color: var(--_label-text-color) !important;
}
CSS
  ;;
  *) echo "unknown mutation"; exit 2;;
esac
echo "== $ENGINE $MUT"; git -C /workspaces/worktrees/h diff --stat | tail -1
if [ "$drag_rebuild" = 1 ] || [ "$MUT" = none ]; then (cd "$ROOT/drag" && aube exec just build >/dev/null 2>&1) || echo "DRAG BUILD FAILED"; fi
summ() { sed 's/\x1b\[[0-9;]*m//g' | grep -aE "Test Files|Tests  | FAIL |Error:" | sed 's/\x1b\[[0-9;]*m//g' | sort -u; }
echo "-- drag lift.browser (L1 L2 T1)"; (cd "$ROOT/drag" && MX_TEST_ENGINES=$ENGINE timeout 600 aube exec vitest run -c vitest.config.ts --project 'browser*' tests/lift.browser.test.ts 2>&1 | summ)
echo "-- drag sortable authored transitions (T2)"; (cd "$ROOT/drag" && MX_TEST_ENGINES=$ENGINE timeout 600 aube exec vitest run -c vitest.config.ts --project 'browser*' tests/sortable.browser.test.ts -t 'authored transitions' 2>&1 | summ)
echo "-- mx spec container colors (M1)"; (cd "$ROOT/material-x" && MX_TEST_ENGINES=$ENGINE timeout 600 aube exec vitest run -c vitest.config.ts tests/list/sortable-list.spec.browser.test.ts -t 'container and content colors at once' 2>&1 | summ)
echo "-- mx lifted item in a pointer drag (M2 M3) + landing pair rows"; (cd "$ROOT/material-x" && MX_TEST_ENGINES=$ENGINE timeout 600 aube exec vitest run -c vitest.config.ts tests/list/sortable-list.browser.test.ts -t "lifted item in a pointer drag|landing's pair" 2>&1 | summ)
restore; trap - EXIT
if [ "$drag_rebuild" = 1 ]; then (cd "$ROOT/drag" && aube exec just build >/dev/null 2>&1) || echo "DRAG REBUILD FAILED"; fi
git -C /workspaces/worktrees/h status --short
