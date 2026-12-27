#!/usr/bin/env bash
# Repeats `open-pages.ts` until a time or a number of crashes is reached.
#   open-loop.sh <lane> <minutes> <openings per round> <crashes to stop at> <output directory>
# A round is one Vitest process with one Firefox. A crash ends its round. The log
# of a round that passes isn't kept. Lanes that share an output directory count
# their crashes together.
set -uo pipefail
lane=${1:?} minutes=${2:?} openings=${3:?} stop=${4:?} out=${5:?}
root=$(cd "$(dirname "$0")/../../.." && pwd)
mkdir -p "$out"
end=$((SECONDS + minutes * 60)) round=0 total=0 crashes=0 failed=0
while [ $SECONDS -lt $end ] && [ "$(cat "$out"/crash-* 2>/dev/null | wc -l)" -lt "$stop" ]; do
  round=$((round + 1))
  log=$out/$lane-$round.log
  (cd "$root" && MX_TEST_ENGINES=firefox DEBUG='pw:browser*' timeout $((openings * 2 + 120)) \
    node .plan/firefox-page-crash-1/probes/open-pages.ts "$openings") > "$log" 2>&1
  status=$?
  line=$(grep '^OPENED' "$log" || echo 'OPENED 0 no result')
  total=$((total + $(echo "$line" | cut -d' ' -f2)))
  [ $status -eq 3 ] && { crashes=$((crashes + 1)); echo "$lane-$round" >> "$out/crash-$lane"; }
  if [ $status -eq 0 ]; then rm -f "$log"; else gzip -f "$log"; fi
  echo "$(date -u +%H:%M:%S) $lane round $round: exit $status, $line; in all $total openings, $crashes crashes; $(free -m | awk '/Mem/{print $7}') MB available"
  if [ $status -ne 0 ] && [ $status -ne 3 ]; then
    # A round that ends otherwise is a fault of the probe. The fifth one ends
    # the lane.
    failed=$((failed + 1))
    [ $failed -lt 5 ] || break
  fi
done
echo "RESULT lane=$lane rounds=$round openings=$total crashes=$crashes failed=$failed" | tee "$out/result-$lane.txt"
