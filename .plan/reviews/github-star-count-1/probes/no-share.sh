#!/usr/bin/env bash
# The reviewer's mutation for #652 r1, from the repository's root at the head:
# the setup's two lines that read the count and set MX_STAR_COUNT are removed,
# and github.ts is mutated as witnesses.sh's `varying` does. github.ts keeps its
# MX_STAR_COUNT branch. Runs the snapshot rows, then restores both files.
set -euo pipefail
root=$(pwd)
site="${root:?}/packages/site"
files=(packages/site/src/github.ts packages/site/tests/support/build-site.node.ts)
git -C "${root:?}" diff --quiet HEAD -- "${files[@]}" || { echo "uncommitted changes"; exit 2; }
trap 'git -C "${root:?}" checkout -q HEAD -- "${files[@]}"' EXIT
perl -0pi -e "s/  const \{ starCount \} = await import\('..\/..\/src\/github.ts'\);\n  process.env\['MX_STAR_COUNT'\] \?\?= String\(starCount \?\? ''\);\n\n//s or die" \
  "${site:?}/tests/support/build-site.node.ts"
perl -0pi -e 's/(async function readStarCount\(\): Promise<number \| null> \{\n)/$1  return Math.floor(Math.random() * 1e9);\n/ or die' \
  "${site:?}/src/github.ts"
git -C "${root:?}" diff --stat HEAD -- "${files[@]}"
echo "== snapshot rows (no-share varying) at $(git -C "${root:?}" rev-parse --short HEAD)"
(cd "${site:?}" && env -u MX_STAR_COUNT aube exec just test tests/snapshot.node.test.ts 2>&1) |
  sed -E 's/\x1b\[[0-9;]*m//g' |
  grep -E '^ +(Test Files|Tests) |^ +× ' | sed -E 's/ [0-9]+ms$//' || true
