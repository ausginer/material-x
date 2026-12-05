#!/usr/bin/env bash
# #560's feature proof: each required property's mutation, in Chromium,
# Firefox and WebKit, one engine at a time. Each mutation is applied to the
# tree, its files run, and the tree restored. Reports failing rows only.
set -uo pipefail
R=/workspaces/worktrees/f
mx="$R/packages/material-x"; core="$R/packages/core"
ENGINES="${ENGINES:-chromium firefox webkit}"
restore() { git -C "$R" checkout -q -- packages; }
trap restore EXIT
apply() { # name -> edits the tree
  case $1 in
    none) ;;
    A1) perl -pi -e 's/commandfor="activator"/commandfor="#activator"/' "$mx/src/switch/switch.tpl.html" ;;
    A2) perl -0pi -e 's/(\[pressTargetStyles, defaultStyles\],\n)(\s*\);)/$1      { delegatesFocus: true },\n$2/' "$mx/src/switch/switch.ts" ;;
    A3) perl -pi -e 's/useConnected\(this, updateVariant\);/updateVariant();/' "$mx/src/badge/badge.ts" ;;
    A5) perl -0pi -e 's/use\(host, \{\n\s*connected\(\) \{\n\s*observer\.observe\(target\);\n\s*\},\n\s*disconnected\(\) \{\n\s*observer\.disconnect\(\);\n\s*\},\n\s*\}\);/observer.observe(target);/' "$core/src/controllers/useIntersectionObserver.ts" ;;
    A6a) perl -0pi -e 's/(:host\(:state\(open\)\) \{.*?)\n  \.arrow \{\n    transform: rotate\(180deg\);\n  \}\n/$1/s' "$mx/src/button/styles/split/main.styles.css" ;;
    A6b) perl -0pi -e 's/\n\.arrow \{\n  transition/\n.arrow {\n  transform: rotate(180deg);\n  transition/' "$mx/src/button/styles/split/main.styles.css" ;;
    A8) perl -pi -e 's/ButtonLikeTraits/ButtonCoreTraits/g' "$mx/src/button-group/ButtonGroupCore.ts" "$mx/src/button/split-button.ts" ;;
    B3) perl -pi -e 's/controller\.formDisabled\?\.\(disabled\)/controller.formDisabled?.(false)/' "$core/src/element.ts" ;;
    B2) perl -pi -e 's/controller\.formReset\?\.\(\)/undefined/' "$core/src/element.ts" ;;
  esac
}
declare -A MX=(
  [none]="tests/switch tests/badge tests/button/split-button.browser.test.ts tests/traits-baseline.browser.test.ts tests/button-group tests/select tests/slider tests/text-field"
  [A1]="tests/switch" [A2]="tests/switch" [A3]="tests/badge"
  [A6a]="tests/button/split-button.browser.test.ts" [A6b]="tests/button/split-button.browser.test.ts"
  [A8]="tests/traits-baseline.browser.test.ts tests/button-group tests/button/split-button.browser.test.ts"
  [B3]="tests/switch tests/select tests/slider" [B2]="tests/text-field tests/slider tests/select tests/switch"
)
declare -A CORE=(
  [none]="tests/controllers/useIntersectionObserver.browser.test.ts tests/controllers/useFormDisabled.browser.test.ts tests/controllers/useFormReset.browser.test.ts"
  [A5]="tests/controllers/useIntersectionObserver.browser.test.ts"
  [B3]="tests/controllers/useFormDisabled.browser.test.ts" [B2]="tests/controllers/useFormReset.browser.test.ts"
)
vt() { (cd "$1" && MX_TEST_ENGINES=$engine aube exec vitest run -c vitest.config.ts $2 2>&1) \
  | sed 's/\x1b\[[0-9;]*m//g' | grep -E '^ +× |Tests  |No test files|Error: ' | sed -E 's/ [0-9]+ms$//' | sort | uniq -c | sed 's/^ *1 //'; }
for engine in $ENGINES; do
  for m in ${MUTATIONS:-none A1 A2 A3 A5 A6a A6b A8 B3 B2}; do
    restore; apply $m
    echo "== $engine $m: $(git -C "$R" diff --shortstat -- packages)"
    [ "$m" != none ] && [ -z "$(git -C "$R" diff -- packages)" ] && { echo "   NOT APPLIED"; continue; }
    [ -n "${MX[$m]:-}" ] && { echo "  material-x:"; vt "$mx" "${MX[$m]}"; }
    [ -n "${CORE[$m]:-}" ] && { echo "  core:"; vt "$core" "${CORE[$m]}"; }
  done
done
restore
git -C "$R" status --short
