#!/usr/bin/env bash
# Reviewer's mutations for #646, from the worktree's root: mutations.sh <engine> <mutation>
set -euo pipefail
engine=${1:?}; mutation=${2:?}
root=/workspaces/worktrees/h
plugin="${root:?}/packages/vite-custom-element-assets"
mx="${root:?}/packages/material-x"
paths=(packages/material-x/src packages/vite-custom-element-assets/src)
git -C "${root:?}" diff --quiet HEAD -- "${paths[@]}" || { echo dirty; exit 2; }
restore() {
  git -C "${root:?}" checkout -q HEAD -- "${paths[@]}"
  if [ "$mutation" = no-visitor ]; then (cd "${plugin:?}" && aube exec just build >/dev/null 2>&1); fi
}
trap restore EXIT
case "$mutation" in
  none) ;;
  no-visitor)
    sed -i '/createMotionVisitor(fileName, options?.motionMultiplier),/d' "${plugin:?}/src/css/transform.ts"
    (cd "${plugin:?}" && aube exec just build >/dev/null 2>&1) ;;
  ripple-reduce)
    sed -i 's/const isReduced = REDUCED_MOTION.matches;/const isReduced = false;/' "${mx:?}/src/core/animations/ripple/ripple.ts" ;;
  ripple-minimum)
    sed -i 's/const remaining = MINIMUM_PRESS_MS - (performance.now() - startedAt);/const remaining = MINIMUM_PRESS_MS - ((scaleAnimation?.currentTime as number | null) ?? Infinity);/' "${mx:?}/src/core/animations/ripple/ripple.ts" ;;
  no-401-listener)
    perl -0pi -e 's/matchMedia\(\x27\(prefers-reduced-motion: reduce\)\x27\)\.addEventListener\(\n  \x27change\x27,\n  \(\) => \{\n    hostSheet\.insertRule\(\x27:host\{\}\x27\);\n    hostSheet\.deleteRule\(0\);\n  \},\n\);\n//' "${mx:?}/src/core/utils/useCore.ts" ;;
  menu-reduce-rule)
    printf '\n@media (prefers-reduced-motion: reduce) {\n  :host {\n    transition-duration: 0s;\n  }\n\n  :host(:popover-open) {\n    animation-duration: 0s;\n  }\n}\n' >> "${mx:?}/src/menu/styles/default/main.styles.css" ;;
  *) echo unknown; exit 2 ;;
esac
git -C "${root:?}" diff --stat HEAD -- "${paths[@]}"
files=(tests/reduced-motion.browser.test.ts tests/select/select-motion.browser.test.ts
  tests/switch/switch-motion.browser.test.ts
  tests/navigation/navigation-item-reduced-motion.browser.test.ts
  tests/navigation/navigation-rail-reduced-motion.browser.test.ts
  tests/loading-indicator tests/progress-indicator tests/core/animations)
if [ "$mutation" = none ]; then files+=(tests/list/sortable-list.browser.test.ts tests/menu tests/select tests/switch tests/navigation tests/checkbox tests/button tests/fab tests/text-field tests/radio); fi
echo "== $engine ($mutation)"
(cd "${mx:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' "${files[@]}" 2>&1) \
  | sed -E 's/\x1b\[[0-9;]*m//g' | grep -E '^ +(Test Files|Tests) |^ +× ' | sed -E 's/ [0-9]+ms$//' || true
