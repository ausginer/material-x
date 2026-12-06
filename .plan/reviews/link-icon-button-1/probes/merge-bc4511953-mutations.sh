#!/usr/bin/env bash
# #546's merge of main at bc4511953 (7783a348b) and 39874f570, read at 58cf27fed:
# the affected files unmutated, and each mutation of a mechanism that the merge
# or the new rows touch, one engine at a time. Run from the root of a clean
# worktree at the reviewed head. Each mutation edits the working tree, runs its
# files, and is restored from HEAD; a core mutation rebuilds core before and
# after. Output: ../checks/merge-bc4511953.txt.
set -uo pipefail
root="$(git rev-parse --show-toplevel)"
mx="${root:?}/packages/material-x"
core="${root:?}/packages/core"
engines="${ENGINES:-chromium firefox webkit}"
only="${ONLY:-}"

LINK_FILES="tests/button/link-icon-button.browser.test.ts tests/button/link-icon-button.spec.browser.test.ts tests/button/button-disabled-press.browser.test.ts tests/button/button.browser.test.ts tests/list/list-item.browser.test.ts tests/button-group/button-group-disabled.browser.test.ts tests/button-group/button-group-leave.browser.test.ts"
FORCED_FILES="tests/forced-colors/forced-colors.spec.browser.test.ts"
ALL_FILES="$LINK_FILES $FORCED_FILES tests/fab/link-fab.browser.test.ts tests/fab/link-fab.spec.browser.test.ts tests/fab/fab-disabled-press.browser.test.ts tests/press-target.browser.test.ts tests/traits-baseline.browser.test.ts"
rebuilt=0

build_core() { (cd "${core:?}" && aube exec just build >/dev/null 2>&1); }
restore() {
  git -C "${root:?}" checkout HEAD -- packages/core/src packages/material-x/src
  if [ "$rebuilt" = 1 ]; then
    build_core
    rebuilt=0
  fi
}
trap restore EXIT

core_edit() { perl -0pi -e "$1" "${core:?}/src/traits/linkable.ts" && build_core && rebuilt=1; }
# #166 property 3, DP-D4: the disabled anchor's tabindex.
m_tabindex() { core_edit "s/setAttribute\(target, 'tabindex', null\);\n      setAttribute\(target, 'href', null\);/target.tabIndex = -1;\n      setAttribute(target, 'href', null);/"; }
# RD-124 property 1: the disabled anchor's link role.
m_role() { core_edit "s/      setAttribute\(target, 'role', 'link'\);\n//"; }
# RD-124 property 1, #404: the disabled anchor's click listener.
m_click() { core_edit "s/      target\.addEventListener\('click', stopClick, \{ signal: clicks\.signal \}\);\n//"; }
# #167, DP-D1: the disabled button's pointer-events: none restored.
m_dp_d1() { perl -0pi -e 's/cursor: default;\n/cursor: default;\n    pointer-events: none;\n/' "${mx:?}/src/button/styles/default/disabled.styles.css"; }
# RD-123 property 3 through property 11: each sheet's forced-colors edge.
m_button_edge() { sed -i '130{/outline: 1px solid var(--_forced-edge-color, CanvasText);/d}' "${mx:?}/src/button/styles/default/main.styles.css"; }
m_fab_edge() { sed -i '52{/outline: 1px solid CanvasText;/d}' "${mx:?}/src/fab/styles/default/main.styles.css"; }

# name|function|files|core file too|engines
MUTATIONS=(
  "none|true|$ALL_FILES|core|chromium"
  "T #166 p3: tabIndex = -1 again|m_tabindex|$LINK_FILES|core|chromium firefox webkit"
  "R RD-124 p1: no role=link|m_role|$LINK_FILES|core|chromium firefox webkit"
  "K RD-124 p1: no click listener|m_click|$LINK_FILES|core|chromium firefox webkit"
  "D1 #167: pointer-events: none restored|m_dp_d1|tests/button/button-disabled-press.browser.test.ts||chromium firefox webkit"
  "E1 RD-123 p3: the button sheet's forced edge|m_button_edge|$FORCED_FILES||chromium firefox"
  "E2 RD-123 p3: the FAB sheet's forced edge|m_fab_edge|$FORCED_FILES||chromium firefox"
)

for engine in $engines; do
  for entry in "${MUTATIONS[@]}"; do
    IFS='|' read -r name fn files withcore inengines <<<"$entry"
    if [ -n "$only" ] && [[ "$name" != *"$only"* ]]; then continue; fi
    [[ " $inengines " == *" $engine "* ]] || continue
    echo "== ${engine}: ${name}"
    "$fn"
    git -C "${root:?}" diff --stat HEAD -- packages/core/src packages/material-x/src | tail -1
    (cd "${mx:?}" && COLUMNS=300 MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts --reporter=verbose $files 2>&1) \
      | sed -E 's/\x1b\[[0-9;]*m//g' | grep -E '^ *×|Test Files|Tests  ' | sed -E 's/ [0-9]+ms$//; s/^ *× \|[^|]*\| /  × /' | sort -u
    if [ "$withcore" = core ]; then
      echo "-- core tests/traits/linkable.browser.test.ts"
      (cd "${core:?}" && COLUMNS=300 MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts --reporter=verbose tests/traits/linkable.browser.test.ts 2>&1) \
        | sed -E 's/\x1b\[[0-9;]*m//g' | grep -E '^ *×|Test Files|Tests  ' | sed -E 's/ [0-9]+ms$//; s/^ *× \|[^|]*\| /  × /' | sort -u
    fi
    restore
  done
done
