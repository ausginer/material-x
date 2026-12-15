#!/usr/bin/env bash
set -euo pipefail

# Installs tmux, which `cl` starts every role session in. An image that has it
# makes this a no-op.
if command -v tmux >/dev/null 2>&1; then
  exit 0
fi

sudo apt-get update
sudo apt-get install -y --no-install-recommends tmux
