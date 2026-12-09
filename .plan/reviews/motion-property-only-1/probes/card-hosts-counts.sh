#!/usr/bin/env bash
# #657's merge recheck: card-hosts.sh's mutation, counting the rows by outcome.
# card-hosts.sh's `head -60` cuts the summary at 153cb8f98, where the file
# reports 45 skipped rows before the card rows. From packages/material-x,
# after a build:
#   card-hosts-counts.sh <chromium|firefox|webkit> <none|level-1s>
#   level-1s: `:host { transition: --_level 1s; }` added to the elevation sheet.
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
out=$(MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts --reporter=verbose tests/reduced-motion.browser.test.ts -t 'hosts of the cards' 2>&1 \
  | sed -E 's/\x1b\[[0-9;]*m//g' || true)
echo "== $engine $mutation"
echo "card-host rows failed: $(grep -cE '^\s+× .*hosts of the cards' <<<"$out" || true)"
echo "card-host rows passed: $(grep -cE '^\s+✓ .*hosts of the cards' <<<"$out" || true)"
echo "other rows failed:     $(grep -E '^\s+× ' <<<"$out" | grep -vc 'hosts of the cards' || true)"
grep -E 'Test Files|      Tests' <<<"$out" || true
