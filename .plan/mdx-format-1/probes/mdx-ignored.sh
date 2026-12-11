#!/usr/bin/env bash
# Run from the repository root of a worktree at 29c31c71b.
set -u
S="$(mktemp -d)"
F=.scripts/fixtures/mdx-snippets/blank-line.mdx
node -e '
const fs=require("fs");const c=JSON.parse(fs.readFileSync(".oxfmtrc.json","utf8"));
const drop=c.ignorePatterns.filter(p=>p!==".scripts/fixtures/mdx-snippets");
fs.writeFileSync("probe-base.json",JSON.stringify({...c,ignorePatterns:drop},null,2));
fs.writeFileSync("probe-mdx.json",JSON.stringify({...c,ignorePatterns:[...drop,"**/*.mdx"]},null,2));'
echo "oxfmt $(aube exec -- oxfmt --version)"
echo "probe-base.json: .oxfmtrc.json at 29c31c71b without \".scripts/fixtures/mdx-snippets\""
echo "probe-mdx.json:  probe-base.json with \"**/*.mdx\" added to ignorePatterns"
run() { echo; echo "\$ $*"; "$@" 2>&1 | grep -v '^$'; echo "exit ${PIPESTATUS[0]}"; }
run aube exec -- oxfmt -c probe-base.json --list-different "$F"
run aube exec -- oxfmt -c probe-mdx.json --list-different "$F"
run aube exec -- oxfmt -c probe-mdx.json --list-different . '!packages/**'
cp "$F" "${S:?}/orig.mdx"
run aube exec -- oxfmt -c probe-mdx.json "$F"
run cmp "$F" "${S:?}/orig.mdx"
( cd packages/material-x
  run aube exec -- oxfmt -c ../../probe-mdx.json --list-different src/shape/shape.mdx
  run aube exec -- oxfmt -c ../../probe-mdx.json --list-different .
  echo; echo "\$ (count of .mdx files the material-x run reads, with the existing config and with probe-mdx.json)"
  echo "base: $(aube exec -- oxfmt -c ../../probe-base.json --check . 2>&1 | grep -o 'on [0-9]* files')"
  echo "mdx:  $(aube exec -- oxfmt -c ../../probe-mdx.json --check . 2>&1 | grep -o 'on [0-9]* files')"
  echo "tracked .mdx under packages/material-x: $(git ls-files '*.mdx' | wc -l)"
)
rm -f probe-base.json probe-mdx.json
