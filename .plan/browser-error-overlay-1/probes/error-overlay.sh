#!/usr/bin/env bash
# The probe of the finding on a browser run that a transform error stops: from a
# checkout's root, after `aube install` and the builds of the two Vite plugins,
# core and tproc, in that order. It appends a syntax error to
# packages/material-x/src/checkbox/checkbox.ts, runs the browser files that
# import it beside the switch's, which don't, and restores every file it changed.
#
#   .plan/browser-error-overlay-1/probes/error-overlay.sh none     # the harness as it is
#   .plan/browser-error-overlay-1/probes/error-overlay.sh hide     # both guards below
#
# `hide` adds two guards to .scripts/vitest-config.ts's createBrowserTestConfig,
# each a style that hides Vite's `vite-error-overlay`: one in the orchestrator's
# page, through `browser.orchestratorScripts`, and one in each tester frame,
# through a setup file. It is a reading, not the repair.
set -euo pipefail
mode=${1:?none or hide}
src=packages/material-x/src/checkbox/checkbox.ts
cfg=.scripts/vitest-config.ts
setup=.scripts/no-error-overlay.browser.ts
log=${TMPDIR:-/tmp}/error-overlay-$mode.log

restore() {
  git checkout -q -- "${src:?}" "${cfg:?}"
  rm -f "${setup:?}"
}
trap restore EXIT

printf '\nexport const broken = ;\n' >>"$src"

if [[ $mode == hide ]]; then
  cat >"$setup" <<'TS'
document.head.append(
  Object.assign(document.createElement('style'), {
    textContent: 'vite-error-overlay { display: none !important; }',
  }),
);
TS
  python3 -I - "$cfg" <<'PY'
import sys
p = sys.argv[1]
s = open(p).read()
a = "        screenshotFailures: false,\n"
b = """      // Runs before the project's own setup files.
      ...(isSafari
        ? {
            setupFiles: [
              fileURLToPath(
                new URL('safari-window.browser.ts', import.meta.url),
              ),
            ],
          }
        : {}),"""
assert s.count(a) == 1 and s.count(b) == 1
style = "document.head.append(Object.assign(document.createElement('style'), { textContent: 'vite-error-overlay { display: none !important; }' }));"
s = s.replace(a, a + '        orchestratorScripts: [{ content: "' + style + '" }],\n')
s = s.replace(b, """      setupFiles: [
        fileURLToPath(new URL('no-error-overlay.browser.ts', import.meta.url)),
      ],""")
open(p, 'w').write(s)
PY
fi

start=$(date +%s)
set +e
timeout 300 aube exec vitest run --reporter=verbose \
  packages/material-x/tests/core/elements packages/material-x/tests/switch >"$log" 2>&1
code=$?
set -e
echo "$mode: exit $code after $(($(date +%s) - start)) s"
grep -E 'Test Files|Tests ' "$log" || true
echo "overlay lines: $(grep -c 'vite-error-overlay' "$log" || true)"
