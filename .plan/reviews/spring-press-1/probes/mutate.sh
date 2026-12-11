#!/usr/bin/env bash
# mutate.sh <name>: applies one mutation of #698's feature proof to the
# sources. run.sh applies it, runs the files and reverts it.
set -euo pipefail
R="$(git rev-parse --show-toplevel)"
P="${R:?}/packages/material-x"
cd "${P:?}"
PRESS=src/button/press.ts
SHEET=src/button/styles/default/main.styles.css
case "${1:?}" in
  pressed-left-out)
    # P4: the size packages' pressed corner not declared at rest.
    sed -i '/pressAtRest(`md.comp.button.${size}`)/d' src/button/styles/size/tokens.ts ;;
  radius-transition)
    # P2 and P6: a transition of border-radius kept beside the press value.
    sed -i 's/^    background-color var(--_color-duration) var(--_color-easing),$/    border-radius var(--_shape-duration) var(--_shape-easing),\n&/' "$SHEET" ;;
  linear)
    # P2: a press value that moves linearly, not on the spring.
    sed -i 's/^      spring\.to(1);$/      host.animate({ "--_press": [0, 1] }, { duration: 348, fill: "forwards" });/' "$PRESS" ;;
  release-set)
    # P2: a release that sets the value at rest.
    sed -i 's/^      spring\.to(0);$/      spring.set(0);/' "$PRESS" ;;
  pointerleave)
    # P3: a press that ends when the pointer leaves the button.
    sed -i 's/^  if (target instanceof HTMLButtonElement) {$/  target.addEventListener("pointerleave", () => end());\n\n&/' "$PRESS" ;;
  no-key)
    # P3: no keyboard source.
    sed -i "s/^      if (event.key === ' ' \&\& !event.repeat \&\& !isDisabled()) {$/      if (event.key === 'Unidentified' \&\& !isDisabled()) {/" "$PRESS" ;;
  enter)
    # P3: a source on Enter too, on every target.
    sed -i "s/^  if (target instanceof HTMLButtonElement) {$/  if (target instanceof HTMLElement) {/; s/^      if (event.key === ' ' \&\& !event.repeat/      if ((event.key === ' ' || event.key === 'Enter') \&\& !event.repeat/; s/^      if (event.key === ' ') {$/      if (event.key === ' ' || event.key === 'Enter') {/" "$PRESS" ;;
  touch-at-down)
    # P3: a touch press that starts at pointerdown.
    sed -i "s/^    if (event.pointerType === 'touch') {$/    if (event.pointerType === 'never') {/" "$PRESS" ;;
  ignore-disabled)
    # P3: a press that ignores disabled.
    sed -i 's/^      isDisabled()$/      false/; s/ \&\& !isDisabled()) {$/) {/' "$PRESS"
    sed -i '/^      press\.end();$/d' src/button/ButtonCore.ts ;;
  forced-return)
    # P3: a press source that returns under forced colours, as the ripple's.
    sed -i "s/^      !event.isPrimary ||$/      matchMedia('(forced-colors: active)').matches ||\n&/" "$PRESS" ;;
  disconnect-kept)
    # P3: a disconnection that leaves the press as it is.
    sed -i 's/^    disconnected() {$/    disconnectedUnused() {/' "$PRESS" ;;
  multiplier-off)
    # P5: the group's multiplier not reaching the member's .host.
    sed -i 's/^    --_width-multiplier: var($/    --_width-multiplier-unused: var(/' src/button-group/styles/standard/main.styles.css ;;
  squeeze-set)
    # P5: neighbours that narrow without a spring.
    sed -i 's/entry\.before\.to(/entry.before.set(/; s/entry\.after\.to(/entry.after.set(/' src/button-group/button-group.ts ;;
  squeeze-next-frame)
    # P5: the neighbours' springs started a frame after the member's.
    sed -i 's/^        settle(getMembers());$/        requestAnimationFrame(() => settle(getMembers()));/' src/button-group/button-group.ts ;;
  squeeze-half)
    # P5: neighbours that narrow by half the press, still on springs.
    sed -i "s/entry\.before\.to(isBefore ? 1 : 0)/entry.before.to(isBefore ? 0.5 : 0)/; s/entry\.after\.to(isAfter ? 1 : 0)/entry.after.to(isAfter ? 0.5 : 0)/" src/button-group/button-group.ts ;;
  squeeze-late)
    # P5: the neighbours' springs started 50 ms after the member's.
    sed -i 's/^        settle(getMembers());$/        setTimeout(() => settle(getMembers()), 50);/' src/button-group/button-group.ts ;;
  button-spring-in-group)
    # P2: a standard group's member that reads the button's spring.
    perl -0pi -e 's/  \/\/ The group.s width spring is its members. press spring\.\n  processor = processor\.append\(MEMBER_PATH, \{.*?\n  \}\);\n//s' src/button-group/styles/standard/tokens.ts ;;
  colours-spatial)
    # P7: the colours on the spatial row.
    sed -i 's/var(--_color-duration) var(--_color-easing)/var(--_shape-duration) var(--_shape-easing)/g' "$SHEET" ;;
  untyped-lengths)
    # P6: the resting and pressed lengths not typed.
    sed -i "s/^    syntax: '<length>',$/    syntax: '*',/" src/button/press.runtime.ts ;;
  reduce-ignored)
    # P8: Spring ignoring the preference, in core, which run.sh rebuilds.
    sed -i 's/^    if (matchMedia(REDUCED_MOTION).matches) {$/    if (false) {/' "${R:?}/packages/core/src/utils/spring.ts" ;;
  group-initial)
    # RD-153 property 1: the multiplier stopped at the connected button group's host.
    printf '\n:host {\n  --_motion: initial;\n}\n' >> src/button-group/styles/connected/main.styles.css ;;
  *) echo "unknown mutation $1" >&2; exit 2 ;;
esac
git -C "${R:?}" diff --stat -- packages
test -n "$(git -C "${R:?}" diff --name-only -- packages)" || { echo "mutation $1 changed nothing" >&2; exit 3; }
