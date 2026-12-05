#!/usr/bin/env bash
# Run from anywhere; it works in packages/material-x of the slot named below.
# Usage: witness.sh <label> <file> <python-replace-old> <python-replace-new> <project> <test-file> <name-filter>
set -u
cd /workspaces/worktrees/b/packages/material-x
label=$1; file=$2; old=$3; new=$4; project=$5; tfile=$6; filter=$7
cp "$file" "$file.bak"
python3 - "$file" "$old" "$new" <<'PY'
import sys
p,old,new=sys.argv[1:4]; s=open(p).read()
assert s.count(old)>=1, f"not found: {old!r}"
open(p,'w').write(s.replace(old,new))
PY
out=$(aube exec -- vitest run -c vitest.config.ts --project "$project" "$tfile" -t "$filter" 2>&1 | sed 's/\x1b\[[0-9;]*m//g')
mv "$file.bak" "$file"
echo "== $label"
echo "$out" | grep -E "^\s+(✓|×)|Tests " | sed 's/ [0-9]*ms$//'
