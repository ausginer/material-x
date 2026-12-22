#!/usr/bin/env bash
# Repeats the change of project until a time or a number of crashes is reached.
#   loop.sh <minutes> <pairs per round> <crashes to stop at> <output directory>
# A round is one Vitest process with one Firefox. A crash ends its round. The log
# of a round without a crash isn't kept, only its count.
set -uo pipefail
minutes=${1:?} pairs=${2:?} stop=${3:?} out=${4:?}
root=$(cd "$(dirname "$0")/../../.." && pwd)
mkdir -p "$out"
end=$((SECONDS + minutes * 60)) round=0 total=0 crashes=0
while [ $SECONDS -lt $end ] && [ $crashes -lt "$stop" ]; do
  round=$((round + 1))
  log=$out/round-$round.log
  (cd "$root" && MX_TEST_ENGINES=firefox PROBE_PAIRS=$pairs DEBUG='vitest:browser:p*,pw:browser*' \
    timeout $((pairs * 20 + 120)) node_modules/.bin/vitest run \
    --config .plan/firefox-page-crash-1/probes/project-change.config.ts) > "$log" 2>&1
  status=$?
  # Each hand-over of the browser is one change of project.
  changes=$(grep -c 'the browser is kept warm' "$log")
  crashed=$(grep -c 'the page crashed' "$log")
  total=$((total + changes)) crashes=$((crashes + crashed))
  echo "$(date -u +%H:%M:%S) round $round: exit $status, $changes changes, $crashed crashes; in all $total changes, $crashes crashes; $(free -m | awk '/Mem/{print $7}') MB available"
  if [ "$status" -eq 0 ] && [ "$crashed" -eq 0 ]; then rm -f "$log"; else gzip -f "$log"; fi
done
echo "RESULT rounds=$round changes=$total crashes=$crashes" | tee "$out/result.txt"
