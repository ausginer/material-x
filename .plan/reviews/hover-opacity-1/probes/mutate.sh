#!/usr/bin/env bash
# mutate.sh <name>: applies one mutation of #696's feature proof to
# material-x's sources. run.sh applies it, runs the files and reverts it.
set -euo pipefail
P="$(git rev-parse --show-toplevel)/packages/material-x"
cd "${P:?}"
case "${1:?}" in
  base)
    # The FAB's and the list item's styles and tokens as at 341501277, which
    # equal d235efdb1's.
    git checkout 341501277 -- src/fab/styles src/list/styles ;;
  press-hovered)
    # Both press rules read the hovered opacity.
    sed -i 's/opacity: var(--_press-layer-opacity);/opacity: var(--_ripple-opacity);/' \
      src/fab/styles/default/main.styles.css \
      src/list/styles/item/interactive-box.styles.css ;;
  *) echo "unknown mutation $1" >&2; exit 2 ;;
esac
git -C "${P:?}" diff --stat HEAD -- src
