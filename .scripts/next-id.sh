#!/usr/bin/env sh
# Reserves the next number of a record family and prints its address.
#
#     .scripts/next-id.sh repo:RD
#
# A wrapper and nothing else: every argument goes to `records/next-id.ts` unchanged.
set -eu
exec node "$(dirname "$0")/records/next-id.ts" "$@"
