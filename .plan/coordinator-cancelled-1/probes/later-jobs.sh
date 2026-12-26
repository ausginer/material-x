#!/usr/bin/env bash
# Counts the kinds of jobs that have a higher number than `verify` in the same
# attempt of a run, over the newest runs of the workflow `verify` that failed,
# were cancelled or were run again. It leaves out `deploy` and `measurements`,
# which `verify` doesn't read.
#
#     bash .plan/coordinator-cancelled-1/probes/later-jobs.sh 1500
set -euo pipefail

readonly limit="${1:?how many of the newest runs to read}"
readonly api='repos/ausginer/material-x/actions'

kinds() {
  gh api "$api/runs/$1/attempts/$2/jobs?per_page=100" --jq '
    .jobs as $jobs
    | ([$jobs[] | select(.name == "verify")][0]) as $verify
    | if $verify == null then "no job verify"
      else [$jobs[]
          | select(.id > $verify.id)
          | select(.name != "deploy" and .name != "measurements")
          | .conclusion // .status] | unique
        | if length == 0 then "none" else join(",") end
      end' | sed "s|^|$1/$2 |"
}
export -f kinds
export api

# `head` ends the listing early, which `gh` reports as a broken pipe.
runs="$(gh api --paginate "$api/workflows/verify.yml/runs?per_page=100" --jq '
  .workflow_runs[]
  | [.id, .run_attempt, .conclusion // .status, .created_at] | @tsv' 2>/dev/null |
  head -n "$limit" || true)"
readings="$(awk '$3 == "failure" || $3 == "cancelled" || $2 > 1 {
    for (attempt = 1; attempt <= $2; attempt++) print $1, attempt
  }' <<<"$runs" | xargs -P 12 -L 1 bash -c 'kinds "$0" "$1"' | sort -r)"

echo "Runs: $(wc -l <<<"$runs"), from $(tail -n 1 <<<"$runs" | cut -f 4) to $(head -n 1 <<<"$runs" | cut -f 4)"
echo "Attempts read: $(wc -l <<<"$readings")"
echo
echo 'Jobs after verify, and in how many attempts:'
cut -d ' ' -f 2- <<<"$readings" | sort | uniq -c | sort -rn
echo
echo 'The attempts that have one:'
grep -v -e ' none$' -e ' no job verify$' <<<"$readings"
