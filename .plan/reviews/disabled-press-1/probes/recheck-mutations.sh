#!/usr/bin/env bash
# Recheck of #559 at 337520e09: the connected group's pressed guard, removed
# whole and in each of its two places, in Chromium, Firefox and WebKit, one
# engine at a time. Runs button-disabled-press and the inner-corner probe.
# Run from the root of a clean worktree; each mutation is restored with
# `git checkout`. Output: ../checks/recheck-337520e09.txt.
set -uo pipefail
root="$(git rev-parse --show-toplevel)"
mx="${root:?}/packages/material-x"
probe="${root:?}/.plan/reviews/disabled-press-1/probes/connected-inner-corner.browser.test.ts"
engines="${ENGINES:-chromium firefox webkit}"
file=tests/button/button-disabled-press.browser.test.ts

restore() {
  git -C "${root:?}" checkout -- packages/material-x/src
  rm -f "${mx:?}/tests/connected-inner-corner.browser.test.ts"
}
trap restore EXIT

m_renderer() { perl -0pi -e 's/selector\(pressedState, notDisabled\)/pressedState/' "${mx:?}/src/button-group/styles/utils.ts"; }
m_sheet() { perl -0pi -e 's/::slotted\(:active:where\(:not\(:state\(disabled\)\)\)\)/::slotted(:active)/' "${mx:?}/src/button-group/styles/connected/main.styles.css"; }
m_none() { :; }
m_both() { m_renderer; m_sheet; }

for engine in $engines; do
  for mode in none both renderer sheet; do
    echo "== ${engine}: ${mode}"
    "m_${mode}"
    git -C "${root:?}" diff --stat -- packages/material-x/src | tail -1
    (cd "${mx:?}" && MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts "$file" 2>&1) \
      | grep -E '^ *(FAIL|×)|Test Files|Tests  ' | sed -E 's/ [0-9]+ms$//' | sort -u
    cp "${probe:?}" "${mx:?}/tests/connected-inner-corner.browser.test.ts"
    (cd "${mx:?}" && MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts tests/connected-inner-corner.browser.test.ts --silent=false 2>&1) \
      | grep -oE 'READ .*' | sort
    restore
  done
done
