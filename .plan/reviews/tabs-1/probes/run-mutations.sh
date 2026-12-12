#!/usr/bin/env bash
# Runs each mutation in each engine given, one at a time, restoring the file after.
R=/workspaces/worktrees/d
P=/tmp/claude-1000/s/470713866345/scratchpad/tabs
OUT="${P:?}/mutations-$1.txt"
: > "$OUT"
for e in $1; do for m in ${2:-M1 M2 M3 M4 M5 M6 M7 M8 M9 M10 M11a M11b M12a M12b M14 M15 M16 M17 M18 M19}; do
  f=$(python3 -I "$P/mutate.py" "$R" "$m" path); files=$(python3 -I "$P/mutate.py" "$R" "$m" files)
  if [ "$e" = webkit ] && [ "$m" = M7 ]; then echo "$e $m skipped: no forced-colors emulation in WebKit" >> "$OUT"; continue; fi
  python3 -I "$P/mutate.py" "$R" "$m" apply || { echo "$e $m APPLY-FAILED" >> "$OUT"; continue; }
  res=$(cd "$R/packages/material-x" && MX_TEST_ENGINES=$e timeout 600 aube exec just test $files 2>&1 | grep -E "^\s+Tests |^ FAIL " | sed 's/\x1b\[[0-9;]*m//g')
  git -C "$R" checkout -- "$f"
  { echo "== $e $m ($f)"; echo "$res"; } >> "$OUT"
done; done
git -C "$R" status --short >> "$OUT"
