for v in 11.15.0-pre.0 11.14.99 10.99.99 11.15.1 11.16.0 13.0.0; do
  d=$(mktemp -d); printf '#!/bin/sh\necho %s\n' "$v" > "$d/npm"; chmod +x "$d/npm"
  out=$(PATH="$d:$PATH" NPM_MIN_VERSION=11.15.0 bash --noprofile --norc -eo pipefail -c "$(awk '/name: Check npm.s version/{f=1;next} f&&/run: \|/{g=1;next} g&&/^      - /{exit} g{sub(/^          /,"");print}' /workspaces/worktrees/b/.github/workflows/release.yml)" 2>&1); echo "$v -> exit $? : $out"; rm -rf "${d:?}"
done
