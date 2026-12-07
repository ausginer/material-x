#!/usr/bin/env bash
# The feature proof's runs of #609, from the repository's root after `aube install`:
# packages/macros' tests on the head and under each mutation of the static block's
# branch of isShadowed in src/expand.ts, which it restores.
set -euo pipefail
root=$(pwd)
src="${root:?}/packages/macros/src/expand.ts"
restore() { git -C "${root:?}" checkout -q -- "${src:?}"; }
trap restore EXIT
branch="    } else if (node.type === 'StaticBlock') {
      declaredIn(node.body, names);
      varsOf(node.body, names);
"
run() {
  local label=$1 out
  out=$(cd "${root:?}/packages/macros" && aube exec vitest run --reporter=verbose tests 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g') || true
  echo "== $label"
  grep -E '^ +Tests ' <<<"$out" | sed 's/^ */  /'
  grep -E '^ +× ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ */  /' | sort -u || true
}
mutate() {
  python3 -I - "$src" "$branch" "$1" <<'PY'
import sys
path, branch, new = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(path).read()
assert s.count(branch) == 1
open(path, 'w').write(s.replace(branch, new))
PY
}
run 'the head'
mutate "    } else if (node.type === 'StaticBlock') {
      varsOf(node.body, names);
"
run "M4: the static block's lexical declarations not read (declaredIn removed)"
restore
mutate "    } else if (node.type === 'StaticBlock') {
      declaredIn(node.body, names);
"
run "M4v: the static block's vars not read (varsOf removed)"
restore
mutate "    } else if (node.type === 'StaticBlock') {
"
run "M4b: neither read"
