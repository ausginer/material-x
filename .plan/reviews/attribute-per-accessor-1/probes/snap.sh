#!/usr/bin/env bash
# Builds core and material-x at a commit in slot d and copies their built files to $2.
set -euo pipefail
rev="${1:?}"; out="${2:?}"
cd /workspaces/worktrees/d
git checkout -q "$rev"
(cd packages/core && aube exec just clean-build >/dev/null 2>&1 || true)
(cd packages/material-x && aube exec just clean-build >/dev/null 2>&1 || true)
aube exec just build > "${out:?}.log" 2>&1
rm -rf "${out:?}"; mkdir -p "${out:?}"
for p in core material-x; do
  (cd "packages/$p" && git ls-files -o -i --exclude-standard -- . ':!node_modules' ':!.vite' ':!**/node_modules/**' | grep -vE '^(node_modules|\.vite|\.cache)/' | while IFS= read -r f; do mkdir -p "${out:?}/$p/$(dirname "$f")"; cp "$f" "${out:?}/$p/$f"; done)
done
echo "built $rev into $out"
