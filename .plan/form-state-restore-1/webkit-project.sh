#!/usr/bin/env bash
# #621 reviewer-1's evidence on the repair, from the repository's root after
# `aube install` and a build of core: webkit-project.sh <runs>
# Runs material-x's whole browser project in WebKit, with file parallelism on as
# configured, <runs> times, and prints each run's summary and any failed row.
set -euo pipefail
runs=${1:?runs}
root=$(pwd)
for i in $(seq "$runs"); do
  out=$( (cd "${root:?}/packages/material-x" && MX_TEST_ENGINES=webkit aube exec vitest run --project 'browser*' 2>&1) | sed -E 's/\x1b\[[0-9;]*m//g') || true
  echo "== run $i"
  grep -E '^ +Test Files |^ +Tests |^ +× ' <<<"$out" | sed -E 's/ [0-9]+ms$//' || true
done
