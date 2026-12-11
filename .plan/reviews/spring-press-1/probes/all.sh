#!/usr/bin/env bash
# all.sh <engine>...: the feature proof's controls and mutations, one engine at
# a time, through run.sh.
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SPEC=tests/button/press.spec.browser.test.ts
BEH=tests/button/press.browser.test.ts
GROUP=tests/button-group/button-group.browser.test.ts
DIS=tests/button/button-disabled-press.browser.test.ts
RM=tests/reduced-motion.browser.test.ts
for engine in "$@"; do
  if [ "${engine}" != chromium ]; then
    bash "${HERE:?}/run.sh" "${engine}" none "$SPEC" "$BEH" "$GROUP" "$DIS" "$RM"
  fi
  for m in pressed-left-out radius-transition linear release-set multiplier-off \
    squeeze-set squeeze-next-frame squeeze-late button-spring-in-group colours-spatial; do
    bash "${HERE:?}/run.sh" "${engine}" "$m" "$SPEC"
  done
  for m in pointerleave no-key enter touch-at-down forced-return disconnect-kept reduce-ignored; do
    bash "${HERE:?}/run.sh" "${engine}" "$m" "$BEH"
  done
  bash "${HERE:?}/run.sh" "${engine}" ignore-disabled "$BEH" "$DIS"
  bash "${HERE:?}/run.sh" "${engine}" squeeze-next-frame "$GROUP"
  bash "${HERE:?}/run.sh" "${engine}" untyped-lengths "$SPEC" "$RM"
done
