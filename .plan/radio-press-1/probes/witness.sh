#!/usr/bin/env bash
# RF-158 (#339): runs the probe and the radio's spec rows in three engines,
# with the radio's styles of the working tree, or of <commit> when given.
#
#   .plan/radio-press-1/probes/witness.sh [<commit>]
#
# Run from the repository root. The styles and the probe are restored after.
set -u
COMMIT=${1:-}
PKG=packages/material-x
STYLES=$PKG/src/radio/styles
PROBE=$PKG/tests/radio/zz-probe.spec.browser.test.ts
cp .plan/radio-press-1/probes/activation.spec.browser.test.ts.txt "${PROBE:?}"
if [ -n "$COMMIT" ]; then
  saved=$(mktemp -d)
  cp -r "${STYLES:?}" "${saved:?}/"
  git checkout "${COMMIT:?}" -- "${STYLES:?}"
fi
echo "# radio styles: ${COMMIT:-working tree at $(git rev-parse --short HEAD)}"
for engine in chromium firefox webkit; do
  project=spec
  [ "$engine" = chromium ] || project=spec/$engine
  echo "## $engine"
  (cd "$PKG" && MX_TEST_ENGINES=$engine aube exec vitest run -c vitest.config.ts --project "$project" \
    tests/radio/zz-probe.spec.browser.test.ts tests/radio/radio.spec.browser.test.ts --silent=false --reporter=verbose 2>&1) |
    grep -E '^\{|✓|×|↓|Tests |AssertionError|^\s+[-+] ' | sed 's/ [0-9]*ms$//'
done
rm -f "${PROBE:?}"
if [ -n "$COMMIT" ]; then
  git restore --staged --worktree --source=HEAD -- "${STYLES:?}" 2>/dev/null
  rm -rf "${STYLES:?}"
  cp -r "${saved:?}/styles" "$PKG/src/radio/"
  rm -rf "${saved:?}"
fi
