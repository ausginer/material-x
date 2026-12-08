#!/usr/bin/env bash
# #628's feature proof runs, from the repository's root after `aube install` and
# `just _package-builds`: run.sh <engine> <label> [mutation]
#   m1  P1, P2, P4: the button item's actions slot inside its <button>.
#   m2  P3: the host with actions has no `pointer-events: none`.
#   m3  P5: the native element keeps its container background with actions.
#   m4  P5: no `.host:not(:hover) > .ripple::before` rule.
#   m5  P5: useRipple's press area check never holds.
#   m6  P6: `.actions` has no `max-inline-size: 50%`.
#   m7  P6: the static item's `.primary` is `display: contents`.
#   m8  P7: handleOf ignores the item's kind (static selector for every item).
#   m9  P7: an interactive item's handle is read from lead and trail, not actions.
#   m10 P7: a change of the actions slot doesn't update the sortable item.
# Runs the unit's five list, axe and sortable files (browser and spec projects), then restores.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; label=${2:?label}; mutation=${3:-}
root=$(pwd)
pkg="${root:?}/packages/material-x"
src="${pkg:?}/src"
restore() { git -C "${root:?}" checkout -q -- "${src:?}"; }
trap restore EXIT
replace() { python3 -I -c 'import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) == 1, (p, a)
open(p, "w").write(s.replace(a, b))' "$@"; }
box="${src:?}/list/styles/item/interactive-box.styles.css"
case "$mutation" in
  "") ;;
  m1) replace "${src:?}/list/list-button-item.tpl.html" '  <!--#ripple-->
</button>
<slot class="actions" name="actions"></slot>' '  <slot class="actions" name="actions"></slot>
  <!--#ripple-->
</button>' ;;
  m2) replace "${box:?}" '  pointer-events: none;
' '' ;;
  m3) replace "${box:?}" '    background: none;
    box-shadow: none;
' '    box-shadow: none;
' ;;
  m4) replace "${box:?}" ':host .host:not(:hover) > .ripple::before {
  opacity: 0;
}' '' ;;
  m5) replace "${src:?}/core/animations/ripple/ripple.ts" '!!pressArea && !event.composedPath().includes(pressArea)' 'false' ;;
  m6) replace "${src:?}/list/styles/item/main.styles.css" '  flex: 0 0 auto;
  max-inline-size: 50%;
' '  flex: 0 0 auto;
' ;;
  m7) replace "${src:?}/list/styles/item/static-box.styles.css" '.primary {
  display: flex;' '.primary {
  display: contents;' ;;
  m8) replace "${src:?}/list/useSortable.ts" '    interactive
      ?' '    false
      ?' ;;
  m9) replace "${src:?}/list/useSortable.ts" "? ':scope > [data-handle][slot=actions]'" "? ':scope > [data-handle]:is([slot=lead],[slot=trail])'" ;;
  m10) replace "${src:?}/list/ListItemCore.ts" '  useSlot(host, actions, () => item?.update());
' '' ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
start=$(date +%s)
out=$( (cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --project 'spec*' --reporter=verbose \
  tests/list/list-item-actions.browser.test.ts tests/axe.browser.test.ts tests/list/list-roles.browser.test.ts \
  tests/list/sortable-list.browser.test.ts tests/list/list-item.spec.browser.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine, $label${mutation:+ ($mutation)}: $(($(date +%s) - start)) s"
grep -E '^ +Tests |^ +× |^(AssertionError|TypeError|Error)' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ +× \|[^|]*\| /   × /' | sort | uniq -c | sed -E 's/^ +1 /   /' | cut -c1-260 || true
