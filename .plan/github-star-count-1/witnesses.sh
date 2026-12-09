#!/usr/bin/env bash
# #652's witness, from the repository's root after `aube install`, with the
# repair committed: witnesses.sh [base] [varying]
#   base:    packages/site/src/github.ts and tests/support/build-site.node.ts
#            as at b37b76aa1, before the repair.
#   varying: github.ts gives a different count at each evaluation of the module.
# Runs the site's snapshot rows, which build the site and the fixture once in
# the global setup, then restores both files from HEAD. It refuses to run over
# uncommitted changes to them.
set -euo pipefail
root=$(pwd)
site="${root:?}/packages/site"
files=(packages/site/src/github.ts packages/site/tests/support/build-site.node.ts)
if ! git -C "${root:?}" diff --quiet HEAD -- "${files[@]}"; then
  echo "the repair has uncommitted changes; commit them first"; exit 2
fi
restore() { git -C "${root:?}" checkout -q HEAD -- "${files[@]}"; }
trap restore EXIT
for mutation in "$@"; do
  case "$mutation" in
    base) git -C "${root:?}" checkout -q b37b76aa1 -- "${files[@]}" ;;
    varying)
      perl -0pi -e 's/(async function readStarCount\(\): Promise<number \| null> \{\n)/$1  return Math.floor(Math.random() * 1e9);\n/ or die' \
        "${site:?}/src/github.ts" ;;
    *) echo "unknown mutation $mutation"; exit 2 ;;
  esac
done
git -C "${root:?}" diff --stat HEAD -- "${files[@]}"
echo "== snapshot rows${*:+ ($*)} at $(git -C "${root:?}" rev-parse --short HEAD)"
(cd "${site:?}" && aube exec just test tests/snapshot.node.test.ts 2>&1) |
  sed -E 's/\x1b\[[0-9;]*m//g' |
  grep -E '^ +(Test Files|Tests) |^ +× ' | sed -E 's/ [0-9]+ms$//' || true
