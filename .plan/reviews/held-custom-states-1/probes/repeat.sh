#!/usr/bin/env bash
# repeat.sh <engine> <runs>: with core's #states removed (core rebuilt once), runs the
# witness file alone <runs> times and prints each row's result, then restores and rebuilds.
set -euo pipefail
engine=${1:?}; runs=${2:?}
root=$(pwd); pkg="${root:?}/packages/material-x"; core="${root:?}/packages/core/src/element.ts"
restore() { git -C "${root:?}" checkout -q -- "${core:?}"; (cd "${root:?}" && aube exec nx run core:build --skipNxCache >/dev/null 2>&1); }
trap restore EXIT
python3 -I -c 'import sys
p=sys.argv[1]; s=open(p).read(); a="  readonly #states = this.#internals.states;\n"; assert s.count(a)==1; open(p,"w").write(s.replace(a,""))' "${core:?}"
(cd "${root:?}" && aube exec nx run core:build --skipNxCache >/dev/null 2>&1)
! grep -q '#states' "${root:?}/packages/core/element.js"
for run in $(seq 1 "$runs"); do
  echo "== $engine, m1, witness file alone, run $run"
  (cd "${pkg:?}" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose tests/custom-states-collected.browser.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g' | grep -E '^ +[✓×] ' | sed -E 's/^ +([✓×]) .*> (should [^0-9]*[a-z]).*/   \1 \2/' || true
done
