#!/usr/bin/env bash
# Repeats the change of project until a time or a number of crashes is reached.
#   loop.sh <lane> <minutes> <pairs per round> <crashes to stop at> <output directory>
# A round is one Vitest process with one Firefox. A crash ends its round. The log
# of a round that passes isn't kept, only its count. Lanes that share an output
# directory count their crashes together. `PROBE_HISTORY` and `PROBE_CONSUMER`
# go to the configuration.
set -uo pipefail
lane=${1:?} minutes=${2:?} pairs=${3:?} stop=${4:?} out=${5:?}
root=$(cd "$(dirname "$0")/../../.." && pwd)
mkdir -p "$out"
end=$((SECONDS + minutes * 60)) round=0 total=0 crashes=0 failed=0
while [ $SECONDS -lt $end ] && [ "$(cat "$out"/crash-* 2>/dev/null | wc -l)" -lt "$stop" ]; do
  round=$((round + 1))
  log=$out/$lane-$round.log
  # A round that has started may outlive the end by its own length.
  (cd "$root" && MX_TEST_ENGINES=firefox PROBE_PAIRS=$pairs DEBUG='vitest:browser:p*,pw:browser*' \
    NODE_OPTIONS=--max-old-space-size=6144 timeout 4500 node_modules/.bin/vitest run \
    --tags-filter '!measurement' \
    --config .plan/firefox-page-crash-1/probes/project-change.config.ts) > "$log" 2>&1
  status=$?
  # Each hand-over of the browser is one change of project.
  changes=$(grep -c 'the browser is kept warm' "$log")
  crashed=$(grep -c 'the page crashed' "$log")
  total=$((total + changes)) crashes=$((crashes + crashed))
  [ "$crashed" -gt 0 ] && echo "$lane-$round" >> "$out/crash-$lane"
  echo "$(date -u +%H:%M:%S) $lane round $round: exit $status, $changes changes, $crashed crashes; in all $total changes, $crashes crashes; $(free -m | awk '/Mem/{print $7}') MB available"
  if [ "$status" -eq 0 ] && [ "$crashed" -eq 0 ]; then
    rm -f "$log"
  else
    # A failure without a crash is a fault of the probe. The third one ends the
    # lane.
    [ "$crashed" -gt 0 ] || failed=$((failed + 1))
    gzip -f "$log"
    [ $failed -lt 3 ] || break
  fi
done
echo "RESULT lane=$lane rounds=$round changes=$total crashes=$crashes failed=$failed" | tee "$out/result-$lane.txt"
