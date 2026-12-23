#!/usr/bin/env bash
# Shows that the reading can see a crash: runs one pair of projects and ends the
# page's process with SIGABRT while the first test file runs. Firefox's own handler
# takes a SIGSEGV that another process sends, and the page goes on.
#   PROBE_CONSUMER=classes kill-page.sh <output directory>
# Passes when the run fails with Vitest's message and, with `EXPECT_CORE=1`, the
# core handler saved the core.
set -uo pipefail
out=${1:?}
root=$(cd "$(dirname "$0")/../../.." && pwd)
mkdir -p "$out"
log=$out/killed.log
(cd "$root" && MX_TEST_ENGINES=firefox PROBE_PAIRS=1 DEBUG='vitest:browser:p*,pw:browser*' \
  node_modules/.bin/vitest run --config .plan/firefox-page-crash-1/probes/project-change.config.ts) > "$log" 2>&1 &
run=$!
until grep -q 'run test {' "$log"; do kill -0 $run 2>/dev/null || break; sleep 0.1; done
sleep 1
browser=$(sed -n 's/.*<launched> pid=\([0-9]*\).*/\1/p' "$log" | head -1)
# The content processes are descendants of the browser's, through its fork server.
below() { local child; for child in $(pgrep -P "$1"); do echo "$child"; below "$child"; done; }
for pid in $(below "${browser:?}"); do
  if tr '\0' ' ' < "/proc/$pid/cmdline" | grep -qE ' tab$| tab '; then
    echo "SIGABRT to $pid: $(tr '\0' ' ' < "/proc/$pid/cmdline" | tail -c 60)"
    kill -ABRT "$pid"
  fi
done
wait $run
status=$?
echo "exit $status"
grep -E 'page crashed' "$log" | head -3
[ $status -ne 0 ] && grep -q 'page crashed while running tests' "$log" || { echo 'NOT SEEN'; exit 1; }
if [ "${EXPECT_CORE:-}" = 1 ]; then
  sleep 5
  ls -la /var/crash-reading/*/ || { echo 'NO CORE'; exit 1; }
  compgen -G '/var/crash-reading/*/done' > /dev/null || { echo 'NO CORE'; exit 1; }
fi
