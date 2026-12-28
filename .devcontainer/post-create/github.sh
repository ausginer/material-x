#!/usr/bin/env bash
set -euo pipefail

# Git and gh use a token for this repository alone. Each call asks the host for it
# through the socket that devcontainer.json mounts, and no file here holds it.

sudo tee /usr/local/bin/github-token >/dev/null <<'SH'
#!/bin/sh
curl -sf -m 30 --unix-socket /run/host-secrets/socket http://localhost/GH_TOKEN || {
  echo 'github-token: the host gave no GitHub token' >&2
  exit 1
}
SH

sudo tee /usr/local/bin/gh >/dev/null <<'SH'
#!/bin/sh
GH_TOKEN=$(github-token) || exit 1
export GH_TOKEN
exec /usr/bin/gh "$@"
SH

sudo tee /usr/local/bin/git-credential-host-token >/dev/null <<'SH'
#!/bin/sh
[ "$1" = get ] || exit 0
token=$(github-token) || exit 1
printf 'username=x-access-token\npassword=%s\n' "$token"
SH

sudo chmod 755 /usr/local/bin/github-token /usr/local/bin/gh /usr/local/bin/git-credential-host-token

# Who commits: the host's identity file, which devcontainer.json mounts.
sudo git config --system --replace-all include.path /etc/git-identity

# The remote is an SSH address, and the container has no SSH key.
sudo git config --system credential.https://github.com.helper host-token
sudo git config --system --replace-all url.https://github.com/.insteadOf git@github.com:
sudo git config --system --add url.https://github.com/.insteadOf ssh://git@github.com/
