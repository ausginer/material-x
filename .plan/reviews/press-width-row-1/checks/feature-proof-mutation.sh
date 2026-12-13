#!/usr/bin/env bash
# The reviewer's run of #134 r1's mutation on #719's width row: after the group
# settles, standardGroup() adopts into each member's shadow root a sheet that
# holds `.host` at its resting width. Each engine runs alone, with the rows of
# `repo:RD-156 property 5`, then the file is restored. Run from a clean tree:
#   bash .plan/reviews/press-width-row-1/checks/feature-proof-mutation.sh
set -uo pipefail
cd "$(git rev-parse --show-toplevel)/packages/material-x"
F=tests/button/press.spec.browser.test.ts

perl -0pi -e 's/(  await nextFrame\(\);\n  await settleAnimations\(group\);\n)(\n  return group;\n\}\n\n\/\*\* The paddings that a press)/$1  for (const member of group.children) {\n    const width = implementationOf(member).getBoundingClientRect().width;\n    const sheet = new CSSStyleSheet();\n    sheet.replaceSync(`.host { box-sizing: border-box; inline-size: \${width}px; }`);\n    member.shadowRoot!.adoptedStyleSheets = [...member.shadowRoot!.adoptedStyleSheets, sheet];\n  }\n$2/' $F
git diff --stat -- $F
git diff -U0 -- $F | grep '^+' | grep -v '^+++'

for engine in chromium firefox webkit; do
  project=spec
  [ "$engine" = chromium ] || project="spec/$engine"
  echo "=== $engine, mutated: property 5"
  MX_TEST_ENGINES=$engine aube exec vitest run -c vitest.config.ts --project "$project" \
    --reporter=verbose $F -t 'property 5' 2>&1 \
    | sed 's/\x1b\[[0-9;]*m//g' | grep -E '^ +[✓×] |Tests  ' \
    | sed -E -e 's/ [0-9]+ms$//' -e 's/^ +([✓×]) .*a standard group’s width > /\1 /'
done
git checkout -- $F
