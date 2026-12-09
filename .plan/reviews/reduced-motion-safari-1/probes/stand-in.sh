#!/usr/bin/env bash
# #656's review: the implementer's Safari stand-in (.plan/reduced-motion-safari-1/
# witnesses.sh) in a named engine, with the reviewer's mutations. From the
# repository's root, after a build:
#   stand-in.sh <chromium|firefox|webkit> <head|base|reset>
# In every case the two emulation commands throw under every provider, as under
# Safari's, and every `skipIf(server.provider !== 'playwright')` reads as true.
#   head:  the rows as at HEAD; each top-level reset reads its guard as false.
#   base:  the 17 files as at the merge base with origin/main, so the unit's
#          conditions are gone (the mutation that removes the mechanism).
#   reset: as head, but each `if (server.provider === 'playwright')` around a
#          top-level reset reads as true: the reset runs beside every row.
# Prints the counts, the failed rows' first error lines by message, and the
# skipped rows by file. Restores packages/material-x/tests from HEAD on exit.
set -euo pipefail
engine=${1:?engine}; mutation=${2:?mutation}
root=$(pwd)
mx="${root:?}/packages/material-x"
git -C "${root:?}" diff --quiet HEAD -- "${mx:?}/tests" || { echo "uncommitted changes in tests"; exit 2; }
mapfile -t files < <(sed -n '/^files=(/,/^)/p' "${root:?}/.plan/reduced-motion-safari-1/witnesses.sh" | grep -o 'tests/[^ ]*')
restore() { git -C "${root:?}" checkout -q HEAD -- "${mx:?}/tests"; }
trap restore EXIT
case "$mutation" in
  head) playwright=false ;;
  reset) playwright=true ;;
  base)
    playwright=false
    base=$(git -C "${root:?}" merge-base HEAD origin/main)
    for f in "${files[@]}"; do git -C "${mx:?}" show "${base:?}:packages/material-x/$f" > "${mx:?}/$f"; done ;;
  *) echo "unknown mutation $mutation"; exit 2 ;;
esac
perl -0pi -e "s/if \(provider\.name !== 'playwright'\) \{(\s+throw new Error\('emulate(?:ReducedMotion|ForcedColors) needs Playwright'\))/if (true) {\$1/g" "${mx:?}/tests/support/input-commands.node.ts"
for f in "${files[@]}"; do
  perl -pi -e "s/server\.provider !== 'playwright'/true/g; s/server\.provider === 'playwright'/$playwright/g" "${mx:?}/$f"
done
echo "== $engine $mutation: $(git -C "${root:?}" diff --shortstat HEAD -- "${mx:?}/tests")"
out=$(mktemp)
log=$( (cd "${mx:?}" && MX_TEST_ENGINES="$engine" aube exec vitest run -c vitest.config.ts --reporter=default --reporter=json --outputFile.json="$out" "${files[@]}" 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
node -e '
const r = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
console.log(`${r.numPassedTests} passed, ${r.numFailedTests} failed, ${r.numPendingTests} skipped of ${r.numTotalTests}`);
for (const file of r.testResults) {
  const by = (s) => file.assertionResults.filter((t) => s(t.status)).length;
  console.log(`  ${file.name.replace(/.*packages\/material-x\//, "")}: ${by((s) => s === "passed")} passed, ${by((s) => s === "failed")} failed, ${by((s) => s !== "passed" && s !== "failed")} skipped`);
}' "$out"
echo "  error lines in the default reporter, by message:"
grep -E '^(Error|[A-Za-z]+Error): ' <<<"$log" | sort | uniq -c | sed 's/^/   /' || echo "    none"
rm -f "${out:?}"
