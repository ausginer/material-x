#!/usr/bin/env sh
# Reads the highest number of each family that is still minted, on every ref of
# the shared repository and in every worktree's files, and times the refs'
# reading. Run from any worktree, after `git fetch origin`.
set -eu
refs=$(git for-each-ref --format='%(refname)' refs/heads refs/remotes/origin)
echo "# Reading every number in use, at origin/main $(git rev-parse --short origin/main), $(date -u +%FT%TZ)"
echo "refs read: $(echo "$refs" | wc -l) (refs/heads $(git for-each-ref refs/heads | wc -l), refs/remotes/origin $(git for-each-ref refs/remotes/origin | wc -l))"
echo "worktrees: $(git worktree list --porcelain | grep -c '^worktree ')"
git worktree list | sed 's/^/  /'
for fam in RD:'.plan/decisions .plan/00-index.md' DRD:'packages/drag/.plan/decisions packages/drag/.plan/00-index.md' DRO:'packages/drag/.plan/decisions packages/drag/.plan/00-index.md' DRI:'packages/drag/.plan/contract.md'; do
  f=${fam%%:*}
  paths=${fam#*:}
  s=$(date +%s%N)
  # shellcheck disable=SC2086
  top=$(git grep -h -oE "^#### $f-[0-9]+" $refs -- $paths 2>/dev/null | sed "s/#### $f-//" | sort -n | tail -1)
  e=$(( ($(date +%s%N) - s) / 1000000 ))
  wt=$(for w in $(git worktree list --porcelain | awk '/^worktree /{print $2}'); do
    # shellcheck disable=SC2086
    (cd "$w" 2>/dev/null && grep -hoE "^#### $f-[0-9]+" -r $paths 2>/dev/null) || true
  done | sed "s/#### $f-//" | sort -n | tail -1)
  echo "$f: highest on a ref $f-$top, in a working tree $f-$wt, refs read in ${e} ms"
done
