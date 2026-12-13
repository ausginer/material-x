#!/usr/bin/env bash
set -uo pipefail
# Applies each witness alone, runs the switch's rows and the rows it names, and
# restores the source. A witness on a built file restores it from its copy.
S="$(cd "$(dirname "$0")" && pwd)"
W="$(git -C "${S:?}" rev-parse --show-toplevel)"
cd "${W:?}/packages/material-x"
FILES="tests/switch tests/reduced-motion.browser.test.ts"
for m in $(python3 "${S:?}/mutate.py" list); do
  [ -n "${1:-}" ] && [[ "$m" != $1* ]] && continue
  echo "### $m"
  B="$(mktemp -d)"
  cp -a "${W:?}/packages/core/utils/spring.js" "${W:?}"/packages/vite-custom-element-assets/transform-*.js "${B:?}/"
  if python3 "${S:?}/mutate.py" "$m"; then
    MX_TEST_ENGINES=${ENGINE:-chromium} timeout 500 aube exec just test $FILES 2>&1 | grep -E "FAIL .*>|Tests |Test Files|Error: " | sed 's/.*| tests\///' | sort | uniq
  fi
  git -C "$W" checkout -q -- packages/material-x/src
  cp -a "${B:?}/spring.js" "${W:?}/packages/core/utils/spring.js"
  for f in "${B:?}"/transform-*.js; do
    cp -a "$f" "${W:?}/packages/vite-custom-element-assets/"
  done
  rm -rf "${B:?}"
  git -C "$W" status --short packages/material-x/src
done
