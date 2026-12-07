#!/usr/bin/env bash
# Usage: run.sh <mutation> <engine>. Applies one mutation in slot g, runs the chrome file filtered, restores.
set -uo pipefail
G=/workspaces/worktrees/g
S="${S:?set S to a scratch directory}"
SITE="${G:?}/packages/site"
m="${1:?}"; e="${2:?}"
case "$m" in
  G3-expanded)
    cat >> "$SITE/src/chrome/chrome.ts" <<'X'
if (location.pathname.endsWith('/components/') && matchMedia('(width >= 840px)').matches) { document.querySelector('mx-navigation-rail')!.toggleAttribute('expanded', true); document.querySelector('mx-link-fab')!.setAttribute('extended', 'open'); }
X
    filter='G3'; files=src/chrome/chrome.ts ;;
  G3-fab-closed)
    sed -i '/^          extended="closed"$/d' "$SITE/src/layouts/Page.astro"
    filter='G[35]'; files=src/layouts/Page.astro ;;
  G5-rail-width)
    printf '\nmx-navigation-rail:not(:defined) { inline-size: auto !important; }\n' >> "$SITE/src/styles/chrome.styles.css"
    filter='G5'; files=src/styles/chrome.styles.css ;;
  G5-fab)
    printf '\nmx-navigation-rail:not(:defined) > mx-link-fab { inline-size: auto; block-size: auto; margin: 0; }\n' >> "$SITE/src/styles/chrome.styles.css"
    filter='G5'; files=src/styles/chrome.styles.css ;;
  G3-media)
    sed -i 's/^@media (width < 600px) {$/@media (width < 1px) {/' "$SITE/src/styles/chrome.styles.css"
    filter='G3'; files=src/styles/chrome.styles.css ;;
  *) echo "unknown $m"; exit 2 ;;
esac
( cd "$SITE" && git diff --stat -- "$files" )
( cd "$SITE" && MX_TEST_ENGINES="$e" aube exec vitest run -c vitest.config.ts tests/rows/chrome.node.test.ts -t "$filter" ) 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > "${S:?}/$m-$e.log"
rc=${PIPESTATUS[0]}
( cd "$SITE" && git checkout -q -- "$files" )
echo "== $e $m (exit $rc)"
grep -E "^\s+×|Tests  " "${S:?}/$m-$e.log"
( cd "$G" && git status --short )
