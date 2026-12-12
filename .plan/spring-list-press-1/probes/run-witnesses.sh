#!/usr/bin/env bash
set -uo pipefail
# Applies each witness alone, runs the list rows, and restores the source.
S="$(cd "$(dirname "$0")" && pwd)"
W="$(git -C "${S:?}" rev-parse --show-toplevel)"
cd "${W:?}/packages/material-x"
FILES="tests/list/list-item-press.browser.test.ts tests/list/list-item-press.spec.browser.test.ts tests/list/press-registration.browser.test.ts tests/list/list-item.browser.test.ts"
for m in $(python3 "${S:?}/mutate.py" list); do
  [ -n "${1:-}" ] && [[ "$m" != $1* ]] && continue
  echo "### $m"
  if python3 "${S:?}/mutate.py" "$m"; then
    MX_TEST_ENGINES=${ENGINE:-chromium} timeout 500 aube exec just test $FILES 2>&1 | grep -E "FAIL .*>|Tests |Test Files|Error: " | sed 's/.*| tests\/list\///' | sort | uniq
  fi
  git -C "$W" checkout -q -- packages/material-x/src
  git -C "$W" status --short packages/material-x/src
done
