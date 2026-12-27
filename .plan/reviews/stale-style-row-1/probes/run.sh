#!/usr/bin/env bash
# run.sh <engine> <mutation|none|held> <with|without> <out-dir> <file>...: runs the files in one engine, on material-x's
# sources with one mutation of ../../doc-motion-1/probes/mutate.sh, with or without #1074's read in emulateReducedMotion.
# held: the copy ../../../stale-style-row-1/probes/row-pressure.browser.test.ts.txt. It reverts what it changes.
set -uo pipefail
R="$(git rev-parse --show-toplevel)"; P="${R:?}/packages/material-x"
engine="${1:?}"; mutation="${2:?}"; repair="${3:?}"; out="${4:?}"; shift 4
# 46743f502 is the merge base.
C=tests/support/playwright-commands.ts
H=tests/zz-671-pressure.browser.test.ts
cd "${P:?}"
[ -z "$(git status --porcelain -- .)" ] || { echo 'tree not clean' >&2; exit 3; }
revert() { git -C "${R:?}" checkout -q -- packages/material-x/src packages/material-x/tests; rm -f -- "${P:?}/${H:?}"; }
trap revert EXIT
[ "$repair" = with ] || git show 46743f502:packages/material-x/$C > $C
case "$mutation" in
  none) ;;
  held) sed 's/__MODE__/held/' "${R:?}/.plan/stale-style-row-1/probes/row-pressure.browser.test.ts.txt" > $H; set -- $H ;;
  *) bash "${R:?}/.plan/reviews/doc-motion-1/probes/mutate.sh" "$mutation" >/dev/null || exit 4 ;;
esac
name="$engine-$mutation-$repair"
MX_TEST_ENGINES="$engine" aube exec vitest run --testTimeout=120000 --reporter=default --reporter=json --outputFile.json="$out/$name.json" "$@" > "$out/$name.txt" 2>&1
echo "$name exit $?"
git diff --stat | tail -1
