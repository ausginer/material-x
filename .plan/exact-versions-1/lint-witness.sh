#!/usr/bin/env bash
# #648 property 2's witness: the root `lint` recipe passes on the unit's head,
# and fails, naming the manifest, field, package and specifier, once a caret
# range is written into a workspace manifest's `dependencies`. Run from the
# repository root on a clean tree; the manifest is restored on exit.
set -uo pipefail
manifest=packages/macros/package.json
trap 'git checkout -- "${manifest:?}"' EXIT

echo "== head $(git rev-parse --short HEAD): aube exec just lint"
aube exec just lint > /dev/null 2>&1
echo "exit $?"

sed -i 's/"magic-string": "1.4.5"/"magic-string": "^1.4.5"/' "${manifest:?}"
echo "== with ${manifest}: $(grep '"magic-string"' "${manifest:?}" | tr -s ' ')"
aube exec just lint 2>&1 | grep -E '^(node |packages/|error:)'
echo "exit ${PIPESTATUS[0]}"
