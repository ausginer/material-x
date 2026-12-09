#!/usr/bin/env bash
# #655 r1 property 2's witnesses and repeats, in WebKit, one engine at a time,
# from the repository's root with the rows committed:
#   655-witnesses.sh no-media     the host sheet's reduced-motion media rule removed
#   655-witnesses.sh fab-initial  `--_motion: initial !important` on `:host` in the FAB's sheet
#   655-witnesses.sh repeats [N]  the file N times (30 by default), unchanged
# Each run prints, by title, each row that skipped with its note, then its
# counts and each row that failed, and under a mutation each row that passed.
# A mutation is restored from HEAD afterwards.
set -euo pipefail
mode=${1:?no-media, fab-initial or repeats}
root=$(pwd)
mx="${root:?}/packages/material-x"
out=$(mktemp -d)
trap 'rm -rf "${out:?}"; git -C "${root:?}" checkout -q -- packages/material-x/src' EXIT

if ! git -C "${root:?}" diff --quiet HEAD -- packages/material-x; then
  echo "packages/material-x has uncommitted changes; commit them first"; exit 2
fi

run() {
  (cd "${mx:?}" && MX_TEST_ENGINES=webkit aube exec just test tests/reduced-motion.browser.test.ts \
    --reporter=verbose --reporter=json --outputFile.json="${out:?}/run.json" 2>&1) \
    | grep -E '^ +↓' | sed -E 's/^ +↓ \|[^|]*\| [^>]*> /  skipped: /; s/ [0-9]+ms \[/ [/' || true
  python3 - "${out:?}/run.json" "${mode:?}" <<'PY'
import json, sys
d = json.load(open(sys.argv[1]))
print(f"passed {d['numPassedTests']}, failed {d['numFailedTests']}, skipped {d['numPendingTests'] + d.get('numTodoTests', 0)}")
for f in d['testResults']:
    for t in f['assertionResults']:
        if t['status'] == 'failed':
            print(f"  failed: {t['fullName']}")
        elif t['status'] == 'passed' and sys.argv[2] != 'repeats':
            print(f"  passed: {t['fullName']}")
PY
}

case "${mode:?}" in
  no-media)
    python3 - "${mx:?}/src/core/styles/host/host.styles.css" <<'PY'
import sys
p = sys.argv[1]; s = open(p).read()
o = "@media (prefers-reduced-motion: reduce) {\n  :host {\n    --_motion: 0;\n  }\n}\n"
assert s.count(o) == 1
open(p, 'w').write(s.replace(o, ''))
PY
    run ;;
  fab-initial)
    python3 - "${mx:?}/src/fab/styles/default/main.styles.css" <<'PY'
import sys
p = sys.argv[1]; s = open(p).read()
assert s.startswith(':host {\n')
open(p, 'w').write(':host {\n  --_motion: initial !important;\n' + s[len(':host {\n'):])
PY
    run ;;
  repeats)
    for i in $(seq 1 "${2:-30}"); do echo "== run $i"; run; done ;;
esac
