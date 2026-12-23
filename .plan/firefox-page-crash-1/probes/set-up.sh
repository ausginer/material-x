#!/usr/bin/env bash
# Prepares a GitHub runner, and only one, to catch how a Firefox process ends:
# the core of a process that a signal ends, and each fatal signal with its
# sender. It changes kernel settings, so it refuses to run elsewhere.
set -euo pipefail
[ "${GITHUB_ACTIONS:-}" = true ] || { echo 'Only on a GitHub runner'; exit 1; }
here=$(cd "$(dirname "$0")" && pwd)
sudo apt-get update -qq
sudo apt-get install -y -qq --no-install-recommends gdb bpftrace zstd > /dev/null
sudo install -m 755 "$here/catch-core.sh" /usr/local/bin/catch-core
sudo mkdir -p /var/crash-reading
sudo sysctl -w kernel.core_pipe_limit=8
sudo sysctl -w 'kernel.core_pattern=|/usr/local/bin/catch-core %P %s %t'
echo "image=$ImageOS $ImageVersion"
echo "processor=$(lscpu | sed -n 's/^Model name: *//p'), $(nproc) processors"
free -m
