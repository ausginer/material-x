#!/usr/bin/env bash
# Recheck of #542 at 7df1199a9: the remediation's and S12's mutations, each in
# Chromium, Firefox and WebKit, one engine at a time, over the three search row
# files. Run from the root of a clean worktree at the head. Each mutation is
# restored with `git checkout` before the next.
set -uo pipefail
root="$(git rev-parse --show-toplevel)"
mx="${root:?}/packages/material-x"
engines="${ENGINES:-chromium firefox webkit}"
FILES="tests/search/search-bar.browser.test.ts tests/search/search-view.browser.test.ts tests/search/search-view.spec.browser.test.ts"
V="$mx/src/search/search-view.ts"
CSS="$mx/src/search/styles/view/main.styles.css"
REF="$mx/src/search/aria-references.ts"
restore() { git -C "${root:?}" checkout -- packages/material-x/src; }
trap restore EXIT

m_item7_no_left() { perl -0pi -e 's/\n  left: calc\(anchor\(center\) - var\(--_docked-inline-size\) \/ 2\);//' "$CSS"; }
m_item7_anchor_center() { perl -0pi -e 's/left: calc\(anchor\(center\) - var\(--_docked-inline-size\) \/ 2\);/justify-self: anchor-center;/' "$CSS"; }
m_item8_ids_copied() {
  perl -0pi -e 's/REFERENCES\.includes\(name\) \? null : value/value/; s/const resolve = \(\) => \{/const resolve = () => {\n    return;/' "$REF"
  perl -0pi -e "s/name === 'aria-label' \? value : null/name === 'aria-label' || name === 'aria-labelledby' ? value : null/" "$V"
}
m_item9_no_edge() { perl -0pi -e "s/  :host\(\[layout='docked'\]\) \.host::after \{\n    content: '';/  :host([layout='docked']) .host::after {\n    content: none;/" "$CSS"; }
m_item14_no_top() { perl -0pi -e 's/\n  inset-block-start: anchor\(top\);//' "$CSS"; }
m_s12_w1() { perl -0pi -e "s/event\.key !== 'ArrowDown' \|\|/true ||/" "$V"; }
m_s12_w2() { perl -0pi -e 's/nested: true,/nested: false,/' "$V"; }
m_s12_w3() { perl -0pi -e 's/stopAtEnds: true,/stopAtEnds: false,/' "$V"; }
m_s12_w4() { perl -0pi -e "s/(if \(end === 'first'\) \{\n\s+event\.preventDefault\(\);\n)\s+field\.focus\(\);\n/\$1/" "$V"; }
m_s12_w5() { perl -0pi -e "s/return !item\.hasAttribute\('disabled'\) && item\.checkVisibility\(\);/return true;/" "$V"; }
m_s12_w6() { perl -0pi -e 's/isItem: isResultItem,/isItem: () => false,/' "$V"; }

MUTATIONS=(
  "none|true"
  "item 7: the physical left removed|m_item7_no_left"
  "item 7: justify-self: anchor-center in its place|m_item7_anchor_center"
  "items 8 and 17: the ids copied, no element references|m_item8_ids_copied"
  "item 9: no forced-colors edge on the dialog's ::after|m_item9_no_edge"
  "item 14: inset-block-start: anchor(top) removed|m_item14_no_top"
  "S12 W1: no ArrowDown listener on the field|m_s12_w1"
  "S12 W2: nested: false|m_s12_w2"
  "S12 W3: the ends wrap|m_s12_w3"
  "S12 W4: the end function doesn't focus the field|m_s12_w4"
  "S12 W5: the field's ArrowDown takes a disabled item|m_s12_w5"
  "S12 W6: no roving focus (no item accepted)|m_s12_w6"
)

for engine in $engines; do
  for entry in "${MUTATIONS[@]}"; do
    IFS='|' read -r name fn <<<"$entry"
    echo "== ${engine}: ${name}"
    "$fn"
    git -C "${root:?}" diff --shortstat -- packages/material-x/src
    (cd "${mx:?}" && MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts $FILES 2>&1) \
      | grep -E '^ *FAIL|Test Files|Tests  ' | sed -E 's/^ *FAIL +\|[^|]*\| /FAIL /' | sort -u
    restore
  done
done
