#!/usr/bin/env bash
# Runs material-x's spec project in Chromium with the bridge logging each
# `resolveTokenContract` request, then classifies the reads with `by-name.ts`.
#
#     .plan/by-name-rows-1/probes/reads.sh <out-dir>
#
# The log patch is applied to the working tree and reverted on exit.
set -euo pipefail

root="$(git rev-parse --show-toplevel)"
out="$(realpath "${1:?out-dir}")"
probes="${root:?}/.plan/by-name-rows-1/probes"
bridge="packages/material-x/tests/support/visual-contracts.node.ts"

mkdir -p "${out:?}"
: > "${out:?}/reads.jsonl"

git -C "${root:?}" apply "${probes:?}/reads.patch"
trap 'git -C "${root:?}" checkout -- "${bridge:?}"' EXIT

(
  cd "${root:?}/packages/material-x"
  BY_NAME_READS="${out:?}/reads.jsonl" aube exec just test-spec > "${out:?}/run.txt" 2>&1 || true
)

git -C "${root:?}" checkout -- "${bridge:?}"
trap - EXIT

node "${probes:?}/by-name.ts" "${out:?}/reads.jsonl"
