#!/usr/bin/env bash
# #214's first mutation, from the repository's root after `aube install` and a
# build of core: mutation-src.sh <engine>...
# Puts packages/material-x/src as at 614c22266, runs the witness file in each
# engine, then restores src from HEAD. It refuses to run over an unclean src.
set -euo pipefail
root=$(pwd)
src="${root:?}/packages/material-x/src"
if [ -n "$(git -C "${root:?}" status --porcelain -- "${src:?}")" ]; then
  echo "packages/material-x/src isn't clean"; exit 2
fi
restore() {
  git -C "${root:?}" reset -q HEAD -- "${src:?}"
  git -C "${root:?}" checkout -q HEAD -- "${src:?}"
  git -C "${root:?}" clean -fdq -- "${src:?}"
}
trap restore EXIT
git -C "${root:?}" checkout -q 614c22266 -- "${src:?}"
for engine in "$@"; do
  out=$( (cd "${root:?}/packages/material-x" && MX_TEST_ENGINES=$engine aube exec vitest run --project 'browser*' --reporter=verbose \
    tests/form-state-restore.browser.test.ts 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
  echo "== $engine (src at 614c22266)"
  grep -E '^ +Tests |^ +[✓×] ' <<<"$out" | sed -E 's/ [0-9]+ms$//; s/^ +([✓×]) \|[^|]*\| [^>]*> /  \1 /' || true
done
