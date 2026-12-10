#!/usr/bin/env bash
# The probe's runs, in order. From packages/material-x in slot g.
set -uo pipefail
S="${S:?}"; export S
P=tests/doc-motion-probe.browser.test.ts
echo "== the probe file"
for v in none r7 doc docprop; do
  for e in webkit firefox chromium; do
    [ "$e/$v" = chromium/doc ] && continue
    "$S/run.sh" $e $v $P
  done
done
echo "== the repository's rows under the document sheet"
for v in doc docprop; do
  for e in chromium firefox webkit; do
    "$S/run.sh" $e $v tests/reduced-motion.browser.test.ts
    "$S/run.sh" $e $v tests/select/select-motion.browser.test.ts
    "$S/run.sh" $e $v tests/private-properties.browser.test.ts
  done
done
echo "== done"
