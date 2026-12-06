#!/usr/bin/env bash
# Runs each mutation's row file in each engine named, one run at a time, and
# restores the site's sources after each. Usage: run-mutations.sh <engines...>
set -uo pipefail
S="${S:?set S to a scratch directory}"
F=/workspaces/worktrees/f
SITE="${F:?}/packages/site"
OUT="${S:?}/mutations.log"

# mutation | file | -t pattern
ROWS=(
  'G3-media|tests/rows/chrome.node.test.ts|G3'
  'G4-selected|tests/rows/chrome.node.test.ts|G4'
  'G5-boxes|tests/rows/chrome.node.test.ts|G5'
  'G5-rail-width|tests/rows/chrome.node.test.ts|G5'
  'G5-rail-item|tests/rows/chrome.node.test.ts|G5'
  'G5-bar-item|tests/rows/chrome.node.test.ts|G5'
  'G5-fab|tests/rows/chrome.node.test.ts|G5'
  'G5-logo|tests/rows/chrome.node.test.ts|G5'
  'G5-trail-control|tests/rows/chrome.node.test.ts|G5'
  'G5-trail-none|tests/rows/chrome.node.test.ts|G5'
  'G5-fab-expanded|tests/rows/chrome.node.test.ts|G5'
  'G6-inline|tests/rows/scheme.node.test.ts|G6'
  'G6-deferred|tests/rows/scheme.node.test.ts|G6'
  'G6-body-end|tests/rows/scheme.node.test.ts|G6'
  'G7-removal|tests/rows/scheme.node.test.ts|G7'
  'G2-pagefind|tests/rows/search.node.test.ts|G2'
  'G8-focus|tests/rows/search.node.test.ts|G8'
  'G8-shortcut|tests/rows/search.node.test.ts|G8'
  'G8-useragent|tests/rows/search.node.test.ts|G8'
  'G8-compact|tests/rows/search.node.test.ts|G8'
  'G9-body|tests/rows/search.node.test.ts|G9'
  'G10-enter|tests/rows/search.node.test.ts|G10'
  'G11-anchor|tests/rows/search.node.test.ts|G11'
  'G12-decoded|tests/rows/search.node.test.ts|G12'
)

# mutation | file | -t pattern

for engine in "$@"; do
  for row in "${ROWS[@]}"; do
    IFS='|' read -r name file pattern <<< "$row"
    git -C "$F" checkout -- packages/site/src
    node "$(dirname "$0")/recheck-mutate.mjs" "$name" || { echo "== $engine $name: NOT APPLIED" >> "$OUT"; continue; }
    log="$S/m-$engine-$name.log"
    (cd "$SITE" && MX_TEST_ENGINES="$engine" aube exec -- vitest run -c vitest.config.ts "$file" -t "$pattern" > "$log" 2>&1)
    code=$?
    {
      echo "== $engine $name (exit $code): $(grep -E '^ +Tests ' "$log" | sed 's/^ *//')"
      grep -E '^ +(FAIL|×) ' "$log" | sed 's/^ */   /' | sort -u
    } >> "$OUT"
  done
done
git -C "$F" checkout -- packages/site/src
echo "== done $*" >> "$OUT"
