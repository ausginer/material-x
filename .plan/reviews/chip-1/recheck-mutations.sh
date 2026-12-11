#!/usr/bin/env bash
# Recheck of #690 at 317bffc73: applies each mutation to
# packages/material-x/src, runs the chips' browser row files in one engine,
# prints the failing rows, and restores the source with `git checkout`.
# Run from a clean worktree at the head: ENGINE=chromium|firefox|webkit
# bash recheck-mutations.sh [name ...]. One engine at a time, nothing else running.
set -uo pipefail
root="$(git rev-parse --show-toplevel)"
mx="${root:?}/packages/material-x"
engine="${ENGINE:?}"
S="$mx/src/chip"
B="tests/chip/chip.browser.test.ts"
SET="tests/chip/chip-set.browser.test.ts"
restore() { git -C "${root:?}" checkout -- packages/material-x/src; }
trap restore EXIT
p() { perl -0pi -e "$1" "$2"; }

# The plan's witnesses of the second amendment (M1 to M3, and C10's third as
# M4), this review's (R6, R7, C1), and two of the feature proof's whose code
# is beside the remedy (W4, W14).
# M1: every host click stopped, as at b76d780e8.
m_M1() { p 's/\n\s*if \(!this\.removeonly\) \{\n\s*primary\.click\(\);\n\s*\}//' "$S/input-chip.ts"; }
# M2: the host click let through unchanged.
m_M2() { p 's/\n\s*event\.stopImmediatePropagation\(\);\n\n\s*if \(!this\.removeonly\) \{\n\s*primary\.click\(\);\n\s*\}//' "$S/input-chip.ts"; }
# M3: a remove-only chip's host click replaced by the remove button's activation.
m_M3() { p 's/if \(!this\.removeonly\) \{\n(\s*)primary\.click\(\);/{\n$1(this.removeonly ? remove : primary).click();/' "$S/input-chip.ts"; }
# M4: the primary button's click added without stopping the host's.
m_M4() { p 's/\n\s*event\.stopImmediatePropagation\(\);\n\n(\s*if \(!this\.removeonly\))/\n\n$1/' "$S/input-chip.ts"; }
# C1: the host listener in the bubble phase.
m_C1() { p 's/\{ capture: true \}/{ capture: false }/' "$S/input-chip.ts"; }
m_R6() { p "s/chips\.includes\(chip\) && chip\.matches\(':focus-within'\)/chips.includes(chip)/" "$S/chip-set.ts"; }
m_R7() { p 's/(  user-select: none;\n\})/  transition: background-color 200ms;\n\1/' "$S/styles/main.styles.css"; }
m_W4() { p 's/          event\.stopPropagation\(\);\n//' "$S/input-chip.ts"; }
m_W14() { p 's/primary\.inert = removeOnly;/primary.inert = false;/' "$S/input-chip.ts"; }

ORDER=(none M1 M2 M3 M4 C1 R6 R7 W4 W14)
[ $# -gt 0 ] && ORDER=("$@")

cd "${mx:?}"
for name in "${ORDER[@]}"; do
  restore
  [ "$name" = none ] || "m_$name"
  if [ "$name" != none ] && git -C "${root:?}" diff --quiet -- packages/material-x/src; then
    echo "## $name ($engine): MUTATION NOT APPLIED"; continue
  fi
  echo "## $name ($engine): $(git -C "${root:?}" diff --stat -- packages/material-x/src | tail -1)"
  MX_TEST_ENGINES="$engine" timeout 900 aube exec just test "$B" "$SET" 2>&1 \
    | sed 's/\x1b\[[0-9;]*m//g' \
    | grep -E '^ +× |^ +Tests +|^ +Test Files +' | sed -E 's/ [0-9]+ms$//'
done
