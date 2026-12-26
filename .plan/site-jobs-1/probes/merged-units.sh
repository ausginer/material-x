#!/usr/bin/env bash
# What each pull request merged into `main` since DATE changed, by the paths of
# its squash commit: `records` (only records and Markdown, as
# `.scripts/checks/ci-scope.ts` reads them), `engine` (a path that keeps the
# full run), `site` (only `packages/site/`, beside records and Markdown) or
# `other`. It prints the counts, and then a line for each commit.
#
#     .plan/site-jobs-1/probes/merged-units.sh 2026-12-16T00:00:00Z [<revision>]
set -euo pipefail
rows="$(git log "${2:-origin/main}" --first-parent --since="$1" --format='%H%x09%cs%x09%s' |
  while IFS=$'\t' read -r commit day subject; do
    source="$(git diff-tree --no-commit-id --name-only --no-renames -r "$commit" | grep -vE '(^|/)\.plan/|\.md$' || true)"
    if [ -z "$source" ]; then
      kind=records
    elif grep -qE '^(\.github/|\.scripts/vitest/|(packages/[^/]+/)?vitest\.config\.ts$|package-lock\.json$|\.scripts/checks/ci-scope\.ts$)' <<< "$source"; then
      kind=engine
    elif ! grep -qv '^packages/site/' <<< "$source"; then
      kind=site
    else
      kind=other
    fi
    printf '%s\t%s\t%s\t%s\n' "$day" "$kind" "${commit:0:9}" "$subject"
  done)"
cut -f2 <<< "$rows" | sort | uniq -c
echo
echo "$rows"
