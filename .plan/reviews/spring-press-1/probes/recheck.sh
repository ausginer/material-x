#!/usr/bin/env bash
# recheck.sh <engine>...: the recheck's mutations of what the remedy changed,
# one engine at a time, through run.sh.
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SPEC=tests/button/press.spec.browser.test.ts
RM=tests/reduced-motion.browser.test.ts
for engine in "$@"; do
  bash "${HERE:?}/run.sh" "${engine}" none "$SPEC" "$RM"
  for m in squeeze-half squeeze-set squeeze-late squeeze-next-frame release-set \
    multiplier-off button-spring-in-group; do
    bash "${HERE:?}/run.sh" "${engine}" "$m" "$SPEC"
  done
  bash "${HERE:?}/run.sh" "${engine}" group-initial "$RM"
done
