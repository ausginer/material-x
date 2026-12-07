#!/usr/bin/env bash
# The feature proof's mutation runs of #607, from the repository's root after
# `aube install` and `just _package-builds`: material-x's
# tests/list/sortable-list.browser.test.ts in the engine given, under each
# mutation, one at a time, restoring the sources after each.
#   run.sh <engine> m1 m2 m3
set -euo pipefail
engine=${1:?chromium, firefox or webkit}; shift
root=$(pwd)
pkg="${root:?}/packages/material-x"
sortable="${pkg:?}/src/list/useSortable.ts"
core="${pkg:?}/src/list/ListItemCore.ts"
restore() { git -C "${root:?}" checkout -q -- "${sortable:?}" "${core:?}"; }
trap restore EXIT
mutate() {
  python3 -I - "$sortable" "$core" "$1" <<'PY'
import sys
sortable, core, variant = sys.argv[1:4]
edits = {
  # m1 (property 2's mechanism, the implementer's): drag gets the handle the item had when it joined.
  'm1': (sortable, '    handle: () => handle,\n  };', '    handle: ((joined) => () => joined)(handle),\n  };'),
  # m2: the item's receiver gives no handle, so drag gets the item.
  'm2': (core, '    handle: () => item?.handle() ?? null,', '    handle: () => null,'),
  # m3: drag gets the handle of a disabled item.
  'm3': (sortable, 'isDisabled(item) ? null : (listItems.get(item)?.handle() ?? item)', '(listItems.get(item)?.handle() ?? item)'),
}
path, old, new = edits[variant]
s = open(path).read()
assert s.count(old) == 1, variant
open(path, 'w').write(s.replace(old, new))
PY
}
for variant in "$@"; do
  mutate "$variant"
  start=$(date +%s)
  out=$(cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --reporter=verbose tests/list/sortable-list.browser.test.ts 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g') || true
  echo "== $engine, $variant: $(($(date +%s) - start)) s"
  grep -E '^ +Tests ' <<<"$out" | sed 's/^ */  /'
  grep -E '^ +× ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ *× \|[^|]*\| [^ ]+ > /  × /' | sort -u || true
  restore
done
