#!/usr/bin/env bash
# #183's witnesses, from the repository's root after `aube install`, with the
# repair committed:
#   witnesses.sh <engine> [base|no-visitor|source-name|rd149-base|layer-out]
#   base:        packages/material-x/src, and the plugin's transform.ts and
#                css.ts, as at fd91f5e76, the unit's base (origin/main merged,
#                no repair). The rows and motion.ts stay, so the rows run.
#   no-visitor:  transform.ts composes no motion visitor.
#   source-name: compileCSS writes the multiplier's source name in the
#                production build.
#   rd149-base:  the host sheet as at e772be5bc, before `repo:RD-149`: no
#                declaration outside the media rule.
#   layer-out:   the host sheet's `initial` declaration leaves its layer and
#                follows the media rule.
# Builds the plugin and material-x, runs the unit's rows and the reduced-motion
# rows that the repair keeps, then restores the files from HEAD and builds
# again. It refuses to run over uncommitted changes to the files it restores.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; mutation=${2:-}
root=$(pwd)
plugin="${root:?}/packages/vite-custom-element-assets"
mx="${root:?}/packages/material-x"
paths=(packages/material-x/src packages/vite-custom-element-assets/src)
if ! git -C "${root:?}" diff --quiet HEAD -- "${paths[@]}"; then
  echo "the repair has uncommitted changes; commit them first"; exit 2
fi
build() {
  (cd "${plugin:?}" && aube exec just build >/dev/null 2>&1)
  (cd "${mx:?}" && aube exec just build >/dev/null 2>&1)
}
restore() { git -C "${root:?}" checkout -q HEAD -- "${paths[@]}"; build; }
trap restore EXIT
case "$mutation" in
  "") ;;
  base)
    git -C "${root:?}" checkout -q fd91f5e76 -- packages/material-x/src \
      packages/vite-custom-element-assets/src/css/transform.ts \
      packages/vite-custom-element-assets/src/css/css.ts ;;
  no-visitor)
    sed -i '/createMotionVisitor(fileName, options?.motionMultiplier),/d' \
      "${plugin:?}/src/css/transform.ts" ;;
  source-name)
    sed -i 's/      motionMultiplier,$/      motionMultiplier: MOTION_MULTIPLIER,/' \
      "${plugin:?}/src/css/css.ts" ;;
  rd149-base)
    git -C "${root:?}" checkout -q e772be5bc -- \
      packages/material-x/src/core/styles/host/host.styles.css ;;
  layer-out)
    perl -0pi -e 's/\@layer \{\n  :host \{\n    --_motion: initial;\n  \}\n\}\n\n//s or die; $_ .= "\n:host {\n  --_motion: initial;\n}\n"' \
      "${mx:?}/src/core/styles/host/host.styles.css" ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
git -C "${root:?}" diff --stat HEAD -- "${paths[@]}"
build
summarize() {
  sed -E 's/\x1b\[[0-9;]*m//g' | grep -E '^ +(Test Files|Tests) |^ +× ' | sed -E 's/ [0-9]+ms$//' || true
}
echo "== $engine${mutation:+ ($mutation)}"
echo "-- the visitor's node rows"
(cd "${plugin:?}" && aube exec vitest run tests/motion.node.test.ts 2>&1) | summarize || true
echo "-- the built package's and the sources' node rows"
(cd "${mx:?}" && aube exec vitest run tests/reduced-motion.node.test.ts 2>&1) | summarize || true
echo "-- the sweep, the select's rows, and the reduced-motion rows that the repair keeps"
(cd "${mx:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' \
  tests/reduced-motion.browser.test.ts tests/select/select-motion.browser.test.ts \
  tests/switch/switch-motion.browser.test.ts \
  tests/navigation/navigation-item-reduced-motion.browser.test.ts \
  tests/navigation/navigation-rail-reduced-motion.browser.test.ts \
  tests/loading-indicator tests/progress-indicator tests/list/sortable-list.browser.test.ts 2>&1) | summarize || true
