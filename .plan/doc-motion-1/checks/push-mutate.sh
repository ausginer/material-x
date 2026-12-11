#!/usr/bin/env bash
# push-mutate.sh <assign|per-element|none> <engine>: runs tests/reduced-motion-document.browser.test.ts with useCore.ts mutated, then restores useCore.ts and nothing else.
set -uo pipefail
P="$(git rev-parse --show-toplevel)/packages/material-x"
U="${P:?}/src/core/utils/useCore.ts"
cd "${P:?}"
LINE='document.adoptedStyleSheets.push(documentStyles as unknown as CSSStyleSheet);'
case "${1:?}" in
  assign) sed -i "s/^document.adoptedStyleSheets.push(documentStyles as unknown as CSSStyleSheet);/document.adoptedStyleSheets = [documentStyles as unknown as CSSStyleSheet];/" "$U" ;;
  per-element) sed -i "/^document.adoptedStyleSheets.push(/d; s/^  Object.assign(internals(host), aria);/  $LINE\n  Object.assign(internals(host), aria);/" "$U" ;;
  none) ;;
esac
echo "## $1, ${2:?}"; git diff --stat -- "$U" | head -1
MX_TEST_ENGINES=$2 aube exec just test tests/reduced-motion-document.browser.test.ts 2>&1 | grep -E '^ +×|Test Files|Tests ' | sed 's/ [0-9]*ms$//'
git checkout -q -- "$U"; git status --short -- src
