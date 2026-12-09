#!/usr/bin/env bash
# The recheck of #646 at afce1b57b, from the repository's root after
# `aube install`: rd149-recheck.sh <engine> [rd149-base|layer-out|no-401]
#   rd149-base: the host sheet as at e772be5bc, with no declaration outside the
#               media rule (RD-149 properties 1 and 2 without their mechanism).
#   layer-out:  the host sheet's `initial` declaration leaves its layer and
#               follows the media rule (the implementer's recipe).
#   no-401:     useCore.ts without #401's insertRule and deleteRule; only the
#               select's file runs.
# Builds the plugin and material-x, runs the files, then restores from HEAD and
# builds again.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; mutation=${2:-}
root=$(pwd)
plugin="${root:?}/packages/vite-custom-element-assets"
mx="${root:?}/packages/material-x"
paths=(packages/material-x/src)
git -C "${root:?}" diff --quiet HEAD -- "${paths[@]}" || { echo "uncommitted changes"; exit 2; }
build() {
  (cd "${plugin:?}" && aube exec just build >/dev/null 2>&1)
  (cd "${mx:?}" && aube exec just build >/dev/null 2>&1)
}
restore() { git -C "${root:?}" checkout -q HEAD -- "${paths[@]}"; build; }
trap restore EXIT
files=(tests/reduced-motion.browser.test.ts tests/private-properties.browser.test.ts
  tests/select/select-motion.browser.test.ts)
case "$mutation" in
  "") ;;
  rd149-base)
    git -C "${root:?}" checkout -q e772be5bc -- \
      packages/material-x/src/core/styles/host/host.styles.css ;;
  layer-out)
    perl -0pi -e 's/\@layer \{\n  :host \{\n    --_motion: initial;\n  \}\n\}\n\n//s or die; $_ .= "\n:host {\n  --_motion: initial;\n}\n"' \
      "${mx:?}/src/core/styles/host/host.styles.css" ;;
  no-401)
    perl -0pi -e 's/    hostSheet\.insertRule\(.:host\{\}.\);\n    hostSheet\.deleteRule\(0\);\n//s or die' \
      "${mx:?}/src/core/utils/useCore.ts"
    files=(tests/select/select-motion.browser.test.ts) ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
git -C "${root:?}" diff HEAD -- "${paths[@]}" | grep -E '^[-+][^-+]' || true
build
summarize() {
  sed -E 's/\x1b\[[0-9;]*m//g' \
    | grep -E '^ +(Test Files|Tests) |^ +× |AssertionError' \
    | sed -E 's/ [0-9]+ms$//' | sort | uniq -c | sort -rn | head -120 || true
}
echo "== $engine${mutation:+ ($mutation)}"
if [ "$mutation" != no-401 ] && [ "$engine" = chromium ]; then
  echo "-- the built package's and the sources' node rows"
  (cd "${mx:?}" && aube exec vitest run tests/reduced-motion.node.test.ts 2>&1) | summarize || true
fi
echo "-- ${files[*]}"
(cd "${mx:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' \
  "${files[@]}" 2>&1) | summarize || true
