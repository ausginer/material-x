#!/usr/bin/env bash
# Replaces the top app bar's title font with the variable title-large typescale,
# whose only differing sub-token is font-name ("Roboto Flex"), runs the top app
# bar's spec file in each engine, one at a time, and restores the file.
set -u
cd "$(git rev-parse --show-toplevel)"
f=packages/material-x/src/top-app-bar/styles/default/tokens.ts
out="${1:?out-file}"
trap 'git checkout -- "${f:?}"' EXIT
sed -i "s/'title.font': 'md.comp.app-bar.small.title.font'/'title.font': 'md.sys.typescale.variable.title-large'/" "${f:?}"
git diff -- "${f:?}" > "${out:?}"
for e in chromium firefox webkit; do
  echo "== ${e}" >> "${out:?}"
  (cd packages/material-x && MX_TEST_ENGINES="${e}" aube exec -- just test --reporter=verbose tests/top-app-bar/top-app-bar.spec.browser.test.ts 2>&1) \
    | sed 's/\x1b\[[0-9;]*m//g' | grep -E '^ FAIL |^AssertionError|^ +Tests  |Unknown Material token' >> "${out:?}"
done
