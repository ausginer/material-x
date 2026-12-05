#!/usr/bin/env bash
# Feature proof of #559: the unit's mutations, each in Chromium, Firefox and
# WebKit, one engine at a time. Run from the repository root of a clean
# worktree at the reviewed head. Each mutation edits the working tree, runs its
# files, and is restored with `git checkout` before the next.
set -uo pipefail
root="$(git rev-parse --show-toplevel)"
mx="${root:?}/packages/material-x"
core="${root:?}/packages/core"
engines="${ENGINES:-chromium firefox webkit}"
only="${ONLY:-}"

UI_FILES="tests/button/button-disabled-press.browser.test.ts tests/fab/fab-disabled-press.browser.test.ts tests/press-target.browser.test.ts"
LINK_FILES="tests/button/button-disabled-press.browser.test.ts tests/list/list-item.browser.test.ts tests/button/button.browser.test.ts tests/button-group/button-group-disabled.browser.test.ts tests/button-group/button-group-leave.browser.test.ts"

restore() {
  git -C "${root:?}" checkout -- packages/core/src packages/material-x/src
  if [ "${rebuilt:-0}" = 1 ]; then
    (cd "${core:?}" && aube exec just build >/dev/null 2>&1)
    rebuilt=0
  fi
}
trap restore EXIT

m_dp_d1() { perl -0pi -e 's/cursor: default;\n/cursor: default;\n    pointer-events: none;\n/' "$mx/src/button/styles/default/disabled.styles.css"; }
m_dp_d2_hovered() { perl -0pi -e "s/state === 'hovered' \|\| state === 'pressed'/state === 'pressed'/" "$mx/src/button/styles/utils.ts"; }
m_dp_d2_pressed() { perl -0pi -e "s/state === 'hovered' \|\| state === 'pressed'/state === 'hovered'/" "$mx/src/button/styles/utils.ts"; }
m_dp_d2_groups() {
  perl -0pi -e 's/selector\(pressedState, notDisabled\)/pressedState/' "$mx/src/button-group/styles/utils.ts"
  perl -0pi -e 's/:where\(:not\(:state\(disabled\)\)\)//g' "$mx/src/button-group/styles/standard/main.styles.css" "$mx/src/button-group/styles/connected/main.styles.css"
}
m_dp_d2_split() {
  perl -0pi -e 's/:active\$\{notDisabled\}/:active/' "$mx/src/button/styles/split/tokens.ts"
  perl -0pi -e 's/:where\(:not\(:state\(disabled\)\)\)//g' "$mx/src/button/styles/split/main.styles.css"
}
m_dp_d3_sheet() { perl -0pi -e 's/:host\(\[disabled\]\) &,\n  :host\(:state\(disabled\)\) & \{/:host([disabled]) & {/' "$mx/src/core/animations/ripple/styles/main.styles.css"; }
m_dp_d3_script() { perl -0pi -e "s/host\.hasAttribute\('disabled'\) \|\| internals\(host\)\.states\.has\('disabled'\)/host.hasAttribute('disabled')/" "$mx/src/core/animations/ripple/ripple.ts"; }
m_dp_d4() {
  perl -0pi -e "s/setOwnARIA\(target, 'aria-disabled', 'true'\);\n      setAttribute\(target, 'tabindex', null\);/setOwnARIA(target, 'aria-disabled', 'true');\n      target.tabIndex = -1;/" "$core/src/traits/linkable.ts"
  (cd "${core:?}" && aube exec just build >/dev/null 2>&1) && rebuilt=1
}

MUTATIONS=(
  "none|true|$UI_FILES $LINK_FILES|core"
  "dp-d1 pointer-events: none restored|m_dp_d1|$UI_FILES|"
  "dp-d2 hovered path unguarded|m_dp_d2_hovered|$UI_FILES|"
  "dp-d2 pressed path unguarded (button sheets, icon width)|m_dp_d2_pressed|$UI_FILES|"
  "dp-d2 the groups' ::slotted(:active) unguarded|m_dp_d2_groups|$UI_FILES|"
  "dp-d2 the split button's :active unguarded|m_dp_d2_split|$UI_FILES|"
  "dp-d3 ripple sheet: no :host(:state(disabled))|m_dp_d3_sheet|$UI_FILES|"
  "dp-d3 ripple script: the attribute alone|m_dp_d3_script|$UI_FILES|"
  "dp-d4 tabIndex = -1 again|m_dp_d4|$LINK_FILES|core"
)

for engine in $engines; do
  for entry in "${MUTATIONS[@]}"; do
    IFS='|' read -r name fn files withcore <<<"$entry"
    if [ -n "$only" ] && [[ "$name" != *"$only"* ]]; then continue; fi
    echo "== ${engine}: ${name}"
    "$fn"
    git -C "${root:?}" diff --stat -- packages/core/src packages/material-x/src | tail -1
    (cd "${mx:?}" && MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts $files 2>&1) \
      | grep -E '^ *(FAIL|×)|Test Files|Tests  ' | sed -E 's/ [0-9]+ms$//' | sort -u
    if [ "$withcore" = core ]; then
      echo "-- core tests/traits/linkable.browser.test.ts"
      (cd "${core:?}" && MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts tests/traits/linkable.browser.test.ts 2>&1) \
        | grep -E '^ *(FAIL|×)|Test Files|Tests  ' | sed -E 's/ [0-9]+ms$//' | sort -u
    fi
    restore
  done
done
