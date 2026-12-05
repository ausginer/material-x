#!/usr/bin/env bash
# RD-127 Q1 (b): #240 witness 11's rows, unmutated and with each declaration
# that draws an assigned element removed alone, one engine at a time. The
# unmutated run is the witness for the parts with no such declaration: their
# assigned elements take the content color from their slot. Run from the root of
# the worktree. Each mutated sheet is copied first and restored from the copy,
# so uncommitted edits survive. Output: ../checks/rd-127-q1-witnesses.txt.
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

# Deletes one declaration from one sheet, after copying the sheet.
del() {
  mutated="$2"
  cp "${mutated:?}" "${backup:?}/sheet"
  perl -0pi -e "$1" "${mutated:?}"
}
m_button() { del 's/(:host\(:state\(checked\)\) ::slotted\(\*\) \{\n)    color: HighlightText;\n/$1/' "$s/button/styles/default/main.styles.css"; }
m_button_disabled() { del 's/(:host\(:state\(checked\):state\(disabled\)\) ::slotted\(\*\) \{\n)    color: Canvas;\n/$1/' "$s/button/styles/default/disabled.styles.css"; }
m_avatar_background() { del 's/      background: Canvas;\n(      color: CanvasText;)/$1/' "$s/list/styles/item/interactive-box.styles.css"; }
m_avatar_color() { del 's/(      background: Canvas;\n)      color: CanvasText;\n/$1/' "$s/list/styles/item/interactive-box.styles.css"; }

MUTATIONS=(none m_button m_button_disabled m_avatar_background m_avatar_color)

for engine in $engines; do
  for m in "${MUTATIONS[@]}"; do
    if [ -n "$only" ] && [[ "$m" != *"$only"* ]]; then continue; fi
    echo "== ${engine}: ${m}"
    if [ "$m" != none ]; then
      "$m"
      if cmp -s "${backup:?}/sheet" "${mutated:?}"; then
        echo "MUTATION DID NOT APPLY"
      fi
      diff "${backup:?}/sheet" "${mutated:?}" | grep '^<'
    fi
    (cd "${mx:?}" && COLUMNS=300 MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts "$file" -t 'RD-127' 2>&1) \
      | grep -E '^ *FAIL|Tests  ' | sed -E 's/ [0-9]+ms$//; s/.*RD-127\) > //' | sort -u
    restore
  done
done
