#!/usr/bin/env bash
# The reviewer's mutations for #632 r0, from the repository's root with
# operation.ts committed: mutations.sh <scratch dir>
#   m1: packages/drag/src/sortable/operation.ts as at 1a39fad2c (main, the try out).
#   m2: the catch swallows the throw and the landing still measures the
#       placeholder: `return placeholder.getBoundingClientRect();` after the try.
# Runs the #632 rows of drag's landing and displacement files in each engine,
# one at a time, then restores operation.ts from HEAD.
set -euo pipefail
S=${1:?scratch dir}
op="$(pwd)/packages/drag/src/sortable/operation.ts"
git diff --quiet HEAD -- "${op:?}" || { echo "operation.ts has uncommitted changes"; exit 2; }
trap 'git checkout -q HEAD -- "${op:?}"' EXIT
git show 1a39fad2c:packages/drag/src/sortable/operation.ts > "${S:?}/op-m1.ts"
python3 - "${op:?}" "${S:?}/op-m2.ts" <<'PY'
import sys
src = open(sys.argv[1]).read()
old = """      );

      return placeholder.getBoundingClientRect();
    } catch {}

    return undefined;"""
new = """      );
    } catch {}

    return placeholder.getBoundingClientRect();"""
assert src.count(old) == 1
open(sys.argv[2], 'w').write(src.replace(old, new))
PY
for m in m1 m2; do
  cp "${S:?}/op-$m.ts" "${op:?}"
  for e in chromium firefox webkit; do
    echo "== $m $e"
    (cd packages/drag && MX_TEST_ENGINES=$e aube exec vitest run -c vitest.config.ts \
      --project 'browser*' --project 'shipped*' --reporter=verbose -t '#632' \
      tests/landing.browser.test.ts tests/displacement.browser.test.ts 2>&1) \
      | sed -E 's/\x1b\[[0-9;]*m//g' \
      | grep -E '^ +Test Files |^ +Tests |^ +[✓×] |AssertionError' \
      | sed -E 's/ [0-9]+ms$//' | sort | uniq -c | sort -rn || true
  done
done
