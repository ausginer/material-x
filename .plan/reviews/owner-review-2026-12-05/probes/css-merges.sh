#!/usr/bin/env bash
# Each engine's computed styles with the head's sheets, then with the four
# sheets as they were before the merges nested them: the forced-colors blocks
# at f04e4822f, the search view's sheet at 21067c2ec (main's).
set -uo pipefail
S=/tmp/claude-1000/s/414676907742/scratchpad
R=/workspaces/worktrees/b
mx="${R:?}/packages/material-x"
restore() { git -C "$R" checkout -q HEAD -- packages/material-x/src; rm -rf "${mx:?}/tests/zz-css-out" "${mx:?}/tests/zz-css-probe.browser.test.ts"; }
trap restore EXIT
mkdir -p "$S/css-out"
for engine in "$@"; do
  restore
  cp "$S/zz-css-probe.browser.test.ts" "$mx/tests/"
  run() { (cd "$mx" && MX_TEST_ENGINES=$engine aube exec vitest run -c vitest.config.ts tests/zz-css-probe.browser.test.ts 2>&1) | sed 's/\x1b\[[0-9;]*m//g' | grep -E 'Tests  |PROBE|Error' | sort -u; }
  echo "== $engine, head"; run
  mv "$mx/tests/zz-css-out/$engine.json" "$S/css-out/$engine-head.json"
  for f in button/styles/default/main button/styles/default/disabled navigation/styles/item/main; do git -C "$R" checkout -q f04e4822f -- "packages/material-x/src/$f.styles.css"; done
  git -C "$R" checkout -q 21067c2ec -- packages/material-x/src/search/styles/view/main.styles.css
  echo "   swapped: $(git -C "$R" diff --cached --shortstat HEAD -- packages/material-x/src)"
  git -C "$R" reset -q -- packages/material-x/src
  echo "== $engine, before nesting"; run
  mv "$mx/tests/zz-css-out/$engine.json" "$S/css-out/$engine-before.json"
  node "$S/jdiff2.mjs" "$S/css-out/$engine-head.json" "$S/css-out/$engine-before.json"
done
