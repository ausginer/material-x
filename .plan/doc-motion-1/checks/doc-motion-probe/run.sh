#!/usr/bin/env bash
# run.sh <engine> <variant> <file> [vitest args]; from packages/material-x in slot g.
set -uo pipefail
S="${S:?}"; engine="${1:?}" variant="${2:?}" file="${3:?}"; shift 3
cp "$S/doc-motion-probe.browser.test.ts" tests/doc-motion-probe.browser.test.ts
python3 "$S/mutate.py" "$variant" || exit 1
others=$(pgrep -fc 'node .*vitest' || true)
out="$S/out-$engine-$variant-$(basename "$file" .browser.test.ts).txt"
MX_TEST_ENGINES=$engine timeout 1800 aube exec vitest run -c vitest.config.ts --project 'browser*' "$file" --silent=false "$@" > "$out" 2>&1
git checkout -q -- src
rm -f tests/doc-motion-probe.browser.test.ts
echo "$engine $variant $(basename "$file"): $(grep -E '^ +Tests ' "$out" | sed -E 's/ +Tests +//') (other vitest processes at start: $others)"
