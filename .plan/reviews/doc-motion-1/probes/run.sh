#!/usr/bin/env bash
# run.sh <mutation|none> <engines> <files…>: runs files in each engine, one at a
# time, with the mutation applied, and reverts it.
set -uo pipefail
HERE="$(dirname "$(realpath "$0")")"
P="$(git rev-parse --show-toplevel)/packages/material-x"
M=${1:?}; E=${2:?}; shift 2
cd "${P:?}"
echo "## ${M}"
[ "$M" = none ] || "${HERE:?}/mutate.sh" "$M" | tail -1 || exit 1
for engine in ${E//,/ }; do
  echo "### ${engine} (load $(cut -d' ' -f1 /proc/loadavg))"
  MX_TEST_ENGINES=$engine aube exec just test "$@" 2>&1 \
    | grep -E '^ +×|Test Files|Tests |Hook timed out' | sed 's/ [0-9]*ms$//'
done
git -C "${P:?}" checkout -q -- src tests
git -C "${P:?}" status --short src tests
