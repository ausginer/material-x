#!/usr/bin/env bash
# The reviewer's mutations of #655 r1's check: bash 655-attack.sh <mode> <engine>
set -euo pipefail
mode=${1:?}; engine=${2:?}
root=/workspaces/worktrees/c
mx="${root:?}/packages/material-x"
out=$(mktemp -d)
trap 'rm -rf "${out:?}"; git -C "${root:?}" checkout -q -- packages/material-x/src packages/material-x/tests' EXIT
edit() { python3 - "$1" "$2" "$3" <<'PY'
import sys
p, o, n = sys.argv[1:4]; s = open(p).read()
assert s.count(o) == 1, o
open(p, 'w').write(s.replace(o, n))
PY
}
case "$mode" in
  clean) ;;
  no-listener)  # #401's repair removed: no rule inserted and deleted at a change of the setting
    edit "$mx/src/core/utils/useCore.ts" "    hostSheet.insertRule(':host{}');
    hostSheet.deleteRule(0);
" "" ;;
  connected-only)  # #401's repair runs only while some element is in the document's body
    edit "$mx/src/core/utils/useCore.ts" "    hostSheet.insertRule(':host{}');
    hostSheet.deleteRule(0);
" "    if (document.body.childElementCount === 0) {
      return;
    }
    hostSheet.insertRule(':host{}');
    hostSheet.deleteRule(0);
" ;;
esac
(cd "${mx:?}" && MX_TEST_ENGINES=$engine aube exec just test tests/reduced-motion.browser.test.ts \
  --reporter=verbose --reporter=json --outputFile.json="${out:?}/run.json" 2>&1) > "${out:?}/log.txt" || true
grep -E '^ +↓' "${out:?}/log.txt" | sed -E 's/^ +↓ \|[^|]*\| [^>]*> /  skipped: /' | head -40 || true
python3 - "${out:?}/run.json" <<'PY'
import json, sys
d = json.load(open(sys.argv[1]))
print(f"passed {d['numPassedTests']}, failed {d['numFailedTests']}, skipped {d['numPendingTests'] + d.get('numTodoTests', 0)}")
for f in d['testResults']:
    for t in f['assertionResults']:
        if t['status'] == 'failed':
            print(f"  failed: {t['fullName']}")
PY
