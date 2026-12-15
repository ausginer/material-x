# The spec page's token copy row in WebKit (#753 r1, #764): feature proof

**Files were read at:** `8f7d19c54`, the head of `repo/spec-copy-row-1` and of #764, in slot f. **Diff reviewed:** `cbb7c627d..8f7d19c54`, three commits. `efbd83644` changes the row and adds the probes. `73223a12a` changes a probe, and `8f7d19c54` adds the report and the witnesses. Written by the reviewer on 2026-12-15.

**Governing record:** [#753](https://github.com/ausginer/material-x/issues/753) r1, tier B, read with `.scripts/finding.ts`, with its Amendment 1. Its body names no decision. The implementer's record: the [report](../../spec-copy-row-1/spec-copy-row-report.md), the [witnesses](../../spec-copy-row-1/checks/witnesses.txt), and the probes [`force-shift.ts`](../../spec-copy-row-1/force-shift.ts) and [`read-press.ts`](../../spec-copy-row-1/read-press.ts).

**Verdict: both properties of #753 r1 hold. One Tier C finding in the record ([`reviewer-1`](#reviewer-1)), which doesn't touch the repair. I accept the unit at `8f7d19c54`.** `verify` run [49477336304](https://github.com/ausginer/material-x/actions/runs/49477336304) passed on that head. It was a full run, and its `chromium`, `firefox` and `webkit` jobs each passed `tests/rows/spec-page.node.test.ts`, 39 tests.

## Readings

The output of each local run is in [`checks/proof.txt`](checks/proof.txt).

1. **The cause, unforced.** `read-press.ts` in WebKit on the head's built page gives an empty status in 7 of 100 runs with the images shown, and in 0 of 60 with them hidden. The implementer read 1 of 60 and 0 of 60. In each of the 7, `click` goes to `html` and no write starts. The page moves after the scroll in 99 of the 100, and in none of the 60.
2. **What moves the page.** [`image-sizes.ts`](probes/image-sizes.ts.txt) holds the refusals and then releases them. In WebKit, a refused image of 864 × 806 px becomes 864 × 21 px, two images without a size go from nothing to a line of alt text, and the button moves from 5293 to 4550 px in the document. This agrees with the report.
3. **The clipboard's write** settled within 3 ms in these 160 runs, so it isn't the cause.
4. **The listener isn't late.** In the head's build, `spec-entry` alone holds the copy button's listener and the names of the toolbar's and the filter's elements.
5. **Property 1's witness.** With `force-shift.ts`, the row fails in WebKit at `e1be99747` with the empty status. I checked out that commit and built it. Two refusals were held until the press, and the release landed on a `th`.
6. **Property 2's forced witness.** With the same probe, the row passes in WebKit on the head. The other 38 rows of the file pass with it too, so no other press in the file depends on the images.
7. **Property 2's silent page.** Without the `Copied` announcement in `token-copy.ts`, the row fails with the empty status in the three engines, and no other row of the file fails.
8. **Property 2's 20 runs** are read from the implementer's record, which names the command, the commit and each result. I didn't repeat them. At the rate of reading 1, an unrepaired row would pass 20 runs about one time in four, so readings 1 and 6 carry the property.
9. **The earlier failure.** I read the failed logs of the 19 failed runs of `verify` from 48801388222 to 49467182284. The row fails in 49059968454 and 49050679542 alone, and 48906054918 has no log. This agrees with the report.
10. **SP16's rows** use the same sheet as before, now from `HIDE_IMAGES`. No wait and no retry changed, and no source of the page did.
11. **Unmutated, in Chromium:** the file passes, 39 tests.
12. **Baselines.** The unit changes no source and no visual row, so no proposal is owed, and none exists.

## Findings

### reviewer-1

**Tier C. The record says that only the release can miss the button, and the press can miss it too.**

- **Current behaviour.** The report's _Cause_ says _"the page moved between the press and the release"_ and _"Only a release between the two misses."_ `force-shift.ts`'s header and the row's comment give the same order.
- **Evidence.** In 1 of the 7 empty runs of reading 1, `mousedown` lands on `html`, and `mouseup` lands on the button 1 ms later. The page had moved before the press, and WebKit moved it back before the release. In the other 6, the release misses, as the record says. `read-press.ts` counts this run in `emptyStatus` and not in `releaseOffTheButton`.
- **Contract.** #753 r1's property 1: the cause is established and recorded in the repair's record.
- **Why it is a problem.** The cause that the record names holds: the refused images move the page under the pointer, and no click reaches the listener. Its account of the order leaves out one case. The report says that it inferred the order. The repair covers both cases, because the hidden images move nothing.
- **Required property.** The record says that either the press or the release can miss the button while the page is moved.

## Mutations

Each ran one engine at a time, and the tree was clean afterwards.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| **The row without `HIDE_IMAGES`,** under the forced cause | the row fails | the row passes | the row fails |
| **`token-copy.ts` without its `Copied` announcement** | the row fails | the row fails | the row fails |

Both are repeated in the three engines, and none is read from the implementer's record alone. For Chromium and Firefox, the first uses [a copy of the probe](probes/force-shift-engines.ts.txt) that covers every engine.

**The first isn't caught in Firefox, and this isn't a finding.** Firefox had requested none of the images near the button by the press, so there was no refusal to hold and the page didn't move. Property 2 asks for the `webkit` job alone. In Chromium, the page moves by 48 px, and an unforced press missed in 0 of 20 runs.

With the probe, 8 rows that turn scripts off time out in Firefox on the head and without the sheet alike. The probe exposes a binding to a page without scripts, so they say nothing about the unit.

## Notes

- `force-shift.ts`'s header gives a command that ends with `-t "should copy the token"`. `just test` passes its arguments without quotes, so the pattern is `should` and the whole file runs. The row is in it, so the witness stands.

## Scope

**Covered:** the diff; #753 r1's two properties and their witnesses; the cause that the report states; the two mutations in the three engines; `verify` on the head.

**Not covered:** whether a reader's page that moves under lazy images is a finding, which the architect judges. `read-press.ts`'s `load` mode wasn't repeated. Safari on macOS.

## Routing

- **The implementer:** `reviewer-1`, if it is repaired on this branch.
- **The coordinator:** whether `reviewer-1` is repaired before #764 is armed.
- **The architect:** the closure acceptance of #753, and the page's move under lazy images.
