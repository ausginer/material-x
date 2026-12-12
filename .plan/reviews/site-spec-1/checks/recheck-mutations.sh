#!/usr/bin/env bash
# The recheck's mutations of #717's remediation (reviewer-2 to reviewer-4), each
# built by the rows' global setup and its row files run in the engines that its
# target names, one file at a time (--no-file-parallelism), so that one engine
# runs at a time. Run from packages/site of a clean tree:
#   bash ../../.plan/reviews/site-spec-1/checks/recheck-mutations.sh [name...]
set -uo pipefail
cd "$(git rev-parse --show-toplevel)/packages/site"
M=src/spec/markdown.ts

mutate() {
  case "$1" in
    # reviewer-2's witness: the container doesn't scroll.
    table-scroll) sed -i 's/^    overflow-x: auto;$/    overflow-x: visible;/' src/styles/spec.styles.css ;;
    # reviewer-3's witness: every address is drawn.
    scheme-rule-off) sed -i 's/^  return protocol === .http:. || protocol === .https:.;$/  return protocol !== undefined || true;/' $M ;;
    # The reviewer's doubt: a deny-list on the address's text, case-sensitive.
    scheme-denylist) perl -0pi -e "s/  const \{ protocol \} = URL\.parse\(String\(address\), page\) \?\? \{\};\n\n  return protocol === 'http:' \|\| protocol === 'https:';/  void page;\n  return !\/^(?:javascript|vbscript|data):\/u.test(String(address));/" $M ;;
    # The reviewer's doubt: links only, images unfiltered.
    images-unfiltered) perl -0pi -e "s/          if \(!isWebAddress\(node\.properties\.src, page\)\) \{/          if (false) {/" $M ;;
    # The reviewer's doubt: resolved with no base, so relative addresses fail to parse.
    no-base) sed -i 's/URL\.parse(String(address), page)/URL.parse(String(address))/' $M ;;
    # reviewer-4's witness: a file under /spec/ that no page gives.
    spec-extra-file) printf "export function GET(): Response {\n  return new Response('x');\n}\n" > src/pages/spec/x.txt.ts ;;
    *) echo "unknown mutation $1"; return 1 ;;
  esac
}

target() {
  case "$1" in
    table-scroll) echo 'chromium,firefox,webkit SP17 tests/rows/spec-page.node.test.ts' ;;
    scheme-rule-off) echo 'chromium,firefox,webkit SP3 tests/rows/spec-rendering.node.test.ts' ;;
    scheme-denylist) echo 'chromium SP3 tests/rows/spec-rendering.node.test.ts' ;;
    images-unfiltered) echo 'chromium SP3 tests/rows/spec-rendering.node.test.ts' ;;
    no-base) echo 'chromium SP tests/rows/spec-rendering.node.test.ts' ;;
    spec-extra-file) echo 'chromium SP1 tests/rows/spec-files.node.test.ts' ;;
  esac
}

ALL=(table-scroll scheme-rule-off scheme-denylist images-unfiltered no-base spec-extra-file)

for name in "${@:-${ALL[@]}}"; do
  echo "=== $name"
  mutate "$name" || exit 1
  git diff --stat -- src; git status --short -- src | grep '^??' || true
  git diff -U0 -- src | grep -E '^[+-][^+-]' | head -6
  read -r engines filter files <<< "$(target "$name")"
  # shellcheck disable=SC2086 # the files are words
  MX_TEST_ENGINES=$engines aube exec just test --no-file-parallelism \
    --reporter=verbose $files -t "$filter" 2>&1 \
    | sed 's/\x1b\[[0-9;]*m//g' \
    | grep -E '^ +[✓×] |Test Files|Tests  ' \
    | sed -E 's/ [0-9]+ms$//'
  git checkout -- src
  rm -f src/pages/spec/x.txt.ts
done
