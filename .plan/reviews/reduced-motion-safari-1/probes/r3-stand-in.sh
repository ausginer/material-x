#!/usr/bin/env bash
# #656's recheck against #650 r3: the reviewer's Safari stand-in (#656's
# feature proof, probes/stand-in.sh) on reduced-motion.browser.test.ts alone.
# From the repository's root, after a build:  r3-stand-in.sh <engine> <case>
# In every case both emulation commands throw under every provider, as under
# Safari's, and `server.provider !== 'playwright'` reads as true.
#   head:  the file as at HEAD; the reset's guard reads as false.
#   prior: the file as at bcd4812d5, before 12259c9bc (RD-149's row inside the
#          Playwright-only block, the reset unguarded).
#   reset: as head, but the reset's guard reads as true.
#   play:  the file as at HEAD in the named engine under Playwright, unmutated.
set -euo pipefail
engine=${1:?engine}; mutation=${2:?case}
root=$(pwd); mx="${root:?}/packages/material-x"; f=tests/reduced-motion.browser.test.ts
git -C "${root:?}" diff --quiet HEAD -- "${mx:?}/tests" || { echo "uncommitted changes in tests"; exit 2; }
trap 'git -C "${root:?}" checkout -q HEAD -- "${mx:?}/tests"' EXIT
playwright=false
case "$mutation" in
  head|play) ;;
  reset) playwright=true ;;
  prior) git -C "${mx:?}" show "bcd4812d5:packages/material-x/$f" > "${mx:?}/$f" ;;
  *) echo "unknown case $mutation"; exit 2 ;;
esac
if [ "$mutation" != play ]; then
  perl -0pi -e "s/if \(provider\.name !== 'playwright'\) \{(\s+throw new Error\('emulate(?:ReducedMotion|ForcedColors) needs Playwright'\))/if (true) {\$1/g" "${mx:?}/tests/support/input-commands.node.ts"
  perl -pi -e "s/server\.provider !== 'playwright'/true/g; s/server\.provider === 'playwright'/$playwright/g" "${mx:?}/$f"
fi
echo "== $engine $mutation: $(git -C "${root:?}" diff --shortstat HEAD -- "${mx:?}/tests")"
out=$(mktemp)
log=$( (cd "${mx:?}" && MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts --project 'browser*' --reporter=default --reporter=json --outputFile.json="$out" "$f" 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
node -e '
const r = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
console.log(`${r.numPassedTests} passed, ${r.numFailedTests} failed, ${r.numPendingTests} skipped of ${r.numTotalTests}`);
for (const file of r.testResults) for (const t of file.assertionResults)
  if (t.title.includes("under a div that sets the multiplier to 0")) console.log(`  RD-149 row: ${t.status}${t.failureMessages.length ? " :: " + t.failureMessages[0].split("\n")[0] : ""}`);
' "$out"
echo "  error lines, by message:"
grep -E '^(Error|[A-Za-z]+Error): ' <<<"$log" | sort | uniq -c | sed 's/^/   /' || echo "    none"
rm -f "${out:?}"
