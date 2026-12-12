#!/usr/bin/env bash
# The reviewer's probe of the site's rows after a change to a Sätteri plugin,
# in Chromium, once with Astro's content cache (node_modules/.astro) as the
# last run's builds left it, and once with the cache removed: SP3, which reads
# the fixture copy's build, with the raw-HTML transform removed; and SP6, which
# reads the real copy's, with the images' lazy loading removed, after an
# unmutated run that leaves the cache. Run from packages/site of a clean tree
# that has built.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)/packages/site"
site="$(pwd)"

run() {
  aube exec just test --reporter=verbose tests/rows/spec-rendering.node.test.ts -t "$1" 2>&1 \
    | sed 's/\x1b\[[0-9;]*m//g' \
    | grep -E '^ +[✓×] |Test Files|Tests  ' \
    | sed -E -e 's/ [0-9]+ms$//' -e 's/tests\/rows\/[a-z-]+\.node\.test\.ts:[0-9]+ > //'
}

probe() {
  local filter="$1" pattern="$2" replacement="$3"
  sed -i "s/$pattern/$replacement/" src/spec/markdown.ts
  git diff --stat -- src
  echo "=== $filter, the cache as the last run left it: $(ls node_modules/.astro | tr '\n' ' ')"
  run "$filter"
  echo "=== $filter, the cache removed"
  rm -rf "${site:?}/node_modules/.astro"
  run "$filter"
  git checkout -- src
}

case "${1:-both}" in
  SP3|both) probe SP3 '^  html(node, ctx) {$' '&\n    return;' ;;&
  SP6|both)
    echo '=== unmutated, to leave the cache'
    run 'SP6: images should draw each image'
    probe 'SP6: images should draw each image' "^          ctx.setProperty(image, 'loading', 'lazy');$" '' ;;
esac
rm -rf "${site:?}/node_modules/.astro"
