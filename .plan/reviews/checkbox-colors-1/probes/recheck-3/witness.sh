#!/usr/bin/env bash
# witness.sh <worktree> <engine>: the recheck's mutations of the pressed outline row, one engine.
set -uo pipefail
wt=${1:?}; engine=${2:?}; S=$(dirname "$0")
mx=packages/material-x
tokens=$mx/src/checkbox/styles/default/tokens.ts
spec=$mx/tests/checkbox/checkbox.spec.browser.test.ts
restore() { git -C "${wt:?}" checkout -q HEAD -- "$mx/src/checkbox/styles" "$spec"; }
remove() { python3 -I -c '
import sys
path, text = sys.argv[1], sys.argv[2]
source = open(path).read()
if source.count(text) != 1: sys.exit(f"{path}: {source.count(text)} matches")
open(path, "w").write(source.replace(text, ""))' "${wt:?}/$1" "$2"; }
run() { "$S/run.sh" "$wt" "$engine" "$@"; }
trap restore EXIT

remove "$tokens" "$(printf "    .append('unselected.pressed', {\n      'outline.color': \`\${SET_NAME}.unselected.pressed.outline.color\`,\n    })\n")" \
  && run "no-upressed-outline"; restore
git -C "$wt" checkout -q 29f5597d6 -- "$mx/src/checkbox/styles" && run "styles from 29f5597d6, pressed row" -t 'outline color when pressed'
run "styles from 29f5597d6, whole file"; restore
remove "$spec" "    element.addEventListener('mousedown', (event) => {
      event.preventDefault();
    });
" && run "row without the mousedown listener" -t 'outline color when pressed'; restore
remove "$spec" "    await commands.pointerMove(right + 200, bottom + 200, 5);
" && run "row without the pointer move" -t 'outline color when pressed'; restore
