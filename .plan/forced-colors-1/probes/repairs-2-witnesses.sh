#!/usr/bin/env bash
# The second and third feature proofs' repairs: the disabled field's rows
# (reviewer-1 of each) and witness 11's image rows (reviewer-3, #240 r5), unmutated and with each
# rule removed alone, one engine at a time. Run from the root of the worktree.
# Each mutated sheet is copied first and restored from the copy, so uncommitted
# edits survive. Output: ../checks/repairs-2-witnesses.txt.
set -uo pipefail
root="$(git rev-parse --show-toplevel)"
mx="${root:?}/packages/material-x"
engines="${ENGINES:-chromium firefox}"
only="${ONLY:-}"
file=tests/forced-colors/forced-colors.spec.browser.test.ts
s="${mx:?}/src"
backup="$(mktemp -d)"
mutated=""

restore() {
  if [ -n "$mutated" ]; then
    cp "${backup:?}/sheet" "${mutated:?}"
    mutated=""
  fi
}
cleanup() {
  restore
  rm -rf "${backup:?}"
}
trap cleanup EXIT

# Applies a perl substitution to one sheet, after copying the sheet.
del() {
  mutated="$2"
  cp "${mutated:?}" "${backup:?}/sheet"
  perl -0pi -e "$1" "${mutated:?}"
}
# The disabled sheet's forced-colors opacity and color, the fix of reviewer-1.
m_field_opacity() { del 's/      opacity: 1;\n(      color: GrayText;)/$1/' "$s/core/styles/field/disabled.styles.css"; }
# The disabled field's edges: F3 and F5 of the reviewer's checks/repairs-2-1e371e9e7.txt.
m_field_edge() { del 's/      border-block-end-color: GrayText;\n//' "$s/core/styles/field/disabled.styles.css"; }
m_outlined_edge() { del 's/(:host\(:state\(outlined\):disabled\) \.notched-outline \{\n\s*--_notched-outline-border: var\(--_outline-width\) solid) GrayText;/$1;/' "$s/core/styles/field/outlined.styles.css"; }
m_field_color() { del 's/(      opacity: 1;\n)      color: GrayText;\n/$1/' "$s/core/styles/field/disabled.styles.css"; }
# M8, Mb, Mn and Mo of the reviewer's checks/repairs-3a9a61497.txt.
m_list_image() { del 's/(::slotted\(:is\(\[data-image\], \[data-video\], img, video\)\) \{\n)\s*forced-color-adjust: auto;\n/$1/' "$s/list/styles/item/interactive-box.styles.css"; }
m_button_image() { del 's/(:host\(:state\(checked\)\) ::slotted\(:is\(img, video\)\) \{\n)\s*forced-color-adjust: auto;\n/$1/' "$s/button/styles/default/main.styles.css"; }
m_navigation_image() { del 's/(&::slotted\(:is\(img, video\)\) \{\n)\s*forced-color-adjust: auto;\n/$1/' "$s/navigation/styles/item/main.styles.css"; }
m_option_image() { del 's/(    ::slotted\(:is\(img, video\)\) \{\n)\s*forced-color-adjust: auto;\n/$1/' "$s/select/styles/option/main.styles.css"; }

MUTATIONS=(none m_field_opacity m_field_color m_field_edge m_outlined_edge m_list_image m_button_image m_navigation_image m_option_image)

for engine in $engines; do
  for m in "${MUTATIONS[@]}"; do
    if [ -n "$only" ] && [[ "$m" != *"$only"* ]]; then continue; fi
    echo "== ${engine}: ${m}"
    if [ "$m" != none ]; then
      "$m"
      if cmp -s "${backup:?}/sheet" "${mutated:?}"; then
        echo "MUTATION DID NOT APPLY"
      fi
      diff "${backup:?}/sheet" "${mutated:?}" | grep '^<' | grep -v '^< *$' | head -4
    fi
    (cd "${mx:?}" && COLUMNS=300 MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts "$file" 2>&1) \
      | grep -E '^ *FAIL|Tests  ' | sed -E 's/ [0-9]+ms$//; s/.*forced colors > //' | sort -u
    restore
  done
done
