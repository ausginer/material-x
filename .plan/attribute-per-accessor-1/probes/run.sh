#!/usr/bin/env sh
# Runs both probes from the repository root, in packages/core so that they read
# core's tsconfig and node_modules, and removes the copies afterwards.
set -eu
root=$(git rev-parse --show-toplevel)
here="${root:?}/.plan/attribute-per-accessor-1/probes"
work="${root:?}/packages/core/.probe-attribute"
rm -rf "${work:?}"
mkdir -p "${work:?}"
trap 'rm -rf "${work:?}"' EXIT

echo '== member-doc: tsdown declarations of a documented decorated accessor'
cp "${here:?}/member-doc/t.ts" "${here:?}/member-doc/tsdown.config.ts" "${work:?}/"
(cd "${work:?}" && node "${root:?}/node_modules/tsdown/dist/run.mjs" --config tsdown.config.ts >/dev/null && cat out/t.d.ts && echo)
rm -rf "${work:?}/out" "${work:?}/t.ts" "${work:?}/tsdown.config.ts"

echo '== decorator-type: tsc on the naive signature (each member of Bad should fail)'
cp "${here:?}/decorator-type/t.ts" "${work:?}/t.ts"
printf '{ "extends": "../tsconfig.json", "compilerOptions": { "noEmit": true }, "include": ["t.ts"] }\n' >"${work:?}/tsconfig.json"
(cd "${root:?}/packages/core" && aube exec -- tsc --version && aube exec -- tsc -p .probe-attribute/tsconfig.json) || true
