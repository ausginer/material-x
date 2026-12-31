#!/usr/bin/env sh
# Does the coordinator's mechanical work. Without an argument it prints its
# usage, with every command.
#
#     .scripts/coordinator.sh status
#
# A wrapper and nothing else: every argument goes to `coordinator/coordinator.ts` unchanged.
set -eu
exec node "$(dirname "$0")/coordinator/coordinator.ts" "$@"
