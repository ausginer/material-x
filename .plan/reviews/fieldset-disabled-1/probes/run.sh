#!/usr/bin/env bash
# #619's feature proof runs, from the repository's root after `aube install` and
# `just _package-builds`: run.sh <engine> <label> [m1|m2|m3|m4|m5]
#   m1: the four source files as at 614c22266 (the whole repair out).
#   m2: ButtonCore.ts: the useFormDisabled callback doesn't set isFormDisabled.
#   m3: split-button.ts: the useFormDisabled callback doesn't touch the group.
#   m4: fab.ts: static formAssociated = false.
#   m5: TextFieldCore.ts: the useFormDisabled callback doesn't touch the field.
# Runs tests/fieldset-disabled.browser.test.ts and the reviewer's probe, then restores.
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; label=${2:?label}; mutation=${3:-}
root=$(pwd)
pkg="${root:?}/packages/material-x"
src="${pkg:?}/src"
probe="${pkg:?}/tests/reviewer-fieldset-probe.browser.test.ts"
files=(button/ButtonCore.ts button/split-button.ts fab/fab.ts text-field/TextFieldCore.ts)
restore() { for f in "${files[@]}"; do git -C "${root:?}" checkout -q -- "${src:?}/$f"; done; rm -f "${probe:?}"; }
trap restore EXIT
cp "${root:?}/.plan/reviews/fieldset-disabled-1/probes/reviewer-fieldset-probe.browser.test.ts" "${probe:?}"
replace() { python3 -I -c 'import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) == 1, (p, a)
open(p, "w").write(s.replace(a, b))' "$@"; }
case "$mutation" in
  "") ;;
  m1) for f in "${files[@]}"; do git -C "${root:?}" show "614c22266:packages/material-x/src/$f" > "${src:?}/$f"; done ;;
  m2) replace "${src:?}/button/ButtonCore.ts" '    isFormDisabled = disabled;' '    void disabled;' ;;
  m3) replace "${src:?}/button/split-button.ts" "      group.toggleAttribute('disabled', disabled);" '      void disabled;' ;;
  m4) replace "${src:?}/fab/fab.ts" '  static override formAssociated = true;' '  static override formAssociated = false;' ;;
  m5) replace "${src:?}/text-field/TextFieldCore.ts" '      field.disabled = disabled;' '      void disabled;' ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
start=$(date +%s)
out=$(cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose \
  tests/fieldset-disabled.browser.test.ts tests/reviewer-fieldset-probe.browser.test.ts 2>&1 \
  | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $engine, $label${mutation:+ ($mutation)}: $(($(date +%s) - start)) s"
grep -E '^ +Test Files |^ +Tests |^ +× ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ +× \|[^|]*\| tests\/fieldset-disabled.browser.test.ts:[0-9]+ > /  × /' || true
awk '/^PROBE$/{f=1;next} f && /^mx-/{print "  " $0; next} f{f=0}' <<<"$out"
