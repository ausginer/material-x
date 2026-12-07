#!/usr/bin/env bash
# The feature proof's runs of #608, from the repository's root after `aube install`
# and `just _package-builds`: the plugin's tests and the place-cases probe, on the
# head and under each mutation of `place()`, which it restores.
#   run.sh [repair|m1|m2|m3]
set -euo pipefail
variant=${1:?repair, m1, m2 or m3}
pkg="$(pwd)/packages/vite-traits-plugin"
src="${pkg:?}/src/plugin.ts"
probe="${pkg:?}/tests/zz-place-cases.node.test.ts"
here=$(dirname "$0")
restore() { git checkout -q -- "${src:?}"; rm -f "${probe:?}"; }
trap restore EXIT
mutate() {
  python3 -I - "$src" "$1" <<'PY'
import sys
path, variant = sys.argv[1], sys.argv[2]
s = open(path).read()
edits = {
  # m1: no mapping; the place is counted in the lowered text, as at the base.
  'm1': ('  if (magic) {\n    // Each segment', '  if (false as boolean) {\n    // Each segment'),
  # m2: the line is mapped and the column isn't.
  'm2': ('      column = segment[3]! + column - segment[0]!;\n', ''),
  # m3: the first segment of the line rather than the last at or before the column.
  'm3': ('.mappings[line]?.findLast(([start]) => start! <= column);', '.mappings[line]?.[0];'),
}
old, new = edits[variant]
assert s.count(old) == 1, variant
open(path, 'w').write(s.replace(old, new))
PY
}
[[ $variant == repair ]] || mutate "$variant"
cp "$here/place-cases.node.test.ts.txt" "$probe"
cd "$pkg"
out=$(aube exec vitest run --reporter=verbose tests 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g') || true
echo "== $variant"
grep -E '^ +Tests ' <<<"$out" | sed 's/^ */  /'
grep -E '^ +× ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ */  /' | sort -u || true
grep -E ': expected .*, named ' <<<"$out" | sed -E 's/^ */  /' | sort -u || true
