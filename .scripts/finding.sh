#!/usr/bin/env sh
# Prints a finding that lives in a GitHub issue, or says why it isn't in order.
#
#     .scripts/finding.sh 300 r2
#
# A wrapper and nothing else: every argument goes to `records/finding.ts` unchanged.
set -eu
exec node "$(dirname "$0")/records/finding.ts" "$@"
