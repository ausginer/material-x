#!/usr/bin/env bash
# The reviewer's mutations of S2 (#717), each built once and its row files run
# in the engines that its target names, one file at a time (--no-file-parallelism),
# so that one engine runs at a time. Run from packages/site of a clean tree:
#   bash ../../.plan/reviews/site-spec-1/checks/feature-proof-mutations.sh [name...]
set -uo pipefail
cd "$(git rev-parse --show-toplevel)/packages/site"

mutate() {
  case "$1" in
    SP6-surface) sed -i '/\.spec-image img {/,/}/{/background-color: #fff;/d}' src/styles/spec.styles.css ;;
    SP7-handler) sed -i 's/?\.addEventListener(.click., (event) => {/&\n      return;/' src/spec/token-copy.ts ;;
    SP8-fetch-on-load) sed -i "s/^  group.addEventListener('change'/  void load();\n&/" src/spec/view.ts ;;
    SP10-prefix) sed -i 's/title\.includes(text)/title.startsWith(text)/' src/spec/tree-filter.ts ;;
    SP11-1600) sed -i 's/@media (width >= 1600px)/@media (width >= 16000px)/' src/styles/spec.styles.css ;;
    # Both <main> and the article's wrapper carry data-pagefind-body.
    SP13-body-on-main) sed -i 's/ indexMain={false}//' 'src/pages/spec/[...address].astro' ;;
    # <main> alone carries it, as the implementer's witness.
    SP13-body-moved) sed -i -e 's/ indexMain={false}//' -e 's/<div class="spec-body" data-pagefind-body>/<div class="spec-body">/' 'src/pages/spec/[...address].astro' ;;
    SP16-toolbar-undefined) printf '\n.spec-toolbar > :not(:defined) {\n  display: none;\n}\n' >> src/styles/spec.styles.css ;;
    tree-details-content) sed -i 's/\.spec-tree::details-content/.spec-tree-mutated::details-content/' src/styles/spec.styles.css ;;
    G9-body) sed -i -e 's/^  <body>$/  <body data-pagefind-body>/' -e "s/data-pagefind-body={section \&\& indexMain ? '' : undefined}/data-pagefind-body={undefined}/" src/layouts/Page.astro ;;
    table-scroll) sed -i 's/^    overflow-x: auto;$/    overflow-x: visible;/' src/styles/spec.styles.css ;;
    *) echo "unknown mutation $1"; return 1 ;;
  esac
}

target() {
  case "$1" in
    SP6-surface) echo 'chromium,firefox,webkit SP6 tests/rows/spec-rendering.node.test.ts' ;;
    SP7-handler) echo 'chromium,firefox,webkit SP7 tests/rows/spec-page.node.test.ts' ;;
    SP8-fetch-on-load) echo 'chromium,firefox,webkit SP8 tests/rows/spec-page.node.test.ts' ;;
    SP10-prefix) echo 'chromium,firefox,webkit SP10 tests/rows/spec-page.node.test.ts' ;;
    SP11-1600) echo 'chromium,firefox,webkit SP11 tests/rows/spec-page.node.test.ts' ;;
    SP13-body-on-main) echo 'chromium,firefox,webkit SP13 tests/rows/spec-page.node.test.ts' ;;
    SP13-body-moved) echo 'chromium,firefox,webkit SP13 tests/rows/spec-page.node.test.ts' ;;
    SP16-toolbar-undefined) echo 'chromium,firefox,webkit SP16 tests/rows/spec-page.node.test.ts' ;;
    tree-details-content) echo 'chromium,firefox,webkit SP1[01] tests/rows/spec-page.node.test.ts' ;;
    G9-body) echo 'chromium,firefox,webkit G9 tests/rows/search.node.test.ts' ;;
    table-scroll) echo 'chromium SP tests/rows/spec-rendering.node.test.ts tests/rows/spec-page.node.test.ts' ;;
  esac
}

ALL=(SP6-surface SP7-handler SP8-fetch-on-load SP10-prefix SP11-1600 SP13-body-on-main SP13-body-moved SP16-toolbar-undefined tree-details-content G9-body table-scroll)

for name in "${@:-${ALL[@]}}"; do
  echo "=== $name"
  mutate "$name" || exit 1
  git diff --stat -- src
  read -r engines filter files <<< "$(target "$name")"
  # shellcheck disable=SC2086 # the files are words
  MX_TEST_ENGINES=$engines aube exec just test --no-file-parallelism \
    --reporter=verbose $files -t "$filter" 2>&1 \
    | sed 's/\x1b\[[0-9;]*m//g' \
    | grep -E '^ +[✓×] |Test Files|Tests  ' \
    | sed -E 's/ [0-9]+ms$//'
  git checkout -- src
done
