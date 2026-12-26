#!/usr/bin/env bash
# Runs a command with no way to the network, and prints which programs it
# started and how many internet sockets it opened:
#
#     .plan/legacy-scan-1/probes/telemetry.sh aube exec just legacy-scan packages
#
# The package sends its telemetry from a second `node` process, which starts
# after the command and outlives it, so the script waits before it reads the
# trace. It needs `strace` and an unprivileged `unshare`.
set -euo pipefail
trace="$(mktemp)"
trap 'rm -f "${trace:?}"' EXIT
code=0
env -u DISABLE_TELEMETRY unshare -rn strace -f -qq -e trace=execve,socket,connect -o "$trace" "$@" || code=$?
sleep 3
echo "--- exit code: $code"
echo "--- started programs:"
{ grep execve "$trace" | grep ' = 0$' | sed -E 's/^[0-9]+ +//; s/, 0x[0-9a-f]+ .*//'; } || true
echo "--- internet sockets: $(grep -c 'socket(AF_INET' "$trace" || true)"
