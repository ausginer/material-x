#!/usr/bin/env bash
# RF-158 (#339): the feature proof's `pointer-no-wave` mutation. The ripple's
# non-touch `pointerdown` branch returns without starting the wave, and the
# radio's spec rows run in three engines. The ripple is restored after.
#
#   .plan/radio-press-1/probes/pointer-no-wave.sh
#
# Run from the repository root.
set -u
PKG=packages/material-x
RIPPLE=$PKG/src/core/animations/ripple/ripple.ts
python3 - "$RIPPLE" <<'PY'
import sys
path = sys.argv[1]
s = open(path).read()
old = "      if (!isTouch(event)) {\n        state = WAITING_FOR_CLICK;\n        startAnimation();\n        return;\n      }\n"
new = "      if (!isTouch(event)) {\n        return;\n      }\n"
assert s.count(old) == 1
open(path, 'w').write(s.replace(old, new))
PY
echo "# pointer-no-wave at $(git rev-parse --short HEAD): $(git diff --stat -- "$RIPPLE" | head -1)"
for engine in chromium firefox webkit; do
  project=spec
  [ "$engine" = chromium ] || project=spec/$engine
  echo "## $engine"
  (cd "$PKG" && MX_TEST_ENGINES=$engine aube exec vitest run -c vitest.config.ts --project "$project" \
    --reporter=verbose tests/radio/radio.spec.browser.test.ts 2>&1) |
    grep -E '✓|×|↓|Tests |AssertionError' | sed 's/ [0-9]*ms$//'
done
git checkout -- "$RIPPLE"
