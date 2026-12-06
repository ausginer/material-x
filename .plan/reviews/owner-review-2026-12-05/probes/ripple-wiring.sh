#!/usr/bin/env bash
# recheck-1's row: unmutated, then witness A (every element passes a detached
# <div>) and witness B (every element with a .host passes it), each mutation
# written into all its files at once. A row presses only its own element, so
# each failing row is its element's witness. Usage: wiring.sh <engine>
set -uo pipefail
R=/workspaces/worktrees/b
mx="${R:?}/packages/material-x"
S=/tmp/claude-1000/s/414676907742/scratchpad
reasons() { echo "   reasons: $(grep -c "^+   \"otherTargets\": \[$" "$S/out.txt") with other targets, $(grep -c "^+   \"started\": false" "$S/out.txt") with none started, $(grep -cE "TypeError|ReferenceError" "$S/out.txt") errors"; }
engine=${1:?}
ALL="button/button button/icon-button button/link-button button/link-icon-button button/switch-button button/switch-icon-button card/button-card card/link-card checkbox/checkbox fab/fab fab/link-fab list/list-button-item list/list-link-item navigation/navigation-item radio/radio search/search-bar switch/switch"
restore() { git -C "$R" checkout -q HEAD -- packages/material-x/src; }
trap restore EXIT
run() { (cd "$mx" && MX_TEST_ENGINES=$engine aube exec vitest run -c vitest.config.ts tests/core/animations/ripple-wiring.browser.test.ts 2>&1) | sed "s/\x1b\[[0-9;]*m//g" | tee "$S/out.txt" | grep -E '^ +(✓|×) |Tests  ' | sed -E 's/ [0-9]+ms$//; s/should start a press.s animations of //; s/ on its template.s .ripple and on no other element//' | sort -u; }
mutate() { for f in $2; do perl -pi -e "s/root\.querySelector<HTMLElement>\('\.ripple'\)!/$1/" "$mx/src/$f.ts"; done; echo "   files changed: $(git -C "$R" diff --shortstat -- packages/material-x/src)"; }
restore; echo "== $engine, unmutated"; run; reasons
restore; echo "== $engine, witness A: document.createElement('div')"; mutate "document.createElement('div')" "$ALL"; run; reasons
restore; echo "== $engine, witness B: root.querySelector<HTMLElement>('.host')!, all but checkbox, radio, switch"; mutate "root.querySelector<HTMLElement>('.host')!" "$(echo $ALL | tr ' ' '\n' | grep -vE 'checkbox|radio|switch/switch' | tr '\n' ' ')"; run; reasons
