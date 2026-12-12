#!/usr/bin/env bash
# Runs each recheck mutation in each engine given, one at a time, restoring the file after.
R=/workspaces/worktrees/e
P=/tmp/claude-1000/s/973608947384/scratchpad/tabs
OUT="${P:?}/recheck-$1.txt"
: > "$OUT"
for e in $1; do for m in ${2:-R1a R1b R1c R2a R2b R2c R3}; do
  f=$(python3 -I "$P/recheck-mutate.py" "$R" "$m" path); files=$(python3 -I "$P/recheck-mutate.py" "$R" "$m" files)
  python3 -I "$P/recheck-mutate.py" "$R" "$m" apply || { echo "$e $m APPLY-FAILED" >> "$OUT"; continue; }
  res=$(cd "$R/packages/material-x" && MX_TEST_ENGINES=$e timeout 900 aube exec just test $files 2>&1 | grep -E "^\s+Tests |^ FAIL |Error:" | sed 's/\x1b\[[0-9;]*m//g')
  git -C "$R" checkout -- "$f"
  { echo "== $e $m ($f)"; echo "$res"; } >> "$OUT"
done; done
git -C "$R" status --short >> "$OUT"
