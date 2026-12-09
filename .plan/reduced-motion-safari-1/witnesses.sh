#!/usr/bin/env bash
# #650's local stand-in for the Safari witness, from the repository's root after
# `aube install` and a build:
#   witnesses.sh [base]
# In Chromium, the two emulation commands throw as they do under any provider
# but Playwright, and every `server.provider` condition in material-x's tests
# reads as a provider other than Playwright. That is Safari's case for these
# rows. `base` first restores the 17 test files as at origin/main's merge base.
# Runs the 17 files with the default reporter and the JSON reporter into $OUT
# (default: a temporary file). Prints the counts, the error lines by message
# and each skipped row, then restores every mutated file from HEAD. It refuses
# to run over uncommitted changes under packages/material-x/tests, which the
# restore would discard.
set -euo pipefail
mutation=${1:-}
root=$(pwd)
mx="${root:?}/packages/material-x"
if ! git -C "${root:?}" diff --quiet HEAD -- "${mx:?}/tests"; then
  echo "packages/material-x/tests has uncommitted changes; commit them first"; exit 2
fi
files=(
  tests/badge/badge.spec.browser.test.ts
  tests/card/interactive-card.spec.browser.test.ts
  tests/divider/divider.spec.browser.test.ts
  tests/forced-colors/forced-colors.spec.browser.test.ts
  tests/loading-indicator/loading-indicator.browser.test.ts
  tests/loading-indicator/loading-indicator.spec.browser.test.ts
  tests/navigation/navigation-item-reduced-motion.browser.test.ts
  tests/navigation/navigation-rail-reduced-motion.browser.test.ts
  tests/progress-indicator/circular-progress-indicator.browser.test.ts
  tests/progress-indicator/circular-progress-indicator.spec.browser.test.ts
  tests/progress-indicator/linear-progress-indicator.browser.test.ts
  tests/progress-indicator/linear-progress-indicator.spec.browser.test.ts
  tests/reduced-motion.browser.test.ts
  tests/search/search-view.spec.browser.test.ts
  tests/select/select-motion.browser.test.ts
  tests/switch/switch-motion.browser.test.ts
  tests/switch/switch.spec.browser.test.ts
)
restore() { git -C "${root:?}" checkout -q HEAD -- "${mx:?}/tests"; }
trap restore EXIT
if [ "$mutation" = base ]; then
  base=$(git -C "${root:?}" merge-base HEAD origin/main)
  for f in "${files[@]}"; do git -C "${mx:?}" show "${base:?}:packages/material-x/$f" > "${mx:?}/$f"; done
elif [ -n "$mutation" ]; then
  echo "unknown mutation $mutation"; exit 2
fi
# The two emulation commands throw under every provider, as under Safari's.
perl -0pi -e "s/if \(provider\.name !== 'playwright'\) \{(\s+throw new Error\('emulate(?:ReducedMotion|ForcedColors) needs Playwright'\))/if (true) {\$1/g" "${mx:?}/tests/support/input-commands.node.ts"
for f in "${files[@]}"; do
  perl -pi -e "s/server\.provider !== 'playwright'/true/g; s/server\.provider === 'playwright'/false/g" "${mx:?}/$f"
done
git -C "${root:?}" diff --stat HEAD -- "${mx:?}/tests" | tail -1
out=${OUT:-$(mktemp)}
log=$( (cd "${mx:?}" && MX_TEST_ENGINES=chromium aube exec vitest run -c vitest.config.ts --reporter=default --reporter=json --outputFile.json="$out" "${files[@]}" 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
node -e '
const r = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
console.log(`== ${process.argv[2] || "head"}: ${r.numPassedTests} passed, ${r.numFailedTests} failed, ${r.numPendingTests} skipped of ${r.numTotalTests}`);
const errors = new Map();
for (const file of r.testResults) for (const t of file.assertionResults) {
  if (t.status === "failed") { const e = (t.failureMessages[0] || "").split("\n")[0]; errors.set(e, (errors.get(e) || 0) + 1); }
}
for (const [e, n] of errors) console.log(`  failed ${n}, first line in the JSON report: ${e}`);
for (const file of r.testResults) {
  const skipped = file.assertionResults.filter((t) => t.status !== "passed" && t.status !== "failed");
  if (skipped.length) { console.log(`  skipped ${skipped.length} in ${file.name.replace(/.*packages\/material-x\//, "")}`); for (const t of skipped) console.log(`    - ${t.fullName}`); }
}' "$out" "$mutation"
# The JSON reporter carries a command's error as "Error: empty"; the default
# reporter prints its message, once per failed row and once in its summary.
echo "  error lines in the default reporter's output, by message:"
grep -E '^(Error|[A-Za-z]+Error): ' <<<"$log" | sort | uniq -c | sed 's/^/   /' || echo "    none"
