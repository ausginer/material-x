#!/usr/bin/env bash
# Reviewer's runs for #624 in slot b: mutate.sh <engine> <none|checkbox-decl|no-layer-blocks|unlayered>
set -euo pipefail
engine=${1:?}; mutation=${2:?}
mx=/workspaces/worktrees/b/packages/material-x
git -C "${mx:?}" diff --quiet HEAD -- src || { echo dirty; exit 2; }
trap 'git -C "${mx:?}" checkout -q HEAD -- src' EXIT
sheets() { grep -rlz '@layer {' --include=*.css "${mx:?}/src"; }
case "$mutation" in
  none) ;;
  checkbox-decl)
    sed -i '/^    --_container-color: initial;$/d' "${mx:?}/src/checkbox/styles/default/main.styles.css" ;;
  no-layer-blocks)
    sheets | xargs perl -0pi -e 's/\@layer \{\n  :host \{\n(?:    [^\n]*\n)+  \}\n\}\n//g' ;;
  unlayered)
    sheets | xargs perl -0pi -e 's/\@layer \{\n  :host \{\n((?:    [^\n]*\n)+)  \}\n\}\n/:host {\n$1}\n/g' ;;
  *) echo unknown; exit 2 ;;
esac
git -C "${mx:?}" diff --shortstat HEAD -- src
case "$mutation" in
  none|unlayered) projects=(--project 'browser*' --project 'spec*'); files=() ;;
  *) projects=(--project 'browser*'); files=(tests/private-properties.browser.test.ts) ;;
esac
if [ "$mutation" = unlayered ]; then files=(tests/private-properties.browser.test.ts tests/button tests/fab tests/card tests/checkbox tests/list tests/text-field tests/select tests/slider tests/progress-indicator tests/search tests/navigation tests/button-group); fi
echo "== $engine ($mutation)"
(cd "${mx:?}" && MX_TEST_ENGINES=$engine aube exec vitest run "${projects[@]}" "${files[@]}" 2>&1) \
  | sed -E 's/\x1b\[[0-9;]*m//g' | grep -E '^ +(Test Files|Tests) |^ +× |^ FAIL ' | sed -E 's/ [0-9]+ms$//' | sort -u || true
