#!/usr/bin/env bash
# #657's review: the 15 card-host rows of tests/reduced-motion.browser.test.ts
# in one engine, with the elevation sheet as at the head or mutated. From
# packages/material-x, after a build:
#   card-hosts.sh <chromium|firefox|webkit> <none|level-1s>
#   level-1s:           `:host { transition: --_level 1s; }` added to the sheet,
#                       which the head's visitor multiplies;
# Restores the sheet from HEAD on exit.
set -euo pipefail
engine=${1:?engine}; mutation=${2:?mutation}
sheet=src/core/styles/elevation/elevation.styles.css
git diff --quiet HEAD -- "$sheet" || { echo "uncommitted changes in $sheet"; exit 2; }
trap 'git checkout -q HEAD -- "$sheet"' EXIT
case "$mutation" in
  none) ;;
  level-1s) printf ':host {\n  transition: --_level 1s;\n}\n\n%s\n' "$(cat "$sheet")" > "$sheet" ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
echo "== $engine $mutation"
MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts --reporter=verbose tests/reduced-motion.browser.test.ts -t 'hosts of the cards' 2>&1 \
  | sed -E 's/\x1b\[[0-9;]*m//g' \
  | grep -E '^\s+(✓|×|↓)|Test Files|      Tests|AssertionError|^\s+- Expected|^\s+\+ Received|"mx-' | head -60 || true
