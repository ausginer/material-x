# #657's recheck of reviewer-1: a delay isn't a duration

The reviewer rechecks `reviewer-1` of the [feature proof](feature-proof-claude.md) (records at `20c5159b7`) on `vite-custom-element-assets/motion-property-only-1` at **`162b72ab1`**. It reads against #651 r4 property 1, with decisions at `833250ec8`.

**Verdict: accepted at `162b72ab1`.** `reviewer-1` is closed, and `verify` 48277219609 passed on that head.

## What changed

`162b72ab1` adds three things, and every change is an addition:

- two refusal rows in `motion.node.test.ts`:
  - `:host(:hover) { transition-property: scale; transition-delay: 1s; }` must fail the build, naming `transition-property`;
  - `:host(:hover) { animation-name: reveal; animation-delay: 1s; }` must fail it, naming `animation-name`;
- the implementer's [`visitor-rows-delay.txt`](../../motion-property-only-1/checks/visitor-rows-delay.txt);
- a paragraph of [report.md](../../motion-property-only-1/report.md).

No source file changed.

## reviewer-1: closed

[`checks/recheck-162b72ab1.txt`](checks/recheck-162b72ab1.txt) reruns the feature proof's [mutation script](probes/visitor-mutations.sh) at the head.

- **Unmutated:** `vite-custom-element-assets`'s suite passes, 2 files and 44 rows. `motion.node.test.ts` has 32 rows.
- **The mutation of `reviewer-1`,** `} else if (entry.durations || entry.delays) {`: the two new rows fail and the other 30 pass. That is the implementer's claim, reproduced. The mutation that survived at `2799c0e35` is now caught, for transitions and for animations alike.
- **The other five mutations** are caught as they were at `2799c0e35`. `no refusal` now also fails the two new rows: 6 rows instead of 4.

The rows are node rows, so no engine applies.

## verify

`verify` 48277219609 on `162b72ab1` passed. Every job succeeded: `chromium` 148210558569, `firefox` 148210558662 and `webkit` 148210558816.

- The `chromium` job's node project runs `motion.node.test.ts` with 32 rows, and they pass.
- That job ran 327 files: 10970 rows passed and 25 were skipped.

## Open

`reviewer-1` was the review's only finding. The feature proof's other open items stand unchanged:

- the owner's approval of the size rows that grew;
- the question routed to the architect about the error's names in a production build.
