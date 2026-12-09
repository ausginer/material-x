#!/bin/bash
# Witness for item 18's two rows: the Spring file as committed, then with the
# shared effect changed before the replaced animation's cancel, each in
# Chromium, Firefox and WebKit, one engine at a time. The tree is restored.
# Run from the repository root, with spring.ts committed: bash .plan/owner-review-2026-12-08/spring-cancel-order.sh
set -uo pipefail
cd "$(git rev-parse --show-toplevel)/packages/core"
FILE=tests/utils/spring.browser.test.ts
SOURCE=src/utils/spring.ts
trap 'git checkout -q -- "${SOURCE:?}"' EXIT

engines() {
  for engine in chromium firefox webkit; do
    echo "== $engine"
    MX_TEST_ENGINES=$engine aube exec just test $FILE 2>&1 \
      | grep -E '^\s+×|^(AssertionError|\+|-) |Test Files|Tests ' | sed 's/ [0-9]*ms$//'
  done
  echo
}

echo "## the cancel first, as committed"
engines

# The effect changed while the replaced animation still holds it, then the cancel.
python3 - <<'PY'
p = 'src/utils/spring.ts'
s = open(p).read()
cancel = '    this.#animation?.cancel();\n'
effect = '    this.#effect.setKeyframes(keyframes);\n    this.#effect.updateTiming({ duration });\n'
assert s.count(cancel + effect) == 1
open(p, 'w').write(s.replace(cancel + effect, effect + cancel))
PY
echo "## the effect changed before the cancel"
engines
