#!/usr/bin/env bash
# The feature proof's probe of #598 on #599: from a checkout's root, after
# `aube install` and `just _package-builds`. It runs material-x's
# tests/core/elements and tests/switch from the root, in the engine given, the
# implementer's witness set, with a syntax error appended to
# packages/material-x/src/checkbox/checkbox.ts, and restores every file it changed.
#
#   feature-proof.sh <engine> repair   # the tree as it is: without and with the error
#   feature-proof.sh <engine> m1       # the orchestrator's guard removed, with the error
#   feature-proof.sh <engine> m2       # the tester frame's guard removed, with the error
#
# Beyond the implementer's witness, each run with the error compares the result
# of every row of the four files that don't import mx-checkbox with the same
# row's result in the engine's run without the error (`repair` writes it).
set -euo pipefail
engine=${1:?chromium, firefox or webkit}
variant=${2:?repair, m1 or m2}
src=packages/material-x/src/checkbox/checkbox.ts
cfg=.scripts/vitest-config.ts
out=${PROBE_OUT:-${TMPDIR:-/tmp}/feature-proof-598}
mkdir -p "${out:?}"

restore() { git checkout -q -- "${src:?}" "${cfg:?}"; }
trap restore EXIT

# The rows of the files that don't import mx-checkbox: mark, project, file and
# title, without the duration.
rows() {
  grep -E '^ +(✓|×|↓) ' "$1" |
    grep -vE 'CheckableCore|checkbox-radio' |
    sed -E 's/^ +//; s/ [0-9]+ms$//; s/ \[[^]]*\]$//' | sort
}

run() {
  local label=$1 log="${out:?}/${engine:?}-${variant:?}-$1.log" start code
  start=$(date +%s)
  set +e
  MX_TEST_ENGINES=$engine timeout 420 aube exec vitest run --reporter=verbose \
    packages/material-x/tests/core/elements packages/material-x/tests/switch >"$log" 2>&1
  code=$?
  set -e
  echo "$engine, $variant, $label: exit $code after $(($(date +%s) - start)) s"
  grep -E 'Test Files|Tests ' "$log" | sed 's/^ */  /' || true
  grep -E '^ +FAIL ' "$log" | sed -E 's/ \[[^]]*\]$//; s/^ */  /' | sort -u || true
  echo "  rows of the other four files: $(rows "$log" | wc -l), passed $(rows "$log" | grep -c '^✓' || true), failed $(rows "$log" | grep -c '^×' || true), skipped $(rows "$log" | grep -c '^↓' || true)"
  echo "  overlay lines: $(grep -c 'vite-error-overlay' "$log" || true)"
}

compare() {
  local base="${out:?}/${engine:?}-repair-without.log" log="${out:?}/${engine:?}-${variant:?}-with.log"
  if [[ ! -f $base ]]; then echo "  no run without the error to compare"; return; fi
  local d
  d=$(diff <(rows "$base") <(rows "$log") || true)
  if [[ -z $d ]]; then
    echo "  each row of the other four files has its result without the error"
  else
    echo "  rows whose result differs from the run without the error (< without, > with):"
    sed 's/^/    /' <<<"$d" | head -40
  fi
}

case $variant in
  repair) run without ;;
  m1)
    [[ $(grep -c "orchestratorScripts: \[{ content: HIDE_ERROR_OVERLAY }\]," "$cfg") == 1 ]]
    sed -i "/orchestratorScripts: \[{ content: HIDE_ERROR_OVERLAY }\],/d" "$cfg" ;;
  m2)
    [[ $(grep -c "fileURLToPath(new URL('no-error-overlay.browser.ts', import.meta.url))," "$cfg") == 1 ]]
    sed -i "/fileURLToPath(new URL('no-error-overlay.browser.ts', import.meta.url)),/d" "$cfg" ;;
  *) echo "unknown variant $variant" >&2; exit 2 ;;
esac
git diff --stat -- "$cfg" | sed 's/^/  mutation: /'
printf '\nexport const broken = ;\n' >>"$src"
run with
compare
