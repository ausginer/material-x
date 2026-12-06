#!/usr/bin/env bash
# #561's witness: in a new scratch git repository, three untracked baselines,
# one at a package's tests root and two in subfolders. The collect step's
# `git status` runs with the pathspecs read from the given baselines.yml, and
# each path it prints is checked against the accept step's pattern, also read
# from that file. Usage: collect-pathspecs.sh <baselines.yml> <label>
# Output: ../checks/collect-pathspecs.txt.
set -euo pipefail
workflow="$(realpath "${1:?}")"
label="${2:?}"
scratch="$(mktemp -d)"
trap 'rm -rf "${scratch:?}"' EXIT

# The collect step's pathspecs: the quoted packages/... arguments between its
# `git status` and the pipe to `sed`.
mapfile -t pathspecs < <(
  awk '/git status --porcelain/{f=1} f{print} f&&/\| sed/{exit}' "$workflow" \
    | grep -oE "'packages/[^']+'" | tr -d "'"
)
pattern="$(grep -oE "grep -vxE '[^']+'" "$workflow" | sed -E "s/^grep -vxE '//; s/'$//")"

git -C "$scratch" init -q
for path in \
  packages/p/tests/__screenshots__/a.test.ts/r.png \
  packages/p/tests/x/__screenshots__/b.test.ts/r.png \
  packages/p/tests/x/y/__screenshots__/c.test.ts/r.png; do
  mkdir -p "$scratch/$(dirname "$path")"
  : > "$scratch/$path"
done

echo "== $label: $(git --version)"
printf 'pathspec: %s\n' "${pathspecs[@]}"
echo "accept pattern: $pattern"
git -C "$scratch" status --porcelain --untracked-files=all -- "${pathspecs[@]}" \
  | sed 's/^...//' \
  | while IFS= read -r path; do
      if printf '%s\n' "$path" | grep -qxE "$pattern"; then
        echo "listed, accepted: $path"
      else
        echo "listed, REFUSED: $path"
      fi
    done
