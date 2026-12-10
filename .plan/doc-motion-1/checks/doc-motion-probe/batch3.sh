#!/usr/bin/env bash
# After rebuilding the workspace packages in slot g (the plugin's build there
# predated the multiplier visitor). From packages/material-x in slot g.
set -uo pipefail
S="${S:?}"; export S
echo "== docsq probe"
for e in webkit firefox chromium; do "$S/run.sh" $e docsq tests/doc-motion-probe.browser.test.ts; done
echo "== the repository's rows"
for v in none doc docprop docsq; do
  for e in chromium firefox webkit; do
    "$S/run.sh" $e $v tests/reduced-motion.browser.test.ts
    "$S/run.sh" $e $v tests/select/select-motion.browser.test.ts
    [ $v = none ] || "$S/run.sh" $e $v tests/private-properties.browser.test.ts
  done
done
echo "== done3"
