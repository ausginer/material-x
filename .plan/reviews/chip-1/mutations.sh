#!/usr/bin/env bash
# Feature proof of #690 at ba33dbce6: applies each mutation to
# packages/material-x/src, runs the chip row files that hold its rows in one
# engine, prints the failing rows, and restores the source with `git checkout`.
# Run from a clean worktree at the head: ENGINE=chromium|firefox|webkit
# bash mutations.sh [name ...]. One engine at a time, nothing else running.
set -uo pipefail
root="$(git rev-parse --show-toplevel)"
mx="${root:?}/packages/material-x"
engine="${ENGINE:?}"
S="$mx/src/chip"
B="tests/chip/chip.browser.test.ts"
SET="tests/chip/chip-set.browser.test.ts"
SPEC="tests/chip/chip.spec.browser.test.ts"
restore() { git -C "${root:?}" checkout -- packages/material-x/src; }
trap restore EXIT
p() { perl -0pi -e "$1" "$2"; }

# The plan's fourteen witnesses (W), and this review's (R).
m_W1() { p "s/\s*setOwnARIA\(target, 'aria-pressed', [^;]*\);//g" "$S/filter-chip.ts"; }
m_W2() { p 's/(\.check \{\n    display: )block;/\1none;/' "$S/styles/filter/main.styles.css"; }
m_W3() { p 's/(command: \(\) => \{\n)/\1          this.selected = !this.selected;\n/' "$S/filter-chip.ts"; }
m_W4() { p 's/          event\.stopPropagation\(\);\n//' "$S/input-chip.ts"; }
m_W5() { p "s/(key === 'Delete'\) \{\n)        event\.preventDefault\(\);\n/\1/" "$S/input-chip.ts"; }
m_W6() { p 's/  min-inline-size: 88px;\n//' "$S/styles/input/main.styles.css"; }
m_W7() { p 's/isItem: isChip,/isItem: () => false,/' "$S/chip-set.ts"; }
m_W8() { p "s/if \(\(key !== 'ArrowLeft' && key !== 'ArrowRight'\) \|\| this\.removeonly\) \{/if (true) {/" "$S/input-chip.ts"; }
m_W9() { p 's/\)\?\.focus\(\);/);/' "$S/chip-set.ts"; }
m_W10() { p 's/if \(removed === record\) \{/if (false) {/' "$S/chip-set.ts"; }
m_W11() { p 's/    outline: 1px solid CanvasText;\n//' "$S/styles/main.styles.css"; }
m_W12() { p 's/gap: 16px 8px;/gap: 8px 8px;/' "$S/styles/set/main.styles.css"; }
m_W13() {
  printf '\n.host:active { border-radius: 12px !important; }\n' >> "$S/styles/main.styles.css"
  printf '\n:host(:active) { border-radius: 12px !important; }\n' >> "$S/styles/input/main.styles.css"
}
m_W14() { p 's/primary\.inert = removeOnly;/primary.inert = false;/' "$S/input-chip.ts"; }
m_R1() { p 's/\.remove > \.press-target \{\n  inset-inline: [^\n]*\n\}//' "$S/styles/input/main.styles.css"; }
m_R2() { p 's/chipActions\.get\(chip\)!\.focusLast\(\);//' "$S/chip-set.ts"; }
m_R3() { p 's/    trackFocus\(primary\);\n    trackFocus\(remove\);\n//' "$S/input-chip.ts"; }
m_R4() { p 's/          event\.stopImmediatePropagation\(\);\n//' "$S/input-chip.ts"; }
m_R5() { p 's/\[mainStyles, elevationStyles, pressTargetStyles, \.\.\.styles\]/[mainStyles, elevationStyles, ...styles]/' "$S/ChipCore.ts"; }
m_R6() { p "s/chips\.includes\(chip\) && chip\.matches\(':focus-within'\)/chips.includes(chip)/" "$S/chip-set.ts"; }
m_R7() { p 's/(  user-select: none;\n\})/  transition: background-color 200ms;\n\1/' "$S/styles/main.styles.css"; }
m_R8() { p 's/    useClickActivation\(this, target\);\n//' "$S/filter-chip.ts"; }
m_R9() { p "s/\(key === 'ArrowRight'\) !== \(getComputedStyle\(this\)\.direction === 'rtl'\)/(key === 'ArrowRight') !== false/" "$S/input-chip.ts"; }
m_R10() { p "s/\(key === 'ArrowLeft'\) ===\s*\(getComputedStyle\(this\)\.direction !== 'rtl'\)/(key === 'ArrowLeft') === true/" "$S/chip-set.ts"; }

declare -A FILES=(
  [none]="$B $SET $SPEC"
  [W1]="$B" [W2]="$SPEC" [W3]="$B $SET" [W4]="$B $SET" [W5]="$B" [W6]="$B"
  [W7]="$B $SET" [W8]="$B $SET" [W9]="$SET" [W10]="$SET" [W11]="$SPEC"
  [W12]="$SPEC" [W13]="$SPEC" [W14]="$B"
  [R1]="$B" [R2]="$SET" [R3]="$B $SET" [R4]="$B" [R5]="$B" [R6]="$SET"
  [R7]="$B" [R8]="$B $SET" [R9]="$B $SET" [R10]="$SET"
)
ORDER=(none W1 W2 W3 W4 W5 W6 W7 W8 W9 W10 W11 W12 W13 W14 R1 R2 R3 R4 R5 R6 R7 R8 R9 R10)
[ $# -gt 0 ] && ORDER=("$@")

cd "${mx:?}"
for name in "${ORDER[@]}"; do
  restore
  [ "$name" = none ] || "m_$name"
  if [ "$name" != none ] && git -C "${root:?}" diff --quiet -- packages/material-x/src; then
    echo "## $name ($engine): MUTATION NOT APPLIED"; continue
  fi
  echo "## $name ($engine): $(git -C "${root:?}" diff --stat -- packages/material-x/src | tail -1)"
  # shellcheck disable=SC2086
  MX_TEST_ENGINES="$engine" timeout 900 aube exec just test ${FILES[$name]} --project='!visual*' 2>&1 \
    | sed 's/\x1b\[[0-9;]*m//g' \
    | grep -E '^ FAIL |^ +Tests +|^ +Test Files +' | sed -E 's/^ FAIL +[^ ]+ +\([a-z]+\) +/FAIL /' | sort -u
done
