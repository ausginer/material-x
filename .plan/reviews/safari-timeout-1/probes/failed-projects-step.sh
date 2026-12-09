#!/usr/bin/env bash
# #663's review: the `Failed projects` step's shell at fdb271b1d, run on
# three logs, without GitHub. The step's two lines, verbatim, print to stdout
# in place of $GITHUB_OUTPUT.
set -euo pipefail
dir="$(mktemp -d)"; trap 'rm -rf "${dir:?}"' EXIT
step() {
  projects="$(sed -n 's/^\(.*\) exited with [1-9][0-9]*$/\1/p' "$1" 2>/dev/null | paste -sd ',' - | sed 's/,/, /g')"
  echo "projects=${projects:-none named: the job failed before a project reported its status}"
}
printf 'browser/core/safari exited with 0\nbrowser/drag/safari exited with 0\nbrowser/material-x/safari exited with 0\n' > "$dir/passed-then-cancelled.log"
printf 'browser/core/safari exited with 0\nbrowser/material-x/safari exited with 1\n' > "$dir/failed-then-cancelled.log"
: > "$dir/cancelled-before-any-status.log"
for log in passed-then-cancelled failed-then-cancelled cancelled-before-any-status; do
  echo "$log: $(step "$dir/$log.log")"
done
