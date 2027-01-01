#!/usr/bin/env bash
# build-and-pack.sh <worktree> <out>: builds the nine packages without nx's cache and packs each as release.yml does.
set -euo pipefail
cd "${1:?}"; out="${2:?}"; mkdir -p "$out"
names=box-quad,core,tproc,drag,vite-custom-element-assets,vite-traits-plugin,macros,size-limit-preset-rolldown,material-x
aube exec -- nx run-many -t build --projects="$names" --skipNxCache > "$out/build.log" 2>&1 || { tail -60 "$out/build.log"; exit 1; }
tail -8 "$out/build.log"
for n in ${names//,/ }; do (cd "packages/$n" && npm pack --ignore-scripts --pack-destination "$out" 2>/dev/null); done
