#!/usr/bin/env bash
# run.sh <mutation|none> <engines> <files…>: runs files in each engine, one at
# a time, with the mutation applied, and reverts it.
set -uo pipefail
HERE="$(dirname "$(realpath "$0")")"
P="$(git rev-parse --show-toplevel)/packages/material-x"
M=${1:?}; E=${2:?}; shift 2
cd "${P:?}"
echo "## ${M}"
[ "$M" = none ] || "${HERE:?}/mutate.sh" "$M" | tail -1 || exit 1
for engine in ${E//,/ }; do
  echo "### ${engine} (load $(cut -d' ' -f1 /proc/loadavg))"
  out=$(MX_TEST_ENGINES=$engine aube exec just test "$@" 2>&1)
  echo "$out" | grep -E 'Test Files|      Tests |Hook timed out' | sed 's/ [0-9]*ms$//'
  echo "   failed hover rows: $(echo "$out" | grep -cE '^ +×.*hover layer')"
  echo "   failed press rows: $(echo "$out" | grep -cE '^ +×.*press wave')"
  echo "   other failed rows: $(echo "$out" | grep -E '^ +×' | grep -cvE 'hover layer|press wave')"
done
git -C "${P:?}" checkout -q HEAD -- src
git -C "${P:?}" status --short src
