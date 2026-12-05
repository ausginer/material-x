#!/usr/bin/env bash
# Runs the reviewer's two probes at the head and under M18 / M19, per engine.
set -u
F=/workspaces/worktrees/f
P="${F:?}/.plan/reviews/roving-focus-1/probes"  # copied into the packages to run, then removed
CP="${F:?}/packages/core/tests/controllers/zz-probe-display.browser.test.ts"
GP="${F:?}/packages/material-x/tests/button-group/zz-probe-signal.browser.test.ts"
cp "$P/zz-probe-display.browser.test.ts" "$CP"; cp "$P/zz-probe-signal.browser.test.ts" "$GP"
mut() { python3 - "$@" <<'PY'
import sys; p,o,n=sys.argv[1:4]; s=open(p).read(); assert s.count(o)==1; open(p,'w').write(s.replace(o,n))
PY
}
run() { (cd "$F/packages/$1" && MX_TEST_ENGINES=$e aube exec just test "$2" --reporter=verbose 2>&1 | grep -E '✓|×|Tests ' | sed 's/^ *//'); }
for e in chromium firefox webkit; do
  echo "### $e head"; run core tests/controllers/zz-probe-display.browser.test.ts; run material-x tests/button-group/zz-probe-signal.browser.test.ts
  mut "$F/packages/core/src/controllers/useRovingTabindex.ts" "    if (element.hidden || getComputedStyle(element).display === 'none') {" "    if (element.hidden || (element === item && getComputedStyle(element).display === 'none')) {"
  echo "### $e M18"; run core tests/controllers/zz-probe-display.browser.test.ts
  git -C "$F" checkout -- packages/core/src/controllers/useRovingTabindex.ts
  mut "$F/packages/material-x/src/button-group/connected-button-group.ts" "    useAttributes(this, { value: updateTabStop });" "    void useAttributes; void updateTabStop;"
  echo "### $e M19"; run material-x tests/button-group/zz-probe-signal.browser.test.ts
  git -C "$F" checkout -- packages/material-x/src/button-group/connected-button-group.ts
done
rm -f "${CP:?}" "${GP:?}"
git -C "$F" status --porcelain
