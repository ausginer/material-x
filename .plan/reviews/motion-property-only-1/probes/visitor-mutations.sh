#!/usr/bin/env bash
# #657's review: mutations of property 1's check in motion.ts, each run against
# tests/motion.node.test.ts. From packages/vite-custom-element-assets:
#   bash ../../.plan/reviews/motion-property-only-1/probes/visitor-mutations.sh
# Restores src/css/motion.ts from HEAD after each mutation.
set -uo pipefail
f=src/css/motion.ts
git diff --quiet HEAD -- "$f" || { echo "uncommitted changes in $f"; exit 2; }
run() {
  local name=$1 perl=$2
  perl -0pi -e "$perl" "$f"
  if git diff --quiet HEAD -- "$f"; then echo "== $name: NOT APPLIED"; return; fi
  echo "== $name"
  aube exec just test tests/motion.node.test.ts 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' | grep -E '^\s+(×|✗)|Tests  ' | sed 's/^/  /'
  git checkout -q HEAD -- "$f"
}
run 'no refusal' 's/if \(borrower && !hasDuration\) \{/if (false) {/'
run 'a delay counts as a duration' 's/\} else if \(entry\.durations\) \{/} else if (entry.durations || entry.delays) {/'
run 'none names what it animates' "s/entry\.names\.some\(\(name\) => name !== 'none'\)/true/"
run 'iteration count is no borrower' 's/(unreadable = entry\.unreadable \?\? unreadable;)\n\s+borrower \?\?= entry;/$1/'
run 'the shorthand is no duration' 's/(\(\{ unreadable \} = entry\);)\n\s+hasDuration = true;/$1/'
run 'nested declarations unchecked' "s/'nested-declarations'\(rule\) \{\n(\s+)return rewriteBlock/'nested-declarations'(rule) {\n\$1return false \&\& rewriteBlock/"
