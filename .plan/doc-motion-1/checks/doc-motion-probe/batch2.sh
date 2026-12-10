#!/usr/bin/env bash
# Second batch: the component rules under a style query. From packages/material-x in slot g.
set -uo pipefail
S="${S:?}"; export S
echo "== docsq"
for e in webkit firefox chromium; do
  "$S/run.sh" $e docsq tests/doc-motion-probe.browser.test.ts
  "$S/run.sh" $e docsq tests/reduced-motion.browser.test.ts
done
echo "== done2"
