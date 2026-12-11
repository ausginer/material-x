#!/usr/bin/env bash
# run.sh <engine> <mutation|none> <test file>...: applies the mutation, runs
# the files in one engine, prints the failing rows and the totals, and reverts
# the sources. A core mutation rebuilds core before and after the run.
set -uo pipefail
R="$(git rev-parse --show-toplevel)"
P="${R:?}/packages/material-x"
HERE="$(cd "$(dirname "$0")" && pwd)"
engine="${1:?}"; mutation="${2:?}"; shift 2
echo "== ${mutation} in ${engine}: $*"
if [ "${mutation}" != none ]; then
  bash "${HERE:?}/mutate.sh" "${mutation}" || exit 1
  [ "${mutation}" = reduce-ignored ] && (cd "${R:?}/packages/core" && aube exec just build >/dev/null 2>&1)
fi
(cd "${P:?}" && MX_TEST_ENGINES="${engine}" timeout 900 aube exec just test "$@" 2>&1) \
  | sed 's/\x1b\[[0-9;]*m//g' | grep -E '^ +(×|✗)|^ +Tests |^ +Test Files |Error:' | grep -v 'deprecated' | head -60
if [ "${mutation}" != none ]; then
  git -C "${R:?}" checkout -- packages
  [ "${mutation}" = reduce-ignored ] && (cd "${R:?}/packages/core" && aube exec just build >/dev/null 2>&1)
fi
test -z "$(git -C "${R:?}" diff --name-only -- packages)" || echo "!! sources not reverted"
