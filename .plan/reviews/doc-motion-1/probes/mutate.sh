#!/usr/bin/env bash
# mutate.sh <name>: applies one mutation of #692's feature proof to material-x's
# sources or tests. run.sh applies it, runs the files and reverts it.
set -euo pipefail
P="$(git rev-parse --show-toplevel)/packages/material-x"
cd "${P:?}"
case "${1:?}" in
  media-queries)
    # The indicators' rules back under the preference's media query.
    sed -i 's/@container style(--_motion: 0)/@media (prefers-reduced-motion: reduce)/' \
      src/loading-indicator/styles/default/main.styles.css \
      src/progress-indicator/styles/circular/main.styles.css \
      src/progress-indicator/styles/linear/main.styles.css ;;
  host-rule)
    # The rule in the host sheet, and the document sheet not adopted.
    printf '\n@media (prefers-reduced-motion: reduce) {\n  :host {\n    --_motion: 0;\n  }\n}\n' >> src/core/styles/host/host.styles.css
    sed -i 's/^document.adoptedStyleSheets.push(documentStyles as unknown as CSSStyleSheet);/void documentStyles;/' src/core/utils/useCore.ts ;;
  host-initial)
    # RD-149's layered declaration back on every host.
    printf '\n@layer {\n  :host {\n    --_motion: initial;\n  }\n}\n' >> src/core/styles/host/host.styles.css ;;
  no-exception)
    sed -i "s/^    exactly('--_motion'),$/    exactly('--_not-motion'),/" tests/private-properties.browser.test.ts ;;
  component-media)
    printf '\n@media (prefers-reduced-motion: reduce) {\n  :host {\n    color: red;\n  }\n}\n' >> src/fab/styles/default/main.styles.css ;;
  group-initial)
    # The value stopped at the connected button group's host only.
    printf '\n:host {\n  --_motion: initial;\n}\n' >> src/button-group/styles/connected/main.styles.css ;;
  assign)
    # The page's adopted sheets replaced, not kept.
    sed -i 's/^document.adoptedStyleSheets.push(documentStyles as unknown as CSSStyleSheet);/document.adoptedStyleSheets = [documentStyles as unknown as CSSStyleSheet];/' src/core/utils/useCore.ts ;;
  per-element)
    # The document sheet adopted once for each element that useCore draws.
    sed -i '/^document.adoptedStyleSheets.push(/d; s/^  Object.assign(internals(host), aria);/  document.adoptedStyleSheets.push(documentStyles as unknown as CSSStyleSheet);\n  Object.assign(internals(host), aria);/' src/core/utils/useCore.ts ;;
  *) echo "unknown mutation $1" >&2; exit 2 ;;
esac
git -C "${P:?}" diff --stat
