#!/usr/bin/env bash
# Part C remediation: each mutation of part-c-mutations.py against the stack
# file and the release file, in one engine at a time. Run from the repository
# root, on a clean `packages/drag/src`.
set -uo pipefail
cd "$(dirname "$0")/../../packages/drag"
names=(none outcome-after-abort polyfill-fifo polyfill-dispose-nothing
  session-defer-runs-now gesture-defer-runs-now session-unwrapped
  gesture-unwrapped release-no-dispose teardown-no-dispose
  session-late-defers gesture-late-defers)
for engine in chromium firefox webkit; do
  for name in "${names[@]}"; do
    python3 ../../.plan/owner-review-2026-12-08/part-c-mutations.py "$name" || exit 1
    echo "== $engine $name"
    MX_TEST_ENGINES=$engine aube exec vitest run -c vitest.config.ts --project 'browser*' \
      tests/disposable-drag-stack.browser.test.ts tests/release.browser.test.ts 2>&1 \
      | grep -E '^ FAIL .*>|^      Tests ' | sed -E 's/ [0-9]+ms$//'
    git checkout -q -- src
  done
done
