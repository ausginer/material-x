#!/usr/bin/env bash
# Reviewer's probes of .scripts/next-id.sh, for the feature proof of #366.
#
#   probes.sh <scripts-dir> <label>
#
# <scripts-dir> holds entry.ts, next-id.ts and next-id.sh: the reviewed head's,
# or a copy with one mutation applied. Each probe builds its own fixture in a
# temporary directory (a bare origin and its clone, the scripts committed), so
# no run reads or writes this repository's ledger.
set -u

SCRIPTS=${1:?scripts dir}
LABEL=${2:?label}
export GIT_AUTHOR_NAME=Fixture GIT_AUTHOR_EMAIL=fixture@example.invalid
export GIT_COMMITTER_NAME=Fixture GIT_COMMITTER_EMAIL=fixture@example.invalid
G() { git -c commit.gpgsign=false "$@"; }

fixture() {
  local base
  base=$(mktemp -d "${TMPDIR:-/tmp}/next-id-probe-XXXXXX")
  G init -q --bare -b main "${base:?}/origin.git"
  G init -q -b main "${base:?}/main"
  mkdir -p "${base:?}/main/.scripts" "${base:?}/main/.plan/decisions"
  cp "${SCRIPTS:?}/entry.ts" "${SCRIPTS:?}/next-id.ts" "${SCRIPTS:?}/next-id.sh" "${base:?}/main/.scripts/"
  printf '#### RD-1 — Repository\n' > "${base:?}/main/.plan/decisions/RD-1.md"
  G -C "${base:?}/main" add .
  G -C "${base:?}/main" commit -q -m fixture
  G -C "${base:?}/main" remote add origin "${base:?}/origin.git"
  G -C "${base:?}/main" push -q origin main
  echo "$base"
}

echo "## $LABEL"

# P1: two worktrees of one repository share the ledger. A run in the main
# worktree reserves RD-2, which nothing writes; a run in a second worktree must
# then give RD-3.
b=$(fixture)
G -C "$b/main" worktree add -q -b slot "$b/slot"
one=$("$b/main/.scripts/next-id.sh" repo:RD 2>&1)
two=$("$b/slot/.scripts/next-id.sh" repo:RD 2>&1)
echo "P1 main then slot: $one, $two"
rm -rf "${b:?}"

# P2: a run killed with SIGKILL while it holds the lock. The next run must not
# wait for it.
b=$(fixture)
NEXT_ID_TEST_HOLD_MS=60000 "$b/main/.scripts/next-id.sh" repo:RD > /dev/null 2>&1 &
held=$!
for _ in $(seq 50); do
  pgrep -f "flock --exclusive $b/main/.git/record-ids.lock" > /dev/null && break
  sleep 0.1
done
sleep 0.3
kill -9 "$held"
wait "$held" 2> /dev/null
start=$(date +%s.%N)
out=$(timeout 15 "$b/main/.scripts/next-id.sh" repo:RD 2>&1)
code=$?
end=$(date +%s.%N)
printf 'P2 after SIGKILL of a holder: exit %s, %s, %.1f s\n' "$code" "${out:-(no output)}" "$(awk "BEGIN{print $end - $start}")"
pkill -f "flock --exclusive $b/main/.git/record-ids.lock" 2> /dev/null
rm -rf "${b:?}"

# P3: a fetch that fails once and then succeeds. origin's upload-pack is a
# wrapper that exits 1 on its first call and runs git-upload-pack after.
b=$(fixture)
cat > "$b/upload-pack" << EOF
#!/bin/sh
if [ ! -e "$b/failed-once" ]; then touch "$b/failed-once"; echo 'probe: first fetch fails' >&2; exit 1; fi
exec git-upload-pack "\$@"
EOF
chmod +x "$b/upload-pack"
G -C "$b/main" config remote.origin.uploadpack "$b/upload-pack"
out=$("$b/main/.scripts/next-id.sh" repo:RD 2> "$b/err")
code=$?
printf 'P3 fetch fails once: exit %s, %s; first failure seen: %s\n' "$code" "${out:-(no output)}" "$([ -e "$b/failed-once" ] && echo yes || echo no)"
rm -rf "${b:?}"
